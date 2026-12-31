"use client";

import * as React from "react";
import Link from "next/link";
import { HeroBangladeshMap } from "@/components/home/hero-bangladesh-map";
import { useLocale } from "@/lib/i18n/locale-context";
import {
  Award,
  BookOpen,
  MapPin,
  MessageSquareText,
  Sparkles,
  Users,
} from "lucide-react";

type TabKey = "plan" | "assistant" | "heatmap" | "impact";

const TABS: {
  key: TabKey;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { key: "plan", label: "Exam Plan", icon: MessageSquareText },
  { key: "assistant", label: "Assistant", icon: Sparkles },
  { key: "heatmap", label: "Heatmap", icon: MapPin },
  { key: "impact", label: "Impact", icon: Award },
];

export function HeroShowcase() {
  const [active, setActive] = React.useState<TabKey>("plan");
  const { locale } = useLocale();
  const tabLabels: Record<TabKey, string> =
    locale === "bn"
      ? {
          plan: "পরীক্ষার প্ল্যান",
          assistant: "সহায়ক",
          heatmap: "মানচিত্র",
          impact: "অবদান",
        }
      : {
          plan: "Exam Plan",
          assistant: "Assistant",
          heatmap: "Heatmap",
          impact: "Impact",
        };

  return (
    <div className="relative z-[4] mx-4 sm:mx-6">
      {/* Tilted hard-shadow sticker badges matching Chatwoot's -top-10 end-5 gap-8 */}
      <div className="pointer-events-none absolute -top-10 right-5 z-[6] hidden items-center gap-8 sm:flex">
        <span
          className="cw-sticker inline-flex items-center gap-2.5 rounded-md bg-white py-1.5 pl-1.5 pr-3 text-left text-[11px] leading-tight text-[#0f1113]"
          style={{ ["--sticker-rot" as string]: "-3deg" }}
        >
          <span className="inline-flex h-[26px] w-[26px] items-center justify-center rounded-sm bg-[#0f1113] text-white">
            <Users className="h-3.5 w-3.5" />
          </span>
          <span>
            <span className="block text-[9px] font-bold uppercase tracking-wider text-[#6e7279]">
              SDG 10
            </span>
            <span className="text-[12px] font-bold text-[#0f1113]">
              Target 10.2
            </span>
          </span>
        </span>

        <span
          className="cw-sticker inline-flex items-center gap-2.5 rounded-md bg-white py-1.5 pl-1.5 pr-3 text-left text-[11px] leading-tight text-[#0f1113]"
          style={{ ["--sticker-rot" as string]: "2.5deg" }}
        >
          <span className="inline-flex h-[26px] w-[26px] items-center justify-center rounded-sm bg-[#12946a] text-white">
            <MapPin className="h-3.5 w-3.5" />
          </span>
          <span>
            <span className="block text-[9px] font-bold uppercase tracking-wider text-[#6e7279]">
              Coverage
            </span>
            <span className="text-[12px] font-bold text-[#0f1113]">
              64 Districts
            </span>
          </span>
        </span>
      </div>

      {/* Closed 4-sided rounded white tour frame matching the static floating card style */}
      <div className="flex flex-col gap-3 rounded-2xl border-2 border-[#0f1113] bg-white p-3 shadow-[4px_4px_0_#0f1113]">
        <div className="flex flex-col gap-1 px-1 pt-0.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#6e7279] sm:flex-row sm:items-center sm:justify-between">
          <span>
            {locale === "bn" ? "নমুনা প্রিভিউ" : "Interactive sample preview"}
          </span>
          <span className="font-medium normal-case tracking-normal">
            {locale === "bn"
              ? "কাল্পনিক নমুনা তথ্য — আপনার অ্যাকাউন্ট থেকে নয়"
              : "Fictional sample data — not from your account"}
          </span>
        </div>
        {/* Segmented floating tile tablist */}
        <div
          className="relative z-[2] grid grid-cols-2 gap-2 sm:grid-cols-4"
          role="tablist"
          aria-label="Product preview"
        >
          {TABS.map(({ key, icon: Icon }) => {
            const isActive = active === key;
            return (
              <button
                key={key}
                id={`showcase-tab-${key}`}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-controls={`showcase-panel-${key}`}
                onClick={() => setActive(key)}
                className={`flex h-12 items-center gap-2.5 rounded-xl border-2 px-3.5 text-left text-sm font-bold transition-colors ${
                  isActive
                    ? "border-[#0f1113] bg-[#dbeafe] text-[#0f2459] shadow-[2px_2px_0_#0f1113]"
                    : "border-[#0f1113]/25 bg-[#fafbfe] text-[#4b5563] hover:border-[#0f1113] hover:bg-white hover:text-[#0f1113]"
                }`}
              >
                <span
                  className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md border-[1.5px] border-[#0f1113] ${
                    isActive
                      ? "bg-[#1875ee] text-white"
                      : "bg-white text-[#0f1113]"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                </span>
                <span className="truncate">{tabLabels[key]}</span>
              </button>
            );
          })}
        </div>

        {/* Substantial workspace viewport */}
        <div
          id={`showcase-panel-${active}`}
          role="tabpanel"
          aria-labelledby={`showcase-tab-${active}`}
          className="min-h-[380px] rounded-xl border-2 border-[#0f1113] bg-[#fafbfe] p-5 shadow-[2px_2px_0_#0f1113] sm:min-h-[420px] sm:p-6"
        >
          {active === "plan" && (
            <div className="grid h-full gap-6 md:grid-cols-[210px_1fr_250px]">
              <div className="space-y-2 border-b border-[#ededf0] pb-4 text-xs md:border-b-0 md:border-r md:pb-0 md:pr-5">
                <p className="cw-eyebrow">
                  {locale === "bn" ? "শিক্ষার্থীর প্যানেল" : "Student Workspace"}
                </p>
                <div className="rounded-md bg-[#f4f4f6] px-3 py-2 font-semibold text-[#1c2024]">
                  {locale === "bn" ? "এইচএসসি ২০২৭ · ঢাকা" : "HSC 2027 · Dhaka"}
                </div>
                <div className="px-3 py-1.5 text-[#60646c]">
                  {locale === "bn" ? "প্রাথমিক শ্রুতিলেখক" : "Primary slot"}
                </div>
                <div className="px-3 py-1.5 text-[#60646c]">
                  {locale === "bn" ? "বিকল্প শ্রুতিলেখক" : "Backup slot"}
                </div>
                <div className="px-3 py-1.5 text-[#60646c]">
                  {locale === "bn" ? "চুক্তির ধাপ (৪ / ৬)" : "Agreement (4 / 6)"}
                </div>
              </div>

              <div className="flex flex-col justify-between space-y-4 text-sm">
                <div className="space-y-3">
                  <div className="flex items-center justify-between border-b border-[#ededf0] pb-3">
                    <div>
                      <p className="font-semibold text-[#1c2024]">
                        {locale === "bn"
                          ? "ব্যক্তিগত সমন্বয় বার্তা"
                          : "Private Coordination Thread"}
                      </p>
                      <p className="text-xs text-[#60646c]">
                        {locale === "bn"
                          ? "কেবল দুইজন অংশগ্রহণকারীর জন্য সুরক্ষিত"
                          : "Private to your confirmed pair"}
                      </p>
                    </div>
                    <span className="rounded-full border border-[#0f1113] bg-[#d1fae5] px-2.5 py-0.5 text-xs font-bold text-[#0b3527]">
                      {locale === "bn" ? "নিশ্চিত" : "Confirmed"}
                    </span>
                  </div>
                  <div className="max-w-md rounded-xl border-2 border-[#0f1113] bg-white px-4 py-3 text-[13.5px] font-medium leading-relaxed text-[#0f1113] shadow-[2px_2px_0_#0f1113]">
                    {locale === "bn"
                      ? "হ্যালো, আমি পদার্থবিজ্ঞান প্রথম পত্রের প্রাথমিক আমন্ত্রণ গ্রহণ করেছি। সময়সূচি ও পরীক্ষার হলের প্রস্তুতি নিয়ে কথা বলার জন্য প্রস্তুত।"
                      : "Hi, I accepted your Primary slot invitation for Physics Paper I. Ready to review the board checklist and exam hall timing."}
                  </div>
                  <div className="ml-auto max-w-md rounded-xl border-2 border-[#0f1113] bg-[#1875ee] px-4 py-3 text-[13.5px] font-medium leading-relaxed text-white shadow-[2px_2px_0_#0f1113]">
                    {locale === "bn"
                      ? "ধন্যবাদ! আমাদের উভয়ের সম্মতিতে এখন যোগাযোগের নম্বর খোলা হয়েছে। চলুন অফিশিয়াল ফরম জমার প্রস্তুতি নিই।"
                      : "Thank you! Contact reveal is now unlocked for our confirmed pair. Let's coordinate the official form submission."}
                  </div>
                  <div className="max-w-md rounded-xl border-2 border-[#0f1113] bg-white px-4 py-3 text-[13.5px] font-medium leading-relaxed text-[#0f1113] shadow-[2px_2px_0_#0f1113]">
                    {locale === "bn"
                      ? "খুব ভালো — প্রথম পরীক্ষার অন্তত ৭ দিন আগে আবেদন জমা দেওয়ার চেষ্টা করুন।"
                      : "Sounds good — remember to target submission at least 7 days before the first exam session."}
                  </div>
                </div>

                <div className="rounded-lg border border-[#0f1113]/20 bg-[#f4f6fa] px-3 py-2 text-xs font-medium text-[#4b5563]">
                  {locale === "bn"
                    ? "প্রদর্শনমূলক নমুনা তথ্য · আসল যোগাযোগ নম্বর নয়"
                    : "Illustrative demo data shown · Real numbers stay private"}
                </div>
              </div>

              <div className="flex flex-col justify-between space-y-4 rounded-xl border-2 border-[#0f1113] bg-white p-4 text-xs shadow-[3px_3px_0_#0f1113]">
                <div className="space-y-3">
                  <p className="font-bold text-[#0f1113]">
                    {locale === "bn" ? "জোড়ার তথ্য" : "Pair Details"}
                  </p>
                  <div className="flex justify-between">
                    <span className="text-[#4b5563]">
                      {locale === "bn" ? "যোগ্যতা যাচাই" : "Ceiling check"}
                    </span>
                    <span className="font-bold text-[#12946a]">
                      {locale === "bn" ? "সীমার মধ্যে" : "Within limit"}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#4b5563]">
                      {locale === "bn" ? "ডাবল-বুকিং" : "Double-booking"}
                    </span>
                    <span className="font-bold text-[#12946a]">
                      {locale === "bn" ? "সুরক্ষিত" : "Prevented"}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#4b5563]">
                      {locale === "bn" ? "কর্তৃপক্ষের অবস্থা" : "Authority status"}
                    </span>
                    <span className="font-bold text-[#0f1113]">
                      {locale === "bn" ? "শিক্ষার্থী-প্রদত্ত" : "Student-reported"}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#4b5563]">
                      {locale === "bn" ? "যোগাযোগের নম্বর" : "Contact reveal"}
                    </span>
                    <span className="font-bold text-[#1875ee]">
                      {locale === "bn" ? "উন্মুক্ত" : "Unlocked"}
                    </span>
                  </div>
                </div>
                <Link
                  href="/student"
                  className="cw-btn-primary inline-flex h-9 w-full items-center justify-center rounded-lg text-xs"
                >
                  {locale === "bn"
                    ? "শিক্ষার্থী প্যানেল খুলুন"
                    : "Open Student Workspace"}
                </Link>
              </div>
            </div>
          )}

          {active === "assistant" && (
            <div className="grid h-full items-center gap-6 md:grid-cols-2">
              <div className="space-y-4">
                <h3 className="font-display text-2xl font-extrabold tracking-[-0.025em] text-[#0f1113]">
                  {locale === "bn"
                    ? "দ্বিভাষিক নীতিমালা ও সহায়তা"
                    : "Bilingual policy & platform guidance"}
                </h3>
                <p className="text-sm font-medium leading-relaxed text-[#4b5563]">
                  {locale === "bn"
                    ? "বাংলা বা ইংরেজিতে শ্রুতিলেখকের যোগ্যতা, অতিরিক্ত সময় এবং আপনার ধাপ সম্পর্কে জানুন—ব্যক্তিগত তথ্য স্বয়ংক্রিয়ভাবে সুরক্ষিত থাকে।"
                    : "Ask in English or Bangla about scribe eligibility, extra exam time, and your coordination steps—personal phone numbers and IDs stay protected automatically."}
                </p>
                <Link
                  href="/assistant"
                  className="cw-btn-primary inline-flex h-10 items-center justify-center rounded-lg px-4 text-sm"
                >
                  {locale === "bn" ? "সহায়ক ব্যবহার করুন" : "Try the Assistant"}
                </Link>
              </div>
              <div className="space-y-3 rounded-xl border-2 border-[#0f1113] bg-white p-5 text-sm shadow-[3px_3px_0_#0f1113]">
                <div className="rounded-xl border-2 border-[#0f1113] bg-[#fafbfe] p-3.5 font-semibold text-[#0f1113]">
                  এইচএসসি পরীক্ষায় শ্রুতিলেখকের সর্বোচ্চ যোগ্যতা কত?
                </div>
                <div className="rounded-xl border-2 border-[#0f1113] bg-[#2c1d52] p-3.5 font-medium text-white shadow-[2px_2px_0_#0f1113]">
                  অনুমোদিত তথ্য অনুযায়ী, এইচএসসি পরীক্ষার্থীদের জন্য শ্রুতিলেখকের
                  সর্বোচ্চ শিক্ষাগত যোগ্যতা দশম শ্রেণি।
                </div>
              </div>
            </div>
          )}

          {active === "heatmap" && (
            <div className="grid h-full items-center gap-6 md:grid-cols-[1.1fr_1fr]">
              <HeroBangladeshMap />
              <div className="space-y-4">
                <h3 className="font-display text-xl font-extrabold text-[#0f1113]">
                  {locale === "bn"
                    ? "গোপনীয়তা-সুরক্ষিত জেলাভিত্তিক চিত্র"
                    : "Privacy-suppressed district bands"}
                </h3>
                <p className="text-sm font-medium leading-relaxed text-[#4b5563]">
                  {locale === "bn"
                    ? "সারা বাংলাদেশের ৬৪ জেলার চাহিদা ও শ্রুতিলেখক উপলব্ধতার চিত্র দেখুন। লুকানো মানে কখনোই শূন্য শ্রুতিলেখক নয়।"
                    : "Explore 64-district demand and supply balance across Bangladesh. Small counts stay protected automatically—suppressed never implies zero scribes."}
                </p>
                <Link
                  href="/heatmap"
                  className="cw-btn-primary inline-flex h-10 items-center justify-center rounded-lg px-4 text-sm"
                >
                  {locale === "bn"
                    ? "৬৪ জেলার মানচিত্র খুলুন"
                    : "Open 64-District Heatmap"}
                </Link>
              </div>
            </div>
          )}

          {active === "impact" && (
            <div className="grid h-full items-center gap-6 md:grid-cols-2">
              <div className="space-y-4">
                <h3 className="font-display text-2xl font-bold tracking-[-0.025em] text-[#1c2024]">
                  {locale === "bn"
                    ? "স্বেচ্ছাসেবকদের অবদান সম্মানিত করুন"
                    : "Celebrate volunteer scribes privately"}
                </h3>
                <p className="text-sm font-medium leading-relaxed text-[#4b5563]">
                  {locale === "bn"
                    ? "সম্পন্ন পরীক্ষার ভিত্তিতে শেয়ারযোগ্য বাংলা ও ইংরেজি ইমপ্যাক্ট কার্ড—কোনো পাবলিক তালিকা বা শিক্ষার্থীর পরিচয় নয়।"
                    : "Shareable English & Bangla PNG impact cards verified from completed examination sessions—no public leaderboard, no student names, dates, or identifiers."}
                </p>
                <Link
                  href="/scribe"
                  className="cw-btn-secondary inline-flex h-10 items-center justify-center rounded-lg px-4 text-sm"
                >
                  {locale === "bn" ? "শ্রুতিলেখক পোর্টাল খুলুন" : "Open Scribe Portal"}
                </Link>
              </div>
              <div className="rounded-2xl border-2 border-[#0f1113] bg-white p-8 text-center shadow-[4px_4px_0_#0f1113]">
                <p className="text-xs font-extrabold uppercase tracking-wider text-[#1875ee]">
                  {locale === "bn" ? "শ্রুতিলেখক" : "ShrutiLekhok"}
                </p>
                <p className="mt-2 font-display text-5xl font-extrabold text-[#0f1113]">
                  {locale === "bn" ? "১২" : "12"}
                </p>
                <p className="mt-1 text-sm font-semibold text-[#4b5563]">
                  {locale === "bn" ? "সহায়তা পাওয়া শিক্ষার্থী" : "Students Supported"}
                </p>
                <span className="mt-3 inline-flex items-center gap-1.5 rounded-full border-2 border-[#0f1113] bg-[#fef3c7] px-3 py-1 text-xs font-bold text-[#3c2b10] shadow-[2px_2px_0_#0f1113]">
                  <BookOpen className="h-3.5 w-3.5" />
                  {locale === "bn" ? "ভয়েস চ্যাম্পিয়ন" : "Voice Champion"}
                </span>
                <p className="mt-3 text-xs font-medium text-[#6e7279]">
                  {locale === "bn"
                    ? "শিক্ষার্থীদের প্রতিবেদনের ভিত্তিতে"
                    : "Based on student reports"}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
