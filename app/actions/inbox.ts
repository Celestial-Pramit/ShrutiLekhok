"use server";

import { requireActionProfile } from "@/lib/auth/session";
import type { ActionResult } from "@/lib/supabase/types-contract";
import {
  listNominationsSchema,
  type NominationInboxItem,
} from "@/lib/validation/inbox";

/**
 * Phase 4 Invitation Inbox & Nomination Retrieval Server Actions.
 * Database calls will be wired once the DB owner confirms migration 007+ RPCs.
 */

const PENDING_DB_RPC: ActionResult<never> = {
  ok: false,
  error: {
    code: "NOT_IMPLEMENTED",
    message:
      "Waiting for database owner RPC in migration 007+. See docs/BACKEND_CONTRACTS.md.",
  },
};

export async function listMyNominations(
  rawInput: unknown = {},
): Promise<ActionResult<NominationInboxItem[]>> {
  const auth = await requireActionProfile();
  if (!auth.ok) return auth;

  const parsed = listNominationsSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      ok: false,
      error: {
        code: "VALIDATION_ERROR",
        message: "Invalid nomination filter parameters.",
      },
    };
  }

  return PENDING_DB_RPC;
}
