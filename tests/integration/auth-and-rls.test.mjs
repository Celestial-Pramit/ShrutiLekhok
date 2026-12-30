import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

/**
 * Live Supabase integration smoke check.
 * Run with: npm run test:integration
 *
 * Reads .env.local (if present) without printing secrets.
 * Optionally tests authenticated session + role isolation if TEST_USER_EMAIL /
 * TEST_USER_PASSWORD are supplied in the environment.
 */
function loadEnvLocal() {
  const envPath = path.resolve(process.cwd(), ".env.local");
  if (!fs.existsSync(envPath)) return;
  for (const rawLine of fs.readFileSync(envPath, "utf8").split("\n")) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const eq = line.indexOf("=");
    if (eq === -1) continue;
    const key = line.slice(0, eq).trim();
    const value = line.slice(eq + 1).trim();
    if (!process.env[key]) process.env[key] = value;
  }
}

async function run() {
  loadEnvLocal();
  const baseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const pubKey =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!baseUrl || !pubKey) {
    console.log("SKIP: Supabase env vars not set.");
    return;
  }

  // 1. Auth health
  const healthRes = await fetch(`${baseUrl}/auth/v1/health`, {
    headers: { apikey: pubKey },
  });
  assert.equal(healthRes.status, 200, "Supabase Auth health must return 200");
  console.log("PASS: Auth health HTTP 200");

  // 2. Public aggregate RPC works as anon
  const bandsRes = await fetch(`${baseUrl}/rest/v1/rpc/district_bands`, {
    method: "POST",
    headers: { apikey: pubKey, "Content-Type": "application/json" },
    body: "{}",
  });
  assert.equal(bandsRes.status, 200, "district_bands RPC must return 200");
  const bands = await bandsRes.json();
  assert.ok(Array.isArray(bands), "district_bands must return an array");
  console.log(`PASS: district_bands RPC returned ${bands.length} rows`);

  // 3. Anon cannot read public.profiles
  const profilesRes = await fetch(`${baseUrl}/rest/v1/profiles?select=id`, {
    headers: { apikey: pubKey },
  });
  assert.ok(
    profilesRes.status === 401 || profilesRes.status === 403,
    `Anon profiles access must be denied, got ${profilesRes.status}`,
  );
  console.log(`PASS: Anon public.profiles denied (HTTP ${profilesRes.status})`);

  // 4. Anon cannot call authenticated-only RPCs
  const contactRes = await fetch(`${baseUrl}/rest/v1/rpc/reveal_contact`, {
    method: "POST",
    headers: { apikey: pubKey, "Content-Type": "application/json" },
    body: JSON.stringify({ nomination: "11111111-1111-4111-8111-111111111111" }),
  });
  assert.ok(
    contactRes.status === 401 || contactRes.status === 403,
    `Anon reveal_contact must be denied, got ${contactRes.status}`,
  );
  console.log(`PASS: Anon reveal_contact denied (HTTP ${contactRes.status})`);

  // 5. Optional authenticated check when test credentials are provided
  const testEmail = process.env.TEST_USER_EMAIL;
  const testPassword = process.env.TEST_USER_PASSWORD;
  if (testEmail && testPassword) {
    const signInRes = await fetch(
      `${baseUrl}/auth/v1/token?grant_type=password`,
      {
        method: "POST",
        headers: { apikey: pubKey, "Content-Type": "application/json" },
        body: JSON.stringify({ email: testEmail, password: testPassword }),
      },
    );
    assert.equal(signInRes.status, 200, "Test user sign-in must succeed");
    const session = await signInRes.json();
    assert.ok(session.access_token, "Expected access_token");

    const ownProfileRes = await fetch(
      `${baseUrl}/rest/v1/profiles?select=id,display_name,role,account_status`,
      {
        headers: {
          apikey: pubKey,
          Authorization: `Bearer ${session.access_token}`,
        },
      },
    );
    assert.equal(ownProfileRes.status, 200, "Own profile read must return 200");
    const rows = await ownProfileRes.json();
    assert.equal(rows.length, 1, "RLS must restrict profiles to caller's own row");
    console.log(`PASS: Authenticated RLS returned own profile (role=${rows[0].role})`);
  } else {
    console.log(
      "INFO: Skipping authenticated login check (set TEST_USER_EMAIL & TEST_USER_PASSWORD once demo users are seeded).",
    );
  }
}

run().catch((err) => {
  console.error("FAIL:", err.message);
  process.exit(1);
});
