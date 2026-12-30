import { PagePlaceholder } from "@/components/shared/page-placeholder";

export default async function PlanMatchesPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return (
    <PagePlaceholder
      title="Find Eligible Scribes"
      route={`/student/plans/${id}/matches`}
      accessLabel="Plan owner only"
      description="Policy-filtered, verified scribes ranked with transparent reasons. No contact details or AI match percentages are exposed here."
      docRef="docs/BUSINESS_RULES.md §2 & §10, docs/ARCHITECTURE_AND_ERD.md §4"
    />
  );
}
