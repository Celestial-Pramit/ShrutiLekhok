import type { ApprovedPassage } from "@/lib/assistant/agent";

const URL_RE = /https?:\/\/[^\s)>\]]+/gi;
const SECTION_SYMBOL_RE = /§\s*([\d০-৯]+(?:\.[\d০-৯]+)*)(?![\d০-৯]|\.\d)/g;
const SECTION_BN_RE =
  /(?:ধারা|অনুচ্ছেদ)\s*([\d০-৯]+(?:\.[\d০-৯]+)*)(?![\d০-৯]|\.[\d০-৯])/g;
const SCHEDULE_EN_RE = /\bschedule\s+([\d০-৯]+)(?![\d০-৯])/gi;
const SCHEDULE_BN_RE = /তফসিল\s*[-–—]?\s*([\d০-৯]+)(?![\d০-৯])/g;
const NUMBER_RE = /\d+(?:\.\d+)?/g;

export type GroundingFailureReason =
  | "INVENTED_URL"
  | "INVENTED_SECTION"
  | "INVENTED_SCHEDULE"
  | "INVENTED_NUMBER";

/**
 * Converts Bengali digits (০-৯) to ASCII digits (0-9) and normalizes whitespace.
 */
function normalizeDigits(value: string): string {
  return value
    .normalize("NFC")
    .replace(/[০-৯]/g, (ch) => String(ch.charCodeAt(0) - 0x09e6));
}

function extractMatches(text: string, pattern: RegExp): Set<string> {
  const results = new Set<string>();
  const re = new RegExp(pattern.source, pattern.flags);
  let match: RegExpExecArray | null;
  while ((match = re.exec(text)) !== null) {
    if (match[1]) results.add(normalizeDigits(match[1]));
  }
  return results;
}

function extractSectionIds(text: string): Set<string> {
  const ids = new Set<string>();
  for (const id of extractMatches(text, SECTION_SYMBOL_RE)) ids.add(id);
  for (const id of extractMatches(text, SECTION_BN_RE)) ids.add(id);
  return ids;
}

function extractScheduleIds(text: string): Set<string> {
  const ids = new Set<string>();
  for (const id of extractMatches(text, SCHEDULE_EN_RE)) ids.add(id);
  for (const id of extractMatches(text, SCHEDULE_BN_RE)) ids.add(id);
  return ids;
}

function extractNumbers(text: string): Set<string> {
  const cleaned = normalizeDigits(text).replace(URL_RE, " ");
  const nums = new Set<string>();
  for (const raw of cleaned.match(NUMBER_RE) ?? []) {
    nums.add(raw);
  }
  return nums;
}

/**
 * Validates model-generated text against the exact retrieved approved passages.
 * Rejects invented external URLs, partial/fabricated section or schedule
 * identifiers (EN & BN), and unsupported numeric claims (EN & BN digits).
 */
export function validateGeneratedAnswer(
  text: string,
  passages: ApprovedPassage[],
): { ok: true } | { ok: false; reason: GroundingFailureReason } {
  const allowedUrls = new Set(
    passages.map((p) => p.source_url.split("#")[0]!.toLowerCase()),
  );
  const evidenceCombined = passages
    .map((p) => `${p.title} ${p.issue_date} ${p.section_ref} ${p.reviewed_text}`)
    .join(" ");

  // 1. Reject any URL whose base is not in the retrieved approved passages.
  const urls = text.match(URL_RE) ?? [];
  for (const rawUrl of urls) {
    const base = rawUrl.replace(/[.,;:!?]+$/, "").split("#")[0]!.toLowerCase();
    if (!allowedUrls.has(base)) {
      return { ok: false, reason: "INVENTED_URL" };
    }
  }

  // 2. Reject any section reference (§N, §N.M, ধারা N, অনুচ্ছেদ N) not matching an exact evidence identifier.
  const allowedSections = extractSectionIds(evidenceCombined);
  const citedSections = extractSectionIds(text);
  for (const secId of citedSections) {
    if (!allowedSections.has(secId)) {
      return { ok: false, reason: "INVENTED_SECTION" };
    }
  }

  // 3. Reject any Schedule N / তফসিল N reference not matching an exact evidence identifier.
  const allowedSchedules = extractScheduleIds(evidenceCombined);
  const citedSchedules = extractScheduleIds(text);
  for (const schedId of citedSchedules) {
    if (!allowedSchedules.has(schedId)) {
      return { ok: false, reason: "INVENTED_SCHEDULE" };
    }
  }

  // 4. Reject any standalone numeric claim (EN or BN digits) not present in retrieved evidence.
  const allowedNumbers = extractNumbers(evidenceCombined);
  const citedNumbers = extractNumbers(text);
  for (const num of citedNumbers) {
    if (!allowedNumbers.has(num)) {
      return { ok: false, reason: "INVENTED_NUMBER" };
    }
  }

  return { ok: true };
}
