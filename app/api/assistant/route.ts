import { NextResponse, type NextRequest } from "next/server";
import { tryRunAiAssistant } from "@/lib/assistant/agent";
import {
  assistantRequestSchema,
  buildOutOfScopeResponse,
  handleDeterministicAssistant,
} from "@/lib/assistant/deterministic";
import { getFaqBundle } from "@/lib/assistant/policy-faq";
import { checkAssistantRateLimit } from "@/lib/assistant/rate-limit";
import { evaluateAssistantScope } from "@/lib/assistant/scope";
import { requireActionProfile } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";

const NO_STORE_HEADERS = { "Cache-Control": "no-store, private" };
const MAX_BODY_BYTES = 4096;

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

  const rawText = await request.text();
  if (rawText.length > MAX_BODY_BYTES) {
    return NextResponse.json(
      {
        ok: false,
        error: {
          code: "VALIDATION_ERROR",
          message: "Request payload is too large.",
        },
      },
      { status: 422, headers: NO_STORE_HEADERS },
    );
  }

  let body: unknown;
  try {
    body = JSON.parse(rawText);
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

  // STRICT SCOPE GATE: evaluate intent BEFORE any database RPC or LLM call.
  const scope = evaluateAssistantScope(parsed.data.message);
  if (scope.decision === "OUT_OF_SCOPE") {
    return NextResponse.json(
      { ok: true, data: buildOutOfScopeResponse(parsed.data.locale) },
      { status: 200, headers: NO_STORE_HEADERS },
    );
  }

  // Disallowed in-domain action: return localized refusal with zero model/DB calls.
  if (scope.decision === "DISALLOWED_ACTION") {
    const { bundle, mode } = getFaqBundle(parsed.data.locale);
    return NextResponse.json(
      {
        ok: true,
        data: {
          mode: "DETERMINISTIC_FALLBACK",
          status: "SAFE_ABSTENTION",
          reply: bundle.fallbacks[scope.fallbackKey],
          toolsUsed: [],
          citations: [],
          faqSuggestions: [],
          faqMode: mode,
          fallbackKey: scope.fallbackKey,
        },
      },
      { status: 200, headers: NO_STORE_HEADERS },
    );
  }

  const db = await createClient();
  const locale = parsed.data.locale;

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
