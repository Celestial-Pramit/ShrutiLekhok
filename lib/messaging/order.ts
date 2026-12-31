import type { CoordinationResult } from "@/lib/supabase/coordination-contracts";

export type ThreadMessage = CoordinationResult<"get_messages">[number];

/**
 * Merges message arrays, deduplicates by `id`, and returns them sorted
 * strictly oldest-to-newest by `(created_at, id)` for consistent chat display.
 */
export function mergeAndSortMessages(
  ...batches: ThreadMessage[][]
): ThreadMessage[] {
  const byId = new Map<string, ThreadMessage>();

  for (const batch of batches) {
    for (const msg of batch) {
      byId.set(msg.id, msg);
    }
  }

  return Array.from(byId.values()).sort((a, b) => {
    const tA = Date.parse(a.created_at);
    const tB = Date.parse(b.created_at);
    if (Number.isFinite(tA) && Number.isFinite(tB) && tA !== tB) {
      return tA - tB;
    }
    if (a.created_at !== b.created_at) {
      return a.created_at.localeCompare(b.created_at);
    }
    return a.id.localeCompare(b.id);
  });
}
