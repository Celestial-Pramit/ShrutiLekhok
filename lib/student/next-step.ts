import type { StudentNominationItem } from "@/lib/validation/inbox";

export interface StudentNextStep {
  message: string;
  primaryLabel: string;
  primaryHref: string;
  secondaryLabel: string;
  secondaryHref: string;
  tone: "default" | "attention" | "ready";
}

export interface StudentPlanContext {
  id: string;
  scheduleComplete: boolean;
  nominations?: StudentNominationItem[] | null;
  progress?: {
    done: number;
    required: number;
    milestone_date: string | null;
    reported_ready: boolean;
  } | null;
}

export function getStudentPlanNextStep(plan: StudentPlanContext): StudentNextStep {
  const planHref = `/student/plans/${plan.id}`;
  const scheduleHref = `${planHref}#schedule`;
  const matchesHref = `${planHref}/matches`;

  if (!plan.scheduleComplete) {
    return {
      message: "Add your examination sessions and confirm the schedule.",
      primaryLabel: "Add exam sessions",
      primaryHref: scheduleHref,
      secondaryLabel: "Open plan",
      secondaryHref: planHref,
      tone: "attention",
    };
  }

  const nominations = plan.nominations;
  if (!nominations) {
    return {
      message: "Open your plan to check invitations and preparation progress.",
      primaryLabel: "Continue preparation",
      primaryHref: planHref,
      secondaryLabel: "Find scribes",
      secondaryHref: matchesHref,
      tone: "default",
    };
  }

  const current = nominations.filter((n) => n.associationStatus === "CURRENT");
  const needsRecheck = current.some(
    (n) => n.availabilityStatus === "RECHECK_REQUIRED",
  );
  if (needsRecheck) {
    return {
      message:
        "Your schedule changed — review scribe availability before continuing.",
      primaryLabel: "Review availability",
      primaryHref: planHref,
      secondaryLabel: "Review schedule",
      secondaryHref: scheduleHref,
      tone: "attention",
    };
  }

  const acceptedUnconfirmed = current.find(
    (n) =>
      n.invitationStatus === "ACCEPTED" &&
      n.confirmationStatus === "NOT_CONFIRMED",
  );
  if (acceptedUnconfirmed) {
    return {
      message: "A scribe accepted your invitation — confirm the pairing next.",
      primaryLabel: "Confirm scribe",
      primaryHref: planHref,
      secondaryLabel: "Find scribes",
      secondaryHref: matchesHref,
      tone: "attention",
    };
  }

  const primaryConfirmed = current.find(
    (n) => n.slot === "PRIMARY" && n.confirmationStatus === "CONFIRMED",
  );
  if (primaryConfirmed) {
    if (primaryConfirmed.authorityStatus === "REJECTED") {
      return {
        message:
          "Authority rejection was reported — review your primary scribe or find a replacement.",
        primaryLabel: "Review nomination",
        primaryHref: planHref,
        secondaryLabel: "Find replacement",
        secondaryHref: matchesHref,
        tone: "attention",
      };
    }

    if (primaryConfirmed.authorityStatus === "APPROVED") {
      return {
        message: plan.progress?.reported_ready
          ? "Preparation is reported ready. Review final exam details."
          : "Primary scribe approved (reported). Complete any remaining checklist items.",
        primaryLabel: "Review readiness",
        primaryHref: planHref,
        secondaryLabel: "Open plan",
        secondaryHref: planHref,
        tone: "ready",
      };
    }

    return {
      message:
        "Primary scribe confirmed. Prepare your official form and record the authority decision.",
      primaryLabel: "Continue preparation",
      primaryHref: planHref,
      secondaryLabel: "Find backup scribe",
      secondaryHref: matchesHref,
      tone: "ready",
    };
  }

  const invited = current.some((n) => n.invitationStatus === "INVITED");
  if (invited) {
    return {
      message: "Invitation sent — waiting for the scribe to respond.",
      primaryLabel: "Review invitations",
      primaryHref: planHref,
      secondaryLabel: "Find more scribes",
      secondaryHref: matchesHref,
      tone: "default",
    };
  }

  return {
    message: "Schedule ready — find and invite eligible scribes.",
    primaryLabel: "Find eligible scribes",
    primaryHref: matchesHref,
    secondaryLabel: "Open plan",
    secondaryHref: planHref,
    tone: "default",
  };
}
