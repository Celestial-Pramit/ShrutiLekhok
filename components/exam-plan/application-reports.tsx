"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { reportAccommodation, reportMilestone, reportSubmission } from "@/app/actions/submissions";
import { Button } from "@/components/ui/button";
import { formatOutcome } from "@/lib/i18n/labels";
import { ACCOMMODATION_OUTCOMES, MILESTONE_OUTCOMES } from "@/lib/validation/coordination";
import type { ExamPlanDetail } from "@/lib/validation/exam-plan";

const field = "mt-2 block h-10 min-w-0 w-full rounded-md border border-border bg-card px-2";

export function ApplicationReports({ plan }: { plan: ExamPlanDetail }) {
  const router = useRouter();
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const forms = [
    {
      label: "Submission date", button: "Save submission", value: plan.submissionDate,
      save: (submittedOn: string) => reportSubmission({
        planId: plan.id, submittedOn, office: plan.submissionOffice ?? undefined,
        method: plan.submissionMethod ?? undefined, referenceNo: plan.submissionReference ?? undefined,
      }),
    },
    {
      label: "Seven-day milestone", button: "Save milestone", value: plan.milestoneOutcome,
      options: MILESTONE_OUTCOMES,
      save: (outcome: string) => reportMilestone({ planId: plan.id, outcome }),
    },
    {
      label: "Accommodation outcome", button: "Save outcome", value: plan.reportedAccommodationOutcome,
      options: ACCOMMODATION_OUTCOMES,
      save: (outcome: string) => reportAccommodation({ planId: plan.id, outcome }),
    },
  ];

  return (
    <section className="space-y-3">
      <h2 className="text-lg font-semibold">Application record</h2>
      <p className="text-sm text-muted-foreground">
        These are your own reports. Saving them does not submit an application or notify the exam authority.
      </p>
      <div className="grid gap-3 md:grid-cols-3">
        {forms.map(({ label, button, options, value, save }) => (
          <form key={label + value} className="min-w-0 space-y-3 rounded-lg border border-border p-4 text-sm"
            onSubmit={async event => {
              event.preventDefault();
              const input = new FormData(event.currentTarget).get("value");
              if (!input || typeof input !== "string" || busy) return;
              setBusy(true);
              setNotice("");
              try {
                const result = await save(input);
                setNotice(result.ok ? label + " saved." : result.error.message);
                if (result.ok) router.refresh();
              } finally {
                setBusy(false);
              }
            }}>
            <label className="block font-medium">
              {label}
              {options ? (
                <select required name="value" defaultValue={value ?? ""} className={field}>
                  <option value="">Choose outcome</option>
                  {options.map(option => (
                    <option key={option} value={option}>{formatOutcome(option)}</option>
                  ))}
                </select>
              ) : <input required name="value" type="date" defaultValue={value ?? ""} className={field} />}
            </label>
            <Button type="submit" size="sm" variant="outline" disabled={busy}>{button}</Button>
          </form>
        ))}
      </div>
      <p role="status" className="text-sm">{notice}</p>
    </section>
  );
}
