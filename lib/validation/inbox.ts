import { z } from "zod";
import {
  ASSOCIATION_STATUSES,
  AUTHORITY_STATUSES,
  AVAILABILITY_STATUSES,
  CONFIRMATION_STATUSES,
  INVITATION_STATUSES,
  SCRIBE_SLOTS,
} from "@/lib/supabase/types-contract";
import { uuidSchema } from "@/lib/validation/rpc";

export const listNominationsSchema = z.object({
  planId: uuidSchema.optional(),
  includeHistory: z.boolean().default(false),
});

export interface NominationInboxItem {
  nominationId: string;
  examPlanId: string;
  examName: string;
  districtCode: string;
  slot: (typeof SCRIBE_SLOTS)[number];
  peerDisplayName: string;
  associationStatus: (typeof ASSOCIATION_STATUSES)[number];
  invitationStatus: (typeof INVITATION_STATUSES)[number];
  confirmationStatus: (typeof CONFIRMATION_STATUSES)[number];
  availabilityStatus: (typeof AVAILABILITY_STATUSES)[number];
  authorityStatus: (typeof AUTHORITY_STATUSES)[number];
  authorityReportedAt: string | null;
  confirmedAt: string | null;
  expiresAt: string | null;
  /**
   * True only when both parties consent and the association is CURRENT + CONFIRMED.
   * Never include the actual phone number in inbox/list responses.
   */
  canRevealContact: boolean;
  conversationId: string | null;
  createdAt: string;
}
