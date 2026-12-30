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
import { isSupabaseConfigured } from "@/lib/env";

export default function HomePage() {
  const supabaseReady = isSupabaseConfigured();

  return (
    <div className="space-y-8">
      <section className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <Badge>Phase 1 Foundation</Badge>
          <Badge variant="outline">
            {supabaseReady ? "Supabase env connected" : "Supabase env pending"}
          </Badge>
        </div>

        <h1 className="max-w-3xl text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          ShrutiLekhok
        </h1>
        <p className="max-w-2xl text-base text-muted-foreground sm:text-lg">
          Policy-aware scribe discovery, private invitations, primary/backup
          coordination, and a student-managed preparation timeline for public
          and class examinations in Bangladesh.
        </p>

        <div className="flex flex-wrap gap-3 pt-2">
          <Link
            href="/student"
            className="inline-flex h-10 items-center justify-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/90"
          >
            My Exam Plan
          </Link>
          <Link
            href="/scribe"
            className="inline-flex h-10 items-center justify-center rounded-md border border-border bg-card px-4 text-sm font-medium text-foreground hover:bg-muted"
          >
            Scribe Portal
          </Link>
          <a
            href={OFFICIAL_RESOURCES.officialPdfUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-10 items-center justify-center rounded-md border border-border bg-card px-4 text-sm font-medium text-foreground hover:bg-muted"
          >
            Official Policy PDF (Schedule 2)
          </a>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Private Coordination</CardTitle>
            <CardDescription>
              No public student requests or open contact exposure.
            </CardDescription>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            Invite eligible verified scribes privately for Primary and optional
            Backup slots. WhatsApp contact is revealed only after student
            confirmation for that exact pair.
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Student-Managed Timeline</CardTitle>
            <CardDescription>
              Live persisted progress — never an authority API feed.
            </CardDescription>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            Track meetings, official form preparation, submission, and
            independent per-scribe authority decisions labelled{" "}
            <strong>Student-reported</strong>.
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Official Form Integrity</CardTitle>
            <CardDescription>
              ShrutiLekhok never generates or submits official forms.
            </CardDescription>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            Download the original form directly from{" "}
            <span className="font-medium text-foreground">
              {OFFICIAL_RESOURCES.issuingAuthority}
            </span>{" "}
            ({OFFICIAL_RESOURCES.policyDate}).
          </CardContent>
        </Card>
      </section>

      <section className="rounded-lg border border-border bg-muted/60 p-4 text-sm text-muted-foreground">
        <p>
          <strong className="text-foreground">Setup status:</strong> Next.js App
          Router, TypeScript, Tailwind CSS, base shadcn-style UI, Zod env
          validation, Supabase SSR helpers, and Vitest are initialized. Database
          migrations and RLS policies are developed separately in{" "}
          <code>supabase/</code>.
        </p>
      </section>
    </div>
  );
}
