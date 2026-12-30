import { PagePlaceholder } from "@/components/shared/page-placeholder";

export default function StudentHomePage() {
  return (
    <PagePlaceholder
      title="My Exam Plan"
      route="/student"
      accessLabel="Student only"
      description="Central student workspace listing your exam plans, timeline status, and quick links to create a new plan."
      docRef="docs/PRD.md §6 & docs/ARCHITECTURE_AND_ERD.md §14"
    />
  );
}
