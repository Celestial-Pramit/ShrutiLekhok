"use client";

import * as React from "react";
import Link from "next/link";
import { performNominationAction } from "@/app/actions/nominations";
import { ContactRevealCard } from "@/components/messaging/contact-reveal-card";
import { ScribeImpactCard } from "@/components/scribe/impact-card";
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
  formatAuthorityStatus,
  formatAvailabilityStatus,
  formatConfirmationStatus,
  formatDistrictCode,
  formatInvitationStatus,
  formatLevel,
  formatSlot,
} from "@/lib/i18n/labels";
import type { ScribeInvitationItem } from "@/lib/validation/inbox";

export interface ScribeInboxProps {
  initialInvitations: ScribeInvitationItem[];
  impact: { students_helped: number; badge: string };
}

export function ScribeInbox({ initialInvitations, impact }: ScribeInboxProps) {
  const [invitations, setInvitations] =
    React.useState<ScribeInvitationItem[]>(initialInvitations);
  const [busyId, setBusyId] = React.useState<string | null>(null);
  const [feedback, setFeedback] = React.useState<string | null>(null);

  async function handleOp(
    nominationId: string,
    op: "ACCEPT" | "DECLINE" | "RECHECK",
  ) {
    setBusyId(nominationId);
    setFeedback(null);
    const res = await performNominationAction({ nominationId, op });
    setBusyId(null);
    if (!res.ok) {
      setFeedback(res.error.message);
      return;
    }
    setInvitations((prev) =>
      prev.map((inv) => {
        if (inv.nominationId !== nominationId) return inv;
        if (op === "ACCEPT") {
          return { ...inv, invitationStatus: "ACCEPTED" };
        }
        if (op === "DECLINE") {
          return { ...inv, invitationStatus: "DECLINED" };
        }
        return { ...inv, availabilityStatus: "AVAILABLE" };
      }),
    );
    const label =
      op === "ACCEPT"
        ? "Invitation accepted."
        : op === "DECLINE"
          ? "Invitation declined."
          : "Availability reconfirmed.";
    setFeedback(label);
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Invitations &amp; Commitments
          </h1>
          <p className="text-sm text-muted-foreground">
            Private invitations scoped strictly to your account. Student contact
            details unlock only after confirmation and mutual consent.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/scribe/profile"
            className="inline-flex h-9 items-center justify-center rounded-md border border-border bg-card px-3 text-sm font-medium text-foreground hover:bg-muted"
          >
            Profile &amp; Contact
          </Link>
          <Link
            href="/scribe/availability"
            className="inline-flex h-9 items-center justify-center rounded-md border border-border bg-card px-3 text-sm font-medium text-foreground hover:bg-muted"
          >
            Availability
          </Link>
        </div>
      </div>

      {feedback && (
        <p
          role="status"
          className="rounded-md border border-border bg-muted/60 px-3 py-2 text-sm text-foreground"
        >
          {feedback}
        </p>
      )}

      <section className="space-y-4">
        <h2 className="text-lg font-semibold text-foreground">
          Private Invitations ({invitations.length})
        </h2>

        {invitations.length === 0 ? (
          <Card>
            <CardContent className="p-6 text-sm text-muted-foreground">
              No invitations yet. Keep your{" "}
              <Link
                href="/scribe/profile"
                className="font-medium text-primary underline underline-offset-2"
              >
                profile
              </Link>{" "}
              discoverable and add{" "}
              <Link
                href="/scribe/availability"
                className="font-medium text-primary underline underline-offset-2"
              >
                availability windows
              </Link>{" "}
              so eligible students can invite you.
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {invitations.map((inv) => {
              const pending = inv.invitationStatus === "INVITED";
              const needsRecheck = inv.availabilityStatus === "RECHECK_REQUIRED";
              const isConfirmed = inv.confirmationStatus === "CONFIRMED";
              const isBusy = busyId === inv.nominationId;

              return (
                <Card key={inv.nominationId}>
                  <CardHeader className="pb-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge>{formatSlot(inv.slot)}</Badge>
                      <Badge variant="outline">
                        {formatInvitationStatus(inv.invitationStatus)}
                      </Badge>
                      <Badge variant="secondary">
                        {formatConfirmationStatus(inv.confirmationStatus)}
                      </Badge>
                      {needsRecheck && (
                        <Badge variant="outline">
                          {formatAvailabilityStatus(inv.availabilityStatus)}
                        </Badge>
                      )}
                    </div>
                    <CardTitle className="pt-1 text-base">
                      {formatLevel(inv.candidateLevel)} ·{" "}
                      {formatDistrictCode(inv.districtCode)}
                    </CardTitle>
                    <CardDescription>
                      Authority status (student-reported):{" "}
                      {formatAuthorityStatus(inv.authorityStatus)}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex flex-wrap gap-2">
                      {pending && (
                        <>
                          <Button
                            size="sm"
                            disabled={isBusy}
                            onClick={() => handleOp(inv.nominationId, "ACCEPT")}
                          >
                            Accept
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            disabled={isBusy}
                            onClick={() => handleOp(inv.nominationId, "DECLINE")}
                          >
                            Decline
                          </Button>
                        </>
                      )}
                      {needsRecheck && (
                        <Button
                          size="sm"
                          variant="secondary"
                          disabled={isBusy}
                          onClick={() => handleOp(inv.nominationId, "RECHECK")}
                        >
                          Confirm Still Available
                        </Button>
                      )}
                      {inv.conversationId && (
                        <Link
                          href={`/messages/${inv.conversationId}`}
                          className="inline-flex h-9 items-center justify-center rounded-md border border-border bg-card px-3 text-sm font-medium text-foreground hover:bg-muted"
                        >
                          Open Messages
                        </Link>
                      )}
                    </div>

                    {isConfirmed && (
                      <ContactRevealCard
                        nominationId={inv.nominationId}
                        compact
                      />
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-semibold text-foreground">My Impact</h2>
        <ScribeImpactCard
          studentsHelped={impact.students_helped}
          badge={impact.badge}
        />
      </section>
    </div>
  );
}
