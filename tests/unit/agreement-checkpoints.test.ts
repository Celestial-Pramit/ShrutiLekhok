import { describe, expect, it } from "vitest";
import {
  buildScribeCheckpoints,
  buildStudentCheckpoints,
  countCompletedCheckpoints,
} from "@/lib/timeline/checkpoints";
import type {
  ScribeInvitationItem,
  StudentNominationItem,
} from "@/lib/validation/inbox";

const baseInvitation: ScribeInvitationItem = {
  nominationId: "nom-1",
  invitationId: "inv-1",
  conversationId: "conv-1",
  slot: "PRIMARY",
  associationStatus: "CURRENT",
  invitationStatus: "INVITED",
  createdAt: "2027-01-01T00:00:00Z",
  expiresAt: null,
  respondedAt: null,
  confirmationStatus: "NOT_CONFIRMED",
  availabilityStatus: "AVAILABLE",
  authorityStatus: "PENDING",
  authorityReportedAt: null,
  candidateLevel: "HSC",
  districtCode: "DHAKA",
  firstSessionStart: "2027-02-01T04:00:00Z",
  lastSessionEnd: "2027-02-03T07:30:00Z",
  sessionCount: 3,
  totalExtraMinutes: 90,
};

const baseNomination: StudentNominationItem = {
  ...baseInvitation,
  examPlanId: "plan-1",
  scribeUserId: "scribe-1",
  scribeDisplayName: "Nusrat Jahan",
};

describe("Agreement checkpoint timelines", () => {
  it("tracks student progression automatically from schedule through approval", () => {
    const start = buildStudentCheckpoints({
      scheduleComplete: false,
      sessionCount: 0,
      submissionDate: null,
      nominations: [],
    });
    expect(start.map((s) => s.status)).toEqual([
      "current",
      "upcoming",
      "upcoming",
      "upcoming",
      "upcoming",
      "upcoming",
    ]);

    const confirmed = buildStudentCheckpoints({
      scheduleComplete: true,
      sessionCount: 3,
      submissionDate: null,
      nominations: [
        {
          ...baseNomination,
          invitationStatus: "ACCEPTED",
          confirmationStatus: "CONFIRMED",
        },
      ],
    });
    expect(confirmed.map((s) => s.status)).toEqual([
      "done",
      "done",
      "done",
      "done",
      "current",
      "upcoming",
    ]);
    expect(countCompletedCheckpoints(confirmed)).toEqual({
      done: 4,
      total: 6,
      percent: 67,
    });

    const approved = buildStudentCheckpoints({
      scheduleComplete: true,
      sessionCount: 3,
      submissionDate: "2027-01-20",
      nominations: [
        {
          ...baseNomination,
          invitationStatus: "ACCEPTED",
          confirmationStatus: "CONFIRMED",
          authorityStatus: "APPROVED",
        },
      ],
    });
    expect(approved.every((s) => s.status === "done")).toBe(true);
    expect(countCompletedCheckpoints(approved).percent).toBe(100);
  });

  it("flags attention states when declined, recheck required, or rejected", () => {
    const declined = buildStudentCheckpoints({
      scheduleComplete: true,
      sessionCount: 2,
      submissionDate: null,
      nominations: [{ ...baseNomination, invitationStatus: "DECLINED" }],
    });
    expect(declined.find((s) => s.key === "accepted")?.status).toBe("attention");

    const rejected = buildStudentCheckpoints({
      scheduleComplete: true,
      sessionCount: 2,
      submissionDate: "2027-01-20",
      nominations: [
        {
          ...baseNomination,
          invitationStatus: "ACCEPTED",
          confirmationStatus: "CONFIRMED",
          authorityStatus: "REJECTED",
        },
      ],
    });
    expect(rejected.find((s) => s.key === "authority")?.status).toBe("attention");
  });

  it("tracks scribe checkpoints automatically including exam completion", () => {
    const pending = buildScribeCheckpoints(baseInvitation, false);
    expect(pending.map((s) => s.status)).toEqual([
      "done",
      "current",
      "upcoming",
      "upcoming",
      "upcoming",
    ]);

    const finished = buildScribeCheckpoints(
      {
        ...baseInvitation,
        invitationStatus: "ACCEPTED",
        confirmationStatus: "CONFIRMED",
        authorityStatus: "APPROVED",
      },
      true,
    );
    expect(finished.every((s) => s.status === "done")).toBe(true);
  });
});
