import Link from "next/link";
import { listPlanNominations } from "@/app/actions/inbox";
import { getExamPlanById } from "@/app/actions/plans";
import { getPlanProgress } from "@/app/actions/reporting";
import { getTimeline } from "@/app/actions/timeline";
import { PlanWorkspace } from "@/components/exam-plan/plan-workspace";
import { Card, CardContent } from "@/components/ui/card";

export default async function StudentPlanDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const [planRes, nomsRes, timelineRes, progressRes] = await Promise.all([
    getExamPlanById(id),
    listPlanNominations({ planId: id, includeHistory: false }),
    getTimeline(id),
    getPlanProgress({ planId: id }),
  ]);

  if (!planRes.ok || !planRes.data) {
    return (
      <Card>
        <CardContent className="space-y-3 p-6 text-sm text-muted-foreground">
          <p>
            {planRes.ok ? "Exam plan not found." : planRes.error.message}
          </p>
          <Link
            href="/student"
            className="inline-flex h-9 items-center justify-center rounded-md border border-border bg-card px-3 text-sm font-medium text-foreground hover:bg-muted"
          >
            Back to Plans
          </Link>
        </CardContent>
      </Card>
    );
  }

  return (
    <PlanWorkspace
      initialPlan={planRes.data}
      initialNominations={nomsRes.ok ? nomsRes.data : []}
      initialTimeline={timelineRes.ok ? timelineRes.data : []}
      progress={progressRes.ok ? progressRes.data : null}
    />
  );
}
