import { PagePlaceholder } from "@/components/shared/page-placeholder";

export default async function ExamPlanDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return (
    <PagePlaceholder
      title="Exam Plan Workspace"
      route={`/student/plans/${id}`}
      accessLabel="Plan owner only"
      description="Live student-managed preparation timeline, primary/optional backup coordination, official PDF link, independent authority decisions, and seven-day milestone."
      docRef="docs/PRD.md FR-07 to FR-10, FR-15 & docs/STATE_MACHINES.md"
    />
  );
}
