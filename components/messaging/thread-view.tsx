"use client";

import * as React from "react";
import { Flag, Send, ShieldBan } from "lucide-react";
import { sendMessage, setThreadBlock } from "@/app/actions/messages";
import { reportMessage } from "@/app/actions/moderation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { CoordinationResult } from "@/lib/supabase/coordination-contracts";

export interface ThreadViewProps {
  threadId: string;
  blockedByMe: boolean;
  blockedByOther: boolean;
  initialMessages: CoordinationResult<"get_messages">;
}

export function ThreadView({ threadId, initialMessages, blockedByMe, blockedByOther }: ThreadViewProps) {
  const [messages, setMessages] = React.useState(initialMessages);
  const [body, setBody] = React.useState("");
  const [blocked, setBlocked] = React.useState(blockedByMe);
  const [busy, setBusy] = React.useState(false);
  const [feedback, setFeedback] = React.useState<string | null>(null);

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    const content = body.trim();
    if (!content) return;
    setBusy(true);
    setFeedback(null);
    const requestKey = crypto.randomUUID();
    const res = await sendMessage({ threadId, content, requestKey });
    setBusy(false);
    if (!res.ok) {
      setFeedback(res.error.message);
      return;
    }
    setMessages((prev) => [
      ...prev,
      {
        id: res.data,
        mine: true,
        body: content,
        created_at: new Date().toISOString(),
      },
    ]);
    setBody("");
  }

  async function handleToggleBlock() {
    setBusy(true);
    setFeedback(null);
    const next = !blocked;
    const res = await setThreadBlock({ threadId, blocked: next });
    setBusy(false);
    if (!res.ok) {
      setFeedback(res.error.message);
      return;
    }
    setBlocked(next);
    setFeedback(next ? "Thread blocked." : "Thread unblocked.");
  }

  async function handleReport(messageId: string) {
    setBusy(true);
    setFeedback(null);
    const res = await reportMessage({
      messageId,
      reason: "SAFETY",
      details: "Flagged from conversation view",
    });
    setBusy(false);
    setFeedback(
      res.ok ? "Message reported for admin review." : res.error.message,
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Private Coordination Thread
          </h1>
          <p className="text-sm text-muted-foreground">
            Keep coordination safe. Do not share NID scans, medical records, or
            passwords.
          </p>
        </div>
        <Button
          size="sm"
          variant={blocked ? "default" : "outline"}
          disabled={busy}
          onClick={handleToggleBlock}
        >
          <ShieldBan className="h-4 w-4" />
          {blocked ? "Unblock Thread" : "Block Thread"}
        </Button>
      </div>

      {feedback && (
        <p
          role="status"
          className="rounded-md border border-border bg-muted/60 px-3 py-2 text-sm text-foreground"
        >
          {feedback}
        </p>
      )}

      <Card>
        <CardContent className="space-y-3 p-4">
          {messages.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">
              No messages yet. Start coordinating below.
            </p>
          ) : (
            <div className="space-y-3">
              {messages.map((m) => (
                <div
                  key={m.id}
                  className={`flex ${m.mine ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[80%] space-y-1 rounded-lg border px-3.5 py-2.5 text-sm ${
                      m.mine
                        ? "border-primary/20 bg-primary/10 text-foreground"
                        : "border-border bg-muted/60 text-foreground"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3 text-xs text-muted-foreground">
                      <Badge variant="outline">
                        {m.mine ? "You" : "Participant"}
                      </Badge>
                      <span>{new Date(m.created_at).toLocaleString()}</span>
                    </div>
                    <p className="whitespace-pre-wrap break-words">{m.body}</p>
                    {!m.mine && (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => handleReport(m.id)}
                        className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-destructive"
                      >
                        <Flag className="h-3 w-3" />
                        Report
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          <form
            onSubmit={handleSend}
            className="flex gap-2 border-t border-border pt-3"
          >
            <label className="sr-only" htmlFor="message-body">
              Message
            </label>
            <input
              id="message-body"
              value={body}
              onChange={(e) => setBody(e.target.value)}
              disabled={busy || blocked || blockedByOther}
              placeholder={
                blockedByOther ? "Messaging unavailable" : blocked
                  ? "Unblock thread to send messages"
                  : "Write a message..."
              }
              className="h-10 min-w-0 flex-1 rounded-md border border-border bg-card px-3 text-sm"
            />
            <Button type="submit" disabled={busy || blocked || blockedByOther || !body.trim()}>
              <Send className="h-4 w-4" />
              Send
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
