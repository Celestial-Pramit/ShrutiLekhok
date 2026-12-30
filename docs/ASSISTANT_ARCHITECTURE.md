# ShrutiLekhok Assistant Architecture

**Slogan:** *Every Voice Deserves to Be Written.*

The ShrutiLekhok assistant is a lightweight, strictly domain-restricted bilingual (Bangla/English/Banglish) helper. It is **not** a general-purpose chatbot or autonomous agent.

## Request Pipeline

```text
Scope validation (lib/assistant/scope.ts)
  -> Privacy validation (lib/assistant/privacy.ts)
  -> Intent selection (12 allowlisted intents + AMBIGUOUS clarification)
  -> Approved evidence retrieval (session-scoped Supabase RPCs / verified platform guides)
  -> Optional constrained DeepSeek generation (Token Harbor) or optional Gemini
  -> Server-side citation attachment (never model-invented URLs or sections)
  -> Safe localized response (ANSWER / SAFE_ABSTENTION / OUT_OF_SCOPE)
```

## Five Approved Knowledge Sources
1. Official Bangladesh scribe policy (2025 PDF + Schedule 2, pages 6–8).
2. Approved government and education board notices (`search_policy`, human-reviewed only).
3. ShrutiLekhok supplied FAQ knowledge base (`bd-2025-12-10-v2`, **0/40 human-reviewed** — displayed separately, **never** sent to any model).
4. Verified ShrutiLekhok application documentation (`lib/assistant/platform-guides.ts`).
5. Authenticated student's own permitted exam-plan data (`get_my_next_steps`, `get_match_availability_summary`).

## Provider Configuration (Server-Only)

| Variable | Default | Purpose |
|---|---|---|
| `AI_ENABLED` | `false` | Enables optional external model generation |
| `AI_PROVIDER` | `deepseek` | Selects `"deepseek"` (Token Harbor) or `"gemini"` — **no cross-provider failover** |
| `AI_MODEL` | `deepseek-v4.1-flash:free` | Confirmed Token Harbor model identifier |
| `TOKEN_HARBOR_BASE_URL` | `https://tokenharbor.ai/v1` | OpenAI-compatible Token Harbor endpoint |
| `TOKEN_HARBOR_API_KEY` | *(required for live DeepSeek)* | Server-only secret (`test.env` and `.env.local` are gitignored) |
| `GOOGLE_GENERATIVE_AI_API_KEY` | *(optional)* | Used only when `AI_PROVIDER=gemini` |

## Key Safety Controls
- **Zero-cost refusal:** `OUT_OF_SCOPE`, `AMBIGUOUS`, `DISALLOWED_ACTION`, and PII-containing inputs return immediately with **zero** database RPCs and **zero** LLM calls.
- **No eligibility state leakage:** `candidateLevel`/`scribeEducationLevel` are sent only on explicit **Check eligibility** clicks, cleared on **Clear**, and executed on the server only when `scope.intent === "ELIGIBILITY"`.
- **Bounded requests:** Authenticated `requireActionProfile()`, sliding-window rate limiter (`20 req/min/instance`) complementing global PostgreSQL throttles (`PT429`), UTF-8 **4096-byte** streaming body cap (`413`), 15 s timeout, and `max_tokens: 450`.
- **No secrets or PII to providers:** Emails, phone numbers, NID-length IDs, and auth tokens are blocked before any external call.
