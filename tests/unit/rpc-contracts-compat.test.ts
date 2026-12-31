import { describe, expect, it } from "vitest";
import { coordinationResults } from "@/lib/supabase/coordination-contracts";
import { rpcResults } from "@/lib/supabase/rpc-contracts";

const ID1 = "11111111-1111-4111-8111-111111111111";
const ID2 = "22222222-2222-4222-8222-222222222222";
const ID3 = "33333333-3333-4333-8333-333333333333";

const BASE_INVITATION = {
  association_id: ID1,
  invitation_id: ID2,
  conversation_id: ID3,
  slot: "PRIMARY",
  association_status: "CURRENT",
  invitation_status: "ACCEPTED",
  sent_at: "2027-01-10T06:00:00+00:00",
  expires_at: null,
  responded_at: "2027-01-11T06:00:00+00:00",
  confirmation_status: "CONFIRMED",
  availability_status: "AVAILABLE",
  authority_status: "PENDING",
  authority_reported_at: null,
  candidate_level: "HSC",
  district_code: "DHAKA",
};

describe("backward-compatible RPC contracts (migrations 019 & 020)", () => {
  it("accepts pre-019 invitation payload without timing fields", () => {
    const parsed = rpcResults.get_my_invitations.safeParse([BASE_INVITATION]);
    expect(parsed.success).toBe(true);
  });

  it("accepts post-019 invitation payload with effective timing fields", () => {
    const parsed = rpcResults.get_my_invitations.safeParse([
      {
        ...BASE_INVITATION,
        session_count: 2,
        first_session_start: "2027-02-04T04:00:00+00:00",
        last_session_end: "2027-02-05T07:20:00+00:00",
        total_extra_minutes: 50,
      },
    ]);
    expect(parsed.success).toBe(true);
  });

  it("accepts pre-020 conversation payload without context fields", () => {
    const parsed = coordinationResults.get_my_conversations.safeParse([
      {
        thread: ID1,
        nomination: ID2,
        blocked: false,
        blocked_by_me: false,
        created_at: "2027-01-10T06:00:00+00:00",
      },
    ]);
    expect(parsed.success).toBe(true);
  });

  it("accepts post-020 conversation payload with redacted preview and context", () => {
    const parsed = coordinationResults.get_my_conversations.safeParse([
      {
        thread: ID1,
        nomination: ID2,
        blocked: false,
        blocked_by_me: false,
        created_at: "2027-01-10T06:00:00+00:00",
        slot: "PRIMARY",
        candidate_level: "HSC",
        district_code: "DHAKA",
        confirmation_status: "CONFIRMED",
        association_status: "CURRENT",
        invitation_status: "ACCEPTED",
        counterpart_name: "Demo Scribe",
        last_message_at: "2027-01-12T06:00:00+00:00",
        last_message_preview: null,
        message_count: 3,
      },
    ]);
    expect(parsed.success).toBe(true);
  });
});
