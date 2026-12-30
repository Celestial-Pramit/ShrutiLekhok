import { NextResponse, type NextRequest } from "next/server";
import {
  runAgenticDeepSeekAssistant,
  tryRunAiAssistant,
} from "@/lib/assistant/agent";
import {
  assistantRequestSchema,
  buildOutOfScopeResponse,
  getClarifyFollowUps,
  handleDeterministicAssistant,
} from "@/lib/assistant/deterministic";
import { getFaqBundle } from "@/lib/assistant/policy-faq";
import { hasSensitiveData } from "@/lib/assistant/privacy";
import { checkAssistantRateLimit } from "@/lib/assistant/rate-limit";
import {
  evaluateAssistantScope,
  evaluateHardBlock,
} from "@/lib/assistant/scope";
import { requireActionProfile } from "@/lib/auth/session";
import { getServerEnv } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";

const NO_STORE_HEADERS = { "Cache-Control": "no-store, private" };
export const MAX_ASSISTANT_BODY_BYTES = 8192;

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
          message: "Request payload exceeds the 8192-byte UTF-8 limit.",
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
  const serverEnv = getServerEnv();
  const useDeepSeekAgent =
    serverEnv.AI_ENABLED &&
    serverEnv.AI_PROVIDER === "deepseek" &&
    Boolean(serverEnv.TOKEN_HARBOR_API_KEY);

  // Layer 1 fast local pre-guard (zero DB calls, zero LLM calls):
  // PII/tokens, prompt overrides, dangerous instructions, and imperative disallowed actions.
  if (hasSensitiveData(parsed.data.message)) {
    const { bundle, mode } = getFaqBundle(locale);
    return NextResponse.json(
      {
        ok: true,
        data: {
          mode: "DETERMINISTIC_FALLBACK",
          status: "SAFE_ABSTENTION",
          reply: bundle.fallbacks.privacy,
          toolsUsed: [],
          citations: [],
          faqSuggestions: [],
          faqMode: mode,
          fallbackKey: "privacy",
          modelInvoked: false,
        },
      },
      { status: 200, headers: NO_STORE_HEADERS },
    );
  }

  const hardBlock = evaluateHardBlock(parsed.data.message);
  if (hardBlock.blocked) {
    if (hardBlock.type === "OUT_OF_SCOPE") {
      return NextResponse.json(
        { ok: true, data: buildOutOfScopeResponse(locale) },
        { status: 200, headers: NO_STORE_HEADERS },
      );
    }
    const fallbackKey = hardBlock.fallbackKey ?? "action";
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
          modelInvoked: false,
        },
      },
      { status: 200, headers: NO_STORE_HEADERS },
    );
  }

  // When DeepSeek agentic mode is OFF, preserve strict deterministic keyword scope gate
  // (zero DB calls for OUT_OF_SCOPE / AMBIGUOUS / DISALLOWED_ACTION).
  const scope = evaluateAssistantScope(parsed.data.message);
  if (!useDeepSeekAgent) {
    if (scope.decision === "OUT_OF_SCOPE") {
      return NextResponse.json(
        { ok: true, data: buildOutOfScopeResponse(locale) },
        { status: 200, headers: NO_STORE_HEADERS },
      );
    }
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
            modelInvoked: false,
          },
        },
        { status: 200, headers: NO_STORE_HEADERS },
      );
    }
    if (scope.decision === "DISALLOWED_ACTION") {
      const { bundle, mode } = getFaqBundle(locale);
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
            modelInvoked: false,
          },
        },
        { status: 200, headers: NO_STORE_HEADERS },
      );
    }
  }

  const db = await createClient();

  // Load fixed FAQ bundle separately.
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

  // Primary Agentic Path: real multi-turn tool-calling DeepSeek agent (no brittle keyword gate).
  if (useDeepSeekAgent && serverEnv.TOKEN_HARBOR_API_KEY) {
    const agentPayload = await runAgenticDeepSeekAssistant({
      baseUrl: serverEnv.TOKEN_HARBOR_BASE_URL,
      apiKey: serverEnv.TOKEN_HARBOR_API_KEY,
      model: serverEnv.AI_MODEL,
      ctx: {
        db,
        role: auth.data.role,
        locale,
        selectedPlanId:
          auth.data.role === "STUDENT" ? parsed.data.planId : undefined,
        bundle,
      },
      input: parsed.data,
      initialNotice,
    });
    if (agentPayload) {
      return NextResponse.json(
        {
          ok: true,
          data: {
            ...agentPayload,
            faqMode,
            intent:
              agentPayload.status === "OUT_OF_SCOPE"
                ? undefined
                : scope.decision === "ALLOW"
                  ? scope.intent
                  : undefined,
          },
        },
        { status: 200, headers: NO_STORE_HEADERS },
      );
    }
  } else if (scope.decision === "ALLOW" && !scope.preferDeterministic) {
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

  // Deterministic fallback (offline, provider error, timeout, or AI_ENABLED=false).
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
