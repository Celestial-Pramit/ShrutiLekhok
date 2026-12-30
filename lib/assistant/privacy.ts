/**
 * Pre-model privacy guard: detects sensitive patterns that must never be
 * forwarded to an external AI provider.
 */

const EMAIL_RE = /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/i;
const BD_PHONE_RE = /(?:\+?880|0)?1[3-9][\s\-()]*\d{2}[\s\-()]*\d{3}[\s\-()]*\d{3}/;
const LONG_DIGIT_ID_RE = /\b\d[\d\s\-]{8,}\d\b/; // catches NID (10-17 digits) & foreign phones
const TOKEN_RE = /\b(eyJ[A-Za-z0-9_\-]{10,}|sb_publishable_[A-Za-z0-9_\-]+|sb_secret_[A-Za-z0-9_\-]+|AIza[0-9A-Za-z_\-]{20,}|bearer\s+\S+)\b/i;

export type SensitiveMatch = "EMAIL" | "PHONE" | "ID_NUMBER" | "AUTH_TOKEN";

export function detectSensitiveData(text: string): SensitiveMatch[] {
  const matches: SensitiveMatch[] = [];
  if (TOKEN_RE.test(text)) matches.push("AUTH_TOKEN");
  if (EMAIL_RE.test(text)) matches.push("EMAIL");
  if (BD_PHONE_RE.test(text)) matches.push("PHONE");
  if (LONG_DIGIT_ID_RE.test(text)) matches.push("ID_NUMBER");
  return matches;
}

export function hasSensitiveData(text: string): boolean {
  return detectSensitiveData(text).length > 0;
}
