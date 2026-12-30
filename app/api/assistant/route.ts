import { NextResponse, type NextRequest } from "next/server";
import { tryRunAiAssistant } from "@/lib/assistant/agent";
import {
  assistantRequestSchema,
  buildOutOfScopeResponse,
  getClarifyFollowUps,
  handleDeterministicAssistant,
} from "@/lib/assistant/deterministic";
import { getFaqBundle } from "@/lib/assistant/policy-faq";
import { hasSensitiveData } from "@/lib/assistant/privacy";
import { checkAssistantRateLimit } from "@/lib/assistant/rate-limit";
import { evaluateAssistantScope } from "@/lib/assistant/scope";
import { requireActionProfile } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";

const NO_STORE_HEADERS = { "Cache-Control": "no-store, private" };
export const MAX_ASSISTANT_BODY_BYTES = 4096;

/**
 * Reads a Request body up to maxBytes UTF-8 bytes without buffering an unlimited stream.
 */
async function readBoundedUtf8Body(
  request: NextRequest,
  maxBytes: number,
): Promise<{ ok: true; text: string } | { ok: false }> {
  const declared = request.headers.get("content-length");
  if (declared) {
    const parsedLength = Number(declared);
    if (Number.isFinite(parsedLength) && parsedLength > maxBytes) {
      return { ok: false };
    }
  }

  if (!request.body) {
    return { ok: true, text: "" };
  }

  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > maxBytes) {
        await reader.cancel().catch(() => undefined);
        return { ok: false };
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }

  const merged = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    merged.set(chunk, offset);
    offset += chunk.byteLength;
  }

  return { ok: true, text: new TextDecoder("utf-8").decode(merged) };
}

export async function POST(request: NextRequest) {
  const auth = await requireActionProfile();
  if (!auth.ok) {
    const status =
      auth.error.code === "UNAUTHENTICATED"
        ? 401
        : auth.error.code === "NOT_CONFIGURED"
          ? 503
          : 403;
    return NextResponse.json(auth, { status, headers: NO_STORE_HEADERS });
  }

  const rate = checkAssistantRateLimit(auth.data.id);
  if (!rate.allowed) {
    return NextResponse.json(
      {
        ok: false,
        error: {
          code: "RATE_LIMITED",
          message:
            "Too many assistant requests. Please wait a moment and try again.",
        },
      },
      {
        status: 429,
        headers: {
          ...NO_STORE_HEADERS,
          "Retry-After": String(rate.retryAfterSeconds),
        },
      },
    );
  }

  const bounded = await readBoundedUtf8Body(request, MAX_ASSISTANT_BODY_BYTES);
  if (!bounded.ok) {
    return NextResponse.json(
      {
        ok: false,
        error: {
          code: "VALIDATION_ERROR",
          message: "Request payload exceeds the 4096-byte UTF-8 limit.",
        },
      },
      { status: 413, headers: NO_STORE_HEADERS },
    );
  }

  let body: unknown;
  try {
    body = JSON.parse(bounded.text);
  } catch {
    return NextResponse.json(
      {
        ok: false,
        error: {
          code: "VALIDATION_ERROR",
          message: "Request body must be valid JSON.",
        },
      },
      { status: 422, headers: NO_STORE_HEADERS },
    );
  }

  const parsed = assistantRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        error: {
          code: "VALIDATION_ERROR",
          message:
            parsed.error.issues[0]?.message ?? "Invalid assistant request.",
        },
      },
      { status: 422, headers: NO_STORE_HEADERS },
    );
  }

  const locale = parsed.data.locale;

  // STRICT SCOPE GATE: evaluate intent BEFORE any database RPC or LLM call.
  const scope = evaluateAssistantScope(parsed.data.message);
  if (scope.decision === "OUT_OF_SCOPE") {
    return NextResponse.json(
      { ok: true, data: buildOutOfScopeResponse(locale) },
      { status: 200, headers: NO_STORE_HEADERS },
    );
  }

  // Ambiguous platform-plausible prompt: ask for clarification with zero DB/LLM calls.
  if (scope.decision === "AMBIGUOUS") {
    const { bundle, mode } = getFaqBundle(locale);
    return NextResponse.json(
      {
        ok: true,
        data: {
          mode: "DETERMINISTIC_FALLBACK",
          status: "SAFE_ABSTENTION",
          reply: bundle.fallbacks.clarify,
          toolsUsed: [],
          citations: [],
          faqSuggestions: [],
          faqMode: mode,
          fallbackKey: "clarify",
          followUps: getClarifyFollowUps(locale),
        },
      },
      { status: 200, headers: NO_STORE_HEADERS },
    );
  }

  // Disallowed in-domain action or sensitive PII: zero model call, zero DB plan/search call.
  if (
    scope.decision === "DISALLOWED_ACTION" ||
    hasSensitiveData(parsed.data.message)
  ) {
    const fallbackKey =
      scope.decision === "DISALLOWED_ACTION" ? scope.fallbackKey : "privacy";
    const { bundle, mode } = getFaqBundle(locale);
    return NextResponse.json(
      {
        ok: true,
        data: {
          mode: "DETERMINISTIC_FALLBACK",
          status: "SAFE_ABSTENTION",
          reply: bundle.fallbacks[fallbackKey],
          toolsUsed: [],
          citations: [],
          faqSuggestions: [],
          faqMode: mode,
          fallbackKey,
        },
      },
      { status: 200, headers: NO_STORE_HEADERS },
    );
  }

  const db = await createClient();

  // Load fixed FAQ bundle separately (never passed to the AI model).
  const { data: faqData, error: faqError } = await db.rpc("get_policy_faqs", {
    locale_code: locale,
  });
  const { bundle, mode: faqMode } = getFaqBundle(
    locale,
    faqError ? undefined : faqData,
  );
  const initialNotice =
    faqError?.code === "PT429"
      ? bundle.fallbacks.limited
      : faqMode === "saved"
        ? bundle.fallbacks.offline
        : null;

  // Prefer deterministic answers for structured queries; invoke AI only where helpful.
  if (!scope.preferDeterministic) {
    const aiPayload = await tryRunAiAssistant(
      db,
      auth.data.role,
      scope.intent,
      parsed.data,
      bundle,
      faqMode,
      initialNotice,
    );
    if (aiPayload) {
      return NextResponse.json(
        { ok: true, data: aiPayload },
        { status: 200, headers: NO_STORE_HEADERS },
      );
    }
  }

  const fallback = await handleDeterministicAssistant(
    db,
    auth.data.role,
    parsed.data,
    bundle,
    faqMode,
    initialNotice,
  );

  return NextResponse.json(
    { ok: true, data: fallback },
    { status: 200, headers: NO_STORE_HEADERS },
  );
}
