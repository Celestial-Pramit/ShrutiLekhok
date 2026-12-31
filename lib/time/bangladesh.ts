const BANGLADESH_OFFSET_MS = 6 * 60 * 60 * 1000;
const LOCAL_DATETIME_RE = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2}))?$/;

/**
 * Parses a `datetime-local` input string strictly as Bangladesh Standard Time (Asia/Dhaka, UTC+06:00).
 * Returns an ISO-8601 UTC string or null if invalid.
 */
export function parseBangladeshLocalToIso(value: string): string | null {
  const match = LOCAL_DATETIME_RE.exec(value.trim());
  if (!match) return null;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const hour = Number(match[4]);
  const minute = Number(match[5]);
  const second = Number(match[6] ?? "0");

  if (month < 1 || month > 12 || day < 1 || day > 31) return null;
  if (hour < 0 || hour > 23 || minute < 0 || minute > 59 || second < 0 || second > 59) {
    return null;
  }

  // Construct UTC midnight-based timestamp and validate no calendar rollover (e.g. Feb 30).
  const check = new Date(Date.UTC(year, month - 1, day, hour, minute, second));
  if (
    check.getUTCFullYear() !== year ||
    check.getUTCMonth() !== month - 1 ||
    check.getUTCDate() !== day ||
    check.getUTCHours() !== hour ||
    check.getUTCMinutes() !== minute
  ) {
    return null;
  }

  const utcMs = check.getTime() - BANGLADESH_OFFSET_MS;
  return new Date(utcMs).toISOString();
}

/**
 * Formats an ISO timestamp as a `datetime-local` input value (`YYYY-MM-DDTHH:mm`)
 * interpreted in Bangladesh Standard Time (Asia/Dhaka, UTC+06:00).
 */
export function isoToBangladeshLocal(iso: string): string {
  const ms = Date.parse(iso);
  if (!Number.isFinite(ms)) return "";
  const shifted = new Date(ms + BANGLADESH_OFFSET_MS);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${shifted.getUTCFullYear()}-${pad(shifted.getUTCMonth() + 1)}-${pad(
    shifted.getUTCDate(),
  )}T${pad(shifted.getUTCHours())}:${pad(shifted.getUTCMinutes())}`;
}
