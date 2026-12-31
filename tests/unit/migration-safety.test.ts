import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

function readMigration(filename: string): string {
  return fs.readFileSync(
    path.join(process.cwd(), "supabase", "migrations", filename),
    "utf8",
  );
}

describe("new SQL migrations (019, 020, 021) static safety checks", () => {
  it("enforces removed_at is null and effective end time in migration 019", () => {
    const sql = readMigration("20261231120000_invitation_context.sql");
    expect(sql).toContain("es.removed_at is null");
    expect(sql).toContain("make_interval(mins => es.planned_extra_minutes)");
    expect(sql).toContain("security definer set search_path=''");
    expect(sql).toContain("revoke all on function public.get_my_invitations(integer) from public,anon,authenticated;");
    expect(sql).toContain("Rollback:");
  });

  it("suppresses blocked, inactive, and contact-bearing previews in migration 020", () => {
    const sql = readMigration("20261231120100_conversation_context.sql");
    expect(sql).toContain("a.association_status<>'CURRENT' then null");
    expect(sql).toContain("private.thread_blocks");
    expect(sql).toContain("[^0-9০-৯]");
    expect(sql).toContain("security definer set search_path=''");
    expect(sql).toContain("revoke all on function public.get_my_conversations() from public,anon,authenticated;");
    expect(sql).toContain("Rollback:");
  });

  it("enforces strict role gates, search_path, and revokes in migration 021", () => {
    const sql = readMigration("20261231120200_admin_and_account_extras.sql");
    expect(sql).toContain("private.actor('ADMIN')");
    expect(sql).toContain("private.actor('STUDENT')");
    expect(sql).toContain("p.archived_at is not null");
    expect(sql).toContain("revoke all on function public.get_admin_overview() from public,anon,authenticated;");
    expect(sql).toContain("revoke all on function public.get_audit_log_filtered(text,text,integer) from public,anon,authenticated;");
    expect(sql).toContain("revoke all on function public.get_my_archived_plans() from public,anon,authenticated;");
    expect(sql).toContain("Rollback:");
  });
});
