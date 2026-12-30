import type { ApprovedPassage } from "@/lib/assistant/agent";

const URL_RE = /https?:\/\/[^\s)>\]]+/gi;
const SECTION_REF_RE = /§\s*\d+(?:\.\d+)?/g;
const SCHEDULE_REF_RE = /\bschedule\s+\d+\b/gi;

/**
 * Validates model-generated text against the exact retrieved approved passages.
 * Rejects invented external URLs or fabricated section/schedule references.
 */
export function validateGeneratedAnswer(
  text: string,
  passages: ApprovedPassage[],
): { ok: true } | { ok: false; reason: "INVENTED_URL" | "INVENTED_SECTION" | "INVENTED_SCHEDULE" } {
  const allowedUrls = new Set(
    passages.map((p) => p.source_url.split("#")[0]!.toLowerCase()),
  );
  const evidenceText = passages
    .map((p) => `${p.section_ref} ${p.reviewed_text}`)
    .join(" ")
    .toLowerCase();

  // 1. Reject any URL whose base is not in the retrieved approved passages.
  const urls = text.match(URL_RE) ?? [];
  for (const rawUrl of urls) {
    const base = rawUrl.replace(/[.,;:!?]+$/, "").split("#")[0]!.toLowerCase();
    if (!allowedUrls.has(base)) {
      return { ok: false, reason: "INVENTED_URL" };
    }
  }

  // 2. Reject any §N section reference not present in the retrieved evidence.
  const sections = text.match(SECTION_REF_RE) ?? [];
  for (const sec of sections) {
    const normalized = sec.replace(/\s+/g, "").toLowerCase();
    const compactEvidence = evidenceText.replace(/\s+/g, "");
    if (!compactEvidence.includes(normalized)) {
      return { ok: false, reason: "INVENTED_SECTION" };
    }
  }

  // 3. Reject any Schedule N reference not present in the retrieved evidence.
  const schedules = text.match(SCHEDULE_REF_RE) ?? [];
  for (const sched of schedules) {
    if (!evidenceText.includes(sched.toLowerCase())) {
      return { ok: false, reason: "INVENTED_SCHEDULE" };
    }
  }

  return { ok: true };
}
