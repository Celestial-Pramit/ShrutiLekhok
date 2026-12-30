import { describe, expect, it } from "vitest";
import {
  checkAcademicLimitSchema,
  matchAvailabilitySummarySchema,
  reportAccommodationSchema,
  reportMessageSchema,
  reportMilestoneSchema,
  reportSubmissionSchema,
  reviewReportSchema,
  searchPolicySchema,
  sendMessageSchema,
  setChecklistItemSchema,
  setPhaseCompleteSchema,
} from "@/lib/validation/coordination";

const VALID_UUID = "11111111-1111-4111-8111-111111111111";
const OTHER_UUID = "22222222-2222-4222-8222-222222222222";

describe("Coordination 012-016 Zod schemas", () => {
  it("validates timeline checklist and phase updates", () => {
    expect(
      setChecklistItemSchema.safeParse({
        planId: VALID_UUID,
        itemId: OTHER_UUID,
        done: true,
      }).success,
    ).toBe(true);
    expect(
      setPhaseCompleteSchema.safeParse({
        planId: VALID_UUID,
        phaseId: OTHER_UUID,
        done: false,
      }).success,
    ).toBe(true);
  });

  it("validates messaging length and idempotency requestKey", () => {
    expect(
      sendMessageSchema.safeParse({
        threadId: VALID_UUID,
        content: "Hello",
        requestKey: OTHER_UUID,
      }).success,
    ).toBe(true);
    expect(
      sendMessageSchema.safeParse({
        threadId: VALID_UUID,
        content: "   ",
        requestKey: OTHER_UUID,
      }).success,
    ).toBe(false);
  });

  it("validates submission, milestone, and accommodation clearing with null", () => {
    expect(
      reportSubmissionSchema.safeParse({
        planId: VALID_UUID,
        submittedOn: null,
      }).success,
    ).toBe(true);
    expect(
      reportSubmissionSchema.safeParse({
        planId: VALID_UUID,
        submittedOn: "2026-12-30",
        office: "Dhaka Board",
      }).success,
    ).toBe(true);
    expect(
      reportMilestoneSchema.safeParse({ planId: VALID_UUID, outcome: "MET" })
        .success,
    ).toBe(true);
    expect(
      reportAccommodationSchema.safeParse({
        planId: VALID_UUID,
        outcome: null,
      }).success,
    ).toBe(true);
  });

  it("validates moderation reporting and review outcomes", () => {
    expect(
      reportMessageSchema.safeParse({
        messageId: VALID_UUID,
        reason: "CONTACT_SHARING",
      }).success,
    ).toBe(true);
    expect(
      reviewReportSchema.safeParse({
        reportId: VALID_UUID,
        outcome: "RESOLVED",
        restrictAccount: false,
      }).success,
    ).toBe(true);
  });

  it("validates assistant read-only tool inputs", () => {
    expect(
      searchPolicySchema.safeParse({ queryText: "HSC", localeCode: "bn" })
        .success,
    ).toBe(true);
    expect(
      searchPolicySchema.safeParse({ queryText: "a", localeCode: "en" })
        .success,
    ).toBe(false);
    expect(
      checkAcademicLimitSchema.safeParse({
        candidate: "SSC",
        qualification: "CLASS_8",
      }).success,
    ).toBe(true);
    expect(
      matchAvailabilitySummarySchema.safeParse({
        planId: VALID_UUID,
        requestedSlot: "PRIMARY",
      }).success,
    ).toBe(true);
  });
});
