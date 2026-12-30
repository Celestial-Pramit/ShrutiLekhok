# ShrutiLekhok Assistant Architecture

**Slogan:** *Every Voice Deserves to Be Written.*

The ShrutiLekhok assistant is a **real, lightweight, read-only tool-calling Agentic AI MVP** powered by **DeepSeek via Token Harbor** (`deepseek-v4.1-flash:free`, native OpenAI-format `tools` / `tool_calls`), with an optional Google Gemini provider (`no automatic cross-provider failover`) and a deterministic fallback whenever AI is disabled or unavailable.

## Request Pipeline

```text
Authenticated browser (/assistant — EN/BN toggle, bounded 6-turn history, tool chips)
  -> POST /api/assistant (Auth 401, sliding-window rate limit, 8192-byte UTF-8 cap, Zod)
  -> Layer 1 Fast Local Pre-Guard (0 LLM calls, 0 DB calls):
       PII/NID/phone/email/token block + prompt override + dangerous + imperative write/privacy demands
       (preserves informational questions like "how do I invite?" or "is my phone shown?")
  -> Bounded Prefetch (counts toward 8-call tool budget, seeds duplicate-call set, ≤4KB):
       search_policy (first-look) + get_my_plan_and_steps (if STUDENT with selectedPlanId)
  -> Bounded DeepSeek Agent Loop (max 4 rounds · max 8 tool calls · 25s turn deadline · 1× 503/empty/length retry):
       Final round omits tools to force grounded synthesis
  -> 7 Strict Read-Only Tools (Zod .strict(), readOnly: true, 2KB cap, duplicate-call blocking)
  -> Output Sanitizer & Post-Model Grounding Check:
       Strip <think> / <DSML> tags, catch REFUSE_OUT_OF_SCOPE sentinel,
       validate URLs, §N(sub), Schedule N, and BN-normalized numbers against CURRENT-TURN tool evidence only
  -> Grounded Reply + Mode Badge + Tool Chips + Honest Draft Policy Badge
```

## Seven Allowlisted Read-Only Tools (`lib/assistant/agent-tools.ts`)

| Tool | Source / Auth Scope | Purpose |
|---|---|---|
| `search_policy` | `public.search_policy()` first; falls back while `0/40` to audited `bd-2025-12-10-v2` + verified PDF notes (`§6`, `§13`, `§14`) tagged `DRAFT_PENDING_HUMAN_REVIEW` | Searches official policy rules, attachments, duties, honorarium, and 7-working-day grievance redressal. |
| `check_academic_limit` | Supabase RPC `public.check_academic_limit` | Deterministic Schedule 1 ceiling check (`WITHIN` / `EXCEEDS` / `UNKNOWN`). |
| `calculate_extra_time` | Pure server-side TypeScript math (`§9(1)`) | Exact proportional extra time (`1/4`, `15 min/60-min hr`, `10 min` floor; e.g., `50m → 12.5m`, `35m → 10m`). |
| `get_my_plan_and_steps` | Supabase RPC `public.get_my_next_steps` (`STUDENT` + pinned `selectedPlanId` only) | Reads active plan summary, pending checklist items, and 7-day urgency flag (IDs/PII stripped). |
| `get_match_availability` | Supabase RPC `public.get_match_availability_summary` (`STUDENT` + pinned `selectedPlanId` only) | Eligible verified scribe count for `PRIMARY` or `BACKUP` slot. |
| `get_platform_guide` | Verified ShrutiLekhok workflow docs (`platform-guides.ts`) | Explains workflows, routes, privacy/WhatsApp consent rules, impact cards, and admin moderation. |
| `get_district_band` | Supabase RPC `public.district_bands()` (public aggregate) | Looks up privacy-suppressed 14-day district bands (supports EN/BN & legacy spellings like `Chittagong`, `Comilla`). |

## Hard Guarantees vs. Model-Led Behavior

| Layer | Enforced By | Type |
|---|---|---|
| Auth, role & tenant isolation | `requireActionProfile()` + session-scoped Supabase client + server-pinned `selectedPlanId` | **Hard (code/DB)** |
| Input minimization & secret blocking | `privacy.ts` + `evaluateHardBlock()` (0 LLM calls) + server-side history re-sanitization | **Hard (code)** |
| Zero write actions / side effects | Tool registry enforces `readOnly: true` + Zod `.strict()` schemas + duplicate blocking | **Hard (code)** |
| Deterministic eligibility & extra-time math | `check_academic_limit` RPC + `calculate_extra_time` TS fn | **Hard (code/DB)** |
| Output safety & grounding | Strip `<think>`/`<DSML>`, `validateAgainstEvidence()` on current-turn tool evidence (never `history`) | **Hard (code)** |
| Natural EN/BN/Banglish & off-topic redirection | DeepSeek system prompt + `REFUSE_OUT_OF_SCOPE` sentinel | **Model-led (soft)** |

## Honest Policy Status

- While `bd-2025-12-10-v2` remains **0/40 human-reviewed**, `public.search_policy()` returns `[]` and `search_policy` reads the audited reference bundle explicitly flagged `DRAFT_PENDING_HUMAN_REVIEW` — surfaced in both the reply notice and the UI badge (**`Draft Reference · Review pending`**).
- Once authorized human reviewers execute `supabase/manual/20261231043000_approve_policy_v2.sql`, `search_policy` automatically promotes to `HUMAN_REVIEWED` passages with zero code changes.
