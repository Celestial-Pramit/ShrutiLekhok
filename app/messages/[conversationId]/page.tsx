import { listMessages } from "@/app/actions/messages";
import { ThreadView } from "@/components/messaging/thread-view";

export default async function MessageThreadPage({
  params,
}: {
  params: Promise<{ conversationId: string }>;
}) {
  const { conversationId } = await params;
  const res = await listMessages({ threadId: conversationId, pageOffset: 0 });

  return (
    <ThreadView
      threadId={conversationId}
      initialMessages={res.ok ? res.data : []}
    />
  );
}
