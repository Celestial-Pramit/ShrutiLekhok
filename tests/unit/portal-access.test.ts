import React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import ThreadPage from "@/app/messages/[conversationId]/page";
import MatchesPage from "@/app/student/plans/[id]/matches/page";

const mocks = vi.hoisted(() => ({
  inbox: vi.fn(), messages: vi.fn(), plan: vi.fn(),
}));

vi.mock("@/app/actions/messages", () => ({
  listMyConversations: mocks.inbox, listMessages: mocks.messages,
}));
vi.mock("@/app/actions/plans", () => ({ getExamPlanById: mocks.plan }));
vi.mock("@/components/messaging/thread-view", () => ({ ThreadView: () => null }));
vi.mock("@/components/exam-plan/matches-browser", () => ({ MatchesBrowser: () => null }));
vi.mock("next/navigation", () => ({
  redirect: (path: string) => { throw new Error(path); },
}));

beforeEach(() => vi.stubGlobal("React", React));
afterEach(() => vi.unstubAllGlobals());

const thread = () => ThreadPage({ params: Promise.resolve({ conversationId: "mine" }) });
const matches = () => MatchesPage({ params: Promise.resolve({ id: "plan" }) });

describe("private conversation page", () => {
  it("does not query messages or mount controls for another account", async () => {
    mocks.inbox.mockResolvedValue({ ok: true, data: [{ thread: "other" }] });
    expect((await thread()).type).toBe("section");
    expect(mocks.messages).not.toHaveBeenCalled();
  });

  it("fails closed on lookup and message errors", async () => {
    mocks.inbox.mockResolvedValue({ ok: false });
    expect((await thread()).type).toBe("section");
    mocks.inbox.mockResolvedValue({ ok: true, data: [{ thread: "mine" }] });
    mocks.messages.mockResolvedValue({ ok: false });
    expect((await thread()).type).toBe("section");
  });

  it("keeps a participant's empty thread usable and preserves block state", async () => {
    mocks.inbox.mockResolvedValue({
      ok: true, data: [{ thread: "mine", blocked: true, blocked_by_me: false }],
    });
    mocks.messages.mockResolvedValue({ ok: true, data: [] });
    expect((await thread()).props).toMatchObject({
      threadId: "mine", initialMessages: [], blockedByOther: true, blockedByMe: false,
    });
  });
});

describe("matching prerequisites", () => {
  it("redirects unavailable plans to the dashboard", async () => {
    mocks.plan.mockResolvedValue({ ok: true, data: null });
    await expect(matches()).rejects.toThrow("/student");
  });

  it("requires both a session and explicit confirmation", async () => {
    for (const data of [
      { scheduleComplete: false, sessions: [{}] },
      { scheduleComplete: true, sessions: [] },
    ]) {
      mocks.plan.mockResolvedValue({ ok: true, data: { id: "plan", ...data } });
      await expect(matches()).rejects.toThrow("/student/plans/plan#schedule");
    }
    mocks.plan.mockResolvedValue({ ok: true, data: { scheduleComplete: true, sessions: [{}] } });
    expect((await matches()).props.planId).toBe("plan");
  });
});
