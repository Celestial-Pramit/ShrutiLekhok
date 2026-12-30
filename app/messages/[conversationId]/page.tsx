import { PagePlaceholder } from "@/components/shared/page-placeholder";

export default async function MessagesPage({
  params,
}: {
  params: Promise<{ conversationId: string }>;
}) {
  const { conversationId } = await params;

  return (
    <PagePlaceholder
      title="Private Conversation"
      route={`/messages/${conversationId}`}
      accessLabel="Participants only"
      description="One-to-one private messaging between a student and a specific invited/confirmed scribe. No group chat exposing primary and backup contacts."
      docRef="docs/PRD.md FR-11 & docs/BUSINESS_RULES.md §5"
    />
  );
}
