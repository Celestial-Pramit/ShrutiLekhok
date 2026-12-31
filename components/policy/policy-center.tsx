"use client";

import * as React from "react";
import Link from "next/link";
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  Clock,
  ExternalLink,
  Landmark,
  Newspaper,
  Scale,
  Search,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  OFFICIAL_RESOURCES,
  VERIFIED_SOURCES,
  type VerifiedSource,
} from "@/config/official-resources";
import {
  CANDIDATE_LEVELS,
  EDUCATION_LEVELS,
  POLICY_2025_CEILINGS,
  POLICY_2025_EXTRA_TIME,
  type CandidateLevel,
  type EducationLevel,
} from "@/config/policy-2025";
import {
  getFaqBundle,
  suggestFaqs,
  type PolicyLocale,
} from "@/lib/assistant/policy-faq";

const LEVEL_LABELS: Record<
  CandidateLevel | EducationLevel,
  { en: string; bn: string }
> = {
  PRIMARY: { en: "Primary", bn: "প্রাথমিক" },
  CLASS_5: { en: "Class 5", bn: "৫ম শ্রেণি" },
  CLASS_6: { en: "Class 6", bn: "৬ষ্ঠ শ্রেণি" },
  CLASS_7: { en: "Class 7", bn: "৭ম শ্রেণি" },
  CLASS_8: { en: "Class 8", bn: "৮ম শ্রেণি" },
  CLASS_9: { en: "Class 9", bn: "৯ম শ্রেণি" },
  CLASS_10: { en: "Class 10", bn: "১০ম শ্রেণি" },
  SSC: { en: "SSC / Equivalent", bn: "এসএসসি / সমমান" },
  HSC: { en: "HSC / Equivalent", bn: "এইচএসসি / সমমান" },
  HONOURS_1ST_YEAR: { en: "Honours 1st Year", bn: "অনার্স ১ম বর্ষ" },
  HONOURS_2ND_YEAR: { en: "Honours 2nd Year", bn: "অনার্স ২য় বর্ষ" },
  HONOURS_3RD_YEAR: { en: "Honours 3rd Year", bn: "অনার্স ৩য় বর্ষ" },
  HONOURS_4TH_YEAR: { en: "Honours 4th Year", bn: "অনার্স ৪র্থ বর্ষ" },
  BACHELORS_HONOURS: { en: "Bachelor's / Honours", bn: "স্নাতক / অনার্স" },
  MASTERS_AND_ABOVE: { en: "Master's and above", bn: "স্নাতকোত্তর ও তদূর্ধ্ব" },
  TEACHER: { en: "Teacher", bn: "শিক্ষক" },
};

const NUMERIC_ORDER: Record<Exclude<EducationLevel, "TEACHER">, number> = {
  CLASS_5: 5,
  CLASS_6: 6,
  CLASS_7: 7,
  CLASS_8: 8,
  CLASS_9: 9,
  CLASS_10: 10,
  HSC: 12,
  HONOURS_1ST_YEAR: 13,
  HONOURS_2ND_YEAR: 14,
  HONOURS_3RD_YEAR: 15,
  BACHELORS_HONOURS: 16,
  MASTERS_AND_ABOVE: 17,
};

function evaluateCeiling(
  candidateLevel: CandidateLevel,
  scribeLevel: EducationLevel,
) {
  const rule = POLICY_2025_CEILINGS[candidateLevel];
  if (rule.kind === "SPECIAL_CASE_NEEDS_REVIEW" || scribeLevel === "TEACHER") {
    return { status: "NEEDS_REVIEW" as const, rule };
  }
  const within =
    NUMERIC_ORDER[scribeLevel] <= NUMERIC_ORDER[rule.maxEducationLevel];
  return { status: within ? ("WITHIN" as const) : ("EXCEEDS" as const), rule };
}

function SourceGroup({
  title,
  icon,
  items,
  locale,
}: {
  title: string;
  icon: React.ReactNode;
  items: readonly VerifiedSource[];
  locale: PolicyLocale;
}) {
  return (
    <div className="space-y-3">
      <h3 className="flex items-center gap-2 text-sm font-semibold text-foreground">
        {icon}
        {title}
      </h3>
      <div className="grid gap-3 md:grid-cols-2">
        {items.map((src) => (
          <a
            key={src.url}
            href={src.url}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex flex-col justify-between gap-2 rounded-lg border border-border bg-card p-4 transition-colors hover:border-primary/40 hover:bg-muted/30"
          >
            <div className="space-y-1">
              <div className="flex items-start justify-between gap-2">
                <p className="text-sm font-semibold text-foreground group-hover:text-primary">
                  {locale === "bn" ? src.titleBn : src.title}
                </p>
                <ExternalLink
                  className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted-foreground group-hover:text-primary"
                  aria-hidden="true"
                />
              </div>
              <p className="text-xs text-muted-foreground">
                {locale === "bn" ? src.summaryBn : src.summary}
              </p>
            </div>
            <div className="flex items-center justify-between text-[11px] text-muted-foreground">
              <span>{src.publisher}</span>
              <span>{src.date}</span>
            </div>
          </a>
        ))}
      </div>
    </div>
  );
}

const BN_DIGITS = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];

function formatNumber(value: number | string, locale: PolicyLocale): string {
  const str = String(value);
  if (locale !== "bn") return str;
  return str.replace(/\d/g, (d) => BN_DIGITS[Number(d)] ?? d);
}

function formatCitation(section: string, locale: PolicyLocale): string {
  if (locale !== "bn") return section;
  return formatNumber(
    section
      .replace(/\bSchedule\b/gi, "তফসিল")
      .replace(/\bSection\b/gi, "ধারা")
      .replace(/§\s*/g, "ধারা ")
      .replace(/\bpp\.\s*/gi, "পৃ. ")
      .replace(/\bp\.\s*/gi, "পৃ. "),
    "bn",
  );
}

export function PolicyCenter() {
  const [locale, setLocale] = React.useState<PolicyLocale>("en");
  const [query, setQuery] = React.useState("");
  const [candidateLevel, setCandidateLevel] =
    React.useState<CandidateLevel>("SSC");
  const [scribeLevel, setScribeLevel] =
    React.useState<EducationLevel>("CLASS_8");
  const [durationMinutes, setDurationMinutes] = React.useState<number>(180);

  const { bundle } = React.useMemo(() => getFaqBundle(locale), [locale]);

  const displayedTopics = React.useMemo(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) return bundle.topics;
    return suggestFaqs(bundle, trimmed);
  }, [bundle, query]);

  const eligibility = React.useMemo(
    () => evaluateCeiling(candidateLevel, scribeLevel),
    [candidateLevel, scribeLevel],
  );

  const exactExtra = durationMinutes * POLICY_2025_EXTRA_TIME.fractionOfDuration;
  const extraMinutes = Math.max(
    POLICY_2025_EXTRA_TIME.minimumMinutes,
    exactExtra,
  );

  const officialSources = VERIFIED_SOURCES.filter(
    (s) => s.category === "official",
  );
  const lawDataSources = VERIFIED_SOURCES.filter(
    (s) => s.category === "law_data",
  );
  const newsSources = VERIFIED_SOURCES.filter((s) => s.category === "news");

  return (
    <div className="space-y-8">
      <header className="space-y-3 border-b border-border pb-6">
        <div className="flex flex-wrap items-center gap-2">
          <Badge>
            {locale === "bn" ? "নীতিমালা কেন্দ্র" : "Policy Center"}
          </Badge>
          <Badge variant="outline">
            {locale === "bn"
              ? `বাংলাদেশ ২০২৫ · ${formatNumber(OFFICIAL_RESOURCES.policyDate, "bn")}`
              : `BD 2025 · ${OFFICIAL_RESOURCES.policyDate}`}
          </Badge>
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          {locale === "bn" ? "শ্রুতিলেখক নীতিমালা গাইড" : "Scribe Policy Guide"}
        </h1>
        <p className="max-w-2xl text-sm text-muted-foreground sm:text-base">
          {locale === "bn" ? (
            <>
              শিক্ষাগত যোগ্যতার সীমা, অতিরিক্ত সময় এবং মূল নিয়মাবলী —{" "}
              <span className="font-medium text-foreground">
                পাবলিক ও শ্রেণি পরীক্ষায় শ্রুতিলেখক-এর সেবা গ্রহণ সংক্রান্ত নীতিমালা ২০২৫
              </span>
              । নিচে{" "}
              <a
                href="#sources"
                className="font-medium text-primary underline underline-offset-2"
              >
                অফিশিয়াল তথ্যসূত্র দেখুন ↓
              </a>
            </>
          ) : (
            <>
              Eligibility ceilings, extra time, and key rules —{" "}
              <span className="font-medium text-foreground">
                শ্রুতিলেখক নীতিমালা ২০২৫
              </span>
              . Check{" "}
              <a
                href="#sources"
                className="font-medium text-primary underline underline-offset-2"
              >
                official sources ↓
              </a>
            </>
          )}
        </p>
        <div className="flex flex-wrap gap-2.5 pt-1">
          <a
            href="#sources"
            className="inline-flex h-9 items-center justify-center rounded-md bg-primary px-3.5 text-sm font-medium text-primary-foreground hover:bg-primary/90"
          >
            {locale === "bn" ? "তথ্যসূত্র ও পিডিএফ ↓" : "Sources & PDF ↓"}
          </a>
          <Link
            href="/assistant"
            className="inline-flex h-9 items-center justify-center rounded-md border border-border bg-card px-3.5 text-sm font-medium text-foreground hover:bg-muted"
          >
            {locale === "bn" ? "এআই সহকারীকে জিজ্ঞাসা করুন" : "Ask AI Assistant"}
          </Link>
        </div>
      </header>

      <div className="space-y-10">
      {/* Compact language + draft status bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex items-center gap-2 rounded-full border border-amber-300 bg-amber-50 px-3 py-1 text-xs font-medium text-amber-950">
          <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-amber-700" />
          <span>
            {locale === "bn"
              ? "খসড়া সারসংক্ষেপ · মানব পর্যালোচনা বাকি (০/৪০)"
              : "Draft summary · Human review pending (0/40)"}
          </span>
        </div>

        <div
          className="inline-flex rounded-md border border-border bg-card p-0.5"
          role="group"
          aria-label="Policy language"
        >
          <Button
            size="sm"
            variant={locale === "en" ? "default" : "ghost"}
            onClick={() => setLocale("en")}
            aria-pressed={locale === "en"}
            className="h-8 px-3 text-xs"
          >
            English
          </Button>
          <Button
            size="sm"
            variant={locale === "bn" ? "default" : "ghost"}
            onClick={() => setLocale("bn")}
            aria-pressed={locale === "bn"}
            className="h-8 px-3 text-xs"
          >
            বাংলা
          </Button>
        </div>
      </div>

      {/* 2-column quick interactive tools */}
      <section className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base">
              <ShieldCheck className="h-4 w-4 text-primary" aria-hidden="true" />
              {locale === "bn"
                ? "যোগ্যতা যাচাইকারী"
                : "Qualification Check"}
            </CardTitle>
            <CardDescription className="text-xs">
              {locale === "bn"
                ? "তফসিল ১ অনুযায়ী সর্বোচ্চ শিক্ষাগত সীমা দেখুন।"
                : "Check Schedule 1 maximum scribe education."}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block text-xs font-medium text-foreground">
                <span className="mb-1.5 block">
                  {locale === "bn" ? "পরীক্ষার্থীর স্তর" : "Exam level"}
                </span>
                <select
                  value={candidateLevel}
                  onChange={(e) =>
                    setCandidateLevel(e.target.value as CandidateLevel)
                  }
                  className="h-10 w-full rounded-md border border-border bg-background px-2.5 text-sm font-normal text-foreground"
                >
                  {CANDIDATE_LEVELS.map((lvl) => (
                    <option key={lvl} value={lvl}>
                      {LEVEL_LABELS[lvl][locale]}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block text-xs font-medium text-foreground">
                <span className="mb-1.5 block">
                  {locale === "bn" ? "শ্রুতিলেখকের যোগ্যতা" : "Scribe level"}
                </span>
                <select
                  value={scribeLevel}
                  onChange={(e) =>
                    setScribeLevel(e.target.value as EducationLevel)
                  }
                  className="h-10 w-full rounded-md border border-border bg-background px-2.5 text-sm font-normal text-foreground"
                >
                  {EDUCATION_LEVELS.map((lvl) => (
                    <option key={lvl} value={lvl}>
                      {LEVEL_LABELS[lvl][locale]}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div
              className={
                eligibility.status === "WITHIN"
                  ? "rounded-md border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-950"
                  : eligibility.status === "EXCEEDS"
                    ? "rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-950"
                    : "rounded-md border border-amber-200 bg-amber-50 p-3 text-sm text-amber-950"
              }
              aria-live="polite"
            >
              {eligibility.status === "WITHIN" && (
                <p className="flex items-center gap-2 font-medium">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700" />
                  <span>
                    {locale === "bn"
                      ? `সীমার মধ্যে (সর্বোচ্চ: ${LEVEL_LABELS[eligibility.rule.maxEducationLevel].bn})`
                      : `Within ceiling (max: ${LEVEL_LABELS[eligibility.rule.maxEducationLevel].en})`}
                  </span>
                </p>
              )}
              {eligibility.status === "EXCEEDS" &&
                eligibility.rule.kind === "NUMERIC_CEILING" && (
                  <p className="flex items-center gap-2 font-medium">
                    <XCircle className="h-4 w-4 shrink-0 text-red-700" />
                    <span>
                      {locale === "bn"
                        ? `সীমা অতিক্রম (সর্বোচ্চ: ${LEVEL_LABELS[eligibility.rule.maxEducationLevel].bn})`
                        : `Exceeds ceiling (max: ${LEVEL_LABELS[eligibility.rule.maxEducationLevel].en})`}
                    </span>
                  </p>
                )}
              {eligibility.status === "NEEDS_REVIEW" && (
                <p className="flex items-center gap-2 font-medium">
                  <AlertTriangle className="h-4 w-4 shrink-0 text-amber-700" />
                  <span>
                    {locale === "bn"
                      ? "কর্তৃপক্ষের যাচাই প্রয়োজন (প্রাথমিক / শিক্ষক)।"
                      : "Authority verification required (Primary / Teacher)."}
                  </span>
                </p>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base">
              <Clock className="h-4 w-4 text-primary" aria-hidden="true" />
              {locale === "bn" ? "অতিরিক্ত সময় হিসাব" : "Extra Time Calculator"}
            </CardTitle>
            <CardDescription className="text-xs">
              {locale === "bn"
                ? "২৫% (ঘণ্টায় ১৫ মিনিট), ন্যূনতম ১০ মিনিট।"
                : "25% (15 min/hr), minimum 10 minutes."}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <label className="block text-xs font-medium text-foreground">
              <span className="mb-1.5 block">
                {locale === "bn"
                  ? "পরীক্ষার সময় (মিনিট)"
                  : "Exam duration (minutes)"}
              </span>
              <input
                type="number"
                min={10}
                max={360}
                step={5}
                value={durationMinutes}
                onChange={(e) => {
                  const parsed = Number(e.target.value);
                  if (Number.isFinite(parsed) && parsed > 0) {
                    setDurationMinutes(Math.min(360, parsed));
                  }
                }}
                className="h-10 w-full rounded-md border border-border bg-background px-3 text-sm font-normal text-foreground"
              />
            </label>

            <div className="flex items-baseline justify-between rounded-md border border-border bg-muted/50 px-3.5 py-2.5">
              <span className="text-xs text-muted-foreground">
                {locale === "bn"
                  ? `মোট: ${formatNumber(durationMinutes + extraMinutes, "bn")} মি.`
                  : `Total: ${durationMinutes + extraMinutes} min`}
              </span>
              <span className="text-lg font-bold text-primary">
                +{formatNumber(extraMinutes, locale)}{" "}
                {locale === "bn" ? "মিনিট" : "min"}
              </span>
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Clean searchable FAQ Accordion (NO repeated PDF link spam!) */}
      <section className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex items-center gap-2">
            <BookOpen className="h-5 w-5 text-primary" aria-hidden="true" />
            <h2 className="text-xl font-semibold text-foreground">
              {locale === "bn"
                ? `প্রশ্নোত্তর (${formatNumber(displayedTopics.length, "bn")})`
                : `Quick FAQ (${displayedTopics.length})`}
            </h2>
          </div>

          <label className="relative block w-full sm:max-w-xs">
            <span className="sr-only">
              {locale === "bn" ? "প্রশ্ন খুঁজুন" : "Search FAQ"}
            </span>
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={
                locale === "bn"
                  ? "খুঁজুন: HSC, সময়, ফরম..."
                  : "Filter: HSC, extra time, form..."
              }
              className="h-9 w-full rounded-md border border-border bg-card pl-9 pr-3 text-sm text-foreground placeholder:text-muted-foreground"
            />
          </label>
        </div>

        {displayedTopics.length === 0 ? (
          <Card>
            <CardContent className="p-6 text-center text-sm text-muted-foreground">
              {locale === "bn"
                ? "কোনো প্রশ্ন মেলেনি।"
                : "No matching FAQ found."}
            </CardContent>
          </Card>
        ) : (
          <div className="divide-y divide-border overflow-hidden rounded-lg border border-border bg-card">
            {displayedTopics.map((topic) => (
              <details key={topic.id} className="group">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3.5 text-sm font-medium text-foreground transition-colors hover:bg-muted/40">
                  <span>{topic.question}</span>
                  <span className="flex shrink-0 items-center gap-2">
                    <Badge
                      variant="secondary"
                      className="hidden text-[10px] sm:inline-flex"
                    >
                      {formatCitation(topic.section, locale)}
                    </Badge>
                    <ChevronDown
                      className="h-4 w-4 text-muted-foreground transition-transform group-open:rotate-180"
                      aria-hidden="true"
                    />
                  </span>
                </summary>
                <div className="border-t border-border/60 bg-muted/20 px-4 py-3 text-sm leading-relaxed text-muted-foreground">
                  {topic.answer}
                </div>
              </details>
            ))}
          </div>
        )}

        <p className="text-right text-xs text-muted-foreground">
          {locale === "bn" ? "সকল মূল তথ্য ও প্রমাণপত্র নিচে " : "All verified citations are organized under "}
          <a
            href="#sources"
            className="font-medium text-primary underline underline-offset-2"
          >
            {locale === "bn" ? "তথ্যসূত্র অংশে ↓" : "Sources & References ↓"}
          </a>
        </p>
      </section>

      {/* Single unified, organized Sources of Truth section (same URL: /policy#sources) */}
      <section
        id="sources"
        className="scroll-mt-20 space-y-6 rounded-xl border border-border bg-muted/20 p-5 sm:p-6"
      >
        <div className="space-y-1">
          <h2 className="text-xl font-semibold text-foreground">
            {locale === "bn"
              ? "তথ্যসূত্র ও অফিশিয়াল রেফারেন্স"
              : "Sources & Official References"}
          </h2>
          <p className="text-xs text-muted-foreground">
            {locale === "bn"
              ? "শিক্ষা মন্ত্রণালয়, শিক্ষা বোর্ড, আইন, জাতীয় পোর্টাল ও যাচাইকৃত সংবাদ — সবকিছু এক জায়গায়।"
              : "Government circulars, laws, national datasets, and verified news reports (checked Dec 2026)."}
          </p>
        </div>

        <SourceGroup
          title={
            locale === "bn"
              ? "সরকারি ও শিক্ষা বোর্ড"
              : "Government & Education Boards"
          }
          icon={<Landmark className="h-4 w-4 text-primary" aria-hidden="true" />}
          items={officialSources}
          locale={locale}
        />

        <SourceGroup
          title={
            locale === "bn"
              ? "আইন ও জাতীয় তথ্য"
              : "Legal Framework & National Data"
          }
          icon={<Scale className="h-4 w-4 text-primary" aria-hidden="true" />}
          items={lawDataSources}
          locale={locale}
        />

        <SourceGroup
          title={
            locale === "bn"
              ? "যাচাইকৃত সংবাদ প্রতিবেদন (ডিসেম্বর ২০২৫ – জানুয়ারি ২০২৬)"
              : "Verified News Coverage (Dec 2025 – Jan 2026)"
          }
          icon={<Newspaper className="h-4 w-4 text-primary" aria-hidden="true" />}
          items={newsSources}
          locale={locale}
        />
      </section>
      </div>
    </div>
  );
}
