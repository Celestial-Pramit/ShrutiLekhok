"use client";

import Link from "next/link";
import {
  ArrowRight,
  Award,
  BookOpen,
  Lock,
  MapPin,
  MessageSquareText,
  PlayCircle,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import { HeroShowcase } from "@/components/home/hero-showcase";
import { HeroCobaltCanvas } from "@/components/ui/hero-cobalt-canvas";
import { useLocale } from "@/lib/i18n/locale-context";

const HOME_COPY = {
  en: {
    pill: "SDG 10 · Scribe Service Policy 2025",
    h1Line1: "Every Voice Deserves",
    h1Line2: "to Be Written.",
    subtitle:
      "Private scribe coordination, bilingual policy guidance, and conflict-free exam timelines. Easy to set up, and built around students across Bangladesh.",
    ctaStudent1: "Continue to My Exam Plans",
    ctaStudent2: "Open Assistant",
    ctaScribe1: "View My Invitations",
    ctaScribe2: "Manage Availability",
    ctaAdmin1: "Open Administration",
    ctaAdmin2: "View Reports",
    ctaGuest1: "Find a Scribe",
    ctaGuest2: "Volunteer as a Scribe",
    ctaDemo: "See how it works",
    trustStrip: [
      "64 Districts Covered",
      "Private by Design",
      "Bilingual · বাংলা / EN",
      "SDG 10 · Target 10.2",
      "Schedule 2 Reference",
    ],
    archTag: "Coordination Architecture",
    archTitle: "Built for safe, dignified examinations",
    archDesc:
      "Every permission, eligibility ceiling, and contact reveal is protected behind the scenes—not just hidden in the screen.",
    arch1Title: "Private Coordination",
    arch1Body:
      "No public student requests or open phone directories. Invite verified scribes privately for Primary and Backup slots; contact unlocks only after both sides confirm.",
    arch2Title: "Conflict-Free Scheduling",
    arch2Body:
      "Automatic conflict checks stop double-booking a scribe across overlapping exams, paired with a live agreement timeline.",
    arch3Title: "Official Form Integrity",
    arch3Body:
      "ShrutiLekhok never makes up or submits official government applications. Always download forms directly from the official Education Board.",
    resEyebrow: "Resources & Workspace Tools",
    resTitle: "Explore public guides and account-based tools",
    policyTag: "Policy Center",
    policyTitle: "Bilingual FAQ, Eligibility & Extra Time",
    policyBody:
      "Search policy summaries in Bangla and English, check qualification ceilings, and calculate extra exam time instantly.",
    aiTag: "AI Assistant · Account required",
    aiTitle: "Scoped Bilingual Guidance",
    aiBody:
      "Sign in for clear policy and coordination answers in English or Bangla with automatic privacy filtering.",
    mapTag: "64-District Heatmap",
    mapTitle: "Privacy-Suppressed Regional Bands",
    mapBody:
      "Explore 14-day demand and supply balance across Bangladesh with district search and an expandable comparison table.",
    impactTag: "Scribe Impact · Account required",
    impactTitle: "Shareable Bilingual Impact Cards",
    impactBody:
      "Private to signed-in scribes: celebrate verified contributions with PNG export and milestone badges—no public leaderboards.",
    safeTag: "Auditable & Privacy-First",
    safeTitle: "Verified privacy isolation. Consent-gated contact reveal.",
    safeDesc:
      "Every privacy rule, agreement safeguard, and policy boundary is clearly explained so students and volunteers always know what is shared.",
    readDocs: "Read Docs",
    privacyPolicy: "Privacy Policy",
    kpi1Sub: "Districts covered",
    kpi2Val: "Private",
    kpi2Sub: "By-design isolation",
    kpi3Val: "Consent",
    kpi3Sub: "Required before reveal",
    kpi4Sub: "Official policy reference",
    cardTitle: "Built-in Safety Promises",
    cardSub: "Enforced automatically for every student & volunteer",
    p1Title: "Zero public directories",
    p1Body: "student requests and phone numbers stay hidden until both sides confirm.",
    p2Title: "Privacy-protected heatmap",
    p2Body: "small district counts are always suppressed to protect identity.",
    p3Title: "Bilingual assistant",
    p3Body: "filters out personal IDs and unverified policy claims automatically.",
    p4Title: "Transparent policy status",
    p4Body: "draft summaries stay clearly labeled until official human review.",
  },
  bn: {
    pill: "SDG 10 · শ্রুতিলেখক সেবা নীতিমালা ২০২৫",
    h1Line1: "প্রতিটি কণ্ঠেরই লেখায়",
    h1Line2: "প্রকাশ পাওয়ার অধিকার আছে।",
    subtitle:
      "ব্যক্তিগত ও নিরাপদ শ্রুতিলেখক সমন্বয়, বাংলা-ইংরেজি নীতিমালা নির্দেশিকা এবং দ্বন্দ্বমুক্ত পরীক্ষার সময়সূচি—সারা বাংলাদেশের শিক্ষার্থীদের জন্য।",
    ctaStudent1: "আমার পরীক্ষার প্ল্যানে যান",
    ctaStudent2: "সহায়ক খুলুন",
    ctaScribe1: "আমার আমন্ত্রণ দেখুন",
    ctaScribe2: "সময়সূচি পরিচালনা করুন",
    ctaAdmin1: "প্রশাসন প্যানেল খুলুন",
    ctaAdmin2: "রিপোর্ট দেখুন",
    ctaGuest1: "শ্রুতিলেখক খুঁজুন",
    ctaGuest2: "স্বেচ্ছাসেবক হোন",
    ctaDemo: "কীভাবে কাজ করে দেখুন",
    trustStrip: [
      "৬৪টি জেলা অন্তর্ভুক্ত",
      "সম্পূর্ণ ব্যক্তিগত সুরক্ষা",
      "বাংলা ও ইংরেজি মাধ্যম",
      "SDG 10 · লক্ষ্যমাত্রা ১০.২",
      "তফসিল ২ নির্দেশিকা",
    ],
    archTag: "সমন্বয় কাঠামো",
    archTitle: "নিরাপদ ও সম্মানজনক পরীক্ষার জন্য নির্মিত",
    archDesc:
      "প্রতিটি অনুমতি, যোগ্যতার সীমা এবং নম্বর দেখানোর নিয়ম সম্পূর্ণভাবে সুরক্ষিত রাখা হয়।",
    arch1Title: "ব্যক্তিগত সমন্বয়",
    arch1Body:
      "কোনো উন্মুক্ত ফোন তালিকা বা পাবলিক পোস্ট নেই। যাচাইকৃত শ্রুতিলেখককে ব্যক্তিগতভাবে আমন্ত্রণ জানান; উভয় পক্ষ নিশ্চিত করলেই যোগাযোগের নম্বর দেখা যায়।",
    arch2Title: "দ্বন্দ্বমুক্ত সময়সূচি",
    arch2Body:
      "একই সময়ে দুই পরীক্ষার ডাবল-বুকিং স্বয়ংক্রিয়ভাবে বন্ধ থাকে, সাথে আছে ধাপে ধাপে আপডেট হওয়া চুক্তির টাইমলাইন।",
    arch3Title: "অফিশিয়াল ফরমের শুদ্ধতা",
    arch3Body:
      "শ্রুতিলেখক কখনোই নিজে সরকারি আবেদন জমা দেয় না বা ভুয়া ফরম তৈরি করে না। সর্বদা মূল শিক্ষা বোর্ড থেকে ফরম সংগ্রহ করুন।",
    resEyebrow: "রিসোর্স ও টুলস",
    resTitle: "নীতিমালা নির্দেশিকা ও প্রয়োজনীয় টুলস দেখুন",
    policyTag: "নীতিমালা কেন্দ্র",
    policyTitle: "বাংলা-ইংরেজি প্রশ্নোত্তর, যোগ্যতা ও অতিরিক্ত সময়",
    policyBody:
      "সহজ ভাষায় নীতিমালার সারসংক্ষেপ খুঁজুন, যোগ্যতার সীমা যাচাই করুন এবং অতিরিক্ত পরীক্ষার সময় হিসাব করুন।",
    aiTag: "এআই সহায়ক · অ্যাকাউন্ট প্রয়োজন",
    aiTitle: "সহজ ও নিরাপদ দ্বিভাষিক সহায়তা",
    aiBody:
      "সাইন ইন করে বাংলা বা ইংরেজিতে নীতিমালা ও সমন্বয় সংক্রান্ত স্পষ্ট উত্তর পান—ব্যক্তিগত তথ্য স্বয়ংক্রিয়ভাবে সুরক্ষিত থাকে।",
    mapTag: "৬৪ জেলার মানচিত্র",
    mapTitle: "গোপনীয়তা-সুরক্ষিত আঞ্চলিক তথ্য",
    mapBody:
      "জেলা অনুসন্ধান ও তুলনামূলক তালিকাসহ সারা বাংলাদেশের চাহিদা ও শ্রুতিলেখক উপলব্ধতার চিত্র দেখুন।",
    impactTag: "স্বেচ্ছাসেবকের অবদান · অ্যাকাউন্ট প্রয়োজন",
    impactTitle: "শেয়ারযোগ্য বাংলা-ইংরেজি ইমপ্যাক্ট কার্ড",
    impactBody:
      "সাইন ইন করা শ্রুতিলেখকদের জন্য: আপনার যাচাইকৃত অবদান PNG কার্ড ও ব্যাজ হিসেবে সংরক্ষণ ও শেয়ার করুন—কোনো পাবলিক র‍্যাংকিং নেই।",
    safeTag: "গোপনীয়তা ও আস্থা",
    safeTitle: "সুরক্ষিত তথ্য ও সম্মতিভিত্তিক যোগাযোগ।",
    safeDesc:
      "কোন তথ্য কখন দেখা যায় এবং কীভাবে আপনার নিরাপত্তা রক্ষা করা হয়—সবকিছু স্পষ্টভাবে উল্লেখ করা আছে।",
    readDocs: "নির্দেশিকা পড়ুন",
    privacyPolicy: "গোপনীয়তা নীতি",
    kpi1Sub: "জেলা অন্তর্ভুক্ত",
    kpi2Val: "সুরক্ষিত",
    kpi2Sub: "ব্যক্তিগত তথ্য আলাদা",
    kpi3Val: "সম্মতি",
    kpi3Sub: "নম্বর দেখার আগে আবশ্যক",
    kpi4Sub: "মূল নীতিমালা রেফারেন্স",
    cardTitle: "বিল্ট-ইন নিরাপত্তা প্রতিশ্রুতি",
    cardSub: "প্রতিটি শিক্ষার্থী ও স্বেচ্ছাসেবকের জন্য স্বয়ংক্রিয়ভাবে কার্যকর",
    p1Title: "কোনো উন্মুক্ত ফোন তালিকা নেই",
    p1Body: "উভয় পক্ষ নিশ্চিত করার আগে অনুরোধ ও নম্বর সম্পূর্ণ গোপন থাকে।",
    p2Title: "গোপনীয়তা-সুরক্ষিত মানচিত্র",
    p2Body: "পরিচয় রক্ষায় ক্ষুদ্র জেলার সংখ্যা সর্বদা গোপন রাখা হয়।",
    p3Title: "দ্বিভাষিক সহায়ক",
    p3Body: "ব্যক্তিগত আইডি ও যাচাইবিহীন তথ্য স্বয়ংক্রিয়ভাবে বাদ দেয়।",
    p4Title: "স্বচ্ছ নীতিমালার অবস্থান",
    p4Body: "মানব পর্যালোচনা সম্পন্ন না হওয়া পর্যন্ত খসড়া সারসংক্ষেপ স্পষ্টভাবে চিহ্নিত থাকে।",
  },
} as const;

export function HomeSections({
  role,
}: {
  role: "STUDENT" | "SCRIBE" | "ADMIN" | null;
}) {
  const { locale } = useLocale();
  const t = HOME_COPY[locale];

  return (
    <div className="w-full">
      {/* #top HERO */}
      <section
        id="top"
        className="relative isolate w-full overflow-x-clip border-b border-border"
      >
        <HeroCobaltCanvas />

        <div data-hero-col="" className="cw-frame pb-[clamp(40px,5vw,64px)]">
          <div className="relative px-4 pb-12 pt-[clamp(44px,5.4vw,76px)] sm:px-6 sm:pb-[clamp(36px,4vw,56px)]">
            <div
              className="pointer-events-none absolute inset-0 -z-0 bg-gradient-to-b from-white/90 via-white/80 to-white/40 sm:hidden"
              aria-hidden="true"
            />
            <div data-hero-content="" className="relative z-10">
              <Link
                href="/policy"
                className="group -ms-2 mb-5 inline-flex items-center gap-2.5 rounded-full py-1.5 pe-3 ps-2 text-[15px] font-semibold tracking-[-0.01em] text-[#1c2024] transition-colors hover:bg-[#f2f3f5]"
              >
                <span className="relative inline-flex h-[18px] w-[18px] items-center justify-center rounded-full bg-[#e8f2fe] text-[#1875ee]">
                  <BookOpen className="h-3 w-3" />
                  <span
                    className="absolute -right-0.5 -top-0.5 h-1.5 w-1.5 rounded-full bg-[#3dbd8c] shadow-[0_0_0_2px_#fff]"
                    aria-hidden="true"
                  />
                </span>
                <span>{t.pill}</span>
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
              </Link>

              <h1 className="m-0 font-display text-[clamp(34px,5vw,64px)] font-extrabold leading-[1.06] tracking-[-0.04em] text-[#1c2024]">
                <span className="lg:block">{t.h1Line1}</span>{" "}
                <span className="lg:block">{t.h1Line2}</span>
              </h1>

              <p className="mt-3 max-w-[820px] text-[clamp(17px,1.55vw,20px)] font-medium leading-normal text-[#1c2024] [text-wrap:pretty]">
                <span>{t.subtitle}</span>
              </p>

              <div className="mt-7 flex flex-wrap gap-4">
                {role === "STUDENT" ? (
                  <>
                    <Link
                      href="/student"
                      className="cw-btn-primary inline-flex h-12 items-center justify-center rounded-lg px-5 text-[16px]"
                    >
                      {t.ctaStudent1}
                    </Link>
                    <Link
                      href="/assistant"
                      className="cw-btn-secondary inline-flex h-12 items-center justify-center rounded-lg px-5 text-[16px]"
                    >
                      {t.ctaStudent2}
                    </Link>
                  </>
                ) : role === "SCRIBE" ? (
                  <>
                    <Link
                      href="/scribe"
                      className="cw-btn-primary inline-flex h-12 items-center justify-center rounded-lg px-5 text-[16px]"
                    >
                      {t.ctaScribe1}
                    </Link>
                    <Link
                      href="/scribe/availability"
                      className="cw-btn-secondary inline-flex h-12 items-center justify-center rounded-lg px-5 text-[16px]"
                    >
                      {t.ctaScribe2}
                    </Link>
                  </>
                ) : role === "ADMIN" ? (
                  <>
                    <Link
                      href="/admin/verification"
                      className="cw-btn-primary inline-flex h-12 items-center justify-center rounded-lg px-5 text-[16px]"
                    >
                      {t.ctaAdmin1}
                    </Link>
                    <Link
                      href="/admin/reports"
                      className="cw-btn-secondary inline-flex h-12 items-center justify-center rounded-lg px-5 text-[16px]"
                    >
                      {t.ctaAdmin2}
                    </Link>
                  </>
                ) : (
                  <>
                    <Link
                      href="/auth/sign-up?role=STUDENT"
                      className="cw-btn-primary inline-flex h-12 items-center justify-center rounded-lg px-5 text-[16px]"
                    >
                      {t.ctaGuest1}
                    </Link>
                    <Link
                      href="/auth/sign-up?role=SCRIBE"
                      className="cw-btn-secondary inline-flex h-12 items-center justify-center rounded-lg px-5 text-[16px]"
                    >
                      {t.ctaGuest2}
                    </Link>
                  </>
                )}
                <a
                  href="https://youtu.be/9q7JlPYhtys?si=gCGWI77x0QHQMUos"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-lg border-2 border-[#0f1113] bg-[#ffcb47] px-5 text-[16px] font-bold text-[#0f1113] shadow-[2px_2px_0_#0f1113] transition-colors hover:bg-[#ffd86e] active:translate-x-[1px] active:translate-y-[1px] active:shadow-[1px_1px_0_#0f1113]"
                >
                  <PlayCircle className="h-5 w-5" aria-hidden="true" />
                  <span>{t.ctaDemo}</span>
                </a>
              </div>
            </div>
          </div>

          <HeroShowcase />
        </div>
      </section>

      {/* Subtle white trust strip */}
      <section className="w-full border-b border-border bg-white">
        <div
          className="cw-frame px-4 py-9 sm:px-6"
          style={{
            backgroundImage: "radial-gradient(#e5e7eb 1px, transparent 1px)",
            backgroundSize: "16px 16px",
          }}
        >
          <div className="flex flex-wrap items-center justify-center gap-x-10 gap-y-3 text-xs font-bold uppercase tracking-[0.12em] text-[#4b5563]">
            {t.trustStrip.map((label) => (
              <span key={label}>{label}</span>
            ))}
          </div>
        </div>
      </section>

      {/* Core architecture */}
      <section className="w-full border-b border-border bg-white">
        <div className="cw-frame">
          <div className="flex flex-col gap-4 px-4 pb-10 pt-14 sm:flex-row sm:items-end sm:justify-between sm:px-6 sm:pt-16">
            <div className="space-y-3">
              <div
                className="cw-section-tag"
                style={{ ["--tag-ink" as string]: "#0f2459" }}
              >
                <span className="cw-section-tag-inner">
                  <span className="inline-flex h-6 w-6 items-center justify-center rounded-[4px] bg-[#1875ee] text-white">
                    <ShieldCheck className="h-3.5 w-3.5" />
                  </span>
                  {t.archTag}
                </span>
              </div>
              <h2 className="font-display text-[clamp(26px,3vw,38px)] font-extrabold leading-[1.08] tracking-[-0.035em] text-foreground">
                {t.archTitle}
              </h2>
            </div>
            <p className="max-w-sm text-sm font-medium text-muted-foreground">
              {t.archDesc}
            </p>
          </div>

          <div className="cw-hairline-grid grid border-t border-border md:grid-cols-3">
            <div className="bg-white p-6 transition-colors hover:bg-[#fbfcfd] sm:p-8">
              <span className="sl-icon-tile h-10 w-10 bg-[#1875ee] text-white">
                <Lock className="h-5 w-5" />
              </span>
              <h3 className="mt-4 font-display text-lg font-bold tracking-[-0.02em] text-foreground">
                {t.arch1Title}
              </h3>
              <p className="mt-2 text-[14.5px] font-medium leading-relaxed text-muted-foreground">
                {t.arch1Body}
              </p>
            </div>

            <div className="bg-white p-6 transition-colors hover:bg-[#fbfcfd] sm:p-8">
              <span className="sl-icon-tile h-10 w-10 bg-[#12946a] text-white">
                <Users className="h-5 w-5" />
              </span>
              <h3 className="mt-4 font-display text-lg font-bold tracking-[-0.02em] text-foreground">
                {t.arch2Title}
              </h3>
              <p className="mt-2 text-[14.5px] font-medium leading-relaxed text-muted-foreground">
                {t.arch2Body}
              </p>
            </div>

            <div className="bg-white p-6 transition-colors hover:bg-[#fbfcfd] sm:p-8">
              <span className="sl-icon-tile h-10 w-10 bg-[#0f2459] text-white">
                <BookOpen className="h-5 w-5" />
              </span>
              <h3 className="mt-4 font-display text-lg font-bold tracking-[-0.02em] text-foreground">
                {t.arch3Title}
              </h3>
              <p className="mt-2 text-[14.5px] font-medium leading-relaxed text-muted-foreground">
                {t.arch3Body}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Public Modules */}
      <section className="w-full border-b border-border bg-white">
        <div className="cw-frame">
          <div className="px-4 pb-10 pt-14 sm:px-6 sm:pt-16">
            <p className="cw-eyebrow">{t.resEyebrow}</p>
            <h2 className="mt-2 font-display text-[clamp(26px,3vw,38px)] font-extrabold leading-[1.08] tracking-[-0.035em] text-foreground">
              {t.resTitle}
            </h2>
          </div>

          <div className="cw-hairline-grid grid border-t border-border md:grid-cols-2">
            <Link
              href="/policy"
              className="group bg-white p-6 transition-colors hover:bg-[#fbfcfd] sm:p-8"
            >
              <div className="flex items-start justify-between gap-4">
                <div
                  className="cw-section-tag"
                  style={{ ["--tag-ink" as string]: "#0f2459" }}
                >
                  <span className="cw-section-tag-inner">
                    <span className="inline-flex h-6 w-6 items-center justify-center rounded-[4px] bg-[#1875ee] text-white">
                      <BookOpen className="h-3.5 w-3.5" />
                    </span>
                    {t.policyTag}
                  </span>
                </div>
                <ArrowRight className="h-4 w-4 text-[#80838d] transition-transform group-hover:translate-x-1 group-hover:text-[#1875ee]" />
              </div>
              <h3 className="mt-5 font-display text-xl font-bold tracking-[-0.025em] text-foreground group-hover:text-[#1875ee]">
                {t.policyTitle}
              </h3>
              <p className="mt-2 text-sm font-medium leading-relaxed text-muted-foreground">
                {t.policyBody}
              </p>
            </Link>

            <Link
              href="/assistant"
              className="group bg-white p-6 transition-colors hover:bg-[#fbfcfd] sm:p-8"
            >
              <div className="flex items-start justify-between gap-4">
                <div
                  className="cw-section-tag"
                  style={{ ["--tag-ink" as string]: "#2c1d52" }}
                >
                  <span className="cw-section-tag-inner">
                    <span className="inline-flex h-6 w-6 items-center justify-center rounded-[4px] bg-[#7e5bdc] text-white">
                      <Sparkles className="h-3.5 w-3.5" />
                    </span>
                    {t.aiTag}
                  </span>
                </div>
                <ArrowRight className="h-4 w-4 text-[#80838d] transition-transform group-hover:translate-x-1 group-hover:text-[#7e5bdc]" />
              </div>
              <h3 className="mt-5 font-display text-xl font-bold tracking-[-0.025em] text-foreground group-hover:text-[#7e5bdc]">
                {t.aiTitle}
              </h3>
              <p className="mt-2 text-sm font-medium leading-relaxed text-muted-foreground">
                {t.aiBody}
              </p>
            </Link>

            <Link
              href="/heatmap"
              className="group bg-white p-6 transition-colors hover:bg-[#fbfcfd] sm:p-8"
            >
              <div className="flex items-start justify-between gap-4">
                <div
                  className="cw-section-tag"
                  style={{ ["--tag-ink" as string]: "#0b3527" }}
                >
                  <span className="cw-section-tag-inner">
                    <span className="inline-flex h-6 w-6 items-center justify-center rounded-[4px] bg-[#12946a] text-white">
                      <MapPin className="h-3.5 w-3.5" />
                    </span>
                    {t.mapTag}
                  </span>
                </div>
                <ArrowRight className="h-4 w-4 text-[#80838d] transition-transform group-hover:translate-x-1 group-hover:text-[#12946a]" />
              </div>
              <h3 className="mt-5 font-display text-xl font-bold tracking-[-0.025em] text-foreground group-hover:text-[#12946a]">
                {t.mapTitle}
              </h3>
              <p className="mt-2 text-sm font-medium leading-relaxed text-muted-foreground">
                {t.mapBody}
              </p>
            </Link>

            <Link
              href="/scribe"
              className="group bg-white p-6 transition-colors hover:bg-[#fbfcfd] sm:p-8"
            >
              <div className="flex items-start justify-between gap-4">
                <div
                  className="cw-section-tag"
                  style={{ ["--tag-ink" as string]: "#3c2b10" }}
                >
                  <span className="cw-section-tag-inner">
                    <span className="inline-flex h-6 w-6 items-center justify-center rounded-[4px] bg-[#e2a336] text-[#3c2b10]">
                      <Award className="h-3.5 w-3.5" />
                    </span>
                    {t.impactTag}
                  </span>
                </div>
                <ArrowRight className="h-4 w-4 text-[#80838d] transition-transform group-hover:translate-x-1 group-hover:text-[#b47b17]" />
              </div>
              <h3 className="mt-5 font-display text-xl font-bold tracking-[-0.025em] text-foreground group-hover:text-[#b47b17]">
                {t.impactTitle}
              </h3>
              <p className="mt-2 text-sm font-medium leading-relaxed text-muted-foreground">
                {t.impactBody}
              </p>
            </Link>
          </div>
        </div>
      </section>

      {/* #FFCB47 Trust Band */}
      <section className="w-full overflow-x-clip bg-white">
        <div
          className="cw-frame relative text-[#3c2b10]"
          style={{
            backgroundColor: "#ffcb47",
            backgroundImage:
              "linear-gradient(to right, rgba(60,43,16,0.10) 1px, transparent 1px), linear-gradient(to bottom, rgba(60,43,16,0.10) 1px, transparent 1px)",
            backgroundSize: "48px 48px",
          }}
        >
          <div className="grid items-center gap-8 px-4 py-14 sm:px-8 sm:py-16 md:grid-cols-[1.15fr_1fr]">
            <div className="space-y-5">
              <div
                className="cw-section-tag"
                style={{ ["--tag-ink" as string]: "#3c2b10" }}
              >
                <span className="cw-section-tag-inner">
                  <span className="inline-flex h-6 w-6 items-center justify-center rounded-[4px] bg-[#3c2b10] text-[#ffcb47]">
                    <ShieldCheck className="h-3.5 w-3.5" />
                  </span>
                  {t.safeTag}
                </span>
              </div>

              <h2 className="font-display text-[clamp(26px,3vw,36px)] font-extrabold leading-[1.08] tracking-[-0.035em] text-[#3c2b10]">
                {t.safeTitle}
              </h2>

              <p className="max-w-lg text-sm font-medium leading-relaxed text-[#3c2b10]/90">
                {t.safeDesc}
              </p>

              <div className="flex flex-wrap gap-3">
                <Link
                  href="/docs"
                  className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border-2 border-[#0f1113] bg-[#0f1113] px-4 text-sm font-bold text-white shadow-[2px_2px_0_#3c2b10] hover:bg-[#1c2024]"
                >
                  <MessageSquareText className="h-4 w-4" />
                  {t.readDocs}
                </Link>
                <Link
                  href="/privacy"
                  className="inline-flex h-10 items-center justify-center rounded-lg border-2 border-[#0f1113] bg-white px-4 text-sm font-bold text-[#0f1113] shadow-[2px_2px_0_#0f1113] hover:bg-[#fff6dc]"
                >
                  {t.privacyPolicy}
                </Link>
              </div>

              <div className="grid max-w-md grid-cols-2 gap-3 text-[#0f1113]">
                <div className="rounded-xl border-2 border-[#0f1113] bg-white p-3.5 shadow-[3px_3px_0_#0f1113]">
                  <p className="font-display text-xl font-extrabold">
                    {locale === "bn" ? "৬৪" : "64"}
                  </p>
                  <p className="text-[11px] font-semibold text-[#4b5563]">
                    {t.kpi1Sub}
                  </p>
                </div>
                <div className="rounded-xl border-2 border-[#0f1113] bg-white p-3.5 shadow-[3px_3px_0_#0f1113]">
                  <p className="font-display text-xl font-extrabold">
                    {t.kpi2Val}
                  </p>
                  <p className="text-[11px] font-semibold text-[#4b5563]">
                    {t.kpi2Sub}
                  </p>
                </div>
                <div className="rounded-xl border-2 border-[#0f1113] bg-white p-3.5 shadow-[3px_3px_0_#0f1113]">
                  <p className="font-display text-xl font-extrabold">
                    {t.kpi3Val}
                  </p>
                  <p className="text-[11px] font-semibold text-[#4b5563]">
                    {t.kpi3Sub}
                  </p>
                </div>
                <div className="rounded-xl border-2 border-[#0f1113] bg-white p-3.5 shadow-[3px_3px_0_#0f1113]">
                  <p className="font-display text-xl font-extrabold">
                    {locale === "bn" ? "২০২৫" : "2025"}
                  </p>
                  <p className="text-[11px] font-semibold text-[#4b5563]">
                    {t.kpi4Sub}
                  </p>
                </div>
              </div>
            </div>

            <div className="sl-card space-y-3.5 p-5 sm:p-6">
              <div className="flex items-center gap-2.5 border-b-2 border-[#0f1113]/10 pb-3">
                <span className="sl-icon-tile h-8 w-8 bg-[#12946a] text-white">
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <p className="font-display text-sm font-extrabold text-[#0f1113]">
                    {t.cardTitle}
                  </p>
                  <p className="text-[11px] font-medium text-muted-foreground">
                    {t.cardSub}
                  </p>
                </div>
              </div>

              <ul className="space-y-2.5 text-sm font-medium text-[#1c2024]">
                <li className="flex items-start gap-2.5">
                  <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md border border-[#0f1113] bg-[#dbeafe] text-[#0f2459]">
                    <Lock className="h-3 w-3" aria-hidden="true" />
                  </span>
                  <span>
                    <strong className="font-bold">{t.p1Title}</strong> —{" "}
                    {t.p1Body}
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md border border-[#0f1113] bg-[#d1fae5] text-[#0b3527]">
                    <MapPin className="h-3 w-3" aria-hidden="true" />
                  </span>
                  <span>
                    <strong className="font-bold">{t.p2Title}</strong> —{" "}
                    {t.p2Body}
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md border border-[#0f1113] bg-[#ede9fe] text-[#2c1d52]">
                    <Sparkles className="h-3 w-3" aria-hidden="true" />
                  </span>
                  <span>
                    <strong className="font-bold">{t.p3Title}</strong> —{" "}
                    {t.p3Body}
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md border border-[#0f1113] bg-[#fef3c7] text-[#3c2b10]">
                    <BookOpen className="h-3 w-3" aria-hidden="true" />
                  </span>
                  <span>
                    <strong className="font-bold">{t.p4Title}</strong> —{" "}
                    {t.p4Body}
                  </span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
