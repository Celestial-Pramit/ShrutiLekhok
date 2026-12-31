import Link from "next/link";
import { listMyExamPlans } from "@/app/actions/plans";
import { Badge } from "@/components/ui/badge";
import { formatDistrictCode, formatLevel } from "@/lib/i18n/labels";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default async function StudentHomePage() {
  const plansRes = await listMyExamPlans();
  const plans = plansRes.ok ? plansRes.data : [];

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            My Exam Plans
          </h1>
          <p className="text-sm text-muted-foreground">
            Private workspace to schedule exam sessions, invite eligible scribes,
            and manage your preparation timeline.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/student/profile"
            className="inline-flex h-10 items-center justify-center rounded-md border border-border bg-card px-3.5 text-sm font-medium text-foreground hover:bg-muted"
          >
            Profile &amp; Contact
          </Link>
          <Link
            href="/student/plans/new"
            className="inline-flex h-10 items-center justify-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/90"
          >
            New Exam Plan
          </Link>
        </div>
      </header>

      {!plansRes.ok && (
        <p
          role="alert"
          className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive"
        >
          {plansRes.error.message}
        </p>
      )}

      {plans.length === 0 ? (
        <Card>
          <CardContent className="space-y-3 p-8 text-center text-sm text-muted-foreground">
            <p>You have not created an exam plan yet.</p>
            <Link
              href="/student/plans/new"
              className="inline-flex h-9 items-center justify-center rounded-md bg-primary px-3.5 text-sm font-medium text-primary-foreground hover:bg-primary/90"
            >
              Create Your First Plan
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {plans.map((plan) => (
            <Card key={plan.id}>
              <CardHeader className="pb-3">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge>{formatLevel(plan.candidateLevel)}</Badge>
                  <Badge variant="outline">
                    {formatDistrictCode(plan.districtCode)}
                  </Badge>
                  {plan.scheduleComplete && (
                    <Badge variant="secondary">Schedule ready</Badge>
                  )}
                </div>
                <CardTitle className="pt-1 text-base">{plan.examName}</CardTitle>
                <CardDescription>
                  Created {new Date(plan.createdAt).toLocaleDateString()}
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-wrap gap-2">
                <Link
                  href={`/student/plans/${plan.id}`}
                  className="inline-flex h-9 items-center justify-center rounded-md bg-primary px-3 text-sm font-medium text-primary-foreground hover:bg-primary/90"
                >
                  Open Plan
                </Link>
                <Link
                  href={`/student/plans/${plan.id}${plan.scheduleComplete ? "/matches" : "#schedule"}`}
                  className="inline-flex h-9 items-center justify-center rounded-md border border-border bg-card px-3 text-sm font-medium text-foreground hover:bg-muted"
                >
                  {plan.scheduleComplete ? "Find Scribes" : "Complete schedule"}
                </Link>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
