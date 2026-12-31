"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertTriangle, Archive, CalendarClock, CheckCircle2, ExternalLink } from "lucide-react";
import { ApplicationReports } from "./application-reports";
import { DecisionHistory } from "./decision-history";
import { replaceNominatedScribe } from "@/app/actions/inbox";
import { findEligibleScribes, performNominationAction } from "@/app/actions/nominations";
import { archiveExamPlan, removeExamSession, updateExamPlan, upsertExamSession } from "@/app/actions/plans";
import { reportAuthorityDecision, reportScribeHelp } from "@/app/actions/reporting";
import { setChecklistItem, setPhaseComplete } from "@/app/actions/timeline";
import { ContactRevealCard } from "@/components/messaging/contact-reveal-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { OFFICIAL_RESOURCES } from "@/config/official-resources";
import {
  formatAuthorityStatus,
  formatAvailabilityStatus,
  formatConfirmationStatus,
  formatDateEn,
  formatDateTimeBd,
  formatDistrictCode,
  formatInvitationStatus,
  formatLevel,
  formatPhaseKey,
  formatPhaseStatus,
  formatSlot,
} from "@/lib/i18n/labels";
import { parseBangladeshLocalToIso } from "@/lib/time/bangladesh";
import type { CoordinationResult } from "@/lib/supabase/coordination-contracts";
import type { ExamPlanDetail } from "@/lib/validation/exam-plan";
import type { StudentNominationItem } from "@/lib/validation/inbox";

export interface PlanWorkspaceProps {
  initialPlan: ExamPlanDetail;
  initialNominations: StudentNominationItem[];
  initialTimeline: CoordinationResult<"get_timeline">;
  progress: {
    done: number;
    required: number;
    milestone_date: string | null;
    reported_ready: boolean;
  } | null;
}

export function PlanWorkspace({
  initialPlan,
  initialNominations,
  initialTimeline,
  progress,
}: PlanWorkspaceProps) {
  const router = useRouter();
  const [complete, setComplete] = React.useState(initialPlan.scheduleComplete);
  const [sessions, setSessions] = React.useState(initialPlan.sessions);
  const nominations = initialNominations;
  const timeline = initialTimeline;
  const [startLocal, setStartLocal] = React.useState("");
  const [endLocal, setEndLocal] = React.useState("");
  const [extraMins, setExtraMins] = React.useState(30);
  const [feedback, setFeedback] = React.useState<string | null>(null);
  const [reasons, setReasons] = React.useState<Record<string, string>>({});
  const [saving, setBusy] = React.useState(false);
  const [confirmArchive, setConfirmArchive] = React.useState(false);
  const [activeTab, setActiveTab] = React.useState<
    "overview" | "schedule" | "scribes" | "application" | "checklist"
  >("overview");
  const [refreshing, startRefresh] = React.useTransition();
  const busy = saving || refreshing;

  React.useEffect(() => {
    const validTabs = new Set([
      "overview",
      "schedule",
      "scribes",
      "application",
      "checklist",
    ]);
    function syncFromHash() {
      const hash = window.location.hash.replace(/^#/, "");
      if (validTabs.has(hash)) {
        setActiveTab(
          hash as
            | "overview"
            | "schedule"
            | "scribes"
            | "application"
            | "checklist",
        );
      }
    }
    syncFromHash();
    window.addEventListener("hashchange", syncFromHash);
    return () => window.removeEventListener("hashchange", syncFromHash);
  }, []);

  function selectTab(
    tab: "overview" | "schedule" | "scribes" | "application" | "checklist",
  ) {
    setActiveTab(tab);
    if (typeof window !== "undefined") {
      const nextHash = tab === "overview" ? "" : `#${tab}`;
      window.history.replaceState(
        null,
        "",
        `${window.location.pathname}${window.location.search}${nextHash}`,
      );
    }
  }
  const progressPct =
    progress && progress.required > 0
      ? Math.min(100, Math.round((progress.done / progress.required) * 100))
      : 0;
  const showSection = (
    section: "schedule" | "scribes" | "application" | "checklist",
  ) => activeTab === "overview" || activeTab === section;
  const hasActiveNominations = nominations.some(
    (n) => n.associationStatus === "CURRENT" && n.confirmationStatus !== "CANCELLED",
  );
  const [replacement, setReplacement] = React.useState<{
    nominationId: string;
    options: { scribe_id: string; display_name: string }[];
  } | null>(null);
  const matches = `/student/plans/${initialPlan.id}/matches`;

  async function loadReplacements(nomination: StudentNominationItem) {
    setBusy(true);
    setReplacement(null);
    setFeedback(null);
    const result = await findEligibleScribes({
      planId: initialPlan.id, requestedSlot: nomination.slot,
    });
    setBusy(false);
    if (!result.ok) return setFeedback(result.error.message);
    setReplacement({ nominationId: nomination.nominationId, options: result.data });
  }

  async function replace(nominationId: string, newScribeId: string) {
    setBusy(true);
    const result = await replaceNominatedScribe({ nominationId, newScribeId });
    setBusy(false);
    if (!result.ok) return setFeedback(result.error.message);
    setReplacement(null);
    setFeedback("Replacement invited. Confirm the new pair after acceptance.");
    startRefresh(() => router.refresh());
  }

  async function confirmSchedule() {
    if (busy || !sessions.length) return;
    setBusy(true);
    setFeedback(null);
    try {
      const result = await updateExamPlan({ planId: initialPlan.id, scheduleComplete: true });
      if (!result.ok) {
        setFeedback(result.error.message);
        return;
      }
      setComplete(true);
      router.push(matches);
    } finally {
      setBusy(false);
    }
  }

  async function handleAddSession(e: React.FormEvent) {
    e.preventDefault();
    if (!startLocal || !endLocal) return;
    const startAt = parseBangladeshLocalToIso(startLocal);
    const endAt = parseBangladeshLocalToIso(endLocal);
    if (!startAt || !endAt) {
      setFeedback(
        "Enter valid start and end times in Bangladesh time (Asia/Dhaka).",
      );
      return;
    }
    if (Date.parse(endAt) <= Date.parse(startAt)) {
      setFeedback("End time must be after start time.");
      return;
    }
    setBusy(true);
    setFeedback(null);
    const res = await upsertExamSession({
      planId: initialPlan.id,
      startAt,
      endAt,
      plannedExtraMinutes: extraMins,
    });
    setBusy(false);
    if (!res.ok) {
      setFeedback(res.error.message);
      return;
    }
    setSessions((prev) => prev.some(s => s.id === res.data.sessionId) ? prev : [
      ...prev,
      {
        id: res.data.sessionId,
        examPlanId: initialPlan.id,
        startAt,
        endAt,
        plannedExtraMinutes: extraMins,
      },
    ]);
    setStartLocal("");
    setEndLocal("");
    setFeedback("Exam session added.");
    startRefresh(() => router.refresh());
  }

  async function handleDeleteSession(sessionId: string) {
    setBusy(true);
    setFeedback(null);
    const res = await removeExamSession({ planId: initialPlan.id, sessionId });
    setBusy(false);
    if (!res.ok) {
      setFeedback(res.error.message);
      return;
    }
    setSessions((prev) => prev.filter((s) => s.id !== sessionId));
    setComplete(false);
    setFeedback("Exam session removed.");
    startRefresh(() => router.refresh());
  }

  async function handleNominationOp(
    nominationId: string,
    op: "CONFIRM" | "CANCEL",
  ) {
    setBusy(true);
    setFeedback(null);
    const res = await performNominationAction({ nominationId, op });
    setBusy(false);
    if (!res.ok) {
      setFeedback(res.error.message);
      return;
    }
    if (op === "CANCEL") {
      setReplacement(null);
    }
    setFeedback(op === "CONFIRM" ? "Nomination confirmed." : "Nomination cancelled.");
    startRefresh(() => router.refresh());
  }

  async function handleAuthorityDecision(
    nominationId: string,
    decision: "PENDING" | "APPROVED" | "REJECTED",
  ) {
    setBusy(true);
    setFeedback(null);
    const res = await reportAuthorityDecision({
      nominationId, decision, reason: reasons[nominationId]?.trim() || null,
    });
    setBusy(false);
    if (!res.ok) {
      setFeedback(res.error.message);
      return;
    }
    setReasons(prev => ({ ...prev, [nominationId]: "" }));
    setFeedback(`Authority decision recorded as ${formatAuthorityStatus(decision)}.`);
    startRefresh(() => router.refresh());
  }

  async function handleReportHelp(nominationId: string) {
    if (sessions.some(s => Date.parse(s.endAt) + s.plannedExtraMinutes * 60000 > Date.now())) {
      setFeedback("Report help after the final exam session and its extra time have ended.");
      return;
    }
    setBusy(true);
    setFeedback(null);
    const res = await reportScribeHelp({
      planId: initialPlan.id,
      nominationId,
    });
    setBusy(false);
    setFeedback(
      res.ok
        ? "Thank you — scribe contribution reported."
        : res.error.message,
    );
  }

  async function handleToggleChecklist(itemId: string, done: boolean) {
    setBusy(true);
    setFeedback(null);
    const res = await setChecklistItem({
      planId: initialPlan.id,
      itemId,
      done,
    });
    setBusy(false);
    if (!res.ok) {
      setFeedback(res.error.message);
      return;
    }
    startRefresh(() => router.refresh());
  }

  async function handleArchivePlan() {
    setBusy(true);
    setFeedback(null);
    const res = await archiveExamPlan(initialPlan.id);
    setBusy(false);
    if (!res.ok) {
      setFeedback(res.error.message);
      return;
    }
    router.push("/student");
    router.refresh();
  }

  async function handleTogglePhase(phaseId: string, done: boolean) {
    setBusy(true);
    setFeedback(null);
    const res = await setPhaseComplete({
      planId: initialPlan.id,
      phaseId,
      done,
    });
    setBusy(false);
    if (!res.ok) {
      setFeedback(res.error.message);
      return;
    }
    startRefresh(() => router.refresh());
  }

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <Badge>{formatLevel(initialPlan.candidateLevel)}</Badge>
            <Badge variant="outline">
              {formatDistrictCode(initialPlan.districtCode)}
            </Badge>
            {progress && (
              <Badge variant="secondary">
                Checklist: {progress.done}/{progress.required}
              </Badge>
            )}
            {progress?.reported_ready && (
              <Badge variant="secondary" className="gap-1 text-xs">
                <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                Preparation reported ready
              </Badge>
            )}
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            {initialPlan.examName}
          </h1>
          <p className="text-sm text-muted-foreground">
            {initialPlan.examAuthority}
            {initialPlan.centreName ? ` · ${initialPlan.centreName}` : ""}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {complete ? (
            <Link
              href={matches}
              className="inline-flex h-9 items-center justify-center rounded-md bg-primary px-3.5 text-sm font-medium text-primary-foreground hover:bg-primary/90"
            >
              Find &amp; Invite Scribes
            </Link>
          ) : (
            <Button
              type="button"
              size="sm"
              onClick={() => selectTab("schedule")}
            >
              Review schedule
            </Button>
          )}
          <Link
            href="/student"
            className="inline-flex h-9 items-center justify-center rounded-md border border-border bg-card px-3.5 text-sm font-medium text-foreground hover:bg-muted"
          >
            All Plans
          </Link>
          <Button
            type="button"
            size="sm"
            variant="ghost"
            disabled={busy}
            onClick={() => setConfirmArchive((v) => !v)}
          >
            <Archive className="h-4 w-4" aria-hidden="true" />
            Archive
          </Button>
        </div>
      </header>

      {confirmArchive && (
        <div
          role="region"
          aria-label="Archive examination plan"
          className="space-y-3 rounded-lg border border-border bg-muted/40 p-4 text-sm"
        >
          {hasActiveNominations ? (
            <>
              <p className="font-semibold text-foreground">
                Active nominations must be cancelled first
              </p>
              <p className="text-muted-foreground">
                This plan still has active scribe nominations. Review and cancel
                them before archiving so commitments are never dropped silently.
              </p>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => setConfirmArchive(false)}
              >
                Close
              </Button>
            </>
          ) : (
            <>
              <p className="font-semibold text-foreground">
                Archive this examination plan?
              </p>
              <p className="text-muted-foreground">
                This plan will be removed from your active list. Its preparation
                history will be retained.
              </p>
              <div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant="destructive"
                  disabled={busy}
                  onClick={handleArchivePlan}
                >
                  {busy ? "Archiving..." : "Archive plan"}
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={busy}
                  onClick={() => setConfirmArchive(false)}
                >
                  Cancel
                </Button>
              </div>
            </>
          )}
        </div>
      )}

      {feedback && (
        <p
          role="status"
          className="rounded-md border border-border bg-muted/60 px-3 py-2 text-sm text-foreground"
        >
          {feedback}
        </p>
      )}

      {progress && progress.required > 0 && (
        <div className="space-y-2 rounded-lg border border-border bg-card p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
            <span className="font-medium text-foreground">
              Preparation progress
            </span>
            <span className="text-xs font-medium text-muted-foreground">
              {progress.done} of {progress.required} completed ({progressPct}%)
            </span>
          </div>
          <div
            role="progressbar"
            aria-valuenow={progressPct}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Preparation checklist progress"
            className="h-2 w-full overflow-hidden rounded-full bg-muted"
          >
            <div
              className="h-full rounded-full bg-primary transition-all"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      )}

      <nav
        aria-label="Plan workspace sections"
        className="flex flex-wrap gap-1.5 border-b border-border pb-3"
      >
        {(
          [
            ["overview", "Overview"],
            ["schedule", `Schedule (${sessions.length})`],
            ["scribes", `Scribes (${nominations.length})`],
            ["application", "Application"],
            ["checklist", `Checklist (${timeline.length})`],
          ] as const
        ).map(([key, label]) => {
          const selected = activeTab === key;
          return (
            <button
              key={key}
              type="button"
              aria-current={selected ? "true" : undefined}
              onClick={() => selectTab(key)}
              className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
                selected
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              {label}
            </button>
          );
        })}
      </nav>

      {progress?.milestone_date && (
        <div className="flex flex-wrap items-start gap-3 rounded-lg border border-border bg-muted/30 p-4 text-sm">
          <CalendarClock
            className="mt-0.5 h-5 w-5 shrink-0 text-primary"
            aria-hidden="true"
          />
          <div className="space-y-1">
            <p className="font-semibold text-foreground">
              Application preparation reminder
            </p>
            <p className="text-muted-foreground">
              Target date:{" "}
              <strong className="font-medium text-foreground">
                {formatDateEn(progress.milestone_date)}
              </strong>{" "}
              (Bangladesh time). Review your examination authority&apos;s
              instructions and prepare the required documents. This reminder
              does not submit an application automatically.
            </p>
          </div>
        </div>
      )}

      {nominations.some((n) => n.availabilityStatus === "RECHECK_REQUIRED") && (
        <div
          role="status"
          className="flex flex-wrap items-start gap-3 rounded-lg border border-amber-300/70 bg-amber-50 p-4 text-sm text-amber-950"
        >
          <AlertTriangle
            className="mt-0.5 h-5 w-5 shrink-0 text-amber-700"
            aria-hidden="true"
          />
          <div className="space-y-1">
            <p className="font-semibold">Schedule review needed</p>
            <p className="text-amber-900">
              Your examination schedule changed. Review your scribe&apos;s
              availability before continuing.
            </p>
          </div>
        </div>
      )}

      {showSection("schedule") && (
      <section id="schedule" className="scroll-mt-24 space-y-4">
        <h2 className="text-lg font-semibold text-foreground">
          Exam Sessions ({sessions.length})
        </h2>
        <Card>
          <CardContent className="p-4">
            <form
              onSubmit={handleAddSession}
              className="grid gap-3 sm:grid-cols-4"
            >
              <label className="space-y-1 text-xs">
                <span className="font-medium text-foreground">
                  Start (BD time)
                </span>
                <input
                  type="datetime-local"
                  required
                  value={startLocal}
                  onChange={(e) => setStartLocal(e.target.value)}
                  className="h-9 w-full rounded-md border border-border bg-card px-2 text-sm"
                />
              </label>
              <label className="space-y-1 text-xs">
                <span className="font-medium text-foreground">
                  End (BD time)
                </span>
                <input
                  type="datetime-local"
                  required
                  value={endLocal}
                  onChange={(e) => setEndLocal(e.target.value)}
                  className="h-9 w-full rounded-md border border-border bg-card px-2 text-sm"
                />
              </label>
              <label className="space-y-1 text-xs">
                <span className="font-medium text-foreground">
                  Extra minutes
                </span>
                <input
                  type="number"
                  min={0}
                  max={240}
                  value={extraMins}
                  onChange={(e) => setExtraMins(Number(e.target.value) || 0)}
                  className="h-9 w-full rounded-md border border-border bg-card px-2 text-sm"
                />
              </label>
              <div className="flex items-end">
                <Button size="sm" type="submit" disabled={busy} className="w-full">
                  Add Session
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        {sessions.length > 0 && (
          <div className="grid gap-3 md:grid-cols-2">
            {sessions.map((s) => (
              <Card key={s.id}>
                <CardContent className="flex items-center justify-between gap-3 p-4 text-sm">
                  <div>
                    <p className="font-medium text-foreground">
                      {formatDateTimeBd(s.startAt)} →{" "}
                      {formatDateTimeBd(s.endAt)}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Planned extra time: +{s.plannedExtraMinutes} min ·
                      Bangladesh time
                    </p>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={busy}
                    onClick={() => handleDeleteSession(s.id)}
                  >
                    Remove
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
        {!complete && (
          <div className="space-y-3 rounded-lg border border-border bg-muted/40 p-4">
            <p className="text-sm">Add every exam session and check the dates and extra time before matching.</p>
            <Button disabled={busy || !sessions.length} onClick={confirmSchedule}>
              Confirm schedule &amp; find scribes
            </Button>
          </div>
        )}
      </section>
      )}

      {showSection("scribes") && (
      <section className="space-y-4">
        <h2 className="text-lg font-semibold text-foreground">
          Nominated Scribes ({nominations.length})
        </h2>
        {nominations.length === 0 ? (
          <Card>
            <CardContent className="p-6 text-sm text-muted-foreground">
              No scribes invited yet.{" "}
              {complete ? (
                <Link
                  href={matches}
                  className="font-medium text-primary underline underline-offset-2"
                >
                  Search eligible scribes
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={() => selectTab("schedule")}
                  className="font-medium text-primary underline underline-offset-2"
                >
                  Complete your schedule
                </button>
              )}{" "}
              to send private invitations.
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {nominations.map((n) => {
              const needsReason = ["APPROVED", "REJECTED"].includes(n.authorityStatus);
              return (
                <Card key={n.nominationId}>
                  <CardHeader className="pb-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge>{formatSlot(n.slot)}</Badge>
                      <Badge variant="outline">
                        {formatInvitationStatus(n.invitationStatus)}
                      </Badge>
                      <Badge variant="secondary">
                        {formatConfirmationStatus(n.confirmationStatus)}
                      </Badge>
                      {n.availabilityStatus === "RECHECK_REQUIRED" && (
                        <Badge variant="outline">
                          {formatAvailabilityStatus(n.availabilityStatus)}
                        </Badge>
                      )}
                    </div>
                    <CardTitle className="pt-1 text-base">
                      {n.scribeDisplayName}
                    </CardTitle>
                    <CardDescription>
                      Authority decision (Student-reported):{" "}
                      {formatAuthorityStatus(n.authorityStatus)}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3 text-sm">
                    <div className="flex flex-wrap gap-2">
                      {n.invitationStatus === "ACCEPTED" &&
                        n.confirmationStatus === "NOT_CONFIRMED" && (
                          <Button
                            size="sm"
                            disabled={busy}
                            onClick={() =>
                              handleNominationOp(n.nominationId, "CONFIRM")
                            }
                          >
                            Confirm Pair
                          </Button>
                        )}
                      {n.confirmationStatus === "CONFIRMED" && (
                        <Button
                          size="sm"
                          variant="secondary"
                          disabled={busy || n.authorityStatus !== "APPROVED" || !complete || !sessions.length}
                          onClick={() => handleReportHelp(n.nominationId)}
                        >
                          Report Scribe Helped
                        </Button>
                      )}
                      {n.conversationId && (
                        <Link
                          href={`/messages/${n.conversationId}`}
                          className="inline-flex h-9 items-center justify-center rounded-md border border-border bg-card px-3 text-sm font-medium text-foreground hover:bg-muted"
                        >
                          Messages
                        </Link>
                      )}
                      {complete && n.confirmationStatus !== "CANCELLED" && (
                        <Button size="sm" variant="outline" disabled={busy}
                          onClick={() => loadReplacements(n)}>
                          Find replacement
                        </Button>
                      )}
                      {n.confirmationStatus !== "CANCELLED" && (
                        <Button
                          size="sm"
                          variant="ghost"
                          disabled={busy}
                          onClick={() =>
                            handleNominationOp(n.nominationId, "CANCEL")
                          }
                        >
                          Cancel
                        </Button>
                      )}
                    </div>

                    {replacement?.nominationId === n.nominationId && (
                      <form className="space-y-2 rounded-md bg-muted p-3" onSubmit={event => {
                        event.preventDefault();
                        const id = new FormData(event.currentTarget).get("replacement");
                        if (typeof id === "string" && id) void replace(n.nominationId, id);
                      }}>
                        {replacement.options.length ? (
                          <>
                            <p>Replacing this scribe cancels the current arrangement and sends a new invitation.</p>
                            <select name="replacement" aria-label="Replacement scribe" defaultValue="" required
                              className="block h-9 w-full rounded border bg-card">
                              <option value="">Choose a replacement</option>
                              {replacement.options.map(option => (
                                <option key={option.scribe_id} value={option.scribe_id}>{option.display_name}</option>
                              ))}
                            </select>
                            <Button type="submit" size="sm" disabled={busy}>Replace and invite</Button>
                          </>
                        ) : <p>No other eligible scribes available for this slot.</p>}
                        <Button type="button" variant="ghost" size="sm" onClick={() => setReplacement(null)}>Close</Button>
                      </form>
                    )}
                    {n.confirmationStatus === "CONFIRMED" && (
                      <ContactRevealCard
                        nominationId={n.nominationId}
                        compact
                      />
                    )}

                    <div className="flex flex-wrap items-center gap-2 border-t border-border pt-2.5">
                      {needsReason && (
                        <label className="w-full text-xs">
                          Reason for changing the {n.slot.toLowerCase()} decision (required)
                          <input className="mt-1 h-9 w-full rounded-md border border-border px-2"
                            maxLength={500} value={reasons[n.nominationId] ?? ""}
                            onChange={event => setReasons({ ...reasons, [n.nominationId]: event.target.value })}
                          />
                        </label>
                      )}
                      <span className="text-xs text-muted-foreground">
                        Student-reported authority decision:
                      </span>
                      {(["PENDING", "APPROVED", "REJECTED"] as const).map(
                        (d) => (
                          <Button
                            key={d}
                            size="sm"
                            variant={
                              n.authorityStatus === d ? "default" : "outline"
                            }
                            disabled={busy || n.confirmationStatus !== "CONFIRMED" ||
                              d === n.authorityStatus || (needsReason && !reasons[n.nominationId]?.trim())}
                            onClick={() =>
                              handleAuthorityDecision(n.nominationId, d)
                            }
                          >
                            {formatAuthorityStatus(d)}
                          </Button>
                        ),
                      )}
                    </div>
                    <DecisionHistory nominationId={n.nominationId} />
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </section>
      )}

      {showSection("application") && (
      <>
      <ApplicationReports plan={initialPlan} />

      <Card className="bg-muted/30">
        <CardContent className="flex flex-wrap items-center justify-between gap-4 p-4 text-sm">
          <div className="space-y-1">
            <p className="font-semibold text-foreground">
              Official Schedule 2 Form &amp; Policy Reference
            </p>
            <p className="text-xs text-muted-foreground">
              {OFFICIAL_RESOURCES.issuingAuthority} ({OFFICIAL_RESOURCES.policyDate}).
              You are responsible for submitting the official form directly to
              your examination authority.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <a
              href={OFFICIAL_RESOURCES.officialPdfUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-9 items-center gap-1.5 rounded-md bg-primary px-3 text-xs font-medium text-primary-foreground hover:bg-primary/90"
            >
              Open Official PDF
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
            <Link
              href="/policy"
              className="inline-flex h-9 items-center justify-center rounded-md border border-border bg-card px-3 text-xs font-medium text-foreground hover:bg-muted"
            >
              Policy Center
            </Link>
          </div>
        </CardContent>
      </Card>
      </>
      )}

      {showSection("checklist") && (
      <section className="space-y-4">
        <h2 className="text-lg font-semibold text-foreground">
          Preparation Timeline
        </h2>
        {timeline.length === 0 ? (
          <Card>
            <CardContent className="p-6 text-sm text-muted-foreground">
              Timeline phases will appear once initialized for this plan.
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {timeline.map((phase) => (
              <Card key={phase.id}>
                <CardHeader className="pb-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <CardTitle className="text-base">
                        {phase.position}. {formatPhaseKey(phase.phase_key)}
                      </CardTitle>
                      <CardDescription>
                        Status: {formatPhaseStatus(phase.status)}
                      </CardDescription>
                    </div>
                    <Button
                      size="sm"
                      variant={
                        phase.status === "COMPLETED" ? "outline" : "secondary"
                      }
                      disabled={busy || (phase.status !== "COMPLETED" && phase.items.some(
                        item => item.is_required && item.is_applicable && (!item.completed_at || item.needs_review)
                      ))}
                      onClick={() =>
                        handleTogglePhase(
                          phase.id,
                          phase.status !== "COMPLETED",
                        )
                      }
                    >
                      {phase.status === "COMPLETED"
                        ? "Reopen Phase"
                        : "Mark Complete"}
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="space-y-2">
                  {phase.items.map((item) => {
                    const checked = Boolean(item.completed_at) && !item.needs_review;
                    return (
                      <label
                        key={item.id}
                        className="flex items-start gap-2.5 text-sm"
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          disabled={busy}
                          onChange={(e) =>
                            handleToggleChecklist(item.id, e.target.checked)
                          }
                          className="mt-1"
                        />
                        <span className="text-foreground">
                          {item.label_snapshot}
                          {item.needs_review && (
                            <Badge variant="outline" className="ml-2">
                              Needs review
                            </Badge>
                          )}
                        </span>
                      </label>
                    );
                  })}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </section>
      )}
    </div>
  );
}
