import Link from "next/link";
import { listModerationReports } from "@/app/actions/moderation";
import { ReportsQueue } from "@/components/admin/reports-queue";

export default async function AdminReportsPage() {
  const res = await listModerationReports({ pageOffset: 0 });

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Moderation Reports
          </h1>
          <p className="text-sm text-muted-foreground">
            Review flagged messages and safety reports.
          </p>
        </div>
        <div className="flex gap-2">
          <Link
            href="/admin/verification"
            className="inline-flex h-9 items-center justify-center rounded-md border border-border bg-card px-3 text-sm font-medium text-foreground hover:bg-muted"
          >
            Verification
          </Link>
          <Link
            href="/admin/audit"
            className="inline-flex h-9 items-center justify-center rounded-md border border-border bg-card px-3 text-sm font-medium text-foreground hover:bg-muted"
          >
            Audit Log
          </Link>
        </div>
      </header>

      <ReportsQueue initialReports={res.ok ? res.data : []} />
    </div>
  );
}
