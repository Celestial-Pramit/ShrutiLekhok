import { describe, expect, it } from "vitest";
import { getStudentPlanNextStep } from "@/lib/student/next-step";
import type { StudentNominationItem } from "@/lib/validation/inbox";

const PLAN_ID = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";

function makeNom(overrides: Partial<StudentNominationItem> = {}): StudentNominationItem {
  return {
    nominationId: "11111111-1111-4111-8111-111111111111",
    invitationId: "22222222-2222-4222-8222-222222222222",
    conversationId: "33333333-3333-4333-8333-333333333333",
    examPlanId: PLAN_ID,
    scribeUserId: "44444444-4444-4444-8444-444444444444",
    scribeDisplayName: "Demo Scribe",
    slot: "PRIMARY",
    associationStatus: "CURRENT",
    invitationStatus: "INVITED",
    createdAt: "2027-01-10T06:00:00+06:00",
    expiresAt: null,
    respondedAt: null,
    confirmationStatus: "NOT_CONFIRMED",
    availabilityStatus: "AVAILABLE",
    authorityStatus: "UNKNOWN",
    authorityReportedAt: null,
    candidateLevel: "HSC",
    districtCode: "DHAKA",
    ...overrides,
  };
}

describe("student plan next-step recommendations", () => {
  it("prompts to add sessions when schedule is incomplete", () => {
    const step = getStudentPlanNextStep({ id: PLAN_ID, scheduleComplete: false });
    expect(step.primaryLabel).toBe("Add exam sessions");
    expect(step.tone).toBe("attention");
  });

  it("prompts to find eligible scribes when schedule is ready with no nominations", () => {
    const step = getStudentPlanNextStep({
      id: PLAN_ID,
      scheduleComplete: true,
      nominations: [],
    });
    expect(step.primaryLabel).toBe("Find eligible scribes");
    expect(step.primaryHref).toBe(`/student/plans/${PLAN_ID}/matches`);
  });

  it("prioritizes RECHECK_REQUIRED over other states", () => {
    const step = getStudentPlanNextStep({
      id: PLAN_ID,
      scheduleComplete: true,
      nominations: [makeNom({ availabilityStatus: "RECHECK_REQUIRED" })],
    });
    expect(step.primaryLabel).toBe("Review availability");
    expect(step.tone).toBe("attention");
  });

  it("prompts to confirm when scribe accepted but not confirmed", () => {
    const step = getStudentPlanNextStep({
      id: PLAN_ID,
      scheduleComplete: true,
      nominations: [makeNom({ invitationStatus: "ACCEPTED", confirmationStatus: "NOT_CONFIRMED" })],
    });
    expect(step.primaryLabel).toBe("Confirm scribe");
    expect(step.tone).toBe("attention");
  });

  it("shows readiness message when primary is confirmed and approved", () => {
    const step = getStudentPlanNextStep({
      id: PLAN_ID,
      scheduleComplete: true,
      nominations: [
        makeNom({
          invitationStatus: "ACCEPTED",
          confirmationStatus: "CONFIRMED",
          authorityStatus: "APPROVED",
        }),
      ],
      progress: {
        done: 8,
        required: 8,
        milestone_date: "2027-01-28",
        reported_ready: true,
      },
    });
    expect(step.primaryLabel).toBe("Review readiness");
    expect(step.tone).toBe("ready");
    expect(step.message).toContain("reported ready");
  });

  it("flags reported authority rejection as attention", () => {
    const step = getStudentPlanNextStep({
      id: PLAN_ID,
      scheduleComplete: true,
      nominations: [
        makeNom({
          invitationStatus: "ACCEPTED",
          confirmationStatus: "CONFIRMED",
          authorityStatus: "REJECTED",
        }),
      ],
    });
    expect(step.primaryLabel).toBe("Review nomination");
    expect(step.secondaryLabel).toBe("Find replacement");
    expect(step.tone).toBe("attention");
  });
});
