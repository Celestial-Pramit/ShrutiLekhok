import { describe, expect, it } from "vitest";
import {
  buildWhatsAppUrl,
  inviteScribeSchema,
  nominationActionSchema,
  normalizeBdPhone,
  reportDecisionSchema,
  reportHelpSchema,
  reviewScribeSchema,
  setContactSchema,
} from "@/lib/validation/rpc";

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

  it("builds wa.me URL only for normalized +880 mobile numbers", () => {
    expect(buildWhatsAppUrl("+8801712345678")).toBe(
      "https://wa.me/8801712345678",
    );
    expect(buildWhatsAppUrl("01712345678")).toBeNull();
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
