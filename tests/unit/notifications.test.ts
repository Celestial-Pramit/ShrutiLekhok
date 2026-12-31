import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  formatUnreadBadge,
  notificationItemSchema,
  unreadCountsSchema,
} from "@/lib/supabase/notifications-rpc";

describe("Notification unread badge formatting", () => {
  it("hides badge at 0 and caps at 99+", () => {
    expect(formatUnreadBadge(0)).toBeNull();
    expect(formatUnreadBadge(-3)).toBeNull();
    expect(formatUnreadBadge(1)).toBe("1");
    expect(formatUnreadBadge(42)).toBe("42");
    expect(formatUnreadBadge(99)).toBe("99");
    expect(formatUnreadBadge(100)).toBe("99+");
    expect(formatUnreadBadge(250)).toBe("99+");
  });
});

describe("Notification RPC schemas", () => {
  it("validates well-formed notification and unread count payloads", () => {
    const validItem = notificationItemSchema.safeParse({
      id: "11111111-1111-4111-8111-111111111111",
      kind: "INVITATION_RECEIVED",
      entity_id: "22222222-2222-4222-8222-222222222222",
      title: "New examination invitation",
      body: "HSC · DHAKA",
      href: "/scribe",
      created_at: "2026-12-31T08:00:00+06:00",
      read_at: null,
    });
    expect(validItem.success).toBe(true);

    const validCounts = unreadCountsSchema.safeParse({
      notifications: 2,
      messages: 3,
      by_thread: { "33333333-3333-4333-8333-333333333333": 3 },
    });
    expect(validCounts.success).toBe(true);
  });
});

describe("Migration 022 security invariants", () => {
  it("uses additive DDL, search_path='', strict revokes/grants, and no destructive drops", () => {
    const sqlPath = path.join(
      process.cwd(),
      "supabase/migrations/20261231150000_notifications_and_read_state.sql",
    );
    const sql = fs.readFileSync(sqlPath, "utf8");

    expect(sql).toMatch(/alter table private\.notifications/i);
    expect(sql).not.toMatch(/create table private\.notifications/i);
    expect(sql).not.toMatch(/^\s*drop table/im);
    expect(sql).toMatch(/set search_path=''/i);
    expect(sql).toMatch(/revoke all on function public\.get_notifications/i);
    expect(sql).toMatch(/grant execute on function public\.get_notifications.*to authenticated/i);
    expect(sql).toMatch(/revoke all on function public\.get_unread_counts/i);
    expect(sql).toMatch(/grant execute on function public\.mark_thread_read.*to authenticated/i);
    expect(sql).toMatch(/notifications_dedupe_key_uidx/i);
    expect(sql).toContain("private.thread_blocks");
    expect(sql).not.toContain("private.conversation_blocks");
    expect(sql).not.toContain("confirmation_status in ('PENDING'");
  });
});

describe("Judge demo story SQL safety invariants", () => {
  it("scopes strictly to synthetic sl-*@example.com accounts and is idempotent", () => {
    const sqlPath = path.join(process.cwd(), "supabase/demo/judge_story.sql");
    const sql = fs.readFileSync(sqlPath, "utf8");

    expect(sql).toContain("sl-student@example.com");
    expect(sql).toContain("sl-student2@example.com");
    expect(sql).toContain("sl-scribe@example.com");
    expect(sql).toContain("sl-backup@example.com");
    expect(sql).toContain("sl-admin@example.com");
    expect(sql).toContain("JUDGE_STORY_V1");
    expect(sql).not.toMatch(/^\s*delete from /im);
  });
});
