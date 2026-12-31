import { describe, expect, it } from "vitest";
import {
  formatAuthorityStatus,
  formatAvailabilityStatus,
  formatConfirmationStatus,
  formatDateEn,
  formatDistrictCode,
  formatInvitationStatus,
  formatLevel,
  formatRole,
  formatSlot,
  formatVerificationStatus,
  getInitials,
} from "@/lib/i18n/labels";

describe("labels helper", () => {
  it("maps core roles and enums to human-readable text", () => {
    expect(formatRole("STUDENT")).toBe("Student");
    expect(formatRole("SCRIBE")).toBe("Scribe");
    expect(formatRole("ADMIN")).toBe("Administrator");
    expect(formatLevel("CLASS_8")).toBe("Class 8");
    expect(formatLevel("HONOURS_1ST_YEAR")).toBe("Honours, 1st year");
    expect(formatSlot("PRIMARY")).toBe("Primary scribe");
    expect(formatSlot("BACKUP")).toBe("Backup scribe");
    expect(formatInvitationStatus("INVITED")).toBe("Invitation sent");
    expect(formatConfirmationStatus("NOT_CONFIRMED")).toBe(
      "Awaiting confirmation",
    );
    expect(formatAvailabilityStatus("RECHECK_REQUIRED")).toBe(
      "Schedule review needed",
    );
    expect(formatAuthorityStatus("UNKNOWN")).toBe("Not recorded");
    expect(formatVerificationStatus("PENDING")).toBe(
      "Verification under review",
    );
    expect(formatDistrictCode("DHAKA")).toBe("Dhaka");
  });

  it("generates initials for English, single-word, and Bangla names", () => {
    expect(getInitials("Pramit Rahman")).toBe("PR");
    expect(getInitials("Sifat")).toBe("S");
    expect(getInitials("প্রমিত রহমান")).toBe("পর");
    expect(getInitials("   ")).toBe("?");
  });

  it("formats ISO dates unambiguously in Bangladesh timezone", () => {
    expect(formatDateEn("2027-01-28")).toBe("28 January 2027");
  });
});
