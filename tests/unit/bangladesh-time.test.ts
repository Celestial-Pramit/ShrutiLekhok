import { describe, expect, it } from "vitest";
import {
  isoToBangladeshLocal,
  parseBangladeshLocalToIso,
} from "@/lib/time/bangladesh";

describe("Bangladesh timezone helpers (Asia/Dhaka UTC+06:00)", () => {
  it("parses local exam/availability input explicitly as UTC+06:00", () => {
    expect(parseBangladeshLocalToIso("2027-02-04T10:00")).toBe(
      "2027-02-04T04:00:00.000Z",
    );
    expect(parseBangladeshLocalToIso("2027-02-04T00:30")).toBe(
      "2027-02-03T18:30:00.000Z",
    );
  });

  it("round-trips ISO UTC timestamps back to Bangladesh datetime-local strings", () => {
    const local = "2027-03-15T14:45";
    const iso = parseBangladeshLocalToIso(local);
    expect(iso).not.toBeNull();
    expect(isoToBangladeshLocal(iso!)).toBe(local);
  });

  it("rejects malformed and rollover calendar dates", () => {
    expect(parseBangladeshLocalToIso("")).toBeNull();
    expect(parseBangladeshLocalToIso("2027-02-30T10:00")).toBeNull();
    expect(parseBangladeshLocalToIso("2027-13-01T10:00")).toBeNull();
    expect(parseBangladeshLocalToIso("2027-02-04T25:00")).toBeNull();
    expect(parseBangladeshLocalToIso("not-a-date")).toBeNull();
  });

  it("returns empty string for invalid ISO values", () => {
    expect(isoToBangladeshLocal("invalid")).toBe("");
  });
});
