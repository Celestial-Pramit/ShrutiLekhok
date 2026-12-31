import Link from "next/link";
import { Flag } from "lucide-react";
import { listMyReports } from "@/app/actions/moderation";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { formatDateTimeBd, formatOutcome } from "@/lib/i18n/labels";

function shortReportId(id: string): string {
  return `Report #${id.replaceAll("-", "").slice(0, 8).toUpperCase()}`;
}

export default async function AccountReportsPage() {
  const res = await listMyReports();
  const reports = res.ok ? res.data : [];

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <p className="text-xs font-medium text-muted-foreground">
            <Link href="/account" className="hover:underline">
              Account Settings
            </Link>{" "}
            / My Reports
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            My Submitted Reports
          </h1>
          <p className="text-sm text-muted-foreground">
            Status updates for safety and moderation reports submitted from your
            account.
          </p>
        </div>
      </header>

      {!res.ok && (
        <p
          role="alert"
          className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive"
        >
          {res.error.message}
        </p>
      )}

      {res.ok && reports.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center space-y-2 p-8 text-center text-sm text-muted-foreground">
            <Flag className="h-6 w-6 opacity-60" aria-hidden="true" />
            <p className="font-medium text-foreground">No reports submitted</p>
            <p className="text-xs">
              If you ever experience unsafe behavior in a conversation, use the
              Report action next to the message.
            </p>
          </CardContent>
        </Card>
      ) : res.ok ? (
        <div className="space-y-3">
          {reports.map((report) => (
            <Card key={report.id}>
              <CardHeader className="pb-2">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge>{formatOutcome(report.reason_code)}</Badge>
                  <Badge variant="outline">
                    {formatOutcome(report.status)}
                  </Badge>
                </div>
                <CardTitle className="pt-1 text-base">
                  {shortReportId(report.id)}
                </CardTitle>
                <CardDescription>
                  Submitted {formatDateTimeBd(report.created_at)} · Bangladesh
                  time
                </CardDescription>
              </CardHeader>
            </Card>
          ))}
        </div>
      ) : null}
    </div>
  );
}
