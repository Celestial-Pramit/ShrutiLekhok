import { MatchesBrowser } from "@/components/exam-plan/matches-browser";
import { getExamPlanById } from "@/app/actions/plans";
import { redirect } from "next/navigation";

export default async function StudentPlanMatchesPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const plan = await getExamPlanById(id);
  if (!plan.ok || !plan.data) redirect("/student");
  if (!plan.data.scheduleComplete || !plan.data.sessions.length) {
    redirect(`/student/plans/${plan.data.id}#schedule`);
  }
  return <MatchesBrowser planId={id} />;
}
