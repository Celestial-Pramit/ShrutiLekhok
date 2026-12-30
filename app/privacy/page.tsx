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

export const metadata: Metadata = {
  title: "Privacy & Safeguarding — ShrutiLekhok",
  description:
    "How ShrutiLekhok minimizes data collection, protects contact details, isolates accounts with RLS, and handles AI processing.",
};

export default function PrivacyPage() {
  return (
    <div className="space-y-8">
      <header className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <Badge>Privacy &amp; Safeguarding</Badge>
          <Badge variant="outline">Data Minimization</Badge>
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          Privacy &amp; Safeguarding
        </h1>
        <p className="max-w-3xl text-base text-muted-foreground">
          Exam coordination involves sensitive personal context. ShrutiLekhok is
          designed to collect the minimum information needed to match eligible
          scribes safely, keep contact details private until explicit
          confirmation, and isolate every account at the database layer.
        </p>
      </header>

      <section className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Information We Collect</CardTitle>
            <CardDescription>
              No medical records or NID scans are required for matching.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2 text-sm text-muted-foreground">
            <ul className="list-disc space-y-1.5 pl-4">
              <li>
                <strong className="text-foreground">Account identity:</strong>{" "}
                Email address, role (<code>STUDENT</code>, <code>SCRIBE</code>,
                or <code>ADMIN</code>), and display name.
              </li>
              <li>
                <strong className="text-foreground">Matching profile:</strong>{" "}
                District code, education level (for ceiling checks), and
                availability windows.
              </li>
              <li>
                <strong className="text-foreground">Exam plans:</strong> Exam
                level, session dates/times, preparation checklist state, and
                student-reported authority decisions.
              </li>
              <li>
                <strong className="text-foreground">Optional contact:</strong>{" "}
                WhatsApp number stored privately and never shown publicly.
              </li>
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Contact Visibility Rules</CardTitle>
            <CardDescription>
              No public student requests or open directory phone numbers.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2 text-sm text-muted-foreground">
            <p>
              Invitations are sent privately to individual scribes. WhatsApp
              contact details remain hidden during discovery and pending
              invitations.
            </p>
            <p>
              Contact reveal is granted only through{" "}
              <code>public.reveal_contact()</code> when the scribe has accepted,
              the student has confirmed that exact pair, and consent rules are
              satisfied. Anonymous callers receive HTTP 401.
            </p>
            <p>
              Scribe impact cards include only the distinct student count,
              derived badge, and <em>&ldquo;Based on student reports&rdquo;</em>{" "}
              label—never student names, districts, dates, or identifiers.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Verification vs. Authority Approval</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm text-muted-foreground">
            <p>
              A platform verification badge only reflects an internal
              administrator review inside ShrutiLekhok. It is{" "}
              <strong className="text-foreground">not</strong> government
              accreditation, legal endorsement, or examination board approval.
            </p>
            <p>
              Students must always submit official applications and supporting
              documents directly to their examination authority and record
              outcomes independently.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Reporting, Blocking &amp; Auditability</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm text-muted-foreground">
            <p>
              Users can report abuse or flag inappropriate messages directly to
              platform administrators. Security-sensitive actions (verification
              decisions, contact reveals, help report changes, moderation) are
              logged in an immutable audit table accessible only to authorized
              administrators.
            </p>
          </CardContent>
        </Card>
      </section>

      <section className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>AI Data Processing &amp; Safeguards</CardTitle>
            <CardDescription>
              Strict pre-model privacy and scope controls.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2 text-sm text-muted-foreground">
            <ul className="list-disc space-y-1.5 pl-4">
              <li>
                When <code>AI_ENABLED=true</code>, the assistant uses the
                configured server-side provider (default: DeepSeek via Token
                Harbor; optional: Google Gemini) with no automatic
                cross-provider failover.
              </li>
              <li>
                Pre-model privacy guards block emails, phone numbers, NID-length
                IDs, and auth tokens before any database or model call occurs.
              </li>
              <li>
                Only human-approved <code>search_policy</code> passages are sent
                externally. Unreviewed drafts, private messages, contact info,
                and raw exam records are never forwarded.
              </li>
              <li>
                When <code>search_policy</code> returns no approved passages,
                zero external model calls are made and the assistant abstains.
              </li>
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Retention, Demo Notice &amp; Limitations</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm text-muted-foreground">
            <p>
              <strong className="text-foreground">Synthetic demo notice:</strong>{" "}
              Published district heatmap bands in demo environments are
              synthetic aggregate values. Small nonzero cells are suppressed
              server-side so individual students or scribes cannot be inferred.
            </p>
            <p>
              <strong className="text-foreground">Do not share:</strong> Avoid
              entering real medical documents, NID numbers, passwords, or
              sensitive personal identifiers in assistant prompts or test
              accounts.
            </p>
            <p>
              <strong className="text-foreground">Related resources:</strong>{" "}
              Read the{" "}
              <Link
                href="/docs"
                className="font-medium text-primary underline underline-offset-2"
              >
                project documentation
              </Link>{" "}
              or review the{" "}
              <Link
                href="/policy"
                className="font-medium text-primary underline underline-offset-2"
              >
                official policy center
              </Link>
              .
            </p>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
