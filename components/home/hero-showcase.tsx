"use client";

import * as React from "react";
import Link from "next/link";
import {
  Award,
  BookOpen,
  CheckCircle2,
  MapPin,
  MessageSquareText,
  Sparkles,
  Users,
} from "lucide-react";

type TabKey = "plan" | "assistant" | "heatmap" | "impact";

const TABS: { key: TabKey; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { key: "plan", label: "Exam Plan", icon: MessageSquareText },
  { key: "assistant", label: "Assistant", icon: Sparkles },
  { key: "heatmap", label: "Heatmap", icon: MapPin },
  { key: "impact", label: "Impact", icon: Award },
];

export function HeroShowcase() {
  const [active, setActive] = React.useState<TabKey>("plan");

  return (
    <div className="relative mt-12">
      {/* Tilted hard-shadow sticker badges matching Chatwoot's top-right tour corner */}
      <div className="pointer-events-none absolute -top-7 right-4 z-20 hidden items-center gap-3 sm:flex">
        <span
          className="cw-sticker inline-flex items-center gap-2 rounded-md bg-white px-3 py-1.5 text-left text-[11px] leading-tight text-[#0f1113]"
          style={{ ["--sticker-rot" as string]: "-3deg" }}
        >
          <span className="inline-flex h-6 w-6 items-center justify-center rounded-sm bg-[#0f1113] text-white">
            <Users className="h-3.5 w-3.5" />
          </span>
          <span>
            <span className="block font-bold uppercase tracking-wider text-[#6e7279] text-[9px]">
              SDG 10
            </span>
            <span className="font-bold text-[#0f1113]">Target 10.2</span>
          </span>
        </span>

        <span
          className="cw-sticker inline-flex items-center gap-2 rounded-md bg-white px-3 py-1.5 text-left text-[11px] leading-tight text-[#0f1113]"
          style={{ ["--sticker-rot" as string]: "2.5deg" }}
        >
          <span className="inline-flex h-6 w-6 items-center justify-center rounded-sm bg-[#12946a] text-white">
            <MapPin className="h-3.5 w-3.5" />
          </span>
          <span>
            <span className="block font-bold uppercase tracking-wider text-[#6e7279] text-[9px]">
              Coverage
            </span>
            <span className="font-bold text-[#0f1113]">64 Districts</span>
          </span>
        </span>
      </div>

      {/* Crisp white rounded tour card */}
      <div className="overflow-hidden rounded-t-xl border border-[#e4e5e9] border-b-0 bg-white p-2.5 pb-0 shadow-[0_24px_60px_-28px_rgba(15,36,89,0.28)] sm:p-3 sm:pb-0">
        {/* 4-tab hairline bar */}
        <div
          className="grid grid-cols-2 border-b border-[#e6e8eb] sm:grid-cols-4"
          role="tablist"
          aria-label="Product preview"
        >
          {TABS.map(({ key, label, icon: Icon }) => {
            const isActive = active === key;
            return (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActive(key)}
                className={`relative flex items-center gap-2.5 px-4 py-3 text-left text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-white text-[#1c2024]"
                    : "bg-[#fcfcfd] text-[#80838d] hover:bg-[#f6f6f8] hover:text-[#1c2024]"
                }`}
              >
                <span
                  className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md border ${
                    isActive
                      ? "border-[#1875ee]/20 bg-[#1875ee] text-white"
                      : "border-[#e6e8eb] bg-white text-[#80838d]"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                </span>
                <span className="truncate">{label}</span>
                {isActive && (
                  <span
                    className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#1875ee]"
                    aria-hidden="true"
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Preview viewport */}
        <div className="min-h-[240px] bg-white p-5 sm:p-6">
          {active === "plan" && (
            <div className="grid gap-5 md:grid-cols-[200px_1fr_240px]">
              <div className="space-y-2 border-r border-[#ededf0] pr-4 text-xs">
                <p className="cw-eyebrow">Student Workspace</p>
                <div className="rounded-md bg-[#f4f4f6] px-2.5 py-2 font-semibold text-[#1c2024]">
                  HSC 2027 · Dhaka
                </div>
                <div className="px-2.5 py-1.5 text-[#60646c]">Primary slot</div>
                <div className="px-2.5 py-1.5 text-[#60646c]">Backup slot</div>
                <div className="px-2.5 py-1.5 text-[#60646c]">Timeline (6/8)</div>
              </div>
              <div className="space-y-3 text-sm">
                <div className="flex items-center justify-between border-b border-[#ededf0] pb-2.5">
                  <span className="font-semibold text-[#1c2024]">
                    Private Coordination Thread
                  </span>
                  <span className="rounded-full bg-[#e6f7f1] px-2.5 py-0.5 text-xs font-medium text-[#0b3527]">
                    Confirmed
                  </span>
                </div>
                <div className="max-w-sm rounded-lg border border-[#ededf0] bg-[#f9f9fb] px-3.5 py-2.5 text-[13px] text-[#1c2024]">
                  Hi, I accepted your Primary slot invitation for Physics Paper
                  I. Ready to review the board checklist.
                </div>
                <div className="ml-auto max-w-sm rounded-lg bg-[#1875ee] px-3.5 py-2.5 text-[13px] text-white">
                  Thank you! Contact reveal is now enabled for our confirmed
                  pair.
                </div>
              </div>
              <div className="space-y-3 rounded-lg border border-[#ededf0] bg-[#fcfcfd] p-4 text-xs">
                <p className="font-semibold text-[#1c2024]">Pair Details</p>
                <div className="flex justify-between">
                  <span className="text-[#60646c]">Ceiling check</span>
                  <span className="font-medium text-[#12946a]">Within limit</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#60646c]">Authority status</span>
                  <span className="font-medium text-[#1c2024]">
                    Student-reported
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#60646c]">Contact reveal</span>
                  <span className="font-medium text-[#1875ee]">Unlocked</span>
                </div>
                <Link
                  href="/student"
                  className="cw-btn-primary mt-2 inline-flex h-8 w-full items-center justify-center rounded-md text-xs"
                >
                  Open Student Workspace
                </Link>
              </div>
            </div>
          )}

          {active === "assistant" && (
            <div className="grid gap-5 md:grid-cols-2">
              <div className="space-y-3">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#f3effc] px-2.5 py-1 text-xs font-semibold text-[#2c1d52]">
                  <Sparkles className="h-3.5 w-3.5 text-[#7e5bdc]" />
                  DeepSeek · Grounded &amp; Scoped
                </span>
                <h3 className="font-display text-xl font-bold tracking-[-0.02em] text-[#1c2024]">
                  Bilingual policy &amp; platform guidance
                </h3>
                <p className="text-sm text-[#60646c]">
                  Blocks emails, phone numbers, and NID-length IDs before any
                  model call. Rejects unapproved section references and invented
                  numbers in both English and Bangla.
                </p>
                <Link
                  href="/assistant"
                  className="cw-btn-primary inline-flex h-9 items-center justify-center rounded-md px-4 text-xs"
                >
                  Try the Assistant
                </Link>
              </div>
              <div className="space-y-2.5 rounded-lg border border-[#ededf0] bg-[#fcfcfd] p-4 text-xs">
                <div className="rounded-md border border-[#ededf0] bg-white p-3 text-[#1c2024]">
                  এইচএসসি পরীক্ষায় শ্রুতিলেখকের সর্বোচ্চ যোগ্যতা কত?
                </div>
                <div className="rounded-md bg-[#2c1d52] p-3 text-white">
                  অনুমোদিত তথ্য অনুযায়ী, এইচএসসি পরীক্ষার্থীদের জন্য শ্রুতিলেখকের
                  সর্বোচ্চ শিক্ষাগত যোগ্যতা দশম শ্রেণি।
                </div>
                <p className="flex items-center gap-1.5 text-[11px] text-[#60646c]">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#12946a]" />
                  Verified exact section &amp; number guard active
                </p>
              </div>
            </div>
          )}

          {active === "heatmap" && (
            <div className="grid gap-5 md:grid-cols-[1.2fr_1fr]">
              <div className="space-y-3">
                <p className="cw-eyebrow">14-Day Aggregate Snapshot</p>
                <div className="grid grid-cols-4 gap-2 text-center text-[11px] font-medium">
                  {[
                    ["Dhaka", "bg-amber-100 text-amber-950 border-amber-200"],
                    ["Chattogram", "bg-teal-100 text-teal-950 border-teal-200"],
                    ["Sylhet", "bg-emerald-100 text-emerald-950 border-emerald-200"],
                    ["Khulna", "bg-slate-100 text-slate-700 border-slate-200"],
                    ["Rajshahi", "bg-amber-100 text-amber-950 border-amber-200"],
                    ["Barishal", "bg-slate-100 text-slate-700 border-slate-200"],
                    ["Rangpur", "bg-teal-100 text-teal-950 border-teal-200"],
                    ["Mymensingh", "bg-slate-100 text-slate-700 border-slate-200"],
                  ].map(([name, cls]) => (
                    <div
                      key={name}
                      className={`rounded-md border px-2 py-3 ${cls}`}
                    >
                      {name}
                    </div>
                  ))}
                </div>
              </div>
              <div className="space-y-3">
                <h3 className="font-display text-lg font-bold text-[#1c2024]">
                  Privacy-suppressed district bands
                </h3>
                <p className="text-sm text-[#60646c]">
                  Inspect demand and supply bands across all 64 districts with
                  full keyboard and screen-reader table support. Suppressed
                  never implies zero scribes.
                </p>
                <Link
                  href="/heatmap"
                  className="cw-btn-secondary inline-flex h-9 items-center justify-center rounded-md px-4 text-xs"
                >
                  Open 64-District Heatmap
                </Link>
              </div>
            </div>
          )}

          {active === "impact" && (
            <div className="grid gap-5 md:grid-cols-2">
              <div className="space-y-3">
                <h3 className="font-display text-xl font-bold tracking-[-0.02em] text-[#1c2024]">
                  Celebrate volunteer scribes privately
                </h3>
                <p className="text-sm text-[#60646c]">
                  Shareable English &amp; Bangla PNG impact cards powered by{" "}
                  <code>public.my_impact()</code>—no public leaderboard, no
                  student names, dates, or identifiers.
                </p>
                <Link
                  href="/scribe"
                  className="cw-btn-secondary inline-flex h-9 items-center justify-center rounded-md px-4 text-xs"
                >
                  Open Scribe Portal
                </Link>
              </div>
              <div className="rounded-lg border-2 border-[#1875ee]/30 bg-gradient-to-b from-white to-[#f9f9fb] p-5 text-center">
                <p className="text-xs font-bold text-[#1875ee]">ShrutiLekhok</p>
                <p className="mt-1 text-4xl font-bold text-[#1c2024]">12</p>
                <p className="text-xs font-medium text-[#60646c]">
                  Students Supported
                </p>
                <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-[#e8f2fe] px-2.5 py-0.5 text-xs font-semibold text-[#1875ee]">
                  <BookOpen className="h-3 w-3" />
                  Voice Champion
                </span>
                <p className="mt-2 text-[11px] text-[#6e7279]">
                  Based on student reports
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
