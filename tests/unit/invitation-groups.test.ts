import { describe, expect, it } from "vitest";
import {
  classifyScribeInvitation,
  groupScribeInvitations,
  isInvitationFinished,
} from "@/lib/scribe/invitation-groups";
import type { ScribeInvitationItem } from "@/lib/validation/inbox";

const NOW = Date.parse("2027-02-01T06:00:00+06:00");

function makeInv(overrides: Partial<ScribeInvitationItem> = {}): ScribeInvitationItem {
  return {
    nominationId: "11111111-1111-4111-8111-111111111111",
    invitationId: "22222222-2222-4222-8222-222222222222",
    conversationId: "33333333-3333-4333-8333-333333333333",
    slot: "PRIMARY",
    associationStatus: "CURRENT",
    invitationStatus: "ACCEPTED",
    createdAt: "2027-01-10T06:00:00+06:00",
    expiresAt: null,
    respondedAt: "2027-01-11T06:00:00+06:00",
    confirmationStatus: "CONFIRMED",
    availabilityStatus: "AVAILABLE",
    authorityStatus: "PENDING",
    authorityReportedAt: null,
    candidateLevel: "HSC",
    districtCode: "DHAKA",
    ...overrides,
  };
}

describe("scribe invitation grouping", () => {
  it("routes current INVITED items to needs_response", () => {
    expect(
      classifyScribeInvitation(
        makeInv({ invitationStatus: "INVITED", confirmationStatus: "NOT_CONFIRMED" }),
        NOW,
      ),
    ).toBe("needs_response");
  });

  it("routes current ACCEPTED non-rejected future items to active", () => {
    expect(
      classifyScribeInvitation(
        makeInv({ lastSessionEnd: "2027-02-05T13:30:00+06:00" }),
        NOW,
      ),
    ).toBe("active");
  });

  it("moves authority REJECTED nominations to history", () => {
    expect(
      classifyScribeInvitation(makeInv({ authorityStatus: "REJECTED" }), NOW),
    ).toBe("history");
  });

  it("moves finished exams (effective end time in the past) to history", () => {
    const past = makeInv({ lastSessionEnd: "2027-01-25T13:20:00+06:00" });
    expect(isInvitationFinished(past, NOW)).toBe(true);
    expect(classifyScribeInvitation(past, NOW)).toBe("history");
  });

  it("groups mixed invitations cleanly", () => {
    const groups = groupScribeInvitations(
      [
        makeInv({ nominationId: "a", invitationStatus: "INVITED", confirmationStatus: "NOT_CONFIRMED" }),
        makeInv({ nominationId: "b", lastSessionEnd: "2027-02-10T12:00:00+06:00" }),
        makeInv({ nominationId: "c", authorityStatus: "REJECTED" }),
        makeInv({ nominationId: "d", associationStatus: "REPLACED" }),
        makeInv({ nominationId: "e", confirmationStatus: "CANCELLED" }),
      ],
      NOW,
    );

    expect(groups.needs_response.map((i) => i.nominationId)).toEqual(["a"]);
    expect(groups.active.map((i) => i.nominationId)).toEqual(["b"]);
    expect(groups.history.map((i) => i.nominationId)).toEqual(["c", "d", "e"]);
  });
});
