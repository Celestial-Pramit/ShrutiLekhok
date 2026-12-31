import Link from "next/link";
import { listPlanNominations } from "@/app/actions/inbox";
import { getMyUnreadCounts } from "@/app/actions/notifications";
import { getExamPlanById } from "@/app/actions/plans";
import { getPlanProgress } from "@/app/actions/reporting";
import { PlanWorkspace } from "@/components/exam-plan/plan-workspace";
import { Card, CardContent } from "@/components/ui/card";

export default async function StudentPlanDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const [planRes, nomsRes, progressRes, unreadRes] = await Promise.all([
    getExamPlanById(id),
    listPlanNominations({ planId: id, includeHistory: false }),
    getPlanProgress({ planId: id }),
    getMyUnreadCounts(),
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
            className="cw-btn-secondary inline-flex h-9 items-center justify-center rounded-lg px-3 text-sm"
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
      progress={progressRes.ok ? progressRes.data : null}
      unreadByThread={unreadRes.ok ? unreadRes.data.by_thread : {}}
    />
  );
}
