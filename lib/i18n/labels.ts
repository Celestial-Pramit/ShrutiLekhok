const ROLE_LABELS: Record<string, string> = {
  STUDENT: "Student",
  SCRIBE: "Scribe",
  ADMIN: "Administrator",
};

const LEVEL_LABELS: Record<string, string> = {
  PRIMARY: "Primary",
  CLASS_5: "Class 5",
  CLASS_6: "Class 6",
  CLASS_7: "Class 7",
  CLASS_8: "Class 8",
  CLASS_9: "Class 9",
  CLASS_10: "Class 10",
  CLASS_11: "Class 11",
  CLASS_12: "Class 12",
  JSC: "JSC",
  SSC: "SSC",
  HSC: "HSC",
  PUBLIC_EXAM: "Public examination",
  CLASS_EXAM: "Class examination",
  HONOURS_1ST_YEAR: "Honours, 1st year",
  HONOURS_2ND_YEAR: "Honours, 2nd year",
  HONOURS_3RD_YEAR: "Honours, 3rd year",
  HONOURS_4TH_YEAR: "Honours, 4th year",
  MASTERS: "Masters",
  GRADUATE: "Graduate",
  UNDERGRADUATE: "Undergraduate",
  DAKHIL: "Dakhil",
  ALIM: "Alim",
  FAZIL: "Fazil",
  KAMIL: "Kamil",
};

const SLOT_LABELS: Record<string, string> = {
  PRIMARY: "Primary scribe",
  BACKUP: "Backup scribe",
};

const INVITATION_STATUS_LABELS: Record<string, string> = {
  INVITED: "Invitation sent",
  ACCEPTED: "Accepted",
  DECLINED: "Declined",
  EXPIRED: "Expired",
  CANCELLED: "Cancelled",
};

const CONFIRMATION_STATUS_LABELS: Record<string, string> = {
  NOT_CONFIRMED: "Awaiting confirmation",
  CONFIRMED: "Confirmed",
  CANCELLED: "Cancelled",
};

const AVAILABILITY_STATUS_LABELS: Record<string, string> = {
  AVAILABLE: "Available",
  RECHECK_REQUIRED: "Schedule review needed",
  UNAVAILABLE: "Unavailable",
};

const AUTHORITY_STATUS_LABELS: Record<string, string> = {
  UNKNOWN: "Not recorded",
  PENDING: "Pending decision",
  APPROVED: "Approved (reported)",
  REJECTED: "Rejected (reported)",
};

const PHASE_STATUS_LABELS: Record<string, string> = {
  NOT_STARTED: "Not started",
  IN_PROGRESS: "In progress",
  COMPLETED: "Completed",
  NEEDS_REVIEW: "Needs review",
};

const VERIFICATION_STATUS_LABELS: Record<string, string> = {
  UNVERIFIED: "Verification required",
  NOT_REQUESTED: "Verification required",
  PENDING: "Verification under review",
  VERIFIED: "Verified scribe",
  REJECTED: "Verification needs attention",
  RESTRICTED: "Account restricted",
};

const OUTCOME_LABELS: Record<string, string> = {
  MET: "Met",
  MISSED: "Missed",
  NOT_APPLICABLE: "Not applicable",
  PENDING: "Pending",
  APPROVED: "Approved",
  PARTIAL: "Partially approved",
  REJECTED: "Rejected",
  REPORTED_READY: "Preparation reported ready",
  DISMISSED: "Dismissed",
};

function titleCaseFallback(value: string): string {
  return value
    .replaceAll("_", " ")
    .toLowerCase()
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

export function formatRole(role: string): string {
  return ROLE_LABELS[role] ?? titleCaseFallback(role);
}

export function formatLevel(level: string): string {
  return LEVEL_LABELS[level] ?? titleCaseFallback(level);
}

export function formatSlot(slot: string): string {
  return SLOT_LABELS[slot] ?? titleCaseFallback(slot);
}

export function formatInvitationStatus(status: string): string {
  return INVITATION_STATUS_LABELS[status] ?? titleCaseFallback(status);
}

export function formatConfirmationStatus(status: string): string {
  return CONFIRMATION_STATUS_LABELS[status] ?? titleCaseFallback(status);
}

export function formatAvailabilityStatus(status: string): string {
  return AVAILABILITY_STATUS_LABELS[status] ?? titleCaseFallback(status);
}

export function formatAuthorityStatus(status: string): string {
  return AUTHORITY_STATUS_LABELS[status] ?? titleCaseFallback(status);
}

export function formatPhaseStatus(status: string): string {
  return PHASE_STATUS_LABELS[status] ?? titleCaseFallback(status);
}

export function formatPhaseKey(phaseKey: string): string {
  return titleCaseFallback(phaseKey);
}

export function formatVerificationStatus(status: string): string {
  return VERIFICATION_STATUS_LABELS[status] ?? titleCaseFallback(status);
}

export function formatOutcome(outcome: string): string {
  return OUTCOME_LABELS[outcome] ?? titleCaseFallback(outcome);
}

export function formatDistrictCode(code: string): string {
  return titleCaseFallback(code);
}

export function formatDateEn(value: string): string {
  const date = new Date(value.length === 10 ? `${value}T00:00:00+06:00` : value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Dhaka",
  }).format(date);
}

export function formatDateTimeBd(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
    timeZone: "Asia/Dhaka",
  }).format(date);
}

export function getInitials(displayName: string): string {
  const parts = displayName
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return "?";
  const takeFirst = (word: string) => Array.from(word)[0] ?? "";
  if (parts.length === 1) return takeFirst(parts[0]!).toUpperCase();
  return `${takeFirst(parts[0]!)}${takeFirst(parts[parts.length - 1]!)}`.toUpperCase();
}
