import {
  coordinationResults,
  type CoordinationArgs,
  type CoordinationName,
  type CoordinationResult,
} from "@/lib/supabase/coordination-contracts";
import type { Database } from "@/lib/supabase/database.types";
import { mapDatabaseError } from "@/lib/supabase/errors";
import type { AppSupabaseClient } from "@/lib/supabase/rpc";
import type { ActionResult } from "@/lib/supabase/types-contract";

type Functions = Database["public"]["Functions"];

/**
 * Shared helper for calling migration 012–016 RPCs with generated argument types,
 * safe PostgreSQL error mapping, and Zod result validation.
 */
export async function callCoordinationRpc<K extends CoordinationName>(
  db: AppSupabaseClient,
  name: K,
  args: CoordinationArgs<K>,
): Promise<ActionResult<CoordinationResult<K>>> {
  const { data, error } = await db.rpc(
    name,
    args as unknown as Functions[K]["Args"],
  );
  if (error) return { ok: false, error: mapDatabaseError(error) };

  const parsed = coordinationResults[name].safeParse(data);
  if (!parsed.success) {
    return {
      ok: false,
      error: {
        code: "INTERNAL_ERROR",
        message: "Received an unexpected response from the server.",
      },
    };
  }
  return { ok: true, data: parsed.data as CoordinationResult<K> };
}
