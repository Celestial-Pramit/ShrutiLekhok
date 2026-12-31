import { z } from "zod";
import { CANDIDATE_LEVELS } from "@/config/policy-2025";
import { mapDatabaseError } from "@/lib/supabase/errors";
import type { AppSupabaseClient } from "@/lib/supabase/rpc";
import type { ActionResult } from "@/lib/supabase/types-contract";

const id = z.string().uuid();
const text = z.string();
const time = z.iso.datetime({ offset: true });
const count = z.number().int().nonnegative();

export const adminOverviewSchema = z.object({
  pending_verifications: count,
  open_reports: count,
  total_audit_events: count,
});

export const filteredAuditLogSchema = z.array(
  z.object({
    id: count,
    actor: id.nullable(),
    action: text,
    entity: text,
    entity_id: id.nullable(),
    occurred_at: time,
  }),
);

export const archivedPlansSchema = z.array(
  z.object({
    id,
    exam_name: text,
    candidate_level: z.enum(CANDIDATE_LEVELS),
    district_code: text,
    archived_at: time,
    created_at: time,
  }),
);

export type AdminOverview = z.infer<typeof adminOverviewSchema>;
export type FilteredAuditLogEntry = z.infer<typeof filteredAuditLogSchema>[number];
export type ArchivedPlanSummary = z.infer<typeof archivedPlansSchema>[number];

type UntypedRpcClient = {
  rpc: (
    fn: string,
    args?: Record<string, unknown>,
  ) => Promise<{ data: unknown; error: { message?: string; code?: string; details?: string | null; hint?: string | null } | null }>;
};

export async function rpcGetAdminOverview(
  db: AppSupabaseClient,
): Promise<ActionResult<AdminOverview>> {
  const { data, error } = await (db as unknown as UntypedRpcClient).rpc(
    "get_admin_overview",
  );
  if (error) return { ok: false, error: mapDatabaseError(error as never) };
  const parsed = adminOverviewSchema.safeParse(data);
  if (!parsed.success) {
    return {
      ok: false,
      error: {
        code: "INTERNAL_ERROR",
        message: "Received an unexpected response from the server.",
      },
    };
  }
  return { ok: true, data: parsed.data };
}

export async function rpcGetAuditLogFiltered(
  db: AppSupabaseClient,
  args: { actionFilter?: string | null; entityFilter?: string | null; pageOffset?: number },
): Promise<ActionResult<FilteredAuditLogEntry[]>> {
  const { data, error } = await (db as unknown as UntypedRpcClient).rpc(
    "get_audit_log_filtered",
    {
      action_filter: args.actionFilter ?? null,
      entity_filter: args.entityFilter ?? null,
      page_offset: Math.max(0, args.pageOffset ?? 0),
    },
  );
  if (error) return { ok: false, error: mapDatabaseError(error as never) };
  const parsed = filteredAuditLogSchema.safeParse(data);
  if (!parsed.success) {
    return {
      ok: false,
      error: {
        code: "INTERNAL_ERROR",
        message: "Received an unexpected response from the server.",
      },
    };
  }
  return { ok: true, data: parsed.data };
}

export async function rpcGetMyArchivedPlans(
  db: AppSupabaseClient,
): Promise<ActionResult<ArchivedPlanSummary[]>> {
  const { data, error } = await (db as unknown as UntypedRpcClient).rpc(
    "get_my_archived_plans",
  );
  if (error) return { ok: false, error: mapDatabaseError(error as never) };
  const parsed = archivedPlansSchema.safeParse(data);
  if (!parsed.success) {
    return {
      ok: false,
      error: {
        code: "INTERNAL_ERROR",
        message: "Received an unexpected response from the server.",
      },
    };
  }
  return { ok: true, data: parsed.data };
}
