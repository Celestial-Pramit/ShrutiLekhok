import { PagePlaceholder } from "@/components/shared/page-placeholder";

export default function AdminReportsPage() {
  return (
    <PagePlaceholder
      title="Moderation Reports"
      route="/admin/reports"
      accessLabel="Admin only"
      description="Review safeguarding and moderation reports with audited actions."
      docRef="docs/PRD.md FR-12 & docs/ARCHITECTURE_AND_ERD.md §14"
    />
  );
}
