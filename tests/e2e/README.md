# ShrutiLekhok E2E Verification Suite

## 1. Zero-Dependency Public & Security Smoke (`public-smoke.mjs`)

Runs against any deployed URL or local `npm run start` instance using built-in Node 20+ `fetch`. Verifies:
- All 7 public routes (`/`, `/auth/sign-in`, `/auth/sign-up`, `/policy`, `/heatmap`, `/privacy`, `/docs`) return HTTP `200`, include skip-to-content link, `<main>`, and valid HTML landmarks.
- Custom 404 route returns HTTP `404`.
- `/api/health` returns `ok: true` with `no-store, private` cache headers and `commitSha` metadata.
- `/api/heatmap` returns `64` privacy-suppressed district rows.
- Anonymous `POST /api/assistant` returns HTTP `401` with `Cache-Control: no-store, private`.
- Protected routes (`/student`, `/scribe`, `/assistant`, `/admin/verification`, `/admin/reports`, `/admin/audit`) never publicly cache (`private`/`no-store`) and redirect/gate anonymous visitors to `/auth/sign-in`.

```powershell
node tests/e2e/public-smoke.mjs https://shrutilekhok.vercel.app
# Or against local production server:
node tests/e2e/public-smoke.mjs http://127.0.0.1:3000
```

## 2. Full 5-Role Authenticated Browser Journeys (Playwright)

Requires isolated synthetic demo credentials supplied via **private environment variables** (never committed to Git):

```text
SL_BASE_URL=https://shrutilekhok.vercel.app
SL_STUDENT_EMAIL=...       SL_STUDENT_PASSWORD=...
SL_STUDENT2_EMAIL=...      SL_STUDENT2_PASSWORD=...
SL_SCRIBE_EMAIL=...        SL_SCRIBE_PASSWORD=...
SL_BACKUP_EMAIL=...        SL_BACKUP_PASSWORD=...
SL_ADMIN_EMAIL=...         SL_ADMIN_PASSWORD=...
```

Install Playwright locally outside `package-lock.json` when running full interactive multi-context browser verification:

```powershell
npx playwright test --help
```

### Mandatory Role Matrix
1. **Student:** create plan → invalid date/overlap rejection → schedule confirm → discover eligible scribes → invite primary + backup → verify contact hidden pre-confirm → accept/confirm → reveal contact → WhatsApp synthetic guard → message → submission/milestone/checklist/timeline reopen+reconfirm → authority decision + correction → reject primary & approve backup → replacement → outcome → reload persistence → sign out.
2. **Student2:** independent plan ownership, denied foreign plan/conversation/contact reveal/admin routes.
3. **Scribe:** profile update, availability windows, accept/decline, double-booking prevention, messaging, synthetic report, block/unblock persistence, impact card, PNG export (no PII), EN/BN toggle.
4. **Backup:** receive/accept independent backup invitation, verify non-conflict and approval separation.
5. **Admin:** isolated synthetic new scribe registration (`NEEDS_MORE_INFO` → resubmit → `VERIFIED` → discovery) and synthetic report moderation + audit trail inspection.

### Viewport & Accessibility Matrix
Verify across `360×800`, `390×844`, `768×1024`, `1366×768`, and `1440×900` with keyboard-only navigation, visible focus, skip link, Bangla glyph rendering, 200% zoom, `prefers-reduced-motion`, and heatmap table alternative.
