import assert from "node:assert/strict";

/**
 * Repeatable zero-dependency public route, security-header, and auth-gate smoke test.
 * Usage: node tests/e2e/public-smoke.mjs [baseUrl]
 */
const BASE_URL = (
  process.argv[2] ||
  process.env.SL_BASE_URL ||
  "https://shrutilekhok.vercel.app"
).replace(/\/+$/, "");

const PUBLIC_ROUTES = [
  "/",
  "/auth/sign-in",
  "/auth/sign-up",
  "/policy",
  "/heatmap",
  "/privacy",
  "/docs",
];

const PROTECTED_ROUTES = [
  "/student",
  "/scribe",
  "/assistant",
  "/admin/verification",
  "/admin/reports",
  "/admin/audit",
];

async function run() {
  console.log(`ShrutiLekhok E2E public smoke -> ${BASE_URL}`);
  let passed = 0;

  // 1. Public HTML routes + basic accessibility landmarks
  for (const route of PUBLIC_ROUTES) {
    const res = await fetch(`${BASE_URL}${route}`, { redirect: "manual" });
    assert.equal(res.status, 200, `${route}: expected HTTP 200, got ${res.status}`);
    const html = await res.text();
    assert.match(html, /Skip to main content/i, `${route}: missing skip-to-content link`);
    assert.match(html, /id="main-content"/i, `${route}: missing #main-content landmark`);
    assert.match(html, /<h1[\s>]/i, `${route}: missing <h1> heading`);
    passed++;
    console.log(`PASS | GET ${route} -> 200 (skip link, #main-content, h1)`);
  }

  // 2. Custom 404 route
  const notFoundRes = await fetch(`${BASE_URL}/nonexistent-e2e-route-check`, {
    redirect: "manual",
  });
  assert.equal(
    notFoundRes.status,
    404,
    `/nonexistent-e2e-route-check: expected 404, got ${notFoundRes.status}`,
  );
  passed++;
  console.log("PASS | GET /nonexistent-e2e-route-check -> 404");

  // 3. Health API
  const healthRes = await fetch(`${BASE_URL}/api/health`);
  assert.equal(healthRes.status, 200, `/api/health: expected 200, got ${healthRes.status}`);
  const healthJson = await healthRes.json();
  assert.equal(healthJson.ok, true, "/api/health: ok must be true");
  assert.equal(healthJson.service, "shrutilekhok");
  passed++;
  console.log(`PASS | GET /api/health -> 200 (commitSha=${healthJson.commitSha ?? "n/a"})`);

  // 4. Heatmap API (64 privacy-suppressed districts)
  const heatmapRes = await fetch(`${BASE_URL}/api/heatmap`);
  assert.equal(heatmapRes.status, 200, `/api/heatmap: expected 200, got ${heatmapRes.status}`);
  const heatmapJson = await heatmapRes.json();
  assert.equal(heatmapJson.ok, true, "/api/heatmap: ok must be true");
  assert.equal(heatmapJson.data.length, 64, "/api/heatmap: expected 64 districts");
  passed++;
  console.log("PASS | GET /api/heatmap -> 200 (64 districts)");

  // 5. Unauthenticated POST /api/assistant must return 401 with no-store
  const assistantRes = await fetch(`${BASE_URL}/api/assistant`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message: "SSC", locale: "en" }),
  });
  assert.equal(
    assistantRes.status,
    401,
    `POST /api/assistant (anon): expected 401, got ${assistantRes.status}`,
  );
  const assistantCc = assistantRes.headers.get("cache-control") ?? "";
  assert.match(assistantCc, /no-store/i, "POST /api/assistant must set no-store");
  passed++;
  console.log(`PASS | POST /api/assistant (anon) -> 401 (Cache-Control: ${assistantCc})`);

  // 6. Protected routes must not be publicly cached and must redirect/gate anon users
  for (const route of PROTECTED_ROUTES) {
    const res = await fetch(`${BASE_URL}${route}`, { redirect: "manual" });
    const cc = res.headers.get("cache-control") ?? "";
    assert.match(cc, /private|no-store/i, `${route}: expected private/no-store cache-control, got "${cc}"`);
    if (res.status >= 300 && res.status < 400) {
      const loc = res.headers.get("location") ?? "";
      assert.match(loc, /sign-in/i, `${route}: redirect should target sign-in, got "${loc}"`);
    } else {
      assert.equal(res.status, 200, `${route}: unexpected status ${res.status}`);
      const html = await res.text();
      assert.match(
        html,
        /NEXT_REDIRECT|sign-in/i,
        `${route}: anon 200 response must gate via NEXT_REDIRECT/sign-in`,
      );
    }
    passed++;
    console.log(`PASS | GET ${route} (anon) -> ${res.status} gated (CC: ${cc})`);
  }

  console.log(`--- SUMMARY: ${passed} checks passed ---`);
}

run().catch((err) => {
  console.error("E2E SMOKE FAIL:", err.message);
  process.exit(1);
});
