"use client";

import * as React from "react";
import {
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  Search,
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

const LEVEL_LABELS: Record<CandidateLevel | EducationLevel, { en: string; bn: string }> = {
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
  if (rule.kind === "SPECIAL_CASE_NEEDS_REVIEW") {
    return { status: "NEEDS_REVIEW" as const, rule };
  }
  if (scribeLevel === "TEACHER") {
    return { status: "NEEDS_REVIEW" as const, rule };
  }
  const within = NUMERIC_ORDER[scribeLevel] <= NUMERIC_ORDER[rule.maxEducationLevel];
  return {
    status: within ? ("WITHIN" as const) : ("EXCEEDS" as const),
    rule,
  };
}

export function PolicyCenter() {
  const [locale, setLocale] = React.useState<PolicyLocale>("en");
  const [query, setQuery] = React.useState("");
  const [candidateLevel, setCandidateLevel] = React.useState<CandidateLevel>("SSC");
  const [scribeLevel, setScribeLevel] = React.useState<EducationLevel>("CLASS_8");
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

  const extraMinutes = Math.max(
    POLICY_2025_EXTRA_TIME.minimumMinutes,
    Math.ceil(durationMinutes * POLICY_2025_EXTRA_TIME.fractionOfDuration),
  );

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950">
        <div className="flex items-start gap-2.5">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
          <p>
            {locale === "bn"
              ? "এই প্রশ্নোত্তরগুলো খসড়া (মানব-পর্যালোচনা বাকি)। চূড়ান্ত তথ্যের জন্য নিচের মূল সরকারি পিডিএফ ও সংশ্লিষ্ট শিক্ষা বোর্ডের বিজ্ঞপ্তি দেখুন।"
              : "These bilingual FAQ entries are unreviewed drafts (bd-2025-12-10-v2). Always verify final requirements against the original Ministry PDF and your examination authority."}
          </p>
        </div>

        <div
          className="inline-flex rounded-md border border-amber-300 bg-white p-0.5"
          role="group"
          aria-label="Policy language"
        >
          <Button
            size="sm"
            variant={locale === "en" ? "default" : "ghost"}
            onClick={() => setLocale("en")}
            aria-pressed={locale === "en"}
          >
            English
          </Button>
          <Button
            size="sm"
            variant={locale === "bn" ? "default" : "ghost"}
            onClick={() => setLocale("bn")}
            aria-pressed={locale === "bn"}
          >
            বাংলা
          </Button>
        </div>
      </div>

      <section className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>
              {locale === "bn"
                ? "শিক্ষাগত যোগ্যতা যাচাইকারী"
                : "Educational Eligibility Checker"}
            </CardTitle>
            <CardDescription>
              {locale === "bn"
                ? "পরীক্ষার্থীর স্তর ও শ্রুতিলেখকের সর্বোচ্চ শিক্ষাগত যোগ্যতা নির্বাচন করুন।"
                : "Check whether a scribe's education level falls within the Schedule 2 ceiling."}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="space-y-1.5 text-sm">
                <span className="font-medium text-foreground">
                  {locale === "bn" ? "পরীক্ষার্থীর স্তর" : "Candidate level"}
                </span>
                <select
                  value={candidateLevel}
                  onChange={(e) => setCandidateLevel(e.target.value as CandidateLevel)}
                  className="h-10 w-full rounded-md border border-border bg-card px-3 text-sm text-foreground"
                >
                  {CANDIDATE_LEVELS.map((lvl) => (
                    <option key={lvl} value={lvl}>
                      {LEVEL_LABELS[lvl][locale]}
                    </option>
                  ))}
                </select>
              </label>

              <label className="space-y-1.5 text-sm">
                <span className="font-medium text-foreground">
                  {locale === "bn" ? "শ্রুতিলেখকের যোগ্যতা" : "Scribe education"}
                </span>
                <select
                  value={scribeLevel}
                  onChange={(e) => setScribeLevel(e.target.value as EducationLevel)}
                  className="h-10 w-full rounded-md border border-border bg-card px-3 text-sm text-foreground"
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
                <p className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
                  <span>
                    {locale === "bn"
                      ? `সর্বোচ্চ সীমার মধ্যে আছে (সর্বোচ্চ: ${LEVEL_LABELS[eligibility.rule.maxEducationLevel].bn})।`
                      : `Within the ceiling (maximum allowed: ${LEVEL_LABELS[eligibility.rule.maxEducationLevel].en}).`}
                  </span>
                </p>
              )}
              {eligibility.status === "EXCEEDS" &&
                eligibility.rule.kind === "NUMERIC_CEILING" && (
                  <p className="flex items-start gap-2">
                    <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-700" />
                    <span>
                      {locale === "bn"
                        ? `সর্বোচ্চ সীমা অতিক্রম করেছে। এই স্তরে সর্বোচ্চ যোগ্যতা: ${LEVEL_LABELS[eligibility.rule.maxEducationLevel].bn}।`
                        : `Exceeds the ceiling. Maximum allowed for ${LEVEL_LABELS[candidateLevel].en} is ${LEVEL_LABELS[eligibility.rule.maxEducationLevel].en}.`}
                    </span>
                  </p>
                )}
              {eligibility.status === "NEEDS_REVIEW" && (
                <p className="flex items-start gap-2">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
                  <span>
                    {eligibility.rule.kind === "SPECIAL_CASE_NEEDS_REVIEW"
                      ? eligibility.rule.description
                      : locale === "bn"
                        ? "শিক্ষক শ্রেণির যোগ্যতা সংশ্লিষ্ট পরীক্ষা কর্তৃপক্ষের মাধ্যমে যাচাই করুন।"
                        : "Teacher eligibility should be confirmed directly with the examination authority."}
                  </span>
                </p>
              )}
            </div>
            <p className="text-xs text-muted-foreground">
              {locale === "bn"
                ? "দ্রষ্টব্য: এটি কেবল সহায়ক প্রাক-যাচাই; চূড়ান্ত অনুমোদন পরীক্ষা কর্তৃপক্ষের।"
                : "Demo helper only — formal approval is decided independently by the examination authority."}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>
              {locale === "bn"
                ? "অতিরিক্ত সময়ের হিসাব"
                : "Additional Time Guide"}
            </CardTitle>
            <CardDescription>
              {locale === "bn"
                ? "প্রতি ঘণ্টায় ১৫ মিনিট (এক-চতুর্থাংশ), ন্যূনতম ১০ মিনিট।"
                : "One-quarter of the exam duration (15 min/hour), minimum 10 minutes."}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <label className="block space-y-1.5 text-sm">
              <span className="font-medium text-foreground">
                {locale === "bn"
                  ? "পরীক্ষার নির্ধারিত সময় (মিনিট)"
                  : "Standard exam duration (minutes)"}
              </span>
              <input
                type="number"
                min={15}
                max={360}
                step={15}
                value={durationMinutes}
                onChange={(e) => {
                  const parsed = Number(e.target.value);
                  if (Number.isFinite(parsed) && parsed > 0) {
                    setDurationMinutes(Math.min(360, parsed));
                  }
                }}
                className="h-10 w-full rounded-md border border-border bg-card px-3 text-sm text-foreground"
              />
            </label>

            <div className="rounded-md border border-border bg-muted/60 p-3 text-sm">
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-muted-foreground">
                  {locale === "bn" ? "সম্ভাব্য অতিরিক্ত সময়" : "Estimated extra time"}
                </span>
                <span className="text-xl font-bold text-primary">
                  +{extraMinutes} {locale === "bn" ? "মিনিট" : "min"}
                </span>
              </div>
              <p className="mt-1 text-xs text-muted-foreground">
                {locale === "bn"
                  ? `মোট সময়: ${durationMinutes + extraMinutes} মিনিট। পরীক্ষার কমপক্ষে ${POLICY_2025_EXTRA_TIME.sevenDayMilestoneDays} দিন আগে আবেদনের প্রস্তুতি সম্পন্ন করার লক্ষ্য রাখুন।`
                  : `Total: ${durationMinutes + extraMinutes} minutes. Target having your application ready at least ${POLICY_2025_EXTRA_TIME.sevenDayMilestoneDays} days before the first exam.`}
              </p>
            </div>
          </CardContent>
        </Card>
      </section>

      <section className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-xl font-semibold text-foreground">
              {locale === "bn"
                ? `দ্বিভাষিক প্রশ্নোত্তর (${displayedTopics.length}টি)`
                : `Bilingual Policy FAQ (${displayedTopics.length})`}
            </h2>
            <p className="text-sm text-muted-foreground">
              {locale === "bn"
                ? "মূল পিডিএফ পৃষ্ঠার লিংকসহ অনুসন্ধানযোগ্য প্রশ্নোত্তর।"
                : "Searchable topics with direct page citations to the official PDF."}
            </p>
          </div>

          <label className="relative block w-full sm:max-w-sm">
            <span className="sr-only">
              {locale === "bn" ? "প্রশ্ন খুঁজুন" : "Search policy FAQs"}
            </span>
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={
                locale === "bn"
                  ? "যেমন: HSC, অতিরিক্ত সময়, আবেদন..."
                  : "Search e.g. HSC, extra time, documents..."
              }
              className="h-10 w-full rounded-md border border-border bg-card pl-9 pr-3 text-sm text-foreground placeholder:text-muted-foreground"
            />
          </label>
        </div>

        {displayedTopics.length === 0 ? (
          <Card>
            <CardContent className="p-6 text-center text-sm text-muted-foreground">
              {locale === "bn"
                ? "কোনো প্রশ্ন মেলেনি। অন্য শব্দ দিয়ে চেষ্টা করুন অথবা অনুসন্ধান মুছে ফেলুন।"
                : "No FAQ matched that search. Try a shorter keyword or clear the search box."}
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {displayedTopics.map((topic) => (
              <Card key={topic.id}>
                <CardHeader className="pb-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="outline">
                      {locale === "bn" ? `পৃষ্ঠা ${topic.page}` : `Page ${topic.page}`}
                    </Badge>
                    <Badge variant="secondary">{topic.section}</Badge>
                    {!topic.reviewed && (
                      <Badge variant="outline">
                        {locale === "bn" ? "খসড়া" : "Draft"}
                      </Badge>
                    )}
                  </div>
                  <CardTitle className="pt-1 text-base">{topic.question}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 text-sm text-muted-foreground">
                  <p>{topic.answer}</p>
                  <a
                    href={topic.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-primary underline underline-offset-2"
                  >
                    {locale === "bn"
                      ? `মূল পিডিএফ দেখুন (পৃষ্ঠা ${topic.page})`
                      : `Open source PDF (page ${topic.page})`}
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
