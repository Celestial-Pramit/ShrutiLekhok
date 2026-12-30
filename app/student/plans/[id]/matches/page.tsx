import { MatchesBrowser } from "@/components/exam-plan/matches-browser";

export default async function StudentPlanMatchesPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <MatchesBrowser planId={id} />;
}
