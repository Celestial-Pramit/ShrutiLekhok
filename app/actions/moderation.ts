"use server";

import { unstable_noStore as noStore } from "next/cache";
import { requireActionProfile } from "@/lib/auth/session";
import { callCoordinationRpc } from "@/lib/supabase/coordination-rpc";
import {
  rpcGetAdminOverview,
  rpcGetAuditLogFiltered,
} from "@/lib/supabase/extras-rpc";
import { createClient } from "@/lib/supabase/server";
import {
  pageOffsetSchema,
  reportMessageSchema,
  reviewReportSchema,
} from "@/lib/validation/coordination";

export async function reportMessage(rawInput: unknown) {
  const auth = await requireActionProfile();
  if (!auth.ok) return auth;

  const parsed = reportMessageSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      ok: false as const,
      error: {
        code: "VALIDATION_ERROR",
        message:
          parsed.error.issues[0]?.message ?? "Invalid message report payload.",
      },
    };
  }

  const db = await createClient();
  return callCoordinationRpc(db, "report_message", {
    message: parsed.data.messageId,
    reason: parsed.data.reason,
    ...(parsed.data.details !== undefined
      ? { details: parsed.data.details }
      : {}),
  });
}

export async function listMyReports() {
  noStore();
  const auth = await requireActionProfile();
  if (!auth.ok) return auth;

  const db = await createClient();
  return callCoordinationRpc(db, "get_my_reports", {});
}

export async function listModerationReports(rawInput: unknown = {}) {
  noStore();
  const auth = await requireActionProfile("ADMIN");
  if (!auth.ok) return auth;

  const parsed = pageOffsetSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      ok: false as const,
      error: {
        code: "VALIDATION_ERROR",
        message: "Invalid report pagination offset.",
      },
    };
  }

  const db = await createClient();
  return callCoordinationRpc(db, "get_reports", {
    page_offset: parsed.data.pageOffset,
  });
}

export async function reviewModerationReport(rawInput: unknown) {
  const auth = await requireActionProfile("ADMIN");
  if (!auth.ok) return auth;

  const parsed = reviewReportSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      ok: false as const,
      error: {
        code: "VALIDATION_ERROR",
        message: "Invalid moderation review request.",
      },
    };
  }

  const db = await createClient();
  return callCoordinationRpc(db, "review_report", {
    report: parsed.data.reportId,
    outcome: parsed.data.outcome,
    restrict_account: parsed.data.restrictAccount,
  });
}

export async function listAuditLog(rawInput: unknown = {}) {
  noStore();
  const auth = await requireActionProfile("ADMIN");
  if (!auth.ok) return auth;

  const parsed = pageOffsetSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      ok: false as const,
      error: {
        code: "VALIDATION_ERROR",
        message: "Invalid audit log pagination offset.",
      },
    };
  }

  const db = await createClient();
  return callCoordinationRpc(db, "get_audit_log", {
    page_offset: parsed.data.pageOffset,
  });
}

export async function getAdminOverview() {
  noStore();
  const auth = await requireActionProfile("ADMIN");
  if (!auth.ok) return auth;

  const db = await createClient();
  return rpcGetAdminOverview(db);
}

export async function listFilteredAuditLog(rawInput: {
  actionFilter?: string | null;
  entityFilter?: string | null;
  pageOffset?: number;
} = {}) {
  noStore();
  const auth = await requireActionProfile("ADMIN");
  if (!auth.ok) return auth;

  const offset = Math.max(0, Number(rawInput.pageOffset ?? 0) || 0);
  const actionFilter = rawInput.actionFilter?.trim().slice(0, 80) || null;
  const entityFilter = rawInput.entityFilter?.trim().slice(0, 80) || null;

  const db = await createClient();
  return rpcGetAuditLogFiltered(db, {
    actionFilter,
    entityFilter,
    pageOffset: offset,
  });
}
