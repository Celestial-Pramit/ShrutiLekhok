"use client";

import * as React from "react";
import Link from "next/link";
import { revealConfirmedContact } from "@/app/actions/contact";
import { performNominationAction } from "@/app/actions/nominations";
import { removeExamSession, upsertExamSession } from "@/app/actions/plans";
import { reportAuthorityDecision, reportScribeHelp } from "@/app/actions/reporting";
import { setChecklistItem, setPhaseComplete } from "@/app/actions/timeline";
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
  const [sessions, setSessions] = React.useState(initialPlan.sessions);
  const [nominations, setNominations] =
    React.useState<StudentNominationItem[]>(initialNominations);
  const [timeline, setTimeline] = React.useState(initialTimeline);
  const [startLocal, setStartLocal] = React.useState("");
  const [endLocal, setEndLocal] = React.useState("");
  const [extraMins, setExtraMins] = React.useState(30);
  const [revealed, setRevealed] = React.useState<
    Record<string, { phone: string; whatsappUrl: string | null }>
  >({});
  const [feedback, setFeedback] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState(false);

  async function handleAddSession(e: React.FormEvent) {
    e.preventDefault();
    if (!startLocal || !endLocal) return;
    setBusy(true);
    setFeedback(null);
    const startAt = new Date(startLocal).toISOString();
    const endAt = new Date(endLocal).toISOString();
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
    setSessions((prev) => [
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
    setFeedback("Exam session removed.");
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
    setNominations((prev) =>
      prev.map((n) =>
        n.nominationId === nominationId
          ? {
              ...n,
              confirmationStatus: op === "CONFIRM" ? "CONFIRMED" : "CANCELLED",
            }
          : n,
      ),
    );
    setFeedback(`Nomination ${op.toLowerCase()}ed.`);
  }

  async function handleRevealContact(nominationId: string) {
    setBusy(true);
    setFeedback(null);
    const res = await revealConfirmedContact({ nominationId });
    setBusy(false);
    if (!res.ok) {
      setFeedback(res.error.message);
      return;
    }
    setRevealed((prev) => ({ ...prev, [nominationId]: res.data }));
  }

  async function handleAuthorityDecision(
    nominationId: string,
    decision: "PENDING" | "APPROVED" | "REJECTED",
  ) {
    setBusy(true);
    setFeedback(null);
    const res = await reportAuthorityDecision({ nominationId, decision });
    setBusy(false);
    if (!res.ok) {
      setFeedback(res.error.message);
      return;
    }
    setNominations((prev) =>
      prev.map((n) =>
        n.nominationId === nominationId
          ? { ...n, authorityStatus: decision }
          : n,
      ),
    );
    setFeedback(`Authority decision recorded as ${decision} (Student-reported).`);
  }

  async function handleReportHelp(nominationId: string) {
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
    setTimeline((prev) =>
      prev.map((phase) => ({
        ...phase,
        items: phase.items.map((item) =>
          item.id === itemId
            ? {
                ...item,
                completed_at: done ? new Date().toISOString() : null,
                needs_review: false,
              }
            : item,
        ),
      })),
    );
  }

  async function handleTogglePhase(phaseId: string, done: boolean) {
    setBusy(true);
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
    setTimeline((prev) =>
      prev.map((phase) =>
        phase.id === phaseId
          ? {
              ...phase,
              status: done ? "COMPLETED" : "IN_PROGRESS",
              completed_at: done ? new Date().toISOString() : null,
            }
          : phase,
      ),
    );
  }

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <Badge>{initialPlan.candidateLevel}</Badge>
            <Badge variant="outline">{initialPlan.districtCode}</Badge>
            {progress && (
              <Badge variant="secondary">
                Checklist: {progress.done}/{progress.required}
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
          <Link
            href={`/student/plans/${initialPlan.id}/matches`}
            className="inline-flex h-9 items-center justify-center rounded-md bg-primary px-3.5 text-sm font-medium text-primary-foreground hover:bg-primary/90"
          >
            Find &amp; Invite Scribes
          </Link>
          <Link
            href="/student"
            className="inline-flex h-9 items-center justify-center rounded-md border border-border bg-card px-3.5 text-sm font-medium text-foreground hover:bg-muted"
          >
            All Plans
          </Link>
        </div>
      </header>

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
          Exam Sessions ({sessions.length})
        </h2>
        <Card>
          <CardContent className="p-4">
            <form
              onSubmit={handleAddSession}
              className="grid gap-3 sm:grid-cols-4"
            >
              <label className="space-y-1 text-xs">
                <span className="font-medium text-foreground">Start</span>
                <input
                  type="datetime-local"
                  required
                  value={startLocal}
                  onChange={(e) => setStartLocal(e.target.value)}
                  className="h-9 w-full rounded-md border border-border bg-card px-2 text-sm"
                />
              </label>
              <label className="space-y-1 text-xs">
                <span className="font-medium text-foreground">End</span>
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
                      {new Date(s.startAt).toLocaleString()} →{" "}
                      {new Date(s.endAt).toLocaleString()}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Planned extra time: +{s.plannedExtraMinutes} min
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
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-semibold text-foreground">
          Nominated Scribes ({nominations.length})
        </h2>
        {nominations.length === 0 ? (
          <Card>
            <CardContent className="p-6 text-sm text-muted-foreground">
              No scribes invited yet.{" "}
              <Link
                href={`/student/plans/${initialPlan.id}/matches`}
                className="font-medium text-primary underline underline-offset-2"
              >
                Search eligible scribes
              </Link>{" "}
              to send private invitations.
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {nominations.map((n) => {
              const contact = revealed[n.nominationId];
              return (
                <Card key={n.nominationId}>
                  <CardHeader className="pb-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge>{n.slot}</Badge>
                      <Badge variant="outline">{n.invitationStatus}</Badge>
                      <Badge variant="secondary">{n.confirmationStatus}</Badge>
                    </div>
                    <CardTitle className="pt-1 text-base">
                      {n.scribeDisplayName}
                    </CardTitle>
                    <CardDescription>
                      Authority decision (Student-reported): {n.authorityStatus}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3 text-sm">
                    <div className="flex flex-wrap gap-2">
                      {n.invitationStatus === "ACCEPTED" &&
                        n.confirmationStatus !== "CONFIRMED" && (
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
                        <>
                          <Button
                            size="sm"
                            variant="outline"
                            disabled={busy}
                            onClick={() => handleRevealContact(n.nominationId)}
                          >
                            Reveal Contact
                          </Button>
                          <Button
                            size="sm"
                            variant="secondary"
                            disabled={busy}
                            onClick={() => handleReportHelp(n.nominationId)}
                          >
                            Report Scribe Helped
                          </Button>
                        </>
                      )}
                      {n.conversationId && (
                        <Link
                          href={`/messages/${n.conversationId}`}
                          className="inline-flex h-9 items-center justify-center rounded-md border border-border bg-card px-3 text-sm font-medium text-foreground hover:bg-muted"
                        >
                          Messages
                        </Link>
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

                    {contact && (
                      <div className="rounded-md border border-border bg-muted/60 p-2.5 text-xs">
                        <p className="font-medium text-foreground">
                          Phone: {contact.phone}
                        </p>
                        {contact.whatsappUrl ? (
                          <a
                            href={contact.whatsappUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-medium text-primary underline underline-offset-2"
                          >
                            Open in WhatsApp ↗
                          </a>
                        ) : (
                          <p className="text-muted-foreground">
                            Synthetic demo number — WhatsApp link disabled.
                          </p>
                        )}
                      </div>
                    )}

                    <div className="flex flex-wrap items-center gap-2 border-t border-border pt-2.5">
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
                            disabled={busy}
                            onClick={() =>
                              handleAuthorityDecision(n.nominationId, d)
                            }
                          >
                            {d}
                          </Button>
                        ),
                      )}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </section>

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
                        {phase.position}. {phase.phase_key.replace(/_/g, " ")}
                      </CardTitle>
                      <CardDescription>Status: {phase.status}</CardDescription>
                    </div>
                    <Button
                      size="sm"
                      variant={
                        phase.status === "COMPLETED" ? "outline" : "secondary"
                      }
                      disabled={busy}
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
                    const checked = Boolean(item.completed_at);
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
    </div>
  );
}
