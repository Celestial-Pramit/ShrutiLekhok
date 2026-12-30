"use server";

import { requireActionProfile } from "@/lib/auth/session";
import { rpcGetDistricts, type DistrictRow } from "@/lib/supabase/rpc";
import { createClient } from "@/lib/supabase/server";
import type { ActionResult } from "@/lib/supabase/types-contract";

export async function getDistricts(): Promise<ActionResult<DistrictRow[]>> {
  const auth = await requireActionProfile();
  if (!auth.ok) return auth;

  const db = await createClient();
  return rpcGetDistricts(db);
}
