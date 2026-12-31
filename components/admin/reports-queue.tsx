"use client";

import * as React from "react";
import { reviewModerationReport } from "@/app/actions/moderation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { formatDateTimeBd, formatOutcome } from "@/lib/i18n/labels";
import type { CoordinationResult } from "@/lib/supabase/coordination-contracts";

function formatShortId(id: string): string {
  return `Report #${id.replaceAll("-", "").slice(0, 8).toUpperCase()}`;
}

export function ReportsQueue({
  initialReports,
}: {
  initialReports: CoordinationResult<"get_reports">;
}) {
  const [reports, setReports] = React.useState(initialReports);
  const [busyId, setBusyId] = React.useState<string | null>(null);
  const [feedback, setFeedback] = React.useState<string | null>(null);

  async function handleReview(
    reportId: string,
    outcome: "REVIEWING" | "RESOLVED" | "DISMISSED",
    restrictAccount: boolean,
  ) {
    setBusyId(reportId);
    setFeedback(null);
    const res = await reviewModerationReport({
      reportId,
      outcome,
      restrictAccount,
    });
    setBusyId(null);
    if (!res.ok) {
      setFeedback(res.error.message);
      return;
    }
    setReports((prev) =>
      prev.map((r) => (r.id === reportId ? { ...r, status: outcome } : r)),
    );
    setFeedback(
      `Report updated to ${formatOutcome(outcome)}${restrictAccount ? " (account restricted)" : ""}.`,
    );
  }

  return (
    <div className="space-y-6">
      {feedback && (
        <p
          role="status"
          className="rounded-md border border-border bg-muted/60 px-3 py-2 text-sm text-foreground"
        >
          {feedback}
        </p>
      )}

      {reports.length === 0 ? (
        <Card>
          <CardContent className="p-6 text-sm text-muted-foreground">
            No moderation reports in queue.
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {reports.map((report) => {
            const busy = busyId === report.id;
            const finalized =
              report.status === "RESOLVED" || report.status === "DISMISSED";
            return (
              <Card key={report.id}>
                <CardHeader className="pb-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge>{formatOutcome(report.reason_code)}</Badge>
                    <Badge variant={finalized ? "secondary" : "outline"}>
                      {formatOutcome(report.status)}
                    </Badge>
                  </div>
                  <CardTitle className="pt-1 text-base">
                    {formatShortId(report.id)}
                  </CardTitle>
                  <CardDescription>
                    Reported {formatDateTimeBd(report.created_at)} · Bangladesh
                    time
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-3 text-sm">
                  {report.note && (
                    <p className="text-muted-foreground">{report.note}</p>
                  )}
                  {finalized ? (
                    <p className="text-xs text-muted-foreground">
                      This report has already been processed
                      {report.reviewed_at
                        ? ` on ${formatDateTimeBd(report.reviewed_at)}`
                        : ""}
                      .
                    </p>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      <Button
                        size="sm"
                        disabled={busy}
                        onClick={() =>
                          handleReview(report.id, "RESOLVED", false)
                        }
                      >
                        Resolve
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={busy}
                        onClick={() =>
                          handleReview(report.id, "DISMISSED", false)
                        }
                      >
                        Dismiss
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        disabled={busy}
                        onClick={() =>
                          handleReview(report.id, "RESOLVED", true)
                        }
                      >
                        Resolve &amp; Restrict
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
