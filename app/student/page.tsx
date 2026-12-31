import type { Metadata } from "next";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  CalendarClock,
  CheckCircle2,
  ClipboardList,
} from "lucide-react";
import { listPlanNominations } from "@/app/actions/inbox";
import { listMyExamPlans } from "@/app/actions/plans";
import { getPlanProgress } from "@/app/actions/reporting";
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
import { getStudentPlanNextStep } from "@/lib/student/next-step";

export const metadata: Metadata = {
  title: "Student Dashboard — ShrutiLekhok",
};

export default async function StudentHomePage() {
  const [profile, plansRes] = await Promise.all([
    requireProfile("STUDENT"),
    listMyExamPlans(),
  ]);

  const firstName =
    profile.displayName.trim().split(/\s+/)[0] || profile.displayName;
  const plans = plansRes.ok ? plansRes.data : [];

  const enriched = await Promise.all(
    plans.slice(0, 12).map(async (plan) => {
      const [nomsRes, progRes] = await Promise.all([
        listPlanNominations({ planId: plan.id, includeHistory: false }),
        getPlanProgress({ planId: plan.id }),
      ]);
      const nominations = nomsRes.ok ? nomsRes.data : null;
      const progress = progRes.ok ? progRes.data : null;
      const nextStep = getStudentPlanNextStep({
        id: plan.id,
        scheduleComplete: plan.scheduleComplete,
        nominations,
        progress,
      });
      return { plan, nominations, progress, nextStep };
    }),
  );

  const confirmedCount = enriched.filter((e) =>
    e.nominations?.some(
      (n) =>
        n.associationStatus === "CURRENT" &&
        n.confirmationStatus === "CONFIRMED" &&
        n.authorityStatus !== "REJECTED",
    ),
  ).length;
  const needsAttentionCount = enriched.filter(
    (e) => e.nextStep.tone === "attention",
  ).length;
  const hasAnyNominationData = enriched.some((e) => e.nominations !== null);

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
        <div
          role="alert"
          className="flex items-start gap-2 rounded-md border border-destructive/40 bg-destructive/10 px-3.5 py-2.5 text-sm text-destructive"
        >
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <div>
            <p className="font-medium">
              We could not load your examination plans.
            </p>
            <p className="text-xs">{plansRes.error.message}</p>
          </div>
        </div>
      )}

      {plansRes.ok && plans.length > 0 && (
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
                  {hasAnyNominationData ? "Confirmed scribes" : "Schedule ready"}
                </p>
                <p className="font-display text-2xl font-bold text-foreground">
                  {hasAnyNominationData
                    ? confirmedCount
                    : plans.filter((p) => p.scheduleComplete).length}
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
                  Needs attention
                </p>
                <p className="font-display text-2xl font-bold text-foreground">
                  {needsAttentionCount}
                </p>
              </div>
            </CardContent>
          </Card>
        </section>
      )}

      {plansRes.ok && plans.length === 0 ? (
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
              <Link
                href="/policy"
                className="text-primary underline underline-offset-2"
              >
                Explore the policy guide
              </Link>
            </p>
          </CardContent>
        </Card>
      ) : plansRes.ok ? (
        <section className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-lg font-semibold text-foreground">
              Your exam plans
            </h2>
            <div className="flex items-center gap-4">
              <Link
                href="/student/plans/archived"
                className="text-xs font-medium text-muted-foreground hover:text-foreground"
              >
                Archived plans
              </Link>
              <Link
                href="/policy"
                className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground"
              >
                Policy guide
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {enriched.map(({ plan, progress, nextStep }) => (
              <Card key={plan.id} className="flex flex-col">
                <CardHeader className="pb-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge>{formatLevel(plan.candidateLevel)}</Badge>
                    <Badge variant="outline">
                      {formatDistrictCode(plan.districtCode)}
                    </Badge>
                    {progress && (
                      <Badge variant="secondary">
                        Checklist: {progress.done}/{progress.required}
                      </Badge>
                    )}
                  </div>
                  <CardTitle className="pt-1 text-base">
                    {plan.examName}
                  </CardTitle>
                  <CardDescription>
                    Created {formatDateEn(plan.createdAt)}
                  </CardDescription>
                </CardHeader>
                <CardContent className="mt-auto space-y-4">
                  <p
                    className={`rounded-md px-3 py-2 text-xs ${
                      nextStep.tone === "attention"
                        ? "border border-amber-200 bg-amber-50 text-amber-950"
                        : nextStep.tone === "ready"
                          ? "border border-emerald-200 bg-emerald-50 text-emerald-950"
                          : "bg-muted/50 text-muted-foreground"
                    }`}
                  >
                    <strong className="font-medium">Next step:</strong>{" "}
                    {nextStep.message}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <Link
                      href={nextStep.primaryHref}
                      className="inline-flex h-9 items-center justify-center rounded-md bg-primary px-3 text-sm font-medium text-primary-foreground hover:bg-primary/90"
                    >
                      {nextStep.primaryLabel}
                    </Link>
                    <Link
                      href={nextStep.secondaryHref}
                      className="inline-flex h-9 items-center justify-center rounded-md border border-border bg-card px-3 text-sm font-medium text-foreground hover:bg-muted"
                    >
                      {nextStep.secondaryLabel}
                    </Link>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
