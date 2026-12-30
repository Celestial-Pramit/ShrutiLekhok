"use server";

import { requireActionProfile } from "@/lib/auth/session";
import {
  rpcAddAvailability,
  rpcGetMyAvailability,
  rpcGetMyScribeProfile,
  rpcGetMyVerificationStatus,
  rpcGetVerificationQueue,
  rpcRemoveAvailability,
  rpcSubmitVerification,
  rpcUpdateAvailability,
  rpcUpsertScribeProfile,
} from "@/lib/supabase/rpc";
import { createClient } from "@/lib/supabase/server";
import type { ActionResult } from "@/lib/supabase/types-contract";
import {
  availabilityWindowSchema,
  deleteAvailabilityWindowSchema,
  updateAvailabilityWindowSchema,
  upsertScribeProfileSchema,
  type AvailabilityWindowRecord,
  type ScribeProfileRecord,
  type VerificationQueueItem,
  type VerificationStatusRecord,
} from "@/lib/validation/scribe";

function mapProfile(
  userId: string,
  row: {
    education_level: ScribeProfileRecord["educationLevel"];
    district_code: string;
    institution_name: string | null;
    languages: string[];
    subjects: string[];
    skills: string[];
    backup_willing: boolean;
    aggregate_opt_in: boolean;
    discoverable: boolean;
    verification_status: ScribeProfileRecord["verificationStatus"];
    updated_at: string;
  },
): ScribeProfileRecord {
  return {
    userId,
    educationLevel: row.education_level,
    districtCode: row.district_code,
    institutionName: row.institution_name,
    languages: row.languages,
    subjects: row.subjects,
    skills: row.skills,
    backupWilling: row.backup_willing,
    aggregateOptIn: row.aggregate_opt_in,
    discoverable: row.discoverable,
    verificationStatus: row.verification_status,
    updatedAt: row.updated_at,
  };
}

export async function getMyScribeProfile(): Promise<
  ActionResult<ScribeProfileRecord | null>
> {
  const auth = await requireActionProfile("SCRIBE");
  if (!auth.ok) return auth;

  const db = await createClient();
  const result = await rpcGetMyScribeProfile(db);
  if (!result.ok) return result;
  if (!result.data) return { ok: true, data: null };
  return { ok: true, data: mapProfile(auth.data.id, result.data) };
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

  const db = await createClient();
  const result = await rpcUpsertScribeProfile(db, {
    education: parsed.data.educationLevel,
    district: parsed.data.districtCode,
    institution: parsed.data.institutionName,
    langs: parsed.data.languages,
    subjects_list: parsed.data.subjects,
    skills_list: parsed.data.skills,
    backup: parsed.data.backupWilling,
    opt_in: parsed.data.aggregateOptIn,
    visible: parsed.data.discoverable,
  });
  if (!result.ok) return result;
  return { ok: true, data: mapProfile(auth.data.id, result.data) };
}

export async function listMyAvailabilityWindows(): Promise<
  ActionResult<AvailabilityWindowRecord[]>
> {
  const auth = await requireActionProfile("SCRIBE");
  if (!auth.ok) return auth;

  const db = await createClient();
  const result = await rpcGetMyAvailability(db);
  if (!result.ok) return result;
  return {
    ok: true,
    data: result.data.map((w) => ({
      id: w.id,
      districtCode: w.district_code,
      startAt: w.start_at,
      endAt: w.end_at,
    })),
  };
}

export async function addAvailabilityWindow(
  rawInput: unknown,
): Promise<ActionResult<{ windowId: string }>> {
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

  const db = await createClient();
  const result = await rpcAddAvailability(db, {
    district: parsed.data.districtCode,
    starts: parsed.data.startAt,
    ends: parsed.data.endAt,
  });
  if (!result.ok) return result;
  return { ok: true, data: { windowId: result.data } };
}

export async function updateAvailabilityWindow(
  rawInput: unknown,
): Promise<ActionResult<{ windowId: string }>> {
  const auth = await requireActionProfile("SCRIBE");
  if (!auth.ok) return auth;

  const parsed = updateAvailabilityWindowSchema.safeParse(rawInput);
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

  const db = await createClient();
  const result = await rpcUpdateAvailability(db, {
    window_id: parsed.data.windowId,
    district: parsed.data.districtCode,
    starts: parsed.data.startAt,
    ends: parsed.data.endAt,
  });
  if (!result.ok) return result;
  return { ok: true, data: { windowId: result.data } };
}

export async function deleteAvailabilityWindow(
  rawInput: unknown,
): Promise<ActionResult<{ windowId: string }>> {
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

  const db = await createClient();
  const result = await rpcRemoveAvailability(db, parsed.data.windowId);
  if (!result.ok) return result;
  return { ok: true, data: { windowId: result.data } };
}

/**
 * Requests IN_PERSON platform verification review (takes no arguments).
 */
export async function submitVerificationRequest(): Promise<
  ActionResult<{ reviewId: string }>
> {
  const auth = await requireActionProfile("SCRIBE");
  if (!auth.ok) return auth;

  const db = await createClient();
  const result = await rpcSubmitVerification(db);
  if (!result.ok) return result;
  return { ok: true, data: { reviewId: result.data } };
}

export async function getMyVerificationStatus(): Promise<
  ActionResult<VerificationStatusRecord | null>
> {
  const auth = await requireActionProfile("SCRIBE");
  if (!auth.ok) return auth;

  const db = await createClient();
  const result = await rpcGetMyVerificationStatus(db);
  if (!result.ok) return result;
  if (!result.data) return { ok: true, data: null };
  return {
    ok: true,
    data: {
      status: result.data.status,
      updatedAt: result.data.updated_at,
    },
  };
}

export async function listVerificationQueue(): Promise<
  ActionResult<VerificationQueueItem[]>
> {
  const auth = await requireActionProfile("ADMIN");
  if (!auth.ok) return auth;

  const db = await createClient();
  const result = await rpcGetVerificationQueue(db);
  if (!result.ok) return result;
  return {
    ok: true,
    data: result.data.map((row) => ({
      reviewId: row.review_id,
      displayName: row.display_name,
      educationLevel: row.education_level,
      institutionName: row.institution_name,
      districtCode: row.district_code,
      submittedAt: row.submitted_at,
    })),
  };
}
