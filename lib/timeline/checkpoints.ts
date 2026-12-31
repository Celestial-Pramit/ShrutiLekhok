/**
 * Pure, database-state-driven agreement checkpoint calculators for both
 * Student examination plans and Scribe invitations.
 *
 * Checkpoints automatically reflect real workflow progress—no manual
 * checkboxes or fabricated completion states.
 */

import type { StudentNominationItem, ScribeInvitationItem } from "@/lib/validation/inbox";

export type CheckpointStatus = "done" | "current" | "attention" | "upcoming";

export interface AgreementCheckpoint {
  key: string;
  label: string;
  detail: string;
  status: CheckpointStatus;
}

export interface StudentCheckpointInput {
  scheduleComplete: boolean;
  sessionCount: number;
  submissionDate: string | null;
  nominations: readonly StudentNominationItem[];
}

export function buildStudentCheckpoints(
  input: StudentCheckpointInput,
): AgreementCheckpoint[] {
  const active = input.nominations.filter(
    (n) =>
      n.associationStatus === "CURRENT" && n.confirmationStatus !== "CANCELLED",
  );

  const scheduleDone = input.scheduleComplete && input.sessionCount > 0;
  const invitedDone = active.length > 0;
  const acceptedNom = active.find((n) => n.invitationStatus === "ACCEPTED");
  const acceptedDone = Boolean(acceptedNom);
  const confirmedNom = active.find(
    (n) =>
      n.confirmationStatus === "CONFIRMED" && n.authorityStatus !== "REJECTED",
  );
  const confirmedDone = Boolean(confirmedNom);
  const approvedNom = active.find((n) => n.authorityStatus === "APPROVED");
  const rejectedOnly =
    !approvedNom &&
    active.length > 0 &&
    active.some((n) => n.authorityStatus === "REJECTED");
  const needsRecheck = active.some(
    (n) => n.availabilityStatus === "RECHECK_REQUIRED",
  );

  const submittedDone = Boolean(input.submissionDate) || Boolean(approvedNom);
  const authorityDone = Boolean(approvedNom);

  const raw: Array<{
    key: string;
    label: string;
    done: boolean;
    attention?: boolean;
    doneDetail: string;
    pendingDetail: string;
    attentionDetail?: string;
  }> = [
    {
      key: "schedule",
      label: "Plan & Schedule",
      done: scheduleDone,
      doneDetail: `${input.sessionCount} session${input.sessionCount === 1 ? "" : "s"} confirmed`,
      pendingDetail:
        input.sessionCount > 0
          ? "Confirm your schedule to start matching"
          : "Add your examination sessions",
    },
    {
      key: "invited",
      label: "Scribe Invited",
      done: invitedDone,
      doneDetail: `${active.length} active nomination${active.length === 1 ? "" : "s"}`,
      pendingDetail: "Send a private invitation to an eligible scribe",
    },
    {
      key: "accepted",
      label: "Scribe Accepted",
      done: acceptedDone,
      attention: !acceptedDone && active.every((n) => n.invitationStatus === "DECLINED") && active.length > 0,
      doneDetail: acceptedNom
        ? `${acceptedNom.scribeDisplayName} accepted`
        : "Accepted by volunteer",
      pendingDetail: invitedDone
        ? "Waiting for the scribe to respond"
        : "Unlocks after sending an invitation",
      attentionDetail: "Declined — invite another eligible scribe",
    },
    {
      key: "confirmed",
      label: "Agreement Confirmed",
      done: confirmedDone,
      attention: needsRecheck,
      doneDetail: "Contact unlock & private coordination active",
      pendingDetail: acceptedDone
        ? "Confirm the accepted scribe to finalize"
        : "Confirm once a scribe accepts",
      attentionDetail: "Schedule changed — recheck availability",
    },
    {
      key: "submitted",
      label: "Application Submitted",
      done: submittedDone,
      doneDetail: input.submissionDate
        ? `Submitted ${input.submissionDate}`
        : "Recorded in application tracker",
      pendingDetail: "Record your official submission date",
    },
    {
      key: "authority",
      label: "Authority Decision",
      done: authorityDone,
      attention: rejectedOnly,
      doneDetail: "Student-reported approval recorded",
      pendingDetail: submittedDone
        ? "Record the examination authority outcome"
        : "Final checkpoint after submission",
      attentionDetail: "Student-reported rejection — review or replace scribe",
    },
  ];

  let currentAssigned = false;
  return raw.map((step) => {
    if (step.attention) {
      if (!step.done) currentAssigned = true;
      return {
        key: step.key,
        label: step.label,
        detail: step.attentionDetail ?? step.pendingDetail,
        status: "attention" as const,
      };
    }
    if (step.done) {
      return {
        key: step.key,
        label: step.label,
        detail: step.doneDetail,
        status: "done" as const,
      };
    }
    if (!currentAssigned) {
      currentAssigned = true;
      return {
        key: step.key,
        label: step.label,
        detail: step.pendingDetail,
        status: "current" as const,
      };
    }
    return {
      key: step.key,
      label: step.label,
      detail: step.pendingDetail,
      status: "upcoming" as const,
    };
  });
}

export function buildScribeCheckpoints(
  inv: ScribeInvitationItem,
  examEnded: boolean,
): AgreementCheckpoint[] {
  const isDeclined = inv.invitationStatus === "DECLINED";
  const isCancelled = inv.confirmationStatus === "CANCELLED";
  const isAccepted = inv.invitationStatus === "ACCEPTED";
  const isConfirmed =
    inv.associationStatus === "CURRENT" &&
    inv.confirmationStatus === "CONFIRMED" &&
    !isCancelled;
  const isApproved = inv.authorityStatus === "APPROVED";
  const isRejected = inv.authorityStatus === "REJECTED";
  const needsRecheck =
    inv.associationStatus === "CURRENT" &&
    inv.availabilityStatus === "RECHECK_REQUIRED" &&
    !isRejected;

  const raw: Array<{
    key: string;
    label: string;
    done: boolean;
    attention?: boolean;
    doneDetail: string;
    pendingDetail: string;
    attentionDetail?: string;
  }> = [
    {
      key: "invited",
      label: "Invited",
      done: true,
      doneDetail: "Invitation received",
      pendingDetail: "Waiting",
    },
    {
      key: "accepted",
      label: "Accepted",
      done: isAccepted,
      attention: isDeclined || isCancelled,
      doneDetail: "You accepted",
      pendingDetail: "Respond to invite",
      attentionDetail: isDeclined ? "Declined" : "Cancelled",
    },
    {
      key: "confirmed",
      label: "Confirmed",
      done: isConfirmed,
      attention: needsRecheck,
      doneDetail: "Student confirmed",
      pendingDetail: "Awaiting confirmation",
      attentionDetail: "Recheck availability",
    },
    {
      key: "authority",
      label: "Authority",
      done: isApproved,
      attention: isRejected,
      doneDetail: "Approved (reported)",
      pendingDetail: "Pending outcome",
      attentionDetail: "Rejected (reported)",
    },
    {
      key: "completed",
      label: "Exam Done",
      done: examEnded && isConfirmed && !isRejected,
      doneDetail: "Session ended",
      pendingDetail: "Upcoming",
    },
  ];

  let currentAssigned = false;
  return raw.map((step) => {
    if (step.attention) {
      if (!step.done) currentAssigned = true;
      return {
        key: step.key,
        label: step.label,
        detail: step.attentionDetail ?? step.pendingDetail,
        status: "attention" as const,
      };
    }
    if (step.done) {
      return {
        key: step.key,
        label: step.label,
        detail: step.doneDetail,
        status: "done" as const,
      };
    }
    if (!currentAssigned && !isDeclined && !isCancelled) {
      currentAssigned = true;
      return {
        key: step.key,
        label: step.label,
        detail: step.pendingDetail,
        status: "current" as const,
      };
    }
    return {
      key: step.key,
      label: step.label,
      detail: step.pendingDetail,
      status: "upcoming" as const,
    };
  });
}

export function countCompletedCheckpoints(
  checkpoints: readonly AgreementCheckpoint[],
): { done: number; total: number; percent: number } {
  const total = checkpoints.length;
  const done = checkpoints.filter((c) => c.status === "done").length;
  const percent = total > 0 ? Math.round((done / total) * 100) : 0;
  return { done, total, percent };
}
