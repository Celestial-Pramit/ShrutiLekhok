import { PagePlaceholder } from "@/components/shared/page-placeholder";

export default function AdminAuditPage() {
  return (
    <PagePlaceholder
      title="Audit Log"
      route="/admin/audit"
      accessLabel="Admin only"
      description="Read-only audit trail for material state transitions, verification reviews, and moderation events."
      docRef="docs/ARCHITECTURE_AND_ERD.md §6 & §8"
    />
  );
}
