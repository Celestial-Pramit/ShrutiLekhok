import type { ScribeInvitationItem } from "@/lib/validation/inbox";

export type ScribeInvitationGroup = "needs_response" | "active" | "history";

export function isInvitationFinished(
  inv: Pick<ScribeInvitationItem, "lastSessionEnd">,
  nowMs: number = Date.now(),
): boolean {
  if (!inv.lastSessionEnd) return false;
  const endMs = Date.parse(inv.lastSessionEnd);
  return Number.isFinite(endMs) && endMs < nowMs;
}

export function classifyScribeInvitation(
  inv: ScribeInvitationItem,
  nowMs: number = Date.now(),
): ScribeInvitationGroup {
  if (inv.associationStatus !== "CURRENT") return "history";
  if (inv.confirmationStatus === "CANCELLED") return "history";
  if (inv.authorityStatus === "REJECTED") return "history";
  if (isInvitationFinished(inv, nowMs)) return "history";

  if (inv.invitationStatus === "INVITED") return "needs_response";
  if (inv.invitationStatus === "ACCEPTED") return "active";

  return "history";
}

export function groupScribeInvitations(
  invitations: ScribeInvitationItem[],
  nowMs: number = Date.now(),
): Record<ScribeInvitationGroup, ScribeInvitationItem[]> {
  const groups: Record<ScribeInvitationGroup, ScribeInvitationItem[]> = {
    needs_response: [],
    active: [],
    history: [],
  };

  for (const inv of invitations) {
    groups[classifyScribeInvitation(inv, nowMs)].push(inv);
  }

  return groups;
}
