import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, MessageSquareText, ShieldBan } from "lucide-react";
import { listMyConversations } from "@/app/actions/messages";
import { getMyUnreadCounts } from "@/app/actions/notifications";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { requireProfile } from "@/lib/auth/session";
import {
  formatConfirmationStatus,
  formatDateTimeBd,
  formatDistrictCode,
  formatLevel,
  formatSlot,
} from "@/lib/i18n/labels";
import { formatUnreadBadge } from "@/lib/supabase/notifications-rpc";

export const metadata: Metadata = {
  title: "Messages — ShrutiLekhok",
};

export default async function MessagesInboxPage() {
  const [profile, inboxRes, unreadRes] = await Promise.all([
    requireProfile(),
    listMyConversations(),
    getMyUnreadCounts(),
  ]);

  const conversations = inboxRes.ok ? inboxRes.data : [];
  const unreadByThread = unreadRes.ok ? unreadRes.data.by_thread : {};
  const dashboardHref =
    profile.role === "STUDENT"
      ? "/student"
      : profile.role === "SCRIBE"
        ? "/scribe"
        : "/admin/verification";

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Messages
          </h1>
          <p className="text-sm text-muted-foreground">
            Private coordination threads tied to your invitations and confirmed
            pairings.
          </p>
        </div>
        <Link
          href={dashboardHref}
          className="cw-btn-secondary inline-flex h-9 items-center justify-center rounded-lg px-3.5 text-sm"
        >
          Back to dashboard
        </Link>
      </header>

      {!inboxRes.ok && (
        <p
          role="alert"
          className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive"
        >
          {inboxRes.error.message}
        </p>
      )}

      {conversations.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center space-y-3 p-10 text-center">
            <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-muted text-muted-foreground">
              <MessageSquareText className="h-5 w-5" aria-hidden="true" />
            </span>
            <p className="text-sm font-medium text-foreground">
              No conversations yet
            </p>
            <p className="max-w-sm text-xs leading-relaxed text-muted-foreground">
              Private message threads are created automatically when a scribe
              is invited to an examination plan.
            </p>
            <Link
              href={dashboardHref}
              className="inline-flex h-9 items-center justify-center rounded-md bg-primary px-3.5 text-sm font-medium text-primary-foreground hover:bg-primary/90"
            >
              {profile.role === "STUDENT"
                ? "Go to My Exam Plans"
                : profile.role === "SCRIBE"
                  ? "View Invitations"
                  : "Open Administration"}
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {conversations.map((conv, index) => {
            const hasContext = Boolean(conv.candidate_level && conv.district_code);
            const title = hasContext
              ? `${formatLevel(conv.candidate_level!)} · ${formatDistrictCode(conv.district_code!)}`
              : `Coordination Thread #${conversations.length - index}`;
            const timestamp = conv.last_message_at ?? conv.created_at;
            const threadUnread = unreadByThread[conv.thread] ?? 0;
            const threadBadge = formatUnreadBadge(threadUnread);

            return (
              <Link
                key={conv.thread}
                href={`/messages/${conv.thread}`}
                className={`sl-card group block p-4 transition-colors hover:bg-[#f4f8ff] ${
                  threadBadge ? "bg-[#eff6ff]" : ""
                }`}
              >
                <div className="flex items-center justify-between gap-4">
                  <div className="flex min-w-0 items-start gap-3">
                    <span
                      className={`sl-icon-tile mt-0.5 h-10 w-10 shrink-0 text-white ${
                        conv.slot === "BACKUP"
                          ? "bg-[#7e5bdc]"
                          : index % 2 === 0
                            ? "bg-[#1875ee]"
                            : "bg-[#12946a]"
                      }`}
                    >
                      <MessageSquareText className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-foreground group-hover:text-primary">
                        {title}
                      </span>
                      {threadBadge && (
                        <span
                          aria-label={`${threadUnread} unread`}
                          className="inline-flex items-center gap-1 rounded-full border-[1.5px] border-[#0f1113] bg-[#1875ee] px-2 py-0.5 text-[11px] font-bold leading-none text-white shadow-[1.5px_1.5px_0_#0f1113]"
                        >
                          {threadBadge} new
                        </span>
                      )}
                      {conv.slot && (
                        <Badge variant="outline">{formatSlot(conv.slot)}</Badge>
                      )}
                      {conv.confirmation_status && (
                        <Badge variant="secondary">
                          {formatConfirmationStatus(conv.confirmation_status)}
                        </Badge>
                      )}
                      {conv.blocked && (
                        <Badge variant="outline" className="gap-1 text-xs">
                          <ShieldBan className="h-3 w-3" aria-hidden="true" />
                          {conv.blocked_by_me ? "Blocked by you" : "Blocked"}
                        </Badge>
                      )}
                    </div>

                    {conv.counterpart_name && (
                      <p className="text-xs font-medium text-foreground">
                        With {conv.counterpart_name}
                      </p>
                    )}

                    {conv.last_message_preview ? (
                      <p className="truncate text-xs text-muted-foreground">
                        {conv.last_message_preview}
                      </p>
                    ) : null}

                    <p className="text-xs text-muted-foreground">
                      {conv.last_message_at ? "Updated" : "Started"}{" "}
                      {formatDateTimeBd(timestamp)}
                      {conv.message_count !== undefined
                        ? ` · ${conv.message_count} message${conv.message_count === 1 ? "" : "s"}`
                        : ""}{" "}
                      · Bangladesh time
                    </p>
                  </div>
                  </div>
                  <ArrowRight
                    className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary"
                    aria-hidden="true"
                  />
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
