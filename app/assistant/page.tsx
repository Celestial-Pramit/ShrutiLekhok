import { PagePlaceholder } from "@/components/shared/page-placeholder";

export default function AssistantPage() {
  return (
    <PagePlaceholder
      title="Policy & Preparation Assistant"
      route="/assistant"
      accessLabel="Signed-in user"
      description="Read-only Bangla/English assistant using reviewed policy excerpts, deterministic eligibility checks, and own-plan next steps with safe fallback."
      docRef="docs/PRD.md FR-13 & docs/ARCHITECTURE_AND_ERD.md §12"
    />
  );
}
