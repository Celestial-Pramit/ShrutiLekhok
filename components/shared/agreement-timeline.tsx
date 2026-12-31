"use client";

import * as React from "react";
import { AlertTriangle, Check, CircleDot, Flag } from "lucide-react";
import {
  countCompletedCheckpoints,
  type AgreementCheckpoint,
} from "@/lib/timeline/checkpoints";

export interface AgreementTimelineProps {
  checkpoints: readonly AgreementCheckpoint[];
  title?: string;
  subtitle?: string;
  compact?: boolean;
}

function NodeIcon({
  status,
  compact,
}: {
  status: AgreementCheckpoint["status"];
  compact: boolean;
}) {
  const size = compact ? "h-6 w-6" : "h-8 w-8";
  const iconSize = compact ? "h-3.5 w-3.5" : "h-4 w-4";

  if (status === "done") {
    return (
      <span
        className={`relative z-10 inline-flex shrink-0 items-center justify-center rounded-full border-2 border-[#0f1113] bg-[#12946a] text-white shadow-[1.5px_1.5px_0_#0f1113] ${size}`}
        aria-hidden="true"
      >
        <Check className={iconSize} strokeWidth={3} />
      </span>
    );
  }

  if (status === "attention") {
    return (
      <span
        className={`relative z-10 inline-flex shrink-0 items-center justify-center rounded-full border-2 border-[#0f1113] bg-[#ffcb47] text-[#0f1113] shadow-[1.5px_1.5px_0_#0f1113] ${size}`}
        aria-hidden="true"
      >
        <AlertTriangle className={iconSize} strokeWidth={2.5} />
      </span>
    );
  }

  if (status === "current") {
    return (
      <span
        className={`relative z-10 inline-flex shrink-0 items-center justify-center rounded-full border-2 border-[#0f1113] bg-[#1875ee] text-white shadow-[1.5px_1.5px_0_#0f1113] ${size}`}
        aria-hidden="true"
      >
        <CircleDot className={iconSize} strokeWidth={2.5} />
      </span>
    );
  }

  return (
    <span
      className={`relative z-10 inline-flex shrink-0 items-center justify-center rounded-full border-2 border-[#0f1113]/35 bg-white text-[#6e7279] ${size}`}
      aria-hidden="true"
    >
      <span className="h-2 w-2 rounded-full bg-[#0f1113]/25" />
    </span>
  );
}

/**
 * Clean, static floating-card checkpoint timeline displaying automatic
 * agreement milestones for both Student exam plans and Scribe invitations.
 */
export function AgreementTimeline({
  checkpoints,
  title = "Agreement Timeline",
  subtitle = "Checkpoints update automatically as each step is completed.",
  compact = false,
}: AgreementTimelineProps) {
  const { done, total, percent } = countCompletedCheckpoints(checkpoints);

  if (compact) {
    return (
      <div
        aria-label={title}
        className="rounded-xl border-2 border-[#0f1113] bg-[#fafbfe] p-3 shadow-[2px_2px_0_#0f1113]"
      >
        <div className="mb-2.5 flex items-center justify-between gap-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#0f1113]">
            {title}
          </span>
          <span className="inline-flex items-center rounded-full border-[1.5px] border-[#0f1113] bg-[#dbeafe] px-2 py-0.5 text-[10px] font-bold text-[#0f2459]">
            {done}/{total} done
          </span>
        </div>

        <ol className="grid grid-cols-5 gap-1">
          {checkpoints.map((step, index) => {
            const isLast = index === checkpoints.length - 1;
            const lineDone = step.status === "done";
            return (
              <li
                key={step.key}
                className="relative flex flex-col items-center text-center"
              >
                {!isLast && (
                  <span
                    aria-hidden="true"
                    className={`absolute left-1/2 top-3 h-[2px] w-full ${
                      lineDone ? "bg-[#12946a]" : "bg-[#0f1113]/20"
                    }`}
                  />
                )}
                <NodeIcon status={step.status} compact />
                <span
                  className={`mt-1.5 text-[10px] font-bold leading-tight ${
                    step.status === "upcoming"
                      ? "text-muted-foreground"
                      : "text-[#0f1113]"
                  }`}
                >
                  {step.label}
                </span>
                <span className="sr-only">
                  {step.status === "done"
                    ? "Completed"
                    : step.status === "attention"
                      ? "Needs attention"
                      : step.status === "current"
                        ? "Current step"
                        : "Upcoming"}
                  : {step.detail}
                </span>
              </li>
            );
          })}
        </ol>
      </div>
    );
  }

  return (
    <section
      aria-label={title}
      className="sl-card overflow-hidden p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="sl-icon-tile h-10 w-10 bg-[#1875ee] text-white">
            <Flag className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h2 className="font-display text-lg font-extrabold tracking-[-0.02em] text-[#0f1113]">
              {title}
            </h2>
            <p className="text-xs font-medium text-muted-foreground">
              {subtitle}
            </p>
          </div>
        </div>

        <span className="inline-flex items-center rounded-full border-2 border-[#0f1113] bg-[#d1fae5] px-3 py-1 text-xs font-bold text-[#0b3527] shadow-[2px_2px_0_#0f1113]">
          {done} / {total} completed ({percent}%)
        </span>
      </div>

      <div
        role="progressbar"
        aria-valuenow={percent}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Agreement checkpoint progress"
        className="mt-4 h-3 w-full overflow-hidden rounded-full border-2 border-[#0f1113] bg-[#f4f6fa]"
      >
        <div
          className="h-full bg-[#12946a] transition-all"
          style={{ width: `${percent}%` }}
        />
      </div>

      {/* Responsive horizontal stepper on desktop, vertical timeline on mobile */}
      <ol className="mt-6 grid gap-4 md:grid-cols-6 md:gap-2">
        {checkpoints.map((step, index) => {
          const isLast = index === checkpoints.length - 1;
          const statusLabel =
            step.status === "done"
              ? "Done"
              : step.status === "attention"
                ? "Action needed"
                : step.status === "current"
                  ? "Next step"
                  : "Upcoming";
          const pillClass =
            step.status === "done"
              ? "border-[#0f1113] bg-[#d1fae5] text-[#0b3527]"
              : step.status === "attention"
                ? "border-[#0f1113] bg-[#fef3c7] text-[#3c2b10]"
                : step.status === "current"
                  ? "border-[#0f1113] bg-[#dbeafe] text-[#0f2459]"
                  : "border-[#0f1113]/25 bg-white text-muted-foreground";

          return (
            <li
              key={step.key}
              className="relative flex items-start gap-3 md:flex-col md:items-center md:text-center"
            >
              {/* Connecting line: vertical on mobile, horizontal on desktop */}
              {!isLast && (
                <>
                  <span
                    aria-hidden="true"
                    className={`absolute left-4 top-8 h-full w-[2px] -translate-x-1/2 md:hidden ${
                      step.status === "done"
                        ? "bg-[#12946a]"
                        : "bg-[#0f1113]/20"
                    }`}
                  />
                  <span
                    aria-hidden="true"
                    className={`absolute left-1/2 top-4 hidden h-[3px] w-full md:block ${
                      step.status === "done"
                        ? "bg-[#12946a]"
                        : "bg-[#0f1113]/15"
                    }`}
                  />
                </>
              )}

              <NodeIcon status={step.status} compact={false} />

              <div className="min-w-0 flex-1 space-y-1 pb-2 md:pb-0">
                <p
                  className={`text-sm font-bold leading-snug ${
                    step.status === "upcoming"
                      ? "text-muted-foreground"
                      : "text-[#0f1113]"
                  }`}
                >
                  {step.label}
                </p>
                <p className="text-xs leading-relaxed text-muted-foreground">
                  {step.detail}
                </p>
                <span
                  className={`mt-1 inline-flex items-center rounded-full border-[1.5px] px-2 py-0.5 text-[10px] font-bold ${pillClass}`}
                >
                  {statusLabel}
                </span>
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
