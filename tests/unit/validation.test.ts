import { describe, expect, it } from "vitest";
import {
  buildWhatsAppUrl,
  inviteScribeSchema,
  isSyntheticDemoPhone,
  nominationActionSchema,
  normalizeBdPhone,
  reportDecisionSchema,
  reportHelpSchema,
  reviewScribeSchema,
  setContactSchema,
} from "@/lib/validation/rpc";
import {
  availabilityWindowSchema,
  updateAvailabilityWindowSchema,
  upsertScribeProfileSchema,
} from "@/lib/validation/scribe";
import {
  createExamPlanSchema,
  examSessionSchema,
  removeExamSessionSchema,
  updateExamPlanSchema,
} from "@/lib/validation/exam-plan";
import {
  expireInvitationsSchema,
  getInvitationDetailsSchema,
  listMyInvitationsSchema,
  listPlanNominationsSchema,
  replaceScribeSchema,
} from "@/lib/validation/inbox";

const VALID_UUID = "11111111-1111-4111-8111-111111111111";
const OTHER_UUID = "22222222-2222-4222-8222-222222222222";

describe("Bangladesh phone normalization and WhatsApp link builder", () => {
  it("normalizes valid local and international mobile formats", () => {
    expect(normalizeBdPhone("01712345678")).toBe("+8801712345678");
    expect(normalizeBdPhone("017 1234-5678")).toBe("+8801712345678");
    expect(normalizeBdPhone("8801812345678")).toBe("+8801812345678");
    expect(normalizeBdPhone("+8801912345678")).toBe("+8801912345678");
  });

  it("rejects invalid prefixes and wrong lengths", () => {
    expect(normalizeBdPhone("01212345678")).toBeNull();
    expect(normalizeBdPhone("0171234")).toBeNull();
    expect(normalizeBdPhone("not-a-phone")).toBeNull();
  });

  it("blocks reserved synthetic demo phone numbers from launching WhatsApp", () => {
    expect(isSyntheticDemoPhone("+8801700000001")).toBe(true);
    expect(buildWhatsAppUrl("+8801700000001")).toBeNull();
    expect(isSyntheticDemoPhone("+8801712345678")).toBe(false);
    expect(buildWhatsAppUrl("+8801712345678")).toBe(
      "https://wa.me/8801712345678",
    );
  });
});

describe("RPC Zod validation schemas", () => {
  it("validates setContactSchema and normalizes phone", () => {
    const parsed = setContactSchema.safeParse({
      phone: "01712-345678",
      allowReveal: true,
    });
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.phone).toBe("+8801712345678");
    }
  });

  it("validates inviteScribeSchema slots and UUIDs", () => {
    expect(
      inviteScribeSchema.safeParse({
        planId: VALID_UUID,
        scribeId: OTHER_UUID,
        requestedSlot: "PRIMARY",
      }).success,
    ).toBe(true);

    expect(
      inviteScribeSchema.safeParse({
        planId: "not-a-uuid",
        scribeId: OTHER_UUID,
        requestedSlot: "PRIMARY",
      }).success,
    ).toBe(false);
  });

  it("accepts only allowed nomination operations", () => {
    expect(
      nominationActionSchema.safeParse({
        nominationId: VALID_UUID,
        op: "CONFIRM",
      }).success,
    ).toBe(true);
    expect(
      nominationActionSchema.safeParse({
        nominationId: VALID_UUID,
        op: "DELETE",
      }).success,
    ).toBe(false);
  });

  it("matches report_decision constraint (no UNKNOWN events)", () => {
    expect(
      reportDecisionSchema.safeParse({
        nominationId: VALID_UUID,
        decision: "APPROVED",
        reason: "Letter received",
      }).success,
    ).toBe(true);
    expect(
      reportDecisionSchema.safeParse({
        nominationId: VALID_UUID,
        decision: "UNKNOWN",
      }).success,
    ).toBe(false);
  });

  it("allows explicit null nominationId to withdraw help credit", () => {
    expect(
      reportHelpSchema.safeParse({ planId: VALID_UUID, nominationId: null })
        .success,
    ).toBe(true);
  });

  it("validates admin review outcomes", () => {
    expect(
      reviewScribeSchema.safeParse({
        reviewId: VALID_UUID,
        outcome: "VERIFIED",
      }).success,
    ).toBe(true);
    expect(
      reviewScribeSchema.safeParse({
        reviewId: VALID_UUID,
        outcome: "APPROVED",
      }).success,
    ).toBe(false);
  });
});

describe("Phase 2-4 deployed contract schemas", () => {
  it("validates scribe profile, defaults absent institution to empty string, and blocks phone/link leaks", () => {
    const ok = upsertScribeProfileSchema.safeParse({
      educationLevel: "CLASS_8",
      districtCode: "DHAKA",
      languages: ["bn", "en"],
      subjects: ["Bangla"],
      skills: ["Clear handwriting"],
    });
    expect(ok.success).toBe(true);
    if (ok.success) {
      expect(ok.data.institutionName).toBe("");
    }

    expect(
      upsertScribeProfileSchema.safeParse({
        educationLevel: "CLASS_8",
        districtCode: "DHAKA",
        institutionName: "Call me 01712345678",
      }).success,
    ).toBe(false);

    expect(
      upsertScribeProfileSchema.safeParse({
        educationLevel: "CLASS_8",
        districtCode: "DHAKA",
        skills: ["https://wa.me/8801712345678"],
      }).success,
    ).toBe(false);
  });

  it("requires availability window endAt > startAt for add and update", () => {
    expect(
      availabilityWindowSchema.safeParse({
        districtCode: "DHAKA",
        startAt: "2027-01-10T03:00:00Z",
        endAt: "2027-01-10T09:00:00Z",
      }).success,
    ).toBe(true);

    expect(
      updateAvailabilityWindowSchema.safeParse({
        windowId: VALID_UUID,
        districtCode: "DHAKA",
        startAt: "2027-01-10T09:00:00Z",
        endAt: "2027-01-10T03:00:00Z",
      }).success,
    ).toBe(false);
  });

  it("validates exam plan create/update and session management", () => {
    expect(
      createExamPlanSchema.safeParse({
        candidateLevel: "SSC",
        examType: "PUBLIC",
        examName: "SSC 2027",
        examAuthority: "Dhaka Education Board",
        districtCode: "DHAKA",
      }).success,
    ).toBe(true);

    expect(
      updateExamPlanSchema.safeParse({
        planId: VALID_UUID,
        scheduleComplete: true,
      }).success,
    ).toBe(true);

    expect(
      examSessionSchema.safeParse({
        planId: VALID_UUID,
        startAt: "2027-02-01T04:00:00Z",
        endAt: "2027-02-01T07:00:00Z",
        plannedExtraMinutes: 45,
      }).success,
    ).toBe(true);

    expect(
      removeExamSessionSchema.safeParse({
        planId: VALID_UUID,
        sessionId: OTHER_UUID,
      }).success,
    ).toBe(true);
  });

  it("validates inbox, expiry, and replace schemas", () => {
    expect(listMyInvitationsSchema.safeParse({}).success).toBe(true);
    expect(
      listPlanNominationsSchema.safeParse({ planId: VALID_UUID }).success,
    ).toBe(true);
    expect(
      getInvitationDetailsSchema.safeParse({ nominationId: VALID_UUID })
        .success,
    ).toBe(true);
    expect(
      expireInvitationsSchema.safeParse({ planId: VALID_UUID }).success,
    ).toBe(true);
    expect(
      replaceScribeSchema.safeParse({
        nominationId: VALID_UUID,
        newScribeId: OTHER_UUID,
      }).success,
    ).toBe(true);
  });
});
