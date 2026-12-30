"use server";

import { unstable_noStore as noStore } from "next/cache";
import { requireActionProfile } from "@/lib/auth/session";
import {
  rpcGetMyContact,
  rpcRevealContact,
  rpcSetContact,
} from "@/lib/supabase/rpc";
import { createClient } from "@/lib/supabase/server";
import type { ActionResult } from "@/lib/supabase/types-contract";
import {
  buildWhatsAppUrl,
  revealContactSchema,
  setContactSchema,
} from "@/lib/validation/rpc";

export async function getMyContact(): Promise<
  ActionResult<{ phone: string; consent: boolean } | null>
> {
  noStore();

  const auth = await requireActionProfile();
  if (!auth.ok) return auth;

  const db = await createClient();
  return rpcGetMyContact(db);
}

export async function setMyContact(
  rawInput: unknown,
): Promise<ActionResult<null>> {
  const auth = await requireActionProfile();
  if (!auth.ok) return auth;

  const parsed = setContactSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      ok: false,
      error: {
        code: "VALIDATION_ERROR",
        message:
          parsed.error.issues[0]?.message ?? "Invalid contact details provided.",
      },
    };
  }

  const db = await createClient();
  return rpcSetContact(db, parsed.data.phone, parsed.data.allowReveal);
}

/**
 * Uncached server action to reveal the peer's WhatsApp contact ONLY for the
 * currently confirmed pair while both parties consent.
 * Synthetic demo numbers return whatsappUrl: null so they cannot launch real chats.
 */
export async function revealConfirmedContact(
  rawInput: unknown,
): Promise<ActionResult<{ phone: string; whatsappUrl: string | null }>> {
  noStore();

  const auth = await requireActionProfile();
  if (!auth.ok) return auth;

  const parsed = revealContactSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      ok: false,
      error: {
        code: "VALIDATION_ERROR",
        message: "Invalid nomination identifier.",
      },
    };
  }

  const db = await createClient();
  const result = await rpcRevealContact(db, parsed.data.nominationId);
  if (!result.ok) return result;

  return {
    ok: true,
    data: {
      phone: result.data,
      whatsappUrl: buildWhatsAppUrl(result.data),
    },
  };
}
