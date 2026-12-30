import type { ApprovedPassage } from "@/lib/assistant/agent";

const URL_RE = /https?:\/\/[^\s)>\]]+/gi;
const SECTION_SYMBOL_RE =
  /§\s*([\d০-৯]+(?:\.[\d০-৯]+)*)(?:\s*\(([a-zA-Zক-হ\d০-৯]+)\))?(?![\d০-৯]|\.\d)/g;
const SECTION_BN_RE =
  /(?:ধারা|অনুচ্ছেদ)\s*([\d০-৯]+(?:\.[\d০-৯]+)*)(?:\s*\(([a-zA-Zক-হ\d০-৯]+)\))?(?![\d০-৯]|\.[\d০-৯])/g;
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

function extractSectionRefs(text: string): Array<{ base: string; sub?: string }> {
  const refs: Array<{ base: string; sub?: string }> = [];
  for (const pattern of [SECTION_SYMBOL_RE, SECTION_BN_RE]) {
    const re = new RegExp(pattern.source, pattern.flags);
    let match: RegExpExecArray | null;
    while ((match = re.exec(text)) !== null) {
      if (!match[1]) continue;
      refs.push({
        base: normalizeDigits(match[1]),
        sub: match[2] ? normalizeDigits(match[2]).toLowerCase() : undefined,
      });
    }
  }
  return refs;
}

function extractScheduleIds(text: string): Set<string> {
  const ids = new Set<string>();
  for (const id of extractMatches(text, SCHEDULE_EN_RE)) ids.add(id);
  for (const id of extractMatches(text, SCHEDULE_BN_RE)) ids.add(id);
  return ids;
}

function stripDates(text: string, dates: string[]): string {
  let out = normalizeDigits(text);
  for (const rawDate of dates) {
    if (!rawDate) continue;
    const escaped = normalizeDigits(rawDate).replace(
      /[.*+?^${}()|[\]\\]/g,
      "\\$&",
    );
    out = out.replace(new RegExp(escaped, "g"), " ");
  }
  return out;
}

function stripListMarkers(text: string): string {
  return text.replace(/^\s*[\d০-৯]+[.)]\s+/gm, " ");
}

function extractNumbers(
  text: string,
  stripDateValues: string[] = [],
  ignoreListMarkers = false,
): Set<string> {
  const prepared = ignoreListMarkers ? stripListMarkers(text) : text;
  const cleaned = stripDates(prepared, stripDateValues).replace(URL_RE, " ");
  const nums = new Set<string>();
  for (const raw of cleaned.match(NUMBER_RE) ?? []) {
    nums.add(raw);
  }
  return nums;
}

/**
 * Validates model-generated text against combined CURRENT-TURN tool evidence.
 * Normalizes Bangla digits (০-৯ -> 0-9), ignores ordinary list numbering (1. 2. 3.),
 * and permits numbers echoed from the user's own current question.
 * Never pass client conversation history as evidence.
 */
export function validateAgainstEvidence(
  text: string,
  allowedUrls: Set<string>,
  evidenceText: string,
  options?: { issueDates?: string[]; userMessage?: string },
): { ok: true } | { ok: false; reason: GroundingFailureReason } {
  const issueDates = options?.issueDates ?? [];
  const normalizedAllowedUrls = new Set(
    [...allowedUrls].map((u) => u.split("#")[0]!.toLowerCase()),
  );

  // 1. Reject any URL whose base is not in the current-turn allowed URLs.
  const urls = text.match(URL_RE) ?? [];
  for (const rawUrl of urls) {
    const base = rawUrl.replace(/[.,;:!?]+$/, "").split("#")[0]!.toLowerCase();
    if (!normalizedAllowedUrls.has(base)) {
      return { ok: false, reason: "INVENTED_URL" };
    }
  }

  // 2. Reject any section or sub-clause reference (§N, §N(sub), ধারা N(sub)) not grounded in evidence.
  const allowedSectionRefs = extractSectionRefs(evidenceText);
  const allowedSectionBases = new Set(allowedSectionRefs.map((r) => r.base));
  const allowedSectionExact = new Set(
    allowedSectionRefs
      .filter((r) => r.sub !== undefined)
      .map((r) => `${r.base}(${r.sub})`),
  );
  const citedSectionRefs = extractSectionRefs(text);
  for (const ref of citedSectionRefs) {
    if (ref.sub !== undefined) {
      if (!allowedSectionExact.has(`${ref.base}(${ref.sub})`)) {
        return { ok: false, reason: "INVENTED_SECTION" };
      }
    } else if (!allowedSectionBases.has(ref.base)) {
      return { ok: false, reason: "INVENTED_SECTION" };
    }
  }

  // 3. Reject any Schedule N / তফসিল N reference not matching an exact evidence identifier.
  const allowedSchedules = extractScheduleIds(evidenceText);
  const citedSchedules = extractScheduleIds(text);
  for (const schedId of citedSchedules) {
    if (!allowedSchedules.has(schedId)) {
      return { ok: false, reason: "INVENTED_SCHEDULE" };
    }
  }

  // 4. Reject ungrounded standalone numbers (after BN digit normalization, list-marker strip,
  //    and allowing numbers directly echoed from the user's own current question).
  const allowedNumbers = extractNumbers(evidenceText, issueDates, false);
  if (options?.userMessage) {
    for (const userNum of extractNumbers(options.userMessage, issueDates, false)) {
      allowedNumbers.add(userNum);
    }
  }
  const citedNumbers = extractNumbers(text, issueDates, true);
  for (const num of citedNumbers) {
    if (!allowedNumbers.has(num)) {
      return { ok: false, reason: "INVENTED_NUMBER" };
    }
  }

  return { ok: true };
}

/**
 * Validates model-generated text against the exact retrieved approved passages.
 * Rejects invented external URLs, partial/fabricated section or sub-clause
 * identifiers (EN & BN), fabricated schedule refs, and unsupported numeric claims.
 */
export function validateGeneratedAnswer(
  text: string,
  passages: ApprovedPassage[],
): { ok: true } | { ok: false; reason: GroundingFailureReason } {
  const allowedUrls = new Set(
    passages.map((p) => p.source_url.split("#")[0]!.toLowerCase()),
  );
  const issueDates = [...new Set(passages.map((p) => p.issue_date))];
  // Exclude issue_date from standalone numeric pool so date parts (e.g. 10, 12)
  // cannot mask hallucinated days, months, or minutes.
  const evidenceCombined = passages
    .map((p) => `${p.title} ${p.section_ref} ${p.reviewed_text}`)
    .join(" ");

  return validateAgainstEvidence(text, allowedUrls, evidenceCombined, {
    issueDates,
  });
}
