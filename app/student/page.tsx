import Link from "next/link";
import { ArrowRight, BookOpen, CalendarClock, CheckCircle2, ClipboardList } from "lucide-react";
import { listMyExamPlans } from "@/app/actions/plans";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { requireProfile } from "@/lib/auth/session";
import { formatDateEn, formatDistrictCode, formatLevel } from "@/lib/i18n/labels";

export default async function StudentHomePage() {
  const [profile, plansRes] = await Promise.all([
    requireProfile("STUDENT"),
    listMyExamPlans(),
  ]);
  const plans = plansRes.ok ? plansRes.data : [];
  const firstName = profile.displayName.trim().split(/\s+/)[0] || profile.displayName;
  const readyCount = plans.filter((p) => p.scheduleComplete).length;
  const needsScheduleCount = plans.length - readyCount;

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Welcome back, {firstName}
          </h1>
          <p className="text-sm text-muted-foreground">
            Organize your examination schedule, invite eligible scribes, and
            track your preparation checklist.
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
            + New exam plan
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

      {plans.length > 0 && (
        <section
          aria-label="Examination summary"
          className="grid gap-3 sm:grid-cols-3"
        >
          <Card>
            <CardContent className="flex items-center gap-3 p-4">
              <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#e8f2fe] text-[#1875ee]">
                <ClipboardList className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <p className="text-xs font-medium text-muted-foreground">
                  Active plans
                </p>
                <p className="font-display text-2xl font-bold text-foreground">
                  {plans.length}
                </p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="flex items-center gap-3 p-4">
              <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#e6f7f1] text-[#12946a]">
                <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <p className="text-xs font-medium text-muted-foreground">
                  Schedule ready
                </p>
                <p className="font-display text-2xl font-bold text-foreground">
                  {readyCount}
                </p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="flex items-center gap-3 p-4">
              <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-amber-700">
                <CalendarClock className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <p className="text-xs font-medium text-muted-foreground">
                  Needs schedule
                </p>
                <p className="font-display text-2xl font-bold text-foreground">
                  {needsScheduleCount}
                </p>
              </div>
            </CardContent>
          </Card>
        </section>
      )}

      {plans.length === 0 ? (
        <Card>
          <CardContent className="mx-auto max-w-lg space-y-5 p-8 text-center">
            <span className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#e8f2fe] text-[#1875ee]">
              <BookOpen className="h-6 w-6" aria-hidden="true" />
            </span>
            <div className="space-y-1.5">
              <h2 className="text-lg font-semibold text-foreground">
                Your first examination starts here
              </h2>
              <p className="text-sm leading-relaxed text-muted-foreground">
                Create an exam plan to add your sessions, find eligible scribes,
                and keep track of your official application steps.
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/student/plans/new"
                className="inline-flex h-10 items-center justify-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/90"
              >
                Create my first exam plan
              </Link>
              <Link
                href="/student/profile"
                className="inline-flex h-10 items-center justify-center rounded-md border border-border bg-card px-4 text-sm font-medium text-foreground hover:bg-muted"
              >
                Set up contact preferences
              </Link>
            </div>
            <p className="text-xs text-muted-foreground">
              Need help with eligibility rules?{" "}
              <Link href="/policy" className="text-primary underline underline-offset-2">
                Explore the policy guide
              </Link>
            </p>
          </CardContent>
        </Card>
      ) : (
        <section className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-lg font-semibold text-foreground">
              Your exam plans
            </h2>
            <Link
              href="/policy"
              className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground"
            >
              Policy guide
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {plans.map((plan) => (
              <Card key={plan.id} className="flex flex-col">
                <CardHeader className="pb-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge>{formatLevel(plan.candidateLevel)}</Badge>
                    <Badge variant="outline">
                      {formatDistrictCode(plan.districtCode)}
                    </Badge>
                    <Badge
                      variant={plan.scheduleComplete ? "secondary" : "outline"}
                    >
                      {plan.scheduleComplete
                        ? "Schedule ready"
                        : "Schedule incomplete"}
                    </Badge>
                  </div>
                  <CardTitle className="pt-1 text-base">
                    {plan.examName}
                  </CardTitle>
                  <CardDescription>
                    Created {formatDateEn(plan.createdAt)}
                  </CardDescription>
                </CardHeader>
                <CardContent className="mt-auto space-y-4">
                  <p className="rounded-md bg-muted/50 px-3 py-2 text-xs text-muted-foreground">
                    <strong className="font-medium text-foreground">
                      Next step:
                    </strong>{" "}
                    {plan.scheduleComplete
                      ? "Find eligible scribes or review your preparation checklist."
                      : "Add your examination sessions and confirm the schedule."}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <Link
                      href={`/student/plans/${plan.id}`}
                      className="inline-flex h-9 items-center justify-center rounded-md bg-primary px-3 text-sm font-medium text-primary-foreground hover:bg-primary/90"
                    >
                      {plan.scheduleComplete
                        ? "Continue preparation"
                        : "Add exam sessions"}
                    </Link>
                    <Link
                      href={`/student/plans/${plan.id}${plan.scheduleComplete ? "/matches" : "#schedule"}`}
                      className="inline-flex h-9 items-center justify-center rounded-md border border-border bg-card px-3 text-sm font-medium text-foreground hover:bg-muted"
                    >
                      {plan.scheduleComplete ? "Find scribes" : "Review schedule"}
                    </Link>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
