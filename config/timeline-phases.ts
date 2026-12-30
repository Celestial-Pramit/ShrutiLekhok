/**
 * Central, versioned timeline phase definitions derived from
 * docs/STATE_MACHINES.md §7 and docs/USER_JOURNEYS.md §8.
 *
 * These are student-managed product guidance phases, not official government stages.
 */

export const TIMELINE_DEFINITION_VERSION = "2.0.0";

export const TIMELINE_PHASE_KEYS = [
  "SCRIBE_SELECTION",
  "MEETING_AND_INFORMATION",
  "OFFICIAL_FORM_PREPARATION",
  "APPLICATION_READY",
  "APPLICATION_SUBMITTED",
  "AUTHORITY_DECISION",
  "FINAL_ARRANGEMENTS",
  "EXAM_READY",
] as const;

export type TimelinePhaseKey = (typeof TIMELINE_PHASE_KEYS)[number];

export interface TimelinePhaseDefinition {
  key: TimelinePhaseKey;
  order: number;
  titleEn: string;
  summaryEn: string;
  isAuthorityDecisionRelated: boolean;
}

export const TIMELINE_PHASES: readonly TimelinePhaseDefinition[] = [
  {
    key: "SCRIBE_SELECTION",
    order: 1,
    titleEn: "Find and confirm scribes",
    summaryEn:
      "Invite eligible verified scribes privately and confirm a primary and optional backup.",
    isAuthorityDecisionRelated: false,
  },
  {
    key: "MEETING_AND_INFORMATION",
    order: 2,
    titleEn: "Face-to-face meeting and information collection",
    summaryEn:
      "Coordinate directly with each confirmed scribe to gather details needed for the official form.",
    isAuthorityDecisionRelated: false,
  },
  {
    key: "OFFICIAL_FORM_PREPARATION",
    order: 3,
    titleEn: "Download and fill official application",
    summaryEn:
      "Download the original Schedule 2 form from the official policy PDF and complete it independently.",
    isAuthorityDecisionRelated: false,
  },
  {
    key: "APPLICATION_READY",
    order: 4,
    titleEn: "Application ready for submission",
    summaryEn:
      "Review the completed form and supporting documents against the authority's instructions.",
    isAuthorityDecisionRelated: false,
  },
  {
    key: "APPLICATION_SUBMITTED",
    order: 5,
    titleEn: "Application submitted (student-reported)",
    summaryEn:
      "Record when and how you independently submitted the application to the relevant authority.",
    isAuthorityDecisionRelated: true,
  },
  {
    key: "AUTHORITY_DECISION",
    order: 6,
    titleEn: "Authority decision (per scribe, student-reported)",
    summaryEn:
      "Record each nominated scribe's independent authority decision as reported by you.",
    isAuthorityDecisionRelated: true,
  },
  {
    key: "FINAL_ARRANGEMENTS",
    order: 7,
    titleEn: "Final arrangements and seven-day milestone",
    summaryEn:
      "Track pre-exam meeting, centre notification confirmation, and accommodation status.",
    isAuthorityDecisionRelated: true,
  },
  {
    key: "EXAM_READY",
    order: 8,
    titleEn: "Reported readiness check",
    summaryEn:
      "Reflects student-reported approval of at least one confirmed available scribe plus completed required tasks.",
    isAuthorityDecisionRelated: true,
  },
] as const;
