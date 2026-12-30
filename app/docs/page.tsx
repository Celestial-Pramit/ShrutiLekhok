import type { Metadata } from "next";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { OFFICIAL_RESOURCES } from "@/config/official-resources";

export const metadata: Metadata = {
  title: "Documentation — ShrutiLekhok",
  description:
    "Project overview, SDG 10 alignment, architecture, demo access, AI disclosures, security guarantees, and known limitations for ShrutiLekhok.",
};

const USER_JOURNEYS = [
  {
    role: "Student",
    steps: [
      "Sign in and create an exam plan with candidate level, exam dates, and sessions.",
      "Discover eligible, platform-verified scribes matching qualification ceilings.",
      "Send private invitations for Primary and optional Backup slots.",
      "Confirm accepted scribes to unlock pair-scoped WhatsApp contact reveal.",
      "Manage the preparation timeline and record authority decisions (Student-reported).",
    ],
  },
  {
    role: "Scribe",
    steps: [
      "Sign in, complete education/district profile, and manage availability windows.",
      "Receive private invitations scoped strictly to your account.",
      "Accept or decline independently; double-bookings are blocked by database constraints.",
      "Coordinate with confirmed students and view self-reported impact badges.",
    ],
  },
  {
    role: "Administrator",
    steps: [
      "Review pending scribe verification submissions and record decisions.",
      "Review abuse reports and apply moderation actions when needed.",
      "Inspect immutable audit history of security-sensitive actions.",
    ],
  },
];

const TECH_STACK = [
  {
    layer: "Frontend & Framework",
    items:
      "Next.js 16.5.3 (App Router, Turbopack), React 19, TypeScript 5.9, Tailwind CSS v4, Lucide React",
  },
  {
    layer: "Typography",
    items: "Inter, Plus Jakarta Sans, and Noto Sans Bengali via next/font/google",
  },
  {
    layer: "Auth & Database",
    items:
      "Supabase Auth, PostgreSQL with RLS, btree_gist exclusion constraints, @supabase/ssr",
  },
  {
    layer: "Validation & Forms",
    items: "React Hook Form, @hookform/resolvers, Zod",
  },
  {
    layer: "AI Assistant",
    items:
      "DeepSeek via Token Harbor (AI_PROVIDER=deepseek, AI_ENABLED=false default) and optional Google Gemini via Vercel AI SDK (no automatic cross-provider failover)",
  },
  {
    layer: "Hosting & Verification",
    items:
      "Vercel, GitHub Actions, ESLint, TypeScript strict check, Vitest (332 tests / 12 suites), Supabase RLS smoke tests",
  },
];

const DEMO_ROLES = [
  {
    role: "Student (Primary Demo)",
    account: "sl-student@example.com (synthetic)",
    access: "Exam plan creation, discovery, invitations, confirmation, timeline & messaging",
  },
  {
    role: "Student 2 (Isolation & Discovery)",
    account: "sl-student2@example.com (synthetic)",
    access: "Independent HSC discovery plan and cross-student access-denial checks",
  },
  {
    role: "Scribe (Primary)",
    account: "sl-scribe@example.com (synthetic)",
    access: "Verified profile, availability, invitation response, messaging & impact card",
  },
  {
    role: "Scribe (Backup)",
    account: "sl-backup@example.com (synthetic)",
    access: "Independent backup invitation, non-conflicting availability & approval separation",
  },
  {
    role: "Administrator",
    account: "sl-admin@example.com (synthetic)",
    access: "Platform scribe verification queue, moderation reports & immutable audit log",
  },
];

export default function DocsPage() {
  return (
    <div className="min-w-0 space-y-8 [overflow-wrap:anywhere] [&_section>*]:min-w-0">
      <header className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <Badge>Public Documentation</Badge>
          <Badge variant="outline">SEU CS SPARK 2026 · Domain B</Badge>
          <Badge variant="outline">SDG 10 · Target 10.2</Badge>
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          ShrutiLekhok Documentation
        </h1>
        <p className="max-w-3xl text-base text-muted-foreground">
          <strong>Every Voice Deserves to Be Written.</strong> ShrutiLekhok is a
          policy-aware scribe coordination and exam preparation workspace built
          for public and class examinations in Bangladesh. It helps eligible
          candidates connect privately with verified scribes, track preparation
          milestones, and understand official rules without claiming authority
          integration.
        </p>
        <div className="flex flex-wrap gap-3 pt-1">
          <Link
            href="/policy"
            className="inline-flex h-9 items-center justify-center rounded-md bg-primary px-3.5 text-sm font-medium text-primary-foreground hover:bg-primary/90"
          >
            Official Policy Center
          </Link>
          <Link
            href="/heatmap"
            className="inline-flex h-9 items-center justify-center rounded-md border border-border bg-card px-3.5 text-sm font-medium text-foreground hover:bg-muted"
          >
            District Heatmap
          </Link>
          <Link
            href="/privacy"
            className="inline-flex h-9 items-center justify-center rounded-md border border-border bg-card px-3.5 text-sm font-medium text-foreground hover:bg-muted"
          >
            Privacy &amp; Safeguarding
          </Link>
          <a
            href="https://github.com/Celestial-Pramit/ShrutiLekhok"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-9 items-center justify-center rounded-md border border-border bg-card px-3.5 text-sm font-medium text-foreground hover:bg-muted"
          >
            GitHub Repository ↗
          </a>
          <a
            href={OFFICIAL_RESOURCES.officialPdfUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-9 items-center justify-center rounded-md border border-border bg-card px-3.5 text-sm font-medium text-foreground hover:bg-muted"
          >
            Official Policy PDF ↗
          </a>
        </div>
      </header>

      <section className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Problem Statement</CardTitle>
            <CardDescription>
              Why scribe coordination remains an access barrier in Bangladesh.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2 text-sm text-muted-foreground">
            <p>
              Students with visual impairments or physical disabilities who need
              a scribe for public and class examinations often rely on informal
              word-of-mouth searches. Eligibility ceilings differ by exam level,
              timelines are tight, and unverified outreach exposes personal
              contact details prematurely.
            </p>
            <p>
              ShrutiLekhok reduces this friction through private invitations,
              server-enforced qualification checks, conflict-free scheduling,
              and plain-language bilingual policy guidance.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>SDG 10 Alignment</CardTitle>
            <CardDescription>
              Reduced Inequalities — Target 10.2 (social and educational inclusion).
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2 text-sm text-muted-foreground">
            <p>
              By making examination assistance easier to discover, coordinate,
              and prepare for—while surfacing regional supply/demand gaps across
              all 64 districts via privacy-suppressed bands—ShrutiLekhok
              supports inclusive participation in education irrespective of
              disability or location.
            </p>
            <p>
              The platform is strictly a coordination tool. Formal approvals and
              accommodation decisions are made independently by the relevant
              examination authorities.
            </p>
          </CardContent>
        </Card>
      </section>

      <section className="space-y-4">
        <h2 className="text-xl font-semibold text-foreground">
          Judge Demo Access (Isolated Synthetic Accounts)
        </h2>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Role Accounts for Evaluation</CardTitle>
            <CardDescription>
              Passwords are never committed to Git. Active demo passwords are
              provided in the official SEU CS SPARK 2026 submission portal. These
              accounts are isolated synthetic fixtures—never Supabase owner
              credentials or real user data.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-y border-border bg-muted/60 text-foreground">
                  <tr>
                    <th className="px-4 py-2.5 font-medium">Role</th>
                    <th className="px-4 py-2.5 font-medium">Demo Identity</th>
                    <th className="px-4 py-2.5 font-medium">Primary Scope</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border text-muted-foreground">
                  {DEMO_ROLES.map((entry) => (
                    <tr key={entry.role}>
                      <td className="whitespace-nowrap px-4 py-2.5 font-medium text-foreground">
                        {entry.role}
                      </td>
                      <td className="px-4 py-2.5 font-mono text-xs text-foreground">
                        {entry.account}
                      </td>
                      <td className="px-4 py-2.5">{entry.access}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </section>

      <section className="space-y-4">
        <h2 className="text-xl font-semibold text-foreground">
          System Architecture &amp; Security Boundaries
        </h2>
        <div className="grid gap-4 md:grid-cols-3">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Database &amp; RLS</CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">
              Private domain tables sit in the <code>private</code> schema with
              no direct client access. All 30 tables enforce RLS, and reads and
              mutations go through 57 scoped <code>public.*</code> PostgreSQL
              RPCs with role checks, per-account throttles, and{" "}
              <code>btree_gist</code> exclusion constraints preventing scribe
              double-bookings.
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Public Aggregate Data</CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">
              Anonymous callers can only execute{" "}
              <code>public.district_bands()</code>, returning published,
              privacy-suppressed 14-day district bands. Profiles, invitations,
              messages, and contact reveal RPCs require authenticated role
              checks.
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Scoped AI Assistant</CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">
              Pre-model guards reject out-of-scope queries and block emails,
              phone numbers, NID-length IDs, and tokens. Only human-approved{" "}
              <code>search_policy</code> passages are sent externally, and both
              DeepSeek and optional Gemini branches enforce post-model grounding
              checks against invented URLs, sub-clauses, and numbers.
            </CardContent>
          </Card>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-xl font-semibold text-foreground">User Journeys</h2>
        <div className="grid gap-4 md:grid-cols-3">
          {USER_JOURNEYS.map((journey) => (
            <Card key={journey.role}>
              <CardHeader>
                <CardTitle className="text-base">{journey.role}</CardTitle>
              </CardHeader>
              <CardContent>
                <ol className="list-decimal space-y-1.5 pl-4 text-sm text-muted-foreground">
                  {journey.steps.map((step) => (
                    <li key={step}>{step}</li>
                  ))}
                </ol>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-xl font-semibold text-foreground">
          Technology Stack
        </h2>
        <div className="overflow-x-auto rounded-lg border border-border bg-card">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border bg-muted/60 text-foreground">
              <tr>
                <th className="px-4 py-3 font-medium">Layer</th>
                <th className="px-4 py-3 font-medium">Technologies</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border text-muted-foreground">
              {TECH_STACK.map((row) => (
                <tr key={row.layer}>
                  <td className="whitespace-nowrap px-4 py-3 font-medium text-foreground">
                    {row.layer}
                  </td>
                  <td className="px-4 py-3">{row.items}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>AI &amp; Third-Party Disclosure</CardTitle>
            <CardDescription>
              Full disclosure lives in <code>docs/AI_DISCLOSURE.md</code> and{" "}
              <code>docs/ASSISTANT_EVALUATION.md</code>.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2 text-sm text-muted-foreground">
            <p>
              The backend supports configurable server-only AI providers with{" "}
              <strong>no automatic cross-provider failover</strong>:
            </p>
            <ul className="list-disc space-y-1 pl-4">
              <li>
                <strong>DeepSeek via Token Harbor</strong> (
                <code>AI_PROVIDER=deepseek</code>, default model{" "}
                <code>deepseek-v4.1-flash:free</code>).
              </li>
              <li>
                <strong>Optional Google Gemini</strong> via Vercel AI SDK (
                <code>gemini-2.5-flash</code>).
              </li>
              <li>
                <code>AI_ENABLED=false</code> remains the safe default until
                reviewers approve policy passages.
              </li>
            </ul>
            <p>
              Development used AI coding assistants (OpenAI Codex and Google
              Antigravity) for scaffolding, SQL/RLS design, test suites, policy
              scan comparison, and documentation. AI review does not constitute
              official or human approval.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Local Setup &amp; Verification</CardTitle>
            <CardDescription>
              Requires Node.js 20.9+ and a configured Supabase project.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-muted-foreground">
            <pre className="max-w-full overflow-x-auto whitespace-pre-wrap break-words rounded-md border border-border bg-muted/60 p-3 text-xs text-foreground sm:whitespace-pre">
{`npm ci
cp .env.example .env.local
# Set NEXT_PUBLIC_SUPABASE_URL,
# NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
# and NEXT_PUBLIC_SITE_URL
npm run dev`}
            </pre>
            <p>
              Verification commands: <code>npm run lint</code>,{" "}
              <code>npm run typecheck</code>, <code>npm test</code> (332 unit
              &amp; evaluation tests), <code>npm run test:integration</code>{" "}
              (Supabase auth/RLS smoke test), and{" "}
              <code>node tests/e2e/public-smoke.mjs</code>.
            </p>
          </CardContent>
        </Card>
      </section>

      <section className="space-y-4">
        <h2 className="text-xl font-semibold text-foreground">
          Official Sources, Credits &amp; Known Limitations
        </h2>
        <Card>
          <CardContent className="space-y-3 p-5 text-sm text-muted-foreground">
            <ul className="list-disc space-y-1.5 pl-4">
              <li>
                <strong className="text-foreground">Policy source:</strong>{" "}
                {OFFICIAL_RESOURCES.policyTitle} —{" "}
                {OFFICIAL_RESOURCES.issuingAuthority} (
                {OFFICIAL_RESOURCES.policyDate}).{" "}
                <a
                  href={OFFICIAL_RESOURCES.officialPdfUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-primary underline underline-offset-2"
                >
                  Open original PDF
                </a>
                .
              </li>
              <li>
                <strong className="text-foreground">District directory:</strong>{" "}
                64 official district names from{" "}
                <a
                  href="https://bangladesh.gov.bd/views/district-list/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-primary underline underline-offset-2"
                >
                  bangladesh.gov.bd
                </a>
                . Application codes and heatmap bands are synthetic.
              </li>
              <li>
                <strong className="text-foreground">
                  Unreviewed FAQ drafts (0/40):
                </strong>{" "}
                The 20 Bangla and 20 English FAQ topics (
                <code>bd-2025-12-10-v2</code>) underwent AI-assisted PDF scan
                comparison (<code>docs/FINAL_POLICY_AUDIT.md</code>) but remain
                unapproved by a human reviewer. <code>search_policy</code>{" "}
                intentionally returns empty results until sign-off.
              </li>
              <li>
                <strong className="text-foreground">
                  Primary-level ceiling:
                </strong>{" "}
                The official &ldquo;a teacher&rdquo; rule for primary-level
                candidates is flagged for manual authority guidance and never
                approximated as a numeric class level.
              </li>
              <li>
                <strong className="text-foreground">
                  Synthetic demo data:
                </strong>{" "}
                Demo district heatmap bands and sample accounts use synthetic
                data for evaluation. No real student records or government APIs
                are connected.
              </li>
              <li>
                <strong className="text-foreground">Contributors:</strong>{" "}
                Verified Git contributors include Sifat Mazib and Pramit Datta
                (confirm full registered roster in the official submission
                portal).
              </li>
            </ul>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
