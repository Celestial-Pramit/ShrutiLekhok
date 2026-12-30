import { z } from "zod";
import saved from "../../config/assistant-bd.json";

export type PolicyLocale = "bn" | "en";
export type FallbackKey = keyof typeof saved.fallbacks;
const text = z.string().min(1);
const topic = z.object({
  id: text, question: text, answer: text, keywords: z.array(text).min(1),
  page: z.number().int().min(1).max(8), section: text, citation_id: text,
  href: z.url(), reviewed: z.boolean(),
});
export const policyBundleSchema = z.object({
  version: z.literal(saved.version), locale: z.enum(["bn","en"]),
  title: text, issuer: z.literal(saved.issuer), issue_date: z.literal(saved.issue_date),
  source_url: z.literal(saved.source_url),
  fallbacks: z.record(z.enum(Object.keys(saved.fallbacks) as [FallbackKey, ...FallbackKey[]]), text),
  topics: z.array(topic).length(saved.topics.length),
}).refine(b => new Set(b.topics.map(t => t.id)).size === saved.topics.length &&
  b.topics.every(t => saved.topics.some(s => s.id === t.id && s.page === t.page &&
    s.section === t.section && s[b.locale].question === t.question && s[b.locale].answer === t.answer) &&
    t.href === b.source_url + "#page=" + t.page &&
    t.citation_id === [b.version, t.id, b.locale].join("/")), "Unexpected source or topic");

export type PolicyBundle = z.infer<typeof policyBundleSchema>;

/** Use after session validation. This file contains no personal records or model calls. */
export function getFaqBundle(locale: PolicyLocale, live?: unknown) {
  const parsed = policyBundleSchema.safeParse(live);
  if (parsed.success && parsed.data.locale === locale) {
    return { mode: "live" as const, bundle: parsed.data };
  }
  const { version, title, issuer, issue_date, source_url } = saved;
  const bundle = policyBundleSchema.parse({
    version, title, issuer, issue_date, source_url, locale,
    fallbacks: Object.fromEntries(Object.entries(saved.fallbacks).map(([key, copy])=>[key,copy[locale]])),
    topics: saved.topics.map(({ id, page, section, keywords, ...copy })=>({
      id, page, section, keywords, ...copy[locale], reviewed: false,
      citation_id: [version,id,locale].join("/"), href: source_url + "#page=" + page,
    })),
  });
  return { mode: "saved" as const, bundle };
}

function normalize(value: string) {
  return value.normalize("NFC").toLowerCase().replace(/[০-৯]/g, d => String(d.charCodeAt(0)-0x09e6))
    .replace(/[\u200b-\u200d]/g,"").replace(/\s+/g," ").trim();
}

/** Suggest fixed FAQs for a reader to select. Never send draft text to a model. */
export function suggestFaqs(bundle: PolicyBundle, input: string) {
  const query = normalize(input.slice(0, 512));
  if (query.length < 2) return [];
  const words = " " + query.replace(/[^a-z0-9]+/g, " ") + " ";
  return bundle.topics.map(entry => {
    const score = Math.max(0, ...entry.keywords.map(raw => {
      const k = normalize(raw);
      const match = /^[a-z0-9 -]+$/.test(k)
        ? words.includes(" " + k.replace(/-/g, " ") + " ")
        : query.includes(k);
      return match ? k.length : 0;
    }));
    return { entry, score: normalize(entry.question) === query ? 1000 : score };
  }).filter(x => x.score > 0).sort((a,b)=>b.score-a.score || a.entry.id.localeCompare(b.entry.id))
    .slice(0,3).map(x=>x.entry);
}
