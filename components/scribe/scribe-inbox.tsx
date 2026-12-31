"use client";

import * as React from "react";
import Link from "next/link";
import {
  AlertTriangle,
  CalendarCheck2,
  CheckCircle2,
  Circle,
  Clock,
  Inbox,
  Loader2,
  ShieldCheck,
  Users,
} from "lucide-react";
import { performNominationAction } from "@/app/actions/nominations";
import { ContactRevealCard } from "@/components/messaging/contact-reveal-card";
import { ScribeImpactCard } from "@/components/scribe/impact-card";
import { AgreementTimeline } from "@/components/shared/agreement-timeline";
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
  formatDateTimeBd,
  formatDistrictCode,
  formatInvitationStatus,
  formatLevel,
  formatSlot,
  formatVerificationStatus,
} from "@/lib/i18n/labels";
import {
  groupScribeInvitations,
  isInvitationFinished,
  type ScribeInvitationGroup,
} from "@/lib/scribe/invitation-groups";
import { formatUnreadBadge } from "@/lib/supabase/notifications-rpc";
import { buildScribeCheckpoints } from "@/lib/timeline/checkpoints";
import type { ScribeInvitationItem } from "@/lib/validation/inbox";

export interface ScribeInboxProps {
  displayName: string;
  verificationStatus: string | null;
  hasProfile: boolean | null;
  availabilityCount: number | null;
  initialInvitations: ScribeInvitationItem[] | null;
  impact: { students_helped: number; badge: string } | null;
  unreadByThread?: Record<string, number>;
  errors?: {
    invitations: string | null;
    impact: string | null;
    profile: string | null;
    verification: string | null;
    availability: string | null;
  };
}

export function ScribeInbox({
  displayName,
  verificationStatus,
  hasProfile,
  availabilityCount,
  initialInvitations,
  impact,
  unreadByThread = {},
  errors,
}: ScribeInboxProps) {
  const [invitations, setInvitations] = React.useState<ScribeInvitationItem[]>(
    initialInvitations ?? [],
  );
  const grouped = React.useMemo(
    () => groupScribeInvitations(invitations),
    [invitations],
  );
  const [tab, setTab] = React.useState<ScribeInvitationGroup>(() => {
    if (!initialInvitations) return "needs_response";
    const init = groupScribeInvitations(initialInvitations);
    if (init.needs_response.length > 0) return "needs_response";
    if (init.active.length > 0) return "active";
    return "needs_response";
  });
  const [busyId, setBusyId] = React.useState<string | null>(null);
  const [feedback, setFeedback] = React.useState<string | null>(null);

  const firstName = displayName.trim().split(/\s+/)[0] || displayName;
  const visibleItems = grouped[tab];
  const isVerified = verificationStatus === "VERIFIED";
  const hasSetupError = Boolean(
    errors?.profile || errors?.verification || errors?.availability,
  );
  const showSetupChecklist =
    !hasSetupError &&
    (hasProfile === false || availabilityCount === 0 || !isVerified) &&
    verificationStatus !== null;

  const sectionErrors = [
    errors?.invitations && `Invitations: ${errors.invitations}`,
    errors?.impact && `Impact summary: ${errors.impact}`,
    errors?.profile && `Profile: ${errors.profile}`,
    errors?.verification && `Verification: ${errors.verification}`,
    errors?.availability && `Availability: ${errors.availability}`,
  ].filter(Boolean) as string[];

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
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              Welcome back, {firstName}
            </h1>
            {verificationStatus && (
              <Badge
                variant={isVerified ? "secondary" : "outline"}
                className="gap-1"
              >
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                {formatVerificationStatus(verificationStatus)}
              </Badge>
            )}
          </div>
          <p className="text-sm text-muted-foreground">
            Manage your private invitations, accepted commitments, and volunteer
            availability. Contact details unlock only after confirmation and
            mutual consent.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/scribe/profile"
            className="cw-btn-secondary inline-flex h-10 items-center justify-center rounded-lg px-3.5 text-sm"
          >
            Profile &amp; Contact
          </Link>
          <Link
            href="/scribe/availability"
            className="cw-btn-primary inline-flex h-10 items-center justify-center rounded-lg px-4 text-sm"
          >
            Manage availability
          </Link>
        </div>
      </header>

      {sectionErrors.length > 0 && (
        <div
          role="alert"
          className="space-y-1 rounded-md border border-destructive/40 bg-destructive/10 px-3.5 py-2.5 text-sm text-destructive"
        >
          <p className="flex items-center gap-2 font-medium">
            <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
            Some dashboard details could not be loaded. Refresh to retry.
          </p>
          <ul className="list-disc pl-6 text-xs">
            {sectionErrors.map((err) => (
              <li key={err}>{err}</li>
            ))}
          </ul>
        </div>
      )}

      {showSetupChecklist && (
        <Card className="border-primary/20 bg-primary/[0.02]">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Volunteer setup checklist</CardTitle>
            <CardDescription>
              Complete these steps so eligible students can discover and invite
              you.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-2 text-sm sm:grid-cols-3">
            <Link
              href="/scribe/profile"
              className="flex items-center gap-2 rounded-md border border-border bg-card px-3 py-2.5 hover:bg-muted/40"
            >
              {hasProfile ? (
                <CheckCircle2
                  className="h-4 w-4 shrink-0 text-[#12946a]"
                  aria-hidden="true"
                />
              ) : (
                <Circle
                  className="h-4 w-4 shrink-0 text-muted-foreground"
                  aria-hidden="true"
                />
              )}
              <span>{hasProfile ? "Profile created" : "Complete profile"}</span>
            </Link>
            <Link
              href="/scribe/availability"
              className="flex items-center gap-2 rounded-md border border-border bg-card px-3 py-2.5 hover:bg-muted/40"
            >
              {(availabilityCount ?? 0) > 0 ? (
                <CheckCircle2
                  className="h-4 w-4 shrink-0 text-[#12946a]"
                  aria-hidden="true"
                />
              ) : (
                <Circle
                  className="h-4 w-4 shrink-0 text-muted-foreground"
                  aria-hidden="true"
                />
              )}
              <span>
                {(availabilityCount ?? 0) > 0
                  ? `${availabilityCount} availability window${availabilityCount === 1 ? "" : "s"}`
                  : "Add availability"}
              </span>
            </Link>
            <Link
              href="/scribe/profile"
              className="flex items-center gap-2 rounded-md border border-border bg-card px-3 py-2.5 hover:bg-muted/40"
            >
              {isVerified ? (
                <CheckCircle2
                  className="h-4 w-4 shrink-0 text-[#12946a]"
                  aria-hidden="true"
                />
              ) : (
                <Circle
                  className="h-4 w-4 shrink-0 text-muted-foreground"
                  aria-hidden="true"
                />
              )}
              <span>{formatVerificationStatus(verificationStatus)}</span>
            </Link>
          </CardContent>
        </Card>
      )}

      {(initialInvitations !== null || impact !== null) && (
        <section
          aria-label="Scribe summary"
          className="grid gap-3 sm:grid-cols-3"
        >
          {initialInvitations !== null && (
            <>
              <Card>
                <CardContent className="flex items-center gap-3 p-4">
                  <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-amber-700">
                    <Inbox className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-xs font-medium text-muted-foreground">
                      Needs response
                    </p>
                    <p className="font-display text-2xl font-bold text-foreground">
                      {grouped.needs_response.length}
                    </p>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="flex items-center gap-3 p-4">
                  <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#e8f2fe] text-[#1875ee]">
                    <CalendarCheck2 className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-xs font-medium text-muted-foreground">
                      Accepted &amp; confirmed
                    </p>
                    <p className="font-display text-2xl font-bold text-foreground">
                      {grouped.active.length}
                    </p>
                  </div>
                </CardContent>
              </Card>
            </>
          )}

          {impact !== null && (
            <Card>
              <CardContent className="flex items-center gap-3 p-4">
                <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#e6f7f1] text-[#12946a]">
                  <Users className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-xs font-medium text-muted-foreground">
                    Students supported
                  </p>
                  <p className="font-display text-2xl font-bold text-foreground">
                    {impact.students_helped}
                  </p>
                </div>
              </CardContent>
            </Card>
          )}
        </section>
      )}

      {feedback && (
        <p
          role="status"
          className="rounded-md border border-border bg-muted/60 px-3 py-2 text-sm text-foreground"
        >
          {feedback}
        </p>
      )}

      {initialInvitations !== null && (
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
            <div
              role="tablist"
              aria-label="Invitation groups"
              className="flex flex-wrap gap-2"
            >
              {(
                [
                  [
                    "needs_response",
                    "Needs response",
                    grouped.needs_response.length,
                  ],
                  ["active", "Accepted & confirmed", grouped.active.length],
                  ["history", "History", grouped.history.length],
                ] as const
              ).map(([key, label, count]) => {
                const active = tab === key;
                return (
                  <button
                    key={key}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setTab(key)}
                    className={`inline-flex items-center gap-2 rounded-md px-3.5 py-2 text-sm font-medium transition-colors ${
                      active
                        ? "bg-primary text-primary-foreground"
                        : "border border-border bg-card text-muted-foreground hover:bg-muted hover:text-foreground"
                    }`}
                  >
                    {label}
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-xs ${
                        active
                          ? "bg-white/20 text-white"
                          : "bg-muted text-foreground"
                      }`}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>

            {invitations.length >= 50 && (
              <p className="text-xs text-muted-foreground">
                Showing latest 50 invitations
              </p>
            )}
          </div>

          {visibleItems.length === 0 ? (
            <Card>
              <CardContent className="p-6 text-sm text-muted-foreground">
                {tab === "needs_response"
                  ? "No pending invitations awaiting your response."
                  : tab === "active"
                    ? "No accepted or confirmed active commitments yet."
                    : "No past, rejected, or completed commitments yet."}
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {visibleItems.map((inv) => {
                const pending =
                  inv.associationStatus === "CURRENT" &&
                  inv.invitationStatus === "INVITED" &&
                  inv.authorityStatus !== "REJECTED";
                const needsRecheck =
                  inv.associationStatus === "CURRENT" &&
                  inv.availabilityStatus === "RECHECK_REQUIRED" &&
                  inv.authorityStatus !== "REJECTED";
                const isConfirmed =
                  inv.associationStatus === "CURRENT" &&
                  inv.confirmationStatus === "CONFIRMED" &&
                  inv.authorityStatus !== "REJECTED";
                const finished = isInvitationFinished(inv);
                const isBusy = busyId === inv.nominationId;
                const unreadCount = inv.conversationId
                  ? (unreadByThread[inv.conversationId] ?? 0)
                  : 0;
                const unreadBadge = formatUnreadBadge(unreadCount);

                return (
                  <Card
                    key={inv.nominationId}
                    className={unreadBadge ? "bg-[#eff6ff]" : undefined}
                  >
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
                        {finished && (
                          <Badge variant="outline">Examination ended</Badge>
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
                      {inv.firstSessionStart && inv.lastSessionEnd ? (
                        <div className="flex items-start gap-2 rounded-md bg-muted/50 px-3 py-2 text-xs text-muted-foreground">
                          <Clock
                            className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary"
                            aria-hidden="true"
                          />
                          <div>
                            <p className="font-medium text-foreground">
                              {formatDateTimeBd(inv.firstSessionStart)} →{" "}
                              {formatDateTimeBd(inv.lastSessionEnd)}
                            </p>
                            <p>
                              {inv.sessionCount ?? 1} active session
                              {(inv.sessionCount ?? 1) === 1 ? "" : "s"}
                              {inv.totalExtraMinutes
                                ? ` · ${inv.totalExtraMinutes} min total extra time (included in end time)`
                                : ""}{" "}
                              · Bangladesh time
                            </p>
                          </div>
                        </div>
                      ) : null}

                      <AgreementTimeline
                        checkpoints={buildScribeCheckpoints(inv, finished)}
                        title="Agreement Progress"
                        compact
                      />

                      <div className="flex flex-wrap gap-2">
                        {pending && (
                          <>
                            <Button
                              size="sm"
                              disabled={isBusy}
                              onClick={() =>
                                handleOp(inv.nominationId, "ACCEPT")
                              }
                            >
                              {isBusy && (
                                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                              )}
                              {isBusy ? "Saving..." : "Accept"}
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              disabled={isBusy}
                              onClick={() =>
                                handleOp(inv.nominationId, "DECLINE")
                              }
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
                            onClick={() =>
                              handleOp(inv.nominationId, "RECHECK")
                            }
                          >
                            Confirm Still Available
                          </Button>
                        )}
                        {inv.conversationId && (
                          <Link
                            href={`/messages/${inv.conversationId}`}
                            className="cw-btn-secondary inline-flex h-9 items-center justify-center gap-1.5 rounded-lg px-3 text-sm"
                          >
                            <span>Open Messages</span>
                            {unreadBadge && (
                              <span
                                aria-label={`${unreadCount} unread messages`}
                                className="inline-flex min-w-[18px] items-center justify-center rounded-full border border-[#0f1113] bg-[#1875ee] px-1 text-[10px] font-bold leading-[16px] text-white"
                              >
                                {unreadBadge}
                              </span>
                            )}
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
      )}

      {impact !== null && (
        <section className="space-y-4">
          <h2 className="text-lg font-semibold text-foreground">My Impact</h2>
          <ScribeImpactCard
            studentsHelped={impact.students_helped}
            badge={impact.badge}
          />
        </section>
      )}
    </div>
  );
}
