import { describe, expect, it } from "vitest";
import {
  adminOverviewSchema,
  archivedPlansSchema,
  filteredAuditLogSchema,
} from "@/lib/supabase/extras-rpc";

describe("migration 021 RPC response schemas", () => {
  it("validates get_admin_overview payload", () => {
    const parsed = adminOverviewSchema.safeParse({
      pending_verifications: 2,
      open_reports: 1,
      total_audit_events: 120,
    });
    expect(parsed.success).toBe(true);
    expect(
      adminOverviewSchema.safeParse({ pending_verifications: -1 }).success,
    ).toBe(false);
  });

  it("validates get_audit_log_filtered payload", () => {
    const parsed = filteredAuditLogSchema.safeParse([
      {
        id: 42,
        actor: "11111111-1111-4111-8111-111111111111",
        action: "CONTACT_READ",
        entity: "nomination",
        entity_id: "22222222-2222-4222-8222-222222222222",
        occurred_at: "2027-01-10T06:00:00+00:00",
      },
    ]);
    expect(parsed.success).toBe(true);
  });

  it("validates get_my_archived_plans payload", () => {
    const parsed = archivedPlansSchema.safeParse([
      {
        id: "33333333-3333-4333-8333-333333333333",
        exam_name: "SSC 2026",
        candidate_level: "SSC",
        district_code: "DHAKA",
        archived_at: "2027-01-15T06:00:00+00:00",
        created_at: "2027-01-01T06:00:00+00:00",
      },
    ]);
    expect(parsed.success).toBe(true);
  });
});
