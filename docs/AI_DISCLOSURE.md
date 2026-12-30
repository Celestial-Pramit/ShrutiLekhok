# AI and third-party disclosure

ShrutiLekhok helps exam candidates coordinate with scribes. The team selected the problem, defined the journeys and is responsible for the implementation, testing and submission. OpenAI Codex assisted with design, authentication and integration code, SQL and migration work, synthetic fixtures, bilingual FAQ drafting and correction, tests, review and documentation. AI review does not establish human approval or official endorsement.

The database provides fixed bilingual FAQs (`bd-2025-12-10-v2`, 20 Bangla + 20 English unreviewed topics), a saved fallback and scoped read-only assistant tools. The backend supports configurable server-only AI providers with **no automatic cross-provider failover**: **DeepSeek** via **Token Harbor** (`AI_PROVIDER=deepseek`, default model `deepseek-v4.1-flash:free`, endpoint `https://tokenharbor.ai/v1/chat/completions`) and optional **Google Gemini** via Vercel AI SDK (`ai@7.1.23`, `@ai-sdk/google@4.0.150`, default model `gemini-2.5-flash`). `AI_ENABLED=false` remains default in production. Google Antigravity assisted with Next.js scaffolding, typed RPC integration, assistant scope/grounding/privacy controls, tests, and Vercel deployment. When AI is enabled, only approved `search_policy` passages (never unreviewed `get_policy_faqs` drafts) are sent externally, pre-model guards block emails, phone numbers, NID-length IDs, and auth tokens, and a final validator rejects invented URLs or section/schedule references. Keep messages, contact information, IDs and medical evidence out of prompts and logs. Do not advertise autonomous submission or government integration.

| Component | Contribution |
|---|---|
| Next.js, React, React DOM, TypeScript, Node.js | Application framework, rendering, language and runtime |
| Supabase Auth, PostgreSQL, btree_gist, @supabase/ssr, @supabase/supabase-js and Supabase CLI | Sessions, data, exclusion constraints, client access, migration and testing |
| React Hook Form, @hookform/resolvers, Zod | Forms and validation |
| Tailwind CSS, @tailwindcss/postcss, PostCSS, clsx, class-variance-authority, tailwind-merge, Lucide React | Styling, component variants and icons |
| ESLint, eslint-config-next, Vitest, Node and React type packages | Development and verification |
| GitHub, GitHub Actions | Source history and automated checks |
| Temporary local tools | Embedded PostgreSQL 17, node-postgres and Poppler for concurrency and policy inspection. No runtime dependency. |
| [Ministry policy via Dhaka Board](https://dhakaeducationboard.gov.bd/data/20251222104111802906.pdf) | Bengali policy, education limits and original Schedule 2. English explanations are unofficial. |
| [National district directory](https://bangladesh.gov.bd/views/district-list/) | District names. Application codes and demonstration bands are synthetic or locally assigned. |

Cross-check package-lock.json in the submitted commit for exact versions and transitive dependencies. Before submission reconcile all teammates’ AI tools, hosting provider, assets, maps, fonts, UI kit components, datasets and licences. Publish the consolidated disclosure in README and live /docs. This inventory covers the reviewed database branch and named backend preview.
