import { describe, expect, it } from "vitest";
import { mergeAndSortMessages, type ThreadMessage } from "@/lib/messaging/order";

function makeMessage(index: number, baseMs = Date.parse("2027-01-10T06:00:00Z")): ThreadMessage {
  return {
    id: `00000000-0000-4000-8000-${String(index).padStart(12, "0")}`,
    mine: index % 2 === 0,
    body: `Message ${index}`,
    created_at: new Date(baseMs + index * 60_000).toISOString(),
  };
}

describe("mergeAndSortMessages", () => {
  it("normalizes descending DB results into oldest-to-newest display order", () => {
    const descPage = [makeMessage(3), makeMessage(2), makeMessage(1)];
    const ordered = mergeAndSortMessages(descPage);
    expect(ordered.map((m) => m.body)).toEqual([
      "Message 1",
      "Message 2",
      "Message 3",
    ]);
  });

  it("handles >50 messages across initial load, older page load, and refresh without losing history", () => {
    const all = Array.from({ length: 65 }, (_, i) => makeMessage(i));
    const latestDesc = all.slice(15).reverse(); // 50 newest (15..64)
    const olderDesc = all.slice(0, 15).reverse(); // 15 oldest (0..14)
    const refreshedLatestDesc = [...all.slice(16), makeMessage(65)].reverse();

    const afterInitial = mergeAndSortMessages(latestDesc);
    expect(afterInitial).toHaveLength(50);
    expect(afterInitial[0]?.body).toBe("Message 15");
    expect(afterInitial[49]?.body).toBe("Message 64");

    const afterLoadOlder = mergeAndSortMessages(afterInitial, olderDesc);
    expect(afterLoadOlder).toHaveLength(65);
    expect(afterLoadOlder[0]?.body).toBe("Message 0");
    expect(afterLoadOlder[64]?.body).toBe("Message 64");

    const afterRefresh = mergeAndSortMessages(afterLoadOlder, refreshedLatestDesc);
    expect(afterRefresh).toHaveLength(66);
    expect(afterRefresh[0]?.body).toBe("Message 0");
    expect(afterRefresh[65]?.body).toBe("Message 65");
  });

  it("deduplicates messages with identical IDs and breaks timestamp ties by ID", () => {
    const fixedTime = "2027-01-10T06:00:00.000Z";
    const a: ThreadMessage = {
      id: "00000000-0000-4000-8000-000000000001",
      mine: true,
      body: "First",
      created_at: fixedTime,
    };
    const b: ThreadMessage = {
      id: "00000000-0000-4000-8000-000000000002",
      mine: false,
      body: "Second",
      created_at: fixedTime,
    };
    const merged = mergeAndSortMessages([b, a], [a]);
    expect(merged).toHaveLength(2);
    expect(merged.map((m) => m.id)).toEqual([a.id, b.id]);
  });
});
