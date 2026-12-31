"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  reportAccommodation,
  reportMilestone,
  reportSubmission,
} from "@/app/actions/submissions";
import { Button } from "@/components/ui/button";
import { formatOutcome } from "@/lib/i18n/labels";
import {
  ACCOMMODATION_OUTCOMES,
  MILESTONE_OUTCOMES,
} from "@/lib/validation/coordination";
import type { ExamPlanDetail } from "@/lib/validation/exam-plan";

const field =
  "mt-1.5 block h-9 min-w-0 w-full rounded-md border border-border bg-card px-2.5 text-sm";

export function ApplicationReports({ plan }: { plan: ExamPlanDetail }) {
  const router = useRouter();
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);

  const [submittedOn, setSubmittedOn] = useState(plan.submissionDate ?? "");
  const [office, setOffice] = useState(plan.submissionOffice ?? "");
  const [method, setMethod] = useState(plan.submissionMethod ?? "");
  const [referenceNo, setReferenceNo] = useState(plan.submissionReference ?? "");

  async function saveSubmission(e: React.FormEvent) {
    e.preventDefault();
    if (!submittedOn || busy) return;
    setBusy(true);
    setNotice("");
    try {
      const result = await reportSubmission({
        planId: plan.id,
        submittedOn,
        office: office.trim() || undefined,
        method: method.trim() || undefined,
        referenceNo: referenceNo.trim() || undefined,
      });
      setNotice(
        result.ok ? "Submission record saved." : result.error.message,
      );
      if (result.ok) router.refresh();
    } finally {
      setBusy(false);
    }
  }

  const outcomeForms = [
    {
      label: "Seven-day milestone",
      button: "Save milestone",
      value: plan.milestoneOutcome,
      options: MILESTONE_OUTCOMES,
      save: (outcome: string) => reportMilestone({ planId: plan.id, outcome }),
    },
    {
      label: "Accommodation outcome",
      button: "Save outcome",
      value: plan.reportedAccommodationOutcome,
      options: ACCOMMODATION_OUTCOMES,
      save: (outcome: string) =>
        reportAccommodation({ planId: plan.id, outcome }),
    },
  ];

  return (
    <section className="space-y-4">
      <div>
        <h2 className="text-lg font-semibold text-foreground">
          Application record
        </h2>
        <p className="text-sm text-muted-foreground">
          These are your own records. Saving them does not submit an application
          to the examination authority.
        </p>
      </div>

      <form
        onSubmit={saveSubmission}
        className="space-y-4 rounded-lg border border-border bg-card p-4 text-sm"
      >
        <p className="font-medium text-foreground">Submission details</p>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <label className="block text-xs font-medium text-foreground">
            Submission date
            <input
              required
              type="date"
              value={submittedOn}
              onChange={(e) => setSubmittedOn(e.target.value)}
              className={field}
            />
          </label>
          <label className="block text-xs font-medium text-foreground">
            Office (optional)
            <input
              maxLength={160}
              value={office}
              onChange={(e) => setOffice(e.target.value)}
              placeholder="e.g. Dhaka Board"
              className={field}
            />
          </label>
          <label className="block text-xs font-medium text-foreground">
            Method (optional)
            <select
              value={method}
              onChange={(e) => setMethod(e.target.value)}
              className={field}
            >
              <option value="">Not specified</option>
              <option value="In person">In person</option>
              <option value="Through institution">Through institution</option>
              <option value="Post / Courier">Post / Courier</option>
              <option value="Online portal">Online portal</option>
            </select>
          </label>
          <label className="block text-xs font-medium text-foreground">
            Reference no. (optional)
            <input
              maxLength={120}
              value={referenceNo}
              onChange={(e) => setReferenceNo(e.target.value)}
              placeholder="Receipt or tracking no."
              className={field}
            />
          </label>
        </div>
        <Button type="submit" size="sm" variant="outline" disabled={busy}>
          Save submission record
        </Button>
      </form>

      <div className="grid gap-3 md:grid-cols-2">
        {outcomeForms.map(({ label, button, options, value, save }) => (
          <form
            key={label + (value ?? "")}
            className="min-w-0 space-y-3 rounded-lg border border-border bg-card p-4 text-sm"
            onSubmit={async (event) => {
              event.preventDefault();
              const input = new FormData(event.currentTarget).get("value");
              if (!input || typeof input !== "string" || busy) return;
              setBusy(true);
              setNotice("");
              try {
                const result = await save(input);
                setNotice(result.ok ? `${label} saved.` : result.error.message);
                if (result.ok) router.refresh();
              } finally {
                setBusy(false);
              }
            }}
          >
            <label className="block text-xs font-medium text-foreground">
              {label}
              <select
                required
                name="value"
                defaultValue={value ?? ""}
                className={field}
              >
                <option value="">Choose outcome</option>
                {options.map((option) => (
                  <option key={option} value={option}>
                    {formatOutcome(option)}
                  </option>
                ))}
              </select>
            </label>
            <Button type="submit" size="sm" variant="outline" disabled={busy}>
              {button}
            </Button>
          </form>
        ))}
      </div>

      {notice && (
        <p role="status" className="text-sm text-foreground">
          {notice}
        </p>
      )}
    </section>
  );
}
