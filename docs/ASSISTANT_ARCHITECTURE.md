# ShrutiLekhok Assistant Architecture

**Slogan:** *Every Voice Deserves to Be Written.*

The ShrutiLekhok assistant is a lightweight, strictly domain-restricted bilingual (Bangla/English/Banglish) helper. It is **not** a general-purpose chatbot or autonomous agent.

## Request Pipeline

```text
Authenticated browser / client
  -> POST /api/assistant (4096-byte UTF-8 cap, rate limit, Zod schema)
  -> Scope validation (lib/assistant/scope.ts — 12 allowlisted intents + AMBIGUOUS)
  -> Privacy validation (lib/assistant/privacy.ts — PII/token/NID block)
  -> Approved evidence retrieval (session-scoped Supabase RPCs / verified platform guides)
  -> Optional constrained DeepSeek (Token Harbor) or optional Gemini (no auto failover)
  -> Post-model grounding guard (lib/assistant/grounding-guard.ts — URLs, §N(sub), Schedule N, EN/BN numbers)
  -> Server-side citation attachment (never model-invented URLs or sections)
  -> Safe localized response (ANSWER / SAFE_ABSTENTION / OUT_OF_SCOPE)
```

## Five Approved Knowledge Sources

1. Official Bangladesh scribe policy (2025 PDF + Schedule 2, pages 6–8).
2. Approved government and education board notices (`public.search_policy`, human-reviewed only; `LIMIT 5` per query).
3. ShrutiLekhok supplied FAQ knowledge base (`bd-2025-12-10-v2`, **0/40 human-reviewed** — displayed separately via `get_policy_faqs` / saved bundle, **never** sent to any model).
4. Verified ShrutiLekhok application documentation (`lib/assistant/platform-guides.ts`, 8 EN/BN workflow guides).
5. Authenticated student's own permitted exam-plan data (`get_my_next_steps`, `get_match_availability_summary`).

## Provider Configuration (Server-Only)

| Variable | Default | Purpose |
|---|---|---|
| `AI_ENABLED` | `false` | Enables optional external model generation |
| `AI_PROVIDER` | `deepseek` | Selects `"deepseek"` (Token Harbor) or `"gemini"` — **no cross-provider failover** |
| `AI_MODEL` | `deepseek-v4.1-flash:free` | Confirmed Token Harbor model identifier (Gemini default: `gemini-2.5-flash`) |
| `TOKEN_HARBOR_BASE_URL` | `https://tokenharbor.ai/v1` | OpenAI-compatible Token Harbor endpoint |
| `TOKEN_HARBOR_API_KEY` | *(required for live DeepSeek)* | Server-only secret (`.env.local` and `test.env` are gitignored) |
| `GOOGLE_GENERATIVE_AI_API_KEY` | *(optional)* | Used only when `AI_PROVIDER=gemini` |

## Key Safety Controls

- **Zero-cost refusal:** `OUT_OF_SCOPE`, `AMBIGUOUS`, `DISALLOWED_ACTION`, and PII-containing inputs return immediately with **zero** database RPCs and **zero** LLM calls.
- **No eligibility state leakage:** `candidateLevel`/`scribeEducationLevel` are sent only on explicit **Check eligibility** clicks, cleared on **Clear**, and executed on the server only when `scope.intent === "ELIGIBILITY"`.
- **Unified post-model grounding guard:** Both DeepSeek and optional Gemini branches run `validateGeneratedAnswer()` against the exact retrieved approved passages — rejecting invented URLs, fabricated sections or sub-clauses (`§N(sub)`, `ধারা N(sub)`), fabricated schedules, and ungrounded EN/BN numbers (with `issue_date` excluded from the standalone numeric pool).
- **Bounded requests:** Authenticated `requireActionProfile()`, sliding-window rate limiter (`20 req/min/instance`) complementing global PostgreSQL throttles (`PT429`), UTF-8 **4096-byte** streaming body cap (`413`), 15 s timeout, and `max_tokens: 450`.
- **No secrets or PII to providers:** Emails, phone numbers, NID-length IDs, and auth tokens are blocked before any external call.
