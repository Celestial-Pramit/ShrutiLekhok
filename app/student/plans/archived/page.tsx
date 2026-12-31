import Link from "next/link";
import { Archive } from "lucide-react";
import { listMyArchivedPlans } from "@/app/actions/plans";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  formatDateTimeBd,
  formatDistrictCode,
  formatLevel,
} from "@/lib/i18n/labels";

export default async function ArchivedPlansPage() {
  const res = await listMyArchivedPlans();
  const plans = res.ok ? res.data : [];

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <p className="text-xs font-medium text-muted-foreground">
            <Link href="/student" className="hover:underline">
              My Exam Plans
            </Link>{" "}
            / Archived
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Archived Exam Plans
          </h1>
          <p className="text-sm text-muted-foreground">
            Read-only history of examination plans you have archived.
          </p>
        </div>
        <Link
          href="/student"
          className="inline-flex h-9 items-center justify-center rounded-md border border-border bg-card px-3.5 text-sm font-medium text-foreground hover:bg-muted"
        >
          Back to active plans
        </Link>
      </header>

      {!res.ok && (
        <p
          role="alert"
          className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive"
        >
          {res.error.message}
        </p>
      )}

      {res.ok && plans.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center space-y-2 p-10 text-center text-sm text-muted-foreground">
            <Archive className="h-6 w-6 opacity-60" aria-hidden="true" />
            <p className="font-medium text-foreground">No archived plans yet</p>
            <p className="max-w-sm text-xs">
              Archived plans remain listed here for your personal records once
              removed from your active dashboard.
            </p>
          </CardContent>
        </Card>
      ) : res.ok ? (
        <div className="grid gap-4 md:grid-cols-2">
          {plans.map((plan) => (
            <Card key={plan.id}>
              <CardHeader className="pb-3">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge>{formatLevel(plan.candidate_level)}</Badge>
                  <Badge variant="outline">
                    {formatDistrictCode(plan.district_code)}
                  </Badge>
                  <Badge variant="secondary">Archived</Badge>
                </div>
                <CardTitle className="pt-1 text-base">
                  {plan.exam_name}
                </CardTitle>
                <CardDescription>
                  Archived {formatDateTimeBd(plan.archived_at)} · Bangladesh
                  time
                </CardDescription>
              </CardHeader>
            </Card>
          ))}
        </div>
      ) : null}
    </div>
  );
}
