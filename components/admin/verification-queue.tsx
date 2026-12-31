"use client";

import * as React from "react";
import { reviewScribeVerification } from "@/app/actions/admin";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  formatDateTimeBd,
  formatDistrictCode,
  formatLevel,
  formatVerificationStatus,
} from "@/lib/i18n/labels";
import type { VerificationQueueItem } from "@/lib/validation/scribe";

export function VerificationQueue({
  initialItems,
}: {
  initialItems: VerificationQueueItem[];
}) {
  const [items, setItems] = React.useState(initialItems);
  const [busyId, setBusyId] = React.useState<string | null>(null);
  const [feedback, setFeedback] = React.useState<string | null>(null);

  async function handleReview(
    reviewId: string,
    outcome: "VERIFIED" | "REJECTED" | "NEEDS_MORE_INFO",
  ) {
    setBusyId(reviewId);
    setFeedback(null);
    const res = await reviewScribeVerification({ reviewId, outcome });
    setBusyId(null);
    if (!res.ok) {
      setFeedback(res.error.message);
      return;
    }
    setItems((prev) => prev.filter((item) => item.reviewId !== reviewId));
    setFeedback(`Review recorded as ${formatVerificationStatus(outcome)}.`);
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

      {items.length === 0 ? (
        <Card>
          <CardContent className="p-6 text-sm text-muted-foreground">
            No pending verification requests.
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {items.map((item) => {
            const busy = busyId === item.reviewId;
            return (
              <Card key={item.reviewId}>
                <CardHeader className="pb-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="outline">
                      {formatLevel(item.educationLevel)}
                    </Badge>
                    <Badge variant="secondary">
                      {formatDistrictCode(item.districtCode)}
                    </Badge>
                  </div>
                  <CardTitle className="pt-1 text-base">
                    {item.displayName}
                  </CardTitle>
                  <CardDescription>
                    {item.institutionName ?? "Institution not listed"} ·
                    Submitted {formatDateTimeBd(item.submittedAt)}
                  </CardDescription>
                </CardHeader>
                <CardContent className="flex flex-wrap gap-2">
                  <Button
                    size="sm"
                    disabled={busy}
                    onClick={() => handleReview(item.reviewId, "VERIFIED")}
                  >
                    Verify
                  </Button>
                  <Button
                    size="sm"
                    variant="secondary"
                    disabled={busy}
                    onClick={() =>
                      handleReview(item.reviewId, "NEEDS_MORE_INFO")
                    }
                  >
                    Needs Info
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={busy}
                    onClick={() => handleReview(item.reviewId, "REJECTED")}
                  >
                    Reject
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
