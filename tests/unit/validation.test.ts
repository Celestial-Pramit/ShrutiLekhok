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
  submitVerificationSchema,
  upsertScribeProfileSchema,
} from "@/lib/validation/scribe";
import {
  createExamPlanSchema,
  examSessionSchema,
  updateExamPlanSchema,
} from "@/lib/validation/exam-plan";
import { listNominationsSchema } from "@/lib/validation/inbox";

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

describe("Phase 2-4 domain schemas", () => {
  it("validates scribe profile and rejects invalid education levels", () => {
    expect(
      upsertScribeProfileSchema.safeParse({
        educationLevel: "CLASS_8",
        districtCode: "DHAKA",
        languages: ["bn", "en"],
        subjects: ["Bangla"],
        skills: ["Clear handwriting"],
      }).success,
    ).toBe(true);

    expect(
      upsertScribeProfileSchema.safeParse({
        educationLevel: "PHD",
        districtCode: "DHAKA",
      }).success,
    ).toBe(false);
  });

  it("requires availability window endAt > startAt", () => {
    expect(
      availabilityWindowSchema.safeParse({
        districtCode: "DHAKA",
        startAt: "2027-01-10T03:00:00Z",
        endAt: "2027-01-10T09:00:00Z",
      }).success,
    ).toBe(true);

    expect(
      availabilityWindowSchema.safeParse({
        districtCode: "DHAKA",
        startAt: "2027-01-10T09:00:00Z",
        endAt: "2027-01-10T03:00:00Z",
      }).success,
    ).toBe(false);
  });

  it("validates verification submission types", () => {
    expect(
      submitVerificationSchema.safeParse({
        verificationType: "EDUCATION",
        note: "In-person review requested",
      }).success,
    ).toBe(true);
  });

  it("validates exam plan create/update and session interval ordering", () => {
    expect(
      createExamPlanSchema.safeParse({
        candidateLevel: "SSC",
        examType: "Public",
        examName: "SSC 2027",
        examAuthority: "Dhaka Education Board",
        districtCode: "DHAKA",
      }).success,
    ).toBe(true);

    expect(
      updateExamPlanSchema.safeParse({
        planId: VALID_UUID,
        submissionDate: "2027-01-05",
        milestoneOutcome: "MET",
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
      examSessionSchema.safeParse({
        planId: VALID_UUID,
        startAt: "2027-02-01T07:00:00Z",
        endAt: "2027-02-01T04:00:00Z",
      }).success,
    ).toBe(false);
  });

  it("validates nomination inbox filters", () => {
    expect(listNominationsSchema.safeParse({}).success).toBe(true);
    expect(
      listNominationsSchema.safeParse({
        planId: VALID_UUID,
        includeHistory: true,
      }).success,
    ).toBe(true);
  });
});
