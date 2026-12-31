"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { createExamPlan } from "@/app/actions/plans";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { CANDIDATE_LEVELS } from "@/config/policy-2025";
import { formatLevel } from "@/lib/i18n/labels";

interface DistrictOption {
  code: string;
  name_en: string;
}

export function NewPlanForm({ districts }: { districts: DistrictOption[] }) {
  const router = useRouter();
  const [examName, setExamName] = React.useState("");
  const [examType, setExamType] = React.useState("PUBLIC_EXAM");
  const [examAuthority, setExamAuthority] = React.useState(
    "Dhaka Education Board",
  );
  const [candidateLevel, setCandidateLevel] = React.useState<
    (typeof CANDIDATE_LEVELS)[number]
  >("HSC");
  const [districtCode, setDistrictCode] = React.useState(
    districts[0]?.code ?? "DHAKA",
  );
  const [centreName, setCentreName] = React.useState("");
  const [aggregateOptIn, setAggregateOptIn] = React.useState(true);
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const res = await createExamPlan({
      examName,
      examType,
      examAuthority,
      candidateLevel,
      districtCode,
      centreName: centreName || null,
      aggregateOptIn,
    });
    setBusy(false);
    if (!res.ok) {
      setError(res.error.message);
      return;
    }
    router.push(`/student/plans/${res.data.planId}`);
  }

  return (
    <Card className="max-w-2xl">
      <CardHeader>
        <CardTitle>Create Exam Plan</CardTitle>
        <CardDescription>
          Private workspace to organize sessions, invite eligible scribes, and
          track official preparation milestones.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <p
              role="alert"
              className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive"
            >
              {error}
            </p>
          )}
          <label className="block space-y-1 text-sm">
            <span className="font-medium text-foreground">Exam name</span>
            <input
              required
              value={examName}
              onChange={(e) => setExamName(e.target.value)}
              placeholder="e.g. HSC Examination 2027"
              className="h-10 w-full rounded-md border border-border bg-card px-3 text-sm"
            />
          </label>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="space-y-1 text-sm">
              <span className="font-medium text-foreground">
                Candidate level
              </span>
              <select
                value={candidateLevel}
                onChange={(e) =>
                  setCandidateLevel(
                    e.target.value as (typeof CANDIDATE_LEVELS)[number],
                  )
                }
                className="h-10 w-full rounded-md border border-border bg-card px-3 text-sm"
              >
                {CANDIDATE_LEVELS.map((lvl) => (
                  <option key={lvl} value={lvl}>
                    {formatLevel(lvl)}
                  </option>
                ))}
              </select>
            </label>
            <label className="space-y-1 text-sm">
              <span className="font-medium text-foreground">District</span>
              <select
                value={districtCode}
                onChange={(e) => setDistrictCode(e.target.value)}
                className="h-10 w-full rounded-md border border-border bg-card px-3 text-sm"
              >
                {districts.map((d) => (
                  <option key={d.code} value={d.code}>
                    {d.name_en}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="space-y-1 text-sm">
              <span className="font-medium text-foreground">Exam type</span>
              <select
                required
                value={examType}
                onChange={(e) => setExamType(e.target.value)}
                className="h-10 w-full rounded-md border border-border bg-card px-3 text-sm"
              >
                <option value="PUBLIC_EXAM">Public examination</option>
                <option value="CLASS_EXAM">Class examination</option>
              </select>
            </label>
            <label className="space-y-1 text-sm">
              <span className="font-medium text-foreground">
                Examination authority
              </span>
              <input
                required
                value={examAuthority}
                onChange={(e) => setExamAuthority(e.target.value)}
                className="h-10 w-full rounded-md border border-border bg-card px-3 text-sm"
              />
            </label>
          </div>
          <label className="block space-y-1 text-sm">
            <span className="font-medium text-foreground">
              Exam centre (optional)
            </span>
            <input
              value={centreName}
              onChange={(e) => setCentreName(e.target.value)}
              className="h-10 w-full rounded-md border border-border bg-card px-3 text-sm"
            />
          </label>
          <label className="flex items-center gap-2 text-sm text-muted-foreground">
            <input
              type="checkbox"
              checked={aggregateOptIn}
              onChange={(e) => setAggregateOptIn(e.target.checked)}
            />
            Include anonymously in district demand heatmap bands
          </label>
          <div className="flex gap-3 pt-2">
            <Button type="submit" disabled={busy}>
              Create Plan
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => router.push("/student")}
            >
              Cancel
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
