import { PagePlaceholder } from "@/components/shared/page-placeholder";

export default function AdminVerificationPage() {
  return (
    <PagePlaceholder
      title="Verification Queue"
      route="/admin/verification"
      accessLabel="Admin only"
      description="Review platform scribe verification submissions. Platform verification never grants official authority approval."
      docRef="docs/PRD.md FR-03 & FR-12"
    />
  );
}
