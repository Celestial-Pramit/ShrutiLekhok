"use client";

import * as React from "react";
import Link from "next/link";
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
import type { FoundScribe } from "@/lib/supabase/rpc";

export function MatchesBrowser({ planId }: { planId: string }) {
  const [slot, setSlot] = React.useState<"PRIMARY" | "BACKUP">("PRIMARY");
  const [scribes, setScribes] = React.useState<FoundScribe[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [invitedIds, setInvitedIds] = React.useState<Record<string, boolean>>({});
  const [feedback, setFeedback] = React.useState<string | null>(null);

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
      setFeedback(null);
      setScribes(res.data);
    }
    void run();
    return () => {
      active = false;
    };
  }, [planId, slot]);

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
    setFeedback(`Private ${slot} invitation sent.`);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Find &amp; Invite Eligible Scribes
          </h1>
          <p className="text-sm text-muted-foreground">
            Filtered server-side by policy qualification ceiling, verification,
            and schedule availability. Contact details stay hidden until
            confirmation.
          </p>
        </div>
        <Link
          href={`/student/plans/${planId}`}
          className="inline-flex h-9 items-center justify-center rounded-md border border-border bg-card px-3.5 text-sm font-medium text-foreground hover:bg-muted"
        >
          Back to Plan
        </Link>
      </div>

      <div className="flex gap-2" role="group" aria-label="Slot type">
        <Button
          size="sm"
          variant={slot === "PRIMARY" ? "default" : "outline"}
          onClick={() => handleSlotChange("PRIMARY")}
        >
          Primary Slot
        </Button>
        <Button
          size="sm"
          variant={slot === "BACKUP" ? "default" : "outline"}
          onClick={() => handleSlotChange("BACKUP")}
        >
          Backup Slot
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
          <CardContent className="p-6 text-sm text-muted-foreground">
            No eligible scribes matched for the {slot} slot right now. Ensure
            your exam sessions are added or try checking the other slot.
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {scribes.map((scribe) => {
            const invited = Boolean(invitedIds[scribe.scribe_id]);
            return (
              <Card key={scribe.scribe_id}>
                <CardHeader className="pb-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge>{scribe.education_level}</Badge>
                    {scribe.languages.slice(0, 2).map((lang) => (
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
                      : "Eligible verified scribe"}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Button
                    size="sm"
                    disabled={invited}
                    onClick={() => handleInvite(scribe.scribe_id)}
                  >
                    {invited ? "Invitation Sent" : `Invite as ${slot}`}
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
