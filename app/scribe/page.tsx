import { PagePlaceholder } from "@/components/shared/page-placeholder";

export default function ScribeHomePage() {
  return (
    <PagePlaceholder
      title="Scribe Invitations"
      route="/scribe"
      accessLabel="Scribe only"
      description="Private inbox showing invitations sent specifically to your account. Respond independently with Accept or Decline."
      docRef="docs/PRD.md §6 & FR-05"
    />
  );
}
