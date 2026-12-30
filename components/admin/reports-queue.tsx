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
import type { CoordinationResult } from "@/lib/supabase/coordination-contracts";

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
      `Report updated to ${outcome}${restrictAccount ? " (account restricted)" : ""}.`,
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
            return (
              <Card key={report.id}>
                <CardHeader className="pb-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge>{report.reason_code}</Badge>
                    <Badge variant="outline">{report.status}</Badge>
                  </div>
                  <CardTitle className="pt-1 text-base font-mono text-xs">
                    {report.id}
                  </CardTitle>
                  <CardDescription>
                    Reported {new Date(report.created_at).toLocaleString()}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-3 text-sm">
                  {report.note && (
                    <p className="text-muted-foreground">{report.note}</p>
                  )}
                  <div className="flex flex-wrap gap-2">
                    <Button
                      size="sm"
                      disabled={busy}
                      onClick={() => handleReview(report.id, "RESOLVED", false)}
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
                      onClick={() => handleReview(report.id, "RESOLVED", true)}
                    >
                      Resolve &amp; Restrict
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
