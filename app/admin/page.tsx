import Link from "next/link";
import { ArrowRight, ClipboardCheck, Flag, ScrollText } from "lucide-react";
import { getAdminOverview } from "@/app/actions/moderation";
import { Card, CardContent } from "@/components/ui/card";

export default async function AdminOverviewPage() {
  const res = await getAdminOverview();
  const data = res.ok ? res.data : null;

  return (
    <div className="space-y-8">
      <header className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Administration Overview
        </h1>
        <p className="text-sm text-muted-foreground">
          Exact platform counts across volunteer verification requests,
          moderation reports, and immutable audit events.
        </p>
      </header>

      <div className="grid gap-4 sm:grid-cols-3">
        <Link
          href="/admin/verification"
          className="group block rounded-lg border border-border bg-card p-5 transition-colors hover:border-primary/40 hover:bg-muted/30"
        >
          <div className="flex items-center justify-between">
            <ClipboardCheck className="h-5 w-5 text-primary" aria-hidden="true" />
            <ArrowRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary" aria-hidden="true" />
          </div>
          <p className="mt-4 font-display text-2xl font-bold text-foreground">
            {data ? data.pending_verifications : "—"}
          </p>
          <p className="text-sm font-medium text-foreground">
            Pending verifications
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Review scribe profiles awaiting verification.
          </p>
        </Link>

        <Link
          href="/admin/reports"
          className="group block rounded-lg border border-border bg-card p-5 transition-colors hover:border-primary/40 hover:bg-muted/30"
        >
          <div className="flex items-center justify-between">
            <Flag className="h-5 w-5 text-amber-700" aria-hidden="true" />
            <ArrowRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary" aria-hidden="true" />
          </div>
          <p className="mt-4 font-display text-2xl font-bold text-foreground">
            {data ? data.open_reports : "—"}
          </p>
          <p className="text-sm font-medium text-foreground">Open reports</p>
          <p className="mt-1 text-xs text-muted-foreground">
            Process safety and moderation reports.
          </p>
        </Link>

        <Link
          href="/admin/audit"
          className="group block rounded-lg border border-border bg-card p-5 transition-colors hover:border-primary/40 hover:bg-muted/30"
        >
          <div className="flex items-center justify-between">
            <ScrollText className="h-5 w-5 text-[#12946a]" aria-hidden="true" />
            <ArrowRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary" aria-hidden="true" />
          </div>
          <p className="mt-4 font-display text-2xl font-bold text-foreground">
            {data ? data.total_audit_events : "—"}
          </p>
          <p className="text-sm font-medium text-foreground">
            Total audit events
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Inspect immutable platform activity logs.
          </p>
        </Link>
      </div>

      {!res.ok && (
        <Card className="border-destructive/40 bg-destructive/5">
          <CardContent className="p-4 text-xs text-destructive">
            <p className="font-semibold">
              Unable to load administration overview counts:
            </p>
            <p className="mt-1">{res.error.message}</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
