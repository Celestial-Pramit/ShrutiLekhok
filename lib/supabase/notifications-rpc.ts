import { z } from "zod";
import { mapDatabaseError } from "@/lib/supabase/errors";
import type { AppSupabaseClient } from "@/lib/supabase/rpc";
import type { ActionResult } from "@/lib/supabase/types-contract";

const id = z.string().uuid();
const time = z.iso.datetime({ offset: true });
const count = z.number().int().nonnegative();

export const notificationItemSchema = z.object({
  id,
  kind: z.string(),
  entity_id: id.nullable(),
  title: z.string(),
  body: z.string(),
  href: z.string().nullable(),
  created_at: time,
  read_at: time.nullable(),
});

export const notificationsListSchema = z.array(notificationItemSchema);

export const unreadCountsSchema = z.object({
  notifications: count,
  messages: count,
  by_thread: z.record(z.string(), count),
});

export type NotificationItem = z.infer<typeof notificationItemSchema>;
export type UnreadCounts = z.infer<typeof unreadCountsSchema>;

/**
 * Formats an unread badge count cleanly: null when 0, "99+" when >= 100.
 */
export function formatUnreadBadge(value: number): string | null {
  if (!Number.isFinite(value) || value <= 0) return null;
  if (value > 99) return "99+";
  return String(Math.floor(value));
}

type UntypedRpcClient = {
  rpc: (
    fn: string,
    args?: Record<string, unknown>,
  ) => Promise<{
    data: unknown;
    error: {
      message?: string;
      code?: string;
      details?: string | null;
      hint?: string | null;
    } | null;
  }>;
};

export async function rpcGetNotifications(
  db: AppSupabaseClient,
  args?: { pageLimit?: number; pageOffset?: number },
): Promise<ActionResult<NotificationItem[]>> {
  const { data, error } = await (db as unknown as UntypedRpcClient).rpc(
    "get_notifications",
    {
      page_limit: args?.pageLimit ?? 25,
      page_offset: args?.pageOffset ?? 0,
    },
  );
  if (error) return { ok: false, error: mapDatabaseError(error as never) };
  const parsed = notificationsListSchema.safeParse(data);
  if (!parsed.success) {
    return {
      ok: false,
      error: {
        code: "INTERNAL_ERROR",
        message: "Received an unexpected notification payload.",
      },
    };
  }
  return { ok: true, data: parsed.data };
}

export async function rpcGetUnreadCounts(
  db: AppSupabaseClient,
): Promise<ActionResult<UnreadCounts>> {
  const { data, error } = await (db as unknown as UntypedRpcClient).rpc(
    "get_unread_counts",
  );
  if (error) return { ok: false, error: mapDatabaseError(error as never) };
  const parsed = unreadCountsSchema.safeParse(data);
  if (!parsed.success) {
    return {
      ok: false,
      error: {
        code: "INTERNAL_ERROR",
        message: "Received an unexpected unread count payload.",
      },
    };
  }
  return { ok: true, data: parsed.data };
}

export async function rpcMarkNotificationRead(
  db: AppSupabaseClient,
  notificationId: string,
): Promise<ActionResult<null>> {
  const { error } = await (db as unknown as UntypedRpcClient).rpc(
    "mark_notification_read",
    { notification_id: notificationId },
  );
  if (error) return { ok: false, error: mapDatabaseError(error as never) };
  return { ok: true, data: null };
}

export async function rpcMarkAllNotificationsRead(
  db: AppSupabaseClient,
): Promise<ActionResult<null>> {
  const { error } = await (db as unknown as UntypedRpcClient).rpc(
    "mark_all_notifications_read",
  );
  if (error) return { ok: false, error: mapDatabaseError(error as never) };
  return { ok: true, data: null };
}

export async function rpcMarkThreadRead(
  db: AppSupabaseClient,
  threadId: string,
): Promise<ActionResult<null>> {
  const { error } = await (db as unknown as UntypedRpcClient).rpc(
    "mark_thread_read",
    { thread_id: threadId },
  );
  if (error) return { ok: false, error: mapDatabaseError(error as never) };
  return { ok: true, data: null };
}
