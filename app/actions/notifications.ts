"use server";

import { z } from "zod";
import { requireActionProfile } from "@/lib/auth/session";
import {
  rpcGetNotifications,
  rpcGetUnreadCounts,
  rpcMarkAllNotificationsRead,
  rpcMarkNotificationRead,
  rpcMarkThreadRead,
  type NotificationItem,
  type UnreadCounts,
} from "@/lib/supabase/notifications-rpc";
import { createClient } from "@/lib/supabase/server";
import type { ActionResult } from "@/lib/supabase/types-contract";

const listSchema = z.object({
  pageLimit: z.number().int().min(1).max(50).default(25),
  pageOffset: z.number().int().min(0).default(0),
});

const idSchema = z.string().uuid();

export async function listMyNotifications(
  rawInput: unknown = {},
): Promise<ActionResult<NotificationItem[]>> {
  const auth = await requireActionProfile();
  if (!auth.ok) return auth;
  const parsed = listSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      ok: false,
      error: { code: "VALIDATION_ERROR", message: "Invalid pagination input." },
    };
  }
  const db = await createClient();
  return rpcGetNotifications(db, parsed.data);
}

export async function getMyUnreadCounts(): Promise<ActionResult<UnreadCounts>> {
  const auth = await requireActionProfile();
  if (!auth.ok) return auth;
  const db = await createClient();
  return rpcGetUnreadCounts(db);
}

export async function markNotificationRead(
  notificationId: unknown,
): Promise<ActionResult<null>> {
  const auth = await requireActionProfile();
  if (!auth.ok) return auth;
  const parsed = idSchema.safeParse(notificationId);
  if (!parsed.success) {
    return {
      ok: false,
      error: { code: "VALIDATION_ERROR", message: "Invalid notification ID." },
    };
  }
  const db = await createClient();
  return rpcMarkNotificationRead(db, parsed.data);
}

export async function markAllNotificationsRead(): Promise<ActionResult<null>> {
  const auth = await requireActionProfile();
  if (!auth.ok) return auth;
  const db = await createClient();
  return rpcMarkAllNotificationsRead(db);
}

export async function markThreadRead(
  threadId: unknown,
): Promise<ActionResult<null>> {
  const auth = await requireActionProfile();
  if (!auth.ok) return auth;
  const parsed = idSchema.safeParse(threadId);
  if (!parsed.success) {
    return {
      ok: false,
      error: { code: "VALIDATION_ERROR", message: "Invalid thread ID." },
    };
  }
  const db = await createClient();
  return rpcMarkThreadRead(db, parsed.data);
}
