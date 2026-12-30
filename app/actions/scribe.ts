"use server";

import { requireActionProfile } from "@/lib/auth/session";
import type { ActionResult } from "@/lib/supabase/types-contract";
import {
  availabilityWindowSchema,
  deleteAvailabilityWindowSchema,
  submitVerificationSchema,
  upsertScribeProfileSchema,
  type AvailabilityWindowRecord,
  type ScribeProfileRecord,
  type VerificationRecord,
} from "@/lib/validation/scribe";

/**
 * Phase 2 Server Actions (auth + Zod validated).
 * Database writes/reads will be wired once the DB owner confirms the
 * migration 007+ RPC signatures documented in docs/BACKEND_CONTRACTS.md.
 */

const PENDING_DB_RPC: ActionResult<never> = {
  ok: false,
  error: {
    code: "NOT_IMPLEMENTED",
    message:
      "Waiting for database owner RPC in migration 007+. See docs/BACKEND_CONTRACTS.md.",
  },
};

export async function getMyScribeProfile(): Promise<
  ActionResult<ScribeProfileRecord | null>
> {
  const auth = await requireActionProfile("SCRIBE");
  if (!auth.ok) return auth;
  return PENDING_DB_RPC;
}

export async function upsertMyScribeProfile(
  rawInput: unknown,
): Promise<ActionResult<ScribeProfileRecord>> {
  const auth = await requireActionProfile("SCRIBE");
  if (!auth.ok) return auth;

  const parsed = upsertScribeProfileSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      ok: false,
      error: {
        code: "VALIDATION_ERROR",
        message:
          parsed.error.issues[0]?.message ?? "Invalid scribe profile details.",
      },
    };
  }

  return PENDING_DB_RPC;
}

export async function listMyAvailabilityWindows(): Promise<
  ActionResult<AvailabilityWindowRecord[]>
> {
  const auth = await requireActionProfile("SCRIBE");
  if (!auth.ok) return auth;
  return PENDING_DB_RPC;
}

export async function addAvailabilityWindow(
  rawInput: unknown,
): Promise<ActionResult<AvailabilityWindowRecord>> {
  const auth = await requireActionProfile("SCRIBE");
  if (!auth.ok) return auth;

  const parsed = availabilityWindowSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      ok: false,
      error: {
        code: "VALIDATION_ERROR",
        message:
          parsed.error.issues[0]?.message ?? "Invalid availability window.",
      },
    };
  }

  return PENDING_DB_RPC;
}

export async function deleteAvailabilityWindow(
  rawInput: unknown,
): Promise<ActionResult<null>> {
  const auth = await requireActionProfile("SCRIBE");
  if (!auth.ok) return auth;

  const parsed = deleteAvailabilityWindowSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      ok: false,
      error: {
        code: "VALIDATION_ERROR",
        message: "Invalid availability window identifier.",
      },
    };
  }

  return PENDING_DB_RPC;
}

export async function submitVerificationRequest(
  rawInput: unknown,
): Promise<ActionResult<VerificationRecord>> {
  const auth = await requireActionProfile("SCRIBE");
  if (!auth.ok) return auth;

  const parsed = submitVerificationSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      ok: false,
      error: {
        code: "VALIDATION_ERROR",
        message:
          parsed.error.issues[0]?.message ?? "Invalid verification request.",
      },
    };
  }

  return PENDING_DB_RPC;
}

export async function listVerificationQueue(): Promise<
  ActionResult<VerificationRecord[]>
> {
  const auth = await requireActionProfile("ADMIN");
  if (!auth.ok) return auth;
  return PENDING_DB_RPC;
}
