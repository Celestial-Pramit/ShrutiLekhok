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

      {/* Closed 4-sided rounded white tour frame matching Chatwoot's exact card */}
      <div className="flex flex-col gap-3 rounded-lg bg-white p-3 shadow-[inset_0_0_0_1px_#E4E5E9,0_12px_36px_-18px_rgba(15,36,89,0.16)]">
        <div className="flex flex-col gap-1 px-1 pt-0.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#6e7279] sm:flex-row sm:items-center sm:justify-between">
          <span>Interactive sample preview</span>
          <span className="font-medium normal-case tracking-normal">
            Fictional sample data — not from your account
          </span>
        </div>
        {/* Segmented 1px-gapped tile tablist */}
        <div
          className="relative z-[2] grid grid-cols-2 gap-px overflow-hidden rounded-md bg-[#E6E8EB] shadow-[0_0_0_1px_#E6E8EB] sm:grid-cols-4"
          role="tablist"
          aria-label="Product preview"
        >
          {TABS.map(({ key, label, icon: Icon }) => {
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
                className={`flex h-14 items-center gap-2.5 px-4 text-left text-sm font-medium transition-colors ${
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
              </button>
            );
          })}
        </div>

        {/* Substantial workspace viewport */}
        <div
          id={`showcase-panel-${active}`}
          role="tabpanel"
          aria-labelledby={`showcase-tab-${active}`}
          className="min-h-[380px] rounded-md border border-[#ededf0] bg-white p-5 sm:min-h-[430px] sm:p-7"
        >
          {active === "plan" && (
            <div className="grid h-full gap-6 md:grid-cols-[210px_1fr_250px]">
              <div className="space-y-2 border-b border-[#ededf0] pb-4 text-xs md:border-b-0 md:border-r md:pb-0 md:pr-5">
                <p className="cw-eyebrow">Student Workspace</p>
                <div className="rounded-md bg-[#f4f4f6] px-3 py-2 font-semibold text-[#1c2024]">
                  HSC 2027 · Dhaka
                </div>
                <div className="px-3 py-1.5 text-[#60646c]">Primary slot</div>
                <div className="px-3 py-1.5 text-[#60646c]">Backup slot</div>
                <div className="px-3 py-1.5 text-[#60646c]">
                  Timeline (6 / 8)
                </div>
                <div className="mt-4 border-t border-[#ededf0] pt-3 text-[11px] text-[#6e7279]">
                  <p className="font-medium text-[#1c2024]">Policy Version</p>
                  <p className="mt-0.5">bd-2025-12-10-v2</p>
                </div>
              </div>

              <div className="flex flex-col justify-between space-y-4 text-sm">
                <div className="space-y-3">
                  <div className="flex items-center justify-between border-b border-[#ededf0] pb-3">
                    <div>
                      <p className="font-semibold text-[#1c2024]">
                        Private Coordination Thread
                      </p>
                      <p className="text-xs text-[#60646c]">
                        Pair-scoped · RLS protected
                      </p>
                    </div>
                    <span className="rounded-full bg-[#e6f7f1] px-2.5 py-0.5 text-xs font-medium text-[#0b3527]">
                      Confirmed
                    </span>
                  </div>
                  <div className="max-w-md rounded-lg border border-[#ededf0] bg-[#f9f9fb] px-4 py-3 text-[13.5px] leading-relaxed text-[#1c2024]">
                    Hi, I accepted your Primary slot invitation for Physics
                    Paper I. Ready to review the board checklist and exam hall
                    timing.
                  </div>
                  <div className="ml-auto max-w-md rounded-lg bg-[#1875ee] px-4 py-3 text-[13.5px] leading-relaxed text-white">
                    Thank you! Contact reveal is now unlocked for our confirmed
                    pair. Let&apos;s coordinate the official form submission.
                  </div>
                  <div className="max-w-md rounded-lg border border-[#ededf0] bg-[#f9f9fb] px-4 py-3 text-[13.5px] leading-relaxed text-[#1c2024]">
                    Sounds good — remember to target submission at least 7 days
                    before the first exam session.
                  </div>
                </div>

                <div className="rounded-md border border-[#ededf0] bg-[#fcfcfd] px-3 py-2 text-xs text-[#6e7279]">
                  Synthetic demo data shown · Real WhatsApp links blocked for
                  test numbers
                </div>
              </div>

              <div className="flex flex-col justify-between space-y-4 rounded-lg border border-[#ededf0] bg-[#fcfcfd] p-4 text-xs">
                <div className="space-y-3">
                  <p className="font-semibold text-[#1c2024]">Pair Details</p>
                  <div className="flex justify-between">
                    <span className="text-[#60646c]">Ceiling check</span>
                    <span className="font-medium text-[#12946a]">
                      Within limit
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#60646c]">Double-booking</span>
                    <span className="font-medium text-[#12946a]">
                      Prevented
                    </span>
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
                </div>
                <Link
                  href="/student"
                  className="cw-btn-primary inline-flex h-9 w-full items-center justify-center rounded-md text-xs"
                >
                  Open Student Workspace
                </Link>
              </div>
            </div>
          )}

          {active === "assistant" && (
            <div className="grid h-full items-center gap-6 md:grid-cols-2">
              <div className="space-y-4">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#f3effc] px-3 py-1 text-xs font-semibold text-[#2c1d52]">
                  <Sparkles className="h-3.5 w-3.5 text-[#7e5bdc]" />
                  DeepSeek · Grounded &amp; Scoped
                </span>
                <h3 className="font-display text-2xl font-bold tracking-[-0.025em] text-[#1c2024]">
                  Bilingual policy &amp; platform guidance
                </h3>
                <p className="text-sm leading-relaxed text-[#60646c]">
                  Blocks emails, phone numbers, and NID-length IDs before any
                  model call. Rejects unapproved section references and invented
                  numbers in both English and Bangla.
                </p>
                <Link
                  href="/assistant"
                  className="cw-btn-primary inline-flex h-10 items-center justify-center rounded-md px-4 text-sm"
                >
                  Try the Assistant
                </Link>
              </div>
              <div className="space-y-3 rounded-lg border border-[#ededf0] bg-[#fcfcfd] p-5 text-sm">
                <div className="rounded-md border border-[#ededf0] bg-white p-3.5 text-[#1c2024]">
                  এইচএসসি পরীক্ষায় শ্রুতিলেখকের সর্বোচ্চ যোগ্যতা কত?
                </div>
                <div className="rounded-md bg-[#2c1d52] p-3.5 text-white">
                  অনুমোদিত তথ্য অনুযায়ী, এইচএসসি পরীক্ষার্থীদের জন্য শ্রুতিলেখকের
                  সর্বোচ্চ শিক্ষাগত যোগ্যতা দশম শ্রেণি।
                </div>
                <p className="flex items-center gap-1.5 text-xs text-[#60646c]">
                  <CheckCircle2 className="h-4 w-4 text-[#12946a]" />
                  Exact section, schedule &amp; numeral validation active
                </p>
              </div>
            </div>
          )}

          {active === "heatmap" && (
            <div className="grid h-full items-center gap-6 md:grid-cols-[1.25fr_1fr]">
              <div className="space-y-3">
                <p className="cw-eyebrow">14-Day Aggregate Snapshot</p>
                <div className="grid grid-cols-4 gap-2.5 text-center text-xs font-medium">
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
                      className={`rounded-md border px-2 py-6 ${cls}`}
                    >
                      {name}
                    </div>
                  ))}
                </div>
              </div>
              <div className="space-y-4">
                <h3 className="font-display text-xl font-bold text-[#1c2024]">
                  Privacy-suppressed district bands
                </h3>
                <p className="text-sm leading-relaxed text-[#60646c]">
                  Inspect demand and supply bands across all 64 districts with
                  full keyboard and screen-reader table support. Suppressed
                  never implies zero scribes.
                </p>
                <Link
                  href="/heatmap"
                  className="cw-btn-secondary inline-flex h-10 items-center justify-center rounded-md px-4 text-sm"
                >
                  Open 64-District Heatmap
                </Link>
              </div>
            </div>
          )}

          {active === "impact" && (
            <div className="grid h-full items-center gap-6 md:grid-cols-2">
              <div className="space-y-4">
                <h3 className="font-display text-2xl font-bold tracking-[-0.025em] text-[#1c2024]">
                  Celebrate volunteer scribes privately
                </h3>
                <p className="text-sm leading-relaxed text-[#60646c]">
                  Shareable English &amp; Bangla PNG impact cards verified from
                  completed examination sessions—no public leaderboard, no
                  student names, dates, or identifiers.
                </p>
                <Link
                  href="/scribe"
                  className="cw-btn-secondary inline-flex h-10 items-center justify-center rounded-md px-4 text-sm"
                >
                  Open Scribe Portal
                </Link>
              </div>
              <div className="rounded-lg border-2 border-[#1875ee]/30 bg-gradient-to-b from-white to-[#f9f9fb] p-8 text-center">
                <p className="text-xs font-bold text-[#1875ee]">ShrutiLekhok</p>
                <p className="mt-2 text-5xl font-bold text-[#1c2024]">12</p>
                <p className="mt-1 text-sm font-medium text-[#60646c]">
                  Students Supported
                </p>
                <span className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-[#e8f2fe] px-3 py-1 text-xs font-semibold text-[#1875ee]">
                  <BookOpen className="h-3.5 w-3.5" />
                  Voice Champion
                </span>
                <p className="mt-3 text-xs text-[#6e7279]">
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
