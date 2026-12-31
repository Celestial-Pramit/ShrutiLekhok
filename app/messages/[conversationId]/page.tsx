import Link from "next/link";
import { listMessages, listMyConversations } from "@/app/actions/messages";
import { ThreadView } from "@/components/messaging/thread-view";
import { formatDistrictCode, formatLevel } from "@/lib/i18n/labels";

export default async function MessageThreadPage({
  params,
}: {
  params: Promise<{ conversationId: string }>;
}) {
  const { conversationId } = await params;
  const inbox = await listMyConversations();
  const thread =
    inbox.ok && inbox.data.find((item) => item.thread === conversationId);
  const res =
    thread && (await listMessages({ threadId: conversationId, pageOffset: 0 }));

  if (!thread || !res || !res.ok) {
    return (
      <section className="mx-auto max-w-lg space-y-3 py-8">
        <h1 className="text-xl font-semibold text-foreground">
          Conversation unavailable
        </h1>
        <p className="text-sm text-muted-foreground">
          This conversation may not exist or you may not have access to it.
        </p>
        <Link
          href="/messages"
          className="inline-flex h-9 items-center justify-center rounded-md border border-border bg-card px-3 text-sm font-medium text-foreground hover:bg-muted"
        >
          Back to Messages
        </Link>
      </section>
    );
  }

  const contextTitle =
    thread.candidate_level && thread.district_code
      ? `${formatLevel(thread.candidate_level)} · ${formatDistrictCode(thread.district_code)}`
      : null;

  return (
    <ThreadView
      threadId={conversationId}
      nominationId={thread.nomination}
      key={conversationId}
      initialMessages={res.data}
      blockedByMe={thread.blocked_by_me}
      blockedByOther={thread.blocked && !thread.blocked_by_me}
      contextTitle={contextTitle}
      slot={thread.slot ?? null}
      confirmationStatus={thread.confirmation_status ?? null}
      counterpartName={thread.counterpart_name ?? null}
    />
  );
}
