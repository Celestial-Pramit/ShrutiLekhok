"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowLeft, Flag, RefreshCw, Send, ShieldBan } from "lucide-react";
import {
  listMessages,
  sendMessage,
  setThreadBlock,
} from "@/app/actions/messages";
import { reportMessage } from "@/app/actions/moderation";
import { markThreadRead } from "@/app/actions/notifications";
import { ContactRevealCard } from "@/components/messaging/contact-reveal-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  formatConfirmationStatus,
  formatDateTimeBd,
  formatSlot,
} from "@/lib/i18n/labels";
import { mergeAndSortMessages } from "@/lib/messaging/order";
import type { CoordinationResult } from "@/lib/supabase/coordination-contracts";
import { REPORT_REASONS } from "@/lib/validation/coordination";

const REPORT_REASON_LABELS: Record<(typeof REPORT_REASONS)[number], string> = {
  SPAM: "Spam or irrelevant content",
  HARASSMENT: "Harassment or abusive language",
  CONTACT_SHARING: "Premature contact detail sharing",
  SAFETY: "Safety or safeguarding concern",
  OTHER: "Other issue",
};

export interface ThreadViewProps {
  threadId: string;
  nominationId: string;
  blockedByMe: boolean;
  blockedByOther: boolean;
  initialMessages: CoordinationResult<"get_messages">;
  contextTitle?: string | null;
  slot?: string | null;
  confirmationStatus?: string | null;
  counterpartName?: string | null;
}

export function ThreadView({
  threadId,
  nominationId,
  initialMessages,
  blockedByMe,
  blockedByOther,
  contextTitle,
  slot,
  confirmationStatus,
  counterpartName,
}: ThreadViewProps) {
  const [messages, setMessages] = React.useState(() =>
    mergeAndSortMessages(initialMessages),
  );
  const scrollRef = React.useRef<HTMLDivElement>(null);
  const pendingScrollHeightRef = React.useRef<number | null>(null);
  const [body, setBody] = React.useState("");
  const [blocked, setBlocked] = React.useState(blockedByMe);
  const [busy, setBusy] = React.useState(false);
  const [refreshing, setRefreshing] = React.useState(false);
  const [loadingOlder, setLoadingOlder] = React.useState(false);
  const [hasMoreOlder, setHasMoreOlder] = React.useState(
    initialMessages.length >= 50,
  );
  const [feedback, setFeedback] = React.useState<string | null>(null);
  const [reportTargetId, setReportTargetId] = React.useState<string | null>(null);
  const [reportReason, setReportReason] =
    React.useState<(typeof REPORT_REASONS)[number]>("SAFETY");
  const [reportDetails, setReportDetails] = React.useState("");
  const pendingAttemptRef = React.useRef<{
    content: string;
    requestKey: string;
  } | null>(null);

  React.useLayoutEffect(() => {
    const prevHeight = pendingScrollHeightRef.current;
    const container = scrollRef.current;
    if (prevHeight !== null && container) {
      container.scrollTop += container.scrollHeight - prevHeight;
      pendingScrollHeightRef.current = null;
    }
  }, [messages]);

  React.useEffect(() => {
    let active = true;
    void markThreadRead(threadId).catch(() => {});

    const poll = async () => {
      if (!active || document.hidden || blocked) return;
      const res = await listMessages({ threadId, pageOffset: 0 });
      if (!active || !res.ok) return;
      setMessages((prev) => mergeAndSortMessages(prev, res.data));
      void markThreadRead(threadId).catch(() => {});
    };

    const timer = window.setInterval(() => {
      void poll();
    }, 20_000);

    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, [blocked, threadId]);

  async function handleRefresh() {
    setRefreshing(true);
    setFeedback(null);
    const res = await listMessages({ threadId, pageOffset: 0 });
    setRefreshing(false);
    if (!res.ok) {
      setFeedback(res.error.message);
      return;
    }
    setMessages((prev) => mergeAndSortMessages(prev, res.data));
    if (messages.length < 50) {
      setHasMoreOlder(res.data.length >= 50);
    }
  }

  async function handleLoadOlder() {
    setLoadingOlder(true);
    setFeedback(null);
    const container = scrollRef.current;
    if (container) {
      pendingScrollHeightRef.current = container.scrollHeight;
    }
    const res = await listMessages({
      threadId,
      pageOffset: messages.length,
    });
    setLoadingOlder(false);
    if (!res.ok) {
      pendingScrollHeightRef.current = null;
      setFeedback(res.error.message);
      return;
    }
    setHasMoreOlder(res.data.length >= 50);
    setMessages((prev) => mergeAndSortMessages(prev, res.data));
  }

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    const content = body.trim();
    if (!content) return;
    setBusy(true);
    setFeedback(null);

    if (
      !pendingAttemptRef.current ||
      pendingAttemptRef.current.content !== content
    ) {
      pendingAttemptRef.current = {
        content,
        requestKey: crypto.randomUUID(),
      };
    }

    const { requestKey } = pendingAttemptRef.current;
    const res = await sendMessage({ threadId, content, requestKey });
    setBusy(false);
    if (!res.ok) {
      setFeedback(
        `${res.error.message} Your draft is kept — retrying will not send a duplicate.`,
      );
      return;
    }

    pendingAttemptRef.current = null;
    setMessages((prev) =>
      mergeAndSortMessages(prev, [
        {
          id: res.data,
          mine: true,
          body: content,
          created_at: new Date().toISOString(),
        },
      ]),
    );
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
    setFeedback(
      next
        ? "Conversation blocked. New messages and future contact reveals are disabled."
        : blockedByOther
          ? "Your block was removed, though another restriction still applies."
          : "Conversation unblocked.",
    );
  }

  async function handleSubmitReport(e: React.FormEvent) {
    e.preventDefault();
    if (!reportTargetId) return;
    setBusy(true);
    setFeedback(null);
    const res = await reportMessage({
      messageId: reportTargetId,
      reason: reportReason,
      ...(reportDetails.trim() ? { details: reportDetails.trim() } : {}),
    });
    setBusy(false);
    if (!res.ok) {
      setFeedback(res.error.message);
      return;
    }
    setReportTargetId(null);
    setReportDetails("");
    setReportReason("SAFETY");
    setFeedback("Message reported for admin review.");
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1.5">
          <Link
            href="/messages"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            All messages
          </Link>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              {contextTitle || "Private Coordination Thread"}
            </h1>
            {slot && <Badge variant="outline">{formatSlot(slot)}</Badge>}
            {confirmationStatus && (
              <Badge variant="secondary">
                {formatConfirmationStatus(confirmationStatus)}
              </Badge>
            )}
          </div>
          <p className="text-sm text-muted-foreground">
            {counterpartName
              ? `Coordinating with ${counterpartName}. `
              : ""}
            Keep coordination safe. Do not share NID scans, medical records, or
            passwords.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={refreshing || busy}
            onClick={handleRefresh}
          >
            <RefreshCw
              className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`}
              aria-hidden="true"
            />
            Refresh
          </Button>
          <Button
            type="button"
            size="sm"
            variant={blocked ? "default" : "outline"}
            disabled={busy}
            onClick={handleToggleBlock}
          >
            <ShieldBan className="h-4 w-4" aria-hidden="true" />
            {blocked ? "Unblock thread" : "Block thread"}
          </Button>
        </div>
      </div>

      {!blocked && !blockedByOther && (
        <ContactRevealCard nominationId={nominationId} />
      )}

      {reportTargetId && (
        <form
          onSubmit={handleSubmitReport}
          className="space-y-3 rounded-lg border border-destructive/30 bg-destructive/[0.04] p-4 text-sm"
        >
          <div className="space-y-0.5">
            <p className="font-semibold text-foreground">Report message</p>
            <p className="text-xs text-muted-foreground">
              Choose a reason so administrators can review this safely.
            </p>
          </div>
          <label className="block space-y-1 text-xs font-medium text-foreground">
            Reason
            <select
              value={reportReason}
              onChange={(e) =>
                setReportReason(
                  e.target.value as (typeof REPORT_REASONS)[number],
                )
              }
              className="h-9 w-full rounded-md border border-border bg-card px-2.5 text-sm"
            >
              {REPORT_REASONS.map((reason) => (
                <option key={reason} value={reason}>
                  {REPORT_REASON_LABELS[reason]}
                </option>
              ))}
            </select>
          </label>
          <label className="block space-y-1 text-xs font-medium text-foreground">
            Additional details (optional)
            <textarea
              rows={2}
              maxLength={500}
              value={reportDetails}
              onChange={(e) => setReportDetails(e.target.value)}
              placeholder="Briefly describe what happened..."
              className="w-full rounded-md border border-border bg-card px-2.5 py-2 text-sm"
            />
          </label>
          <div className="flex flex-wrap gap-2">
            <Button type="submit" size="sm" variant="destructive" disabled={busy}>
              Submit report
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={busy}
              onClick={() => {
                setReportTargetId(null);
                setReportDetails("");
              }}
            >
              Cancel
            </Button>
          </div>
        </form>
      )}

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
            <div ref={scrollRef} className="max-h-[60vh] space-y-3 overflow-y-auto pr-1">
              {hasMoreOlder && (
                <div className="flex justify-center pb-1">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    disabled={loadingOlder || busy}
                    onClick={handleLoadOlder}
                  >
                    {loadingOlder ? "Loading..." : "Load older messages"}
                  </Button>
                </div>
              )}
              {messages.map((m) => (
                <div
                  key={m.id}
                  className={`flex ${m.mine ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[82%] space-y-1.5 rounded-xl border-2 border-[#0f1113] px-3.5 py-2.5 text-sm shadow-[2px_2px_0_#0f1113] ${
                      m.mine
                        ? "bg-[#1875ee] text-white"
                        : "bg-[#fafbfe] text-[#0f1113]"
                    }`}
                  >
                    <div
                      className={`flex items-center justify-between gap-3 text-[11px] font-medium ${
                        m.mine ? "text-white/85" : "text-muted-foreground"
                      }`}
                    >
                      <span
                        className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-bold ${
                          m.mine
                            ? "border-white/40 bg-white/15 text-white"
                            : "border-[#0f1113] bg-[#fef3c7] text-[#3c2b10]"
                        }`}
                      >
                        {m.mine ? "You" : counterpartName || "Participant"}
                      </span>
                      <span>{formatDateTimeBd(m.created_at)}</span>
                    </div>
                    <p className="whitespace-pre-wrap break-words leading-relaxed">
                      {m.body}
                    </p>
                    {!m.mine && (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => {
                          setReportTargetId(m.id);
                          setFeedback(null);
                        }}
                        className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-destructive"
                      >
                        <Flag className="h-3 w-3" aria-hidden="true" />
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
              onChange={(e) => {
                setBody(e.target.value);
                if (
                  pendingAttemptRef.current &&
                  pendingAttemptRef.current.content !== e.target.value.trim()
                ) {
                  pendingAttemptRef.current = null;
                }
              }}
              disabled={busy || blocked || blockedByOther}
              placeholder={
                blockedByOther
                  ? "Messaging unavailable"
                  : blocked
                    ? "Unblock thread to send messages"
                    : "Write a message..."
              }
              className="h-10 min-w-0 flex-1 rounded-lg border-2 border-[#0f1113] bg-white px-3 text-sm font-medium text-[#0f1113] shadow-[2px_2px_0_#0f1113] placeholder:text-[#6e7279] focus:border-[#1875ee] focus:outline-none"
            />
            <Button
              type="submit"
              disabled={busy || blocked || blockedByOther || !body.trim()}
            >
              <Send className="h-4 w-4" aria-hidden="true" />
              {busy ? "Sending..." : "Send"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
