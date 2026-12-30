import { PagePlaceholder } from "@/components/shared/page-placeholder";

export default function NewExamPlanPage() {
  return (
    <PagePlaceholder
      title="Create Exam Plan"
      route="/student/plans/new"
      accessLabel="Student only"
      description="Create a private exam plan with candidate level, exam board/authority, sessions, district, and optional accommodation requests."
      docRef="docs/PRD.md FR-04 & docs/ARCHITECTURE_AND_ERD.md §14"
    />
  );
}
