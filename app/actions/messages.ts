"use server";

import { unstable_noStore as noStore } from "next/cache";
import { requireActionProfile } from "@/lib/auth/session";
import { callCoordinationRpc } from "@/lib/supabase/coordination-rpc";
import { createClient } from "@/lib/supabase/server";
import {
  getMessagesSchema,
  sendMessageSchema,
  setThreadBlockSchema,
} from "@/lib/validation/coordination";

export async function listMyConversations() {
  noStore();
  const auth = await requireActionProfile();
  if (!auth.ok) return auth;

  const db = await createClient();
  return callCoordinationRpc(db, "get_my_conversations", {});
}

export async function listMessages(rawInput: unknown) {
  noStore();
  const auth = await requireActionProfile();
  if (!auth.ok) return auth;

  const parsed = getMessagesSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      ok: false as const,
      error: {
        code: "VALIDATION_ERROR",
        message: "Invalid conversation query parameters.",
      },
    };
  }

  const db = await createClient();
  return callCoordinationRpc(db, "get_messages", {
    thread: parsed.data.threadId,
    page_offset: parsed.data.pageOffset,
  });
}

export async function sendMessage(rawInput: unknown) {
  const auth = await requireActionProfile();
  if (!auth.ok) return auth;

  const parsed = sendMessageSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      ok: false as const,
      error: {
        code: "VALIDATION_ERROR",
        message: parsed.error.issues[0]?.message ?? "Invalid message content.",
      },
    };
  }

  const db = await createClient();
  return callCoordinationRpc(db, "send_message", {
    thread: parsed.data.threadId,
    content: parsed.data.content,
    request_key: parsed.data.requestKey,
  });
}

export async function setThreadBlock(rawInput: unknown) {
  const auth = await requireActionProfile();
  if (!auth.ok) return auth;

  const parsed = setThreadBlockSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      ok: false as const,
      error: {
        code: "VALIDATION_ERROR",
        message: "Invalid thread block request.",
      },
    };
  }

  const db = await createClient();
  return callCoordinationRpc(db, "set_thread_block", {
    thread: parsed.data.threadId,
    blocked: parsed.data.blocked,
  });
}
