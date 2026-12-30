import Link from "next/link";
import { listVerificationQueue } from "@/app/actions/scribe";
import { VerificationQueue } from "@/components/admin/verification-queue";

export default async function AdminVerificationPage() {
  const res = await listVerificationQueue();

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Verification Queue
          </h1>
          <p className="text-sm text-muted-foreground">
            Platform verification only — distinct from official examination
            authority approval.
          </p>
        </div>
        <div className="flex gap-2">
          <Link
            href="/admin/reports"
            className="inline-flex h-9 items-center justify-center rounded-md border border-border bg-card px-3 text-sm font-medium text-foreground hover:bg-muted"
          >
            Reports
          </Link>
          <Link
            href="/admin/audit"
            className="inline-flex h-9 items-center justify-center rounded-md border border-border bg-card px-3 text-sm font-medium text-foreground hover:bg-muted"
          >
            Audit Log
          </Link>
        </div>
      </header>

      <VerificationQueue initialItems={res.ok ? res.data : []} />
    </div>
  );
}
