"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CheckCircle2, RefreshCw } from "lucide-react";
import { expirePlanInvitations } from "@/app/actions/inbox";
import { findEligibleScribes, inviteScribe } from "@/app/actions/nominations";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { formatLevel, formatSlot } from "@/lib/i18n/labels";
import type { FoundScribe } from "@/lib/supabase/rpc";

export function MatchesBrowser({ planId }: { planId: string }) {
  const router = useRouter();
  const [slot, setSlot] = React.useState<"PRIMARY" | "BACKUP">("PRIMARY");
  const [scribes, setScribes] = React.useState<FoundScribe[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [expiring, setExpiring] = React.useState(false);
  const [invitedIds, setInvitedIds] = React.useState<Record<string, boolean>>({});
  const [feedback, setFeedback] = React.useState<string | null>(null);
  const [refreshTick, setRefreshTick] = React.useState(0);

  React.useEffect(() => {
    let active = true;
    async function run() {
      const res = await findEligibleScribes({ planId, requestedSlot: slot });
      if (!active) return;
      setLoading(false);
      if (!res.ok) {
        setFeedback(res.error.message);
        setScribes([]);
        return;
      }
      setScribes(res.data);
    }
    void run();
    return () => {
      active = false;
    };
  }, [planId, slot, refreshTick]);

  function handleSlotChange(next: "PRIMARY" | "BACKUP") {
    if (next === slot) return;
    setLoading(true);
    setFeedback(null);
    setSlot(next);
  }

  async function handleInvite(scribeId: string) {
    setFeedback(null);
    const res = await inviteScribe({
      planId,
      scribeId,
      requestedSlot: slot,
    });
    if (!res.ok) {
      setFeedback(res.error.message);
      return;
    }
    setInvitedIds((prev) => ({ ...prev, [scribeId]: true }));
    setFeedback(`Private ${formatSlot(slot).toLowerCase()} invitation sent.`);
    router.refresh();
  }

  async function handleExpireStale() {
    setExpiring(true);
    setFeedback(null);
    const res = await expirePlanInvitations({ planId });
    setExpiring(false);
    if (!res.ok) {
      setFeedback(res.error.message);
      return;
    }
    setLoading(true);
    setRefreshTick((t) => t + 1);
    setFeedback(
      res.data.expiredCount > 0
        ? `Cleared ${res.data.expiredCount} expired invitation${res.data.expiredCount === 1 ? "" : "s"}. Matches refreshed.`
        : "No expired invitations found. Matches refreshed.",
    );
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Find &amp; Invite Eligible Scribes
          </h1>
          <p className="text-sm text-muted-foreground">
            Filtered server-side by policy qualification ceiling, verification,
            and schedule availability. Contact details stay hidden until
            confirmation and mutual consent.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={expiring}
            onClick={handleExpireStale}
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${expiring ? "animate-spin" : ""}`}
              aria-hidden="true"
            />
            Clear expired invitations
          </Button>
          <Link
            href={`/student/plans/${planId}`}
            className="inline-flex h-9 items-center justify-center rounded-md border border-border bg-card px-3.5 text-sm font-medium text-foreground hover:bg-muted"
          >
            Back to Plan
          </Link>
        </div>
      </div>

      <div className="flex gap-2" role="group" aria-label="Slot type">
        <Button
          size="sm"
          variant={slot === "PRIMARY" ? "default" : "outline"}
          onClick={() => handleSlotChange("PRIMARY")}
        >
          Primary scribe
        </Button>
        <Button
          size="sm"
          variant={slot === "BACKUP" ? "default" : "outline"}
          onClick={() => handleSlotChange("BACKUP")}
        >
          Backup scribe
        </Button>
      </div>

      {feedback && (
        <p
          role="status"
          className="rounded-md border border-border bg-muted/60 px-3 py-2 text-sm text-foreground"
        >
          {feedback}
        </p>
      )}

      {loading ? (
        <Card>
          <CardContent className="p-6 text-sm text-muted-foreground">
            Searching eligible verified scribes…
          </CardContent>
        </Card>
      ) : scribes.length === 0 ? (
        <Card>
          <CardContent className="space-y-4 p-6 text-sm">
            <div className="space-y-1">
              <p className="font-semibold text-foreground">
                No eligible scribes found for the{" "}
                {formatSlot(slot).toLowerCase()} slot yet
              </p>
              <p className="text-muted-foreground">
                Available volunteers may not match your current district,
                qualification ceiling, or examination times.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link
                href={`/student/plans/${planId}#schedule`}
                className="inline-flex h-9 items-center justify-center rounded-md border border-border bg-card px-3 text-xs font-medium text-foreground hover:bg-muted"
              >
                Review examination schedule
              </Link>
              <Link
                href="/heatmap"
                className="inline-flex h-9 items-center justify-center rounded-md border border-border bg-card px-3 text-xs font-medium text-foreground hover:bg-muted"
              >
                Explore district availability
              </Link>
              <Link
                href="/assistant"
                className="inline-flex h-9 items-center justify-center rounded-md border border-border bg-card px-3 text-xs font-medium text-foreground hover:bg-muted"
              >
                Ask the assistant
              </Link>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {scribes.map((scribe) => {
            const invited = Boolean(invitedIds[scribe.scribe_id]);
            return (
              <Card key={scribe.scribe_id} className="flex flex-col">
                <CardHeader className="pb-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge>{formatLevel(scribe.education_level)}</Badge>
                    {scribe.languages.slice(0, 3).map((lang) => (
                      <Badge key={lang} variant="outline">
                        {lang}
                      </Badge>
                    ))}
                  </div>
                  <CardTitle className="pt-1 text-base">
                    {scribe.display_name}
                  </CardTitle>
                  <CardDescription>
                    {scribe.subjects.length > 0
                      ? `Subjects: ${scribe.subjects.join(", ")}`
                      : "Eligible verified volunteer"}
                  </CardDescription>
                </CardHeader>
                <CardContent className="mt-auto space-y-4">
                  <ul className="space-y-1 rounded-md bg-muted/40 p-3 text-xs text-muted-foreground">
                    <li className="flex items-center gap-1.5">
                      <CheckCircle2
                        className="h-3.5 w-3.5 shrink-0 text-[#12946a]"
                        aria-hidden="true"
                      />
                      Education within applicable qualification limit
                    </li>
                    <li className="flex items-center gap-1.5">
                      <CheckCircle2
                        className="h-3.5 w-3.5 shrink-0 text-[#12946a]"
                        aria-hidden="true"
                      />
                      Verified volunteer profile in your district
                    </li>
                    <li className="flex items-center gap-1.5">
                      <CheckCircle2
                        className="h-3.5 w-3.5 shrink-0 text-[#12946a]"
                        aria-hidden="true"
                      />
                      Available for required examination sessions
                    </li>
                    {slot === "BACKUP" && (
                      <li className="flex items-center gap-1.5">
                        <CheckCircle2
                          className="h-3.5 w-3.5 shrink-0 text-[#12946a]"
                          aria-hidden="true"
                        />
                        Willing to serve as backup scribe
                      </li>
                    )}
                  </ul>

                  <Button
                    size="sm"
                    disabled={invited}
                    onClick={() => handleInvite(scribe.scribe_id)}
                  >
                    {invited
                      ? "Invitation Sent"
                      : `Invite as ${formatSlot(slot).toLowerCase()}`}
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
