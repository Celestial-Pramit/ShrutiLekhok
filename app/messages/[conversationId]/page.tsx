import { listMessages, listMyConversations } from "@/app/actions/messages";
import { ThreadView } from "@/components/messaging/thread-view";

export default async function MessageThreadPage({
  params,
}: {
  params: Promise<{ conversationId: string }>;
}) {
  const { conversationId } = await params;
  const inbox = await listMyConversations();
  const thread = inbox.ok && inbox.data.find((item) => item.thread === conversationId);
  const res = thread && await listMessages({ threadId: conversationId, pageOffset: 0 });
  if (!thread || !res || !res.ok) {
    return (
      <section className="space-y-2 py-8">
        <h1 className="text-xl font-semibold">Conversation unavailable</h1>
        <p>Return to your dashboard and open a conversation from your invitations.</p>
      </section>
    );
  }

  return (
    <ThreadView
      threadId={conversationId}
      key={conversationId}
      initialMessages={res.data}
      blockedByMe={thread.blocked_by_me}
      blockedByOther={thread.blocked && !thread.blocked_by_me}
    />
  );
}
