import Link from "next/link";
import {
  ArrowRight,
  Award,
  BookOpen,
  Lock,
  MapPin,
  MessageSquareText,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import { HeroShowcase } from "@/components/home/hero-showcase";
import { HeroCobaltCanvas } from "@/components/ui/hero-cobalt-canvas";
import { OFFICIAL_RESOURCES } from "@/config/official-resources";
import { getCurrentProfile } from "@/lib/auth/session";

export default async function HomePage() {
  const profile = await getCurrentProfile();

  return (
    <div className="w-full">
      {/* #top HERO — full-width canvas with .cw-frame guide rails directly over it */}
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
              className="group -ms-2 mb-5 inline-flex items-center gap-2.5 rounded-full py-1.5 pe-3 ps-2 text-[15px] font-medium tracking-[-0.01em] text-[#1c2024] transition-colors hover:bg-[#f2f3f5]"
            >
              <span className="relative inline-flex h-[18px] w-[18px] items-center justify-center rounded-full bg-[#e8f2fe] text-[#1875ee]">
                <BookOpen className="h-3 w-3" />
                <span
                  className="absolute -right-0.5 -top-0.5 h-1.5 w-1.5 rounded-full bg-[#3dbd8c] shadow-[0_0_0_2px_#fff]"
                  aria-hidden="true"
                />
              </span>
              <span>SDG 10 · Scribe Service Policy 2025</span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
            </Link>

            <h1 className="m-0 font-display text-[clamp(34px,5vw,64px)] font-bold leading-[1.02] tracking-[-0.045em] text-[#1c2024]">
              <span className="lg:block">Every Voice Deserves</span>{" "}
              <span className="lg:block">to Be Written.</span>
            </h1>

            <p className="mt-3 max-w-[820px] text-[clamp(17px,1.55vw,20px)] leading-normal text-[#1c2024] [text-wrap:pretty]">
              <span>
                Private scribe coordination, bilingual policy guidance, and
                conflict-free exam timelines. Easy to set up, and built around
                students across Bangladesh.
              </span>
            </p>

            <div className="mt-7 flex flex-wrap gap-4">
              {profile?.role === "STUDENT" ? (
                <>
                  <Link
                    href="/student"
                    className="cw-btn-primary inline-flex h-12 items-center justify-center rounded-md px-5 text-[16px]"
                  >
                    Continue to My Exam Plans
                  </Link>
                  <Link
                    href="/assistant"
                    className="cw-btn-secondary inline-flex h-12 items-center justify-center rounded-md px-5 text-[16px]"
                  >
                    Open Assistant
                  </Link>
                </>
              ) : profile?.role === "SCRIBE" ? (
                <>
                  <Link
                    href="/scribe"
                    className="cw-btn-primary inline-flex h-12 items-center justify-center rounded-md px-5 text-[16px]"
                  >
                    View My Invitations
                  </Link>
                  <Link
                    href="/scribe/availability"
                    className="cw-btn-secondary inline-flex h-12 items-center justify-center rounded-md px-5 text-[16px]"
                  >
                    Manage Availability
                  </Link>
                </>
              ) : profile?.role === "ADMIN" ? (
                <>
                  <Link
                    href="/admin/verification"
                    className="cw-btn-primary inline-flex h-12 items-center justify-center rounded-md px-5 text-[16px]"
                  >
                    Open Administration
                  </Link>
                  <Link
                    href="/admin/reports"
                    className="cw-btn-secondary inline-flex h-12 items-center justify-center rounded-md px-5 text-[16px]"
                  >
                    View Reports
                  </Link>
                </>
              ) : (
                <>
                  <Link
                    href="/auth/sign-up?role=STUDENT"
                    className="cw-btn-primary inline-flex h-12 items-center justify-center rounded-md px-5 text-[16px]"
                  >
                    Find a Scribe
                  </Link>
                  <Link
                    href="/auth/sign-up?role=SCRIBE"
                    className="cw-btn-secondary inline-flex h-12 items-center justify-center rounded-md px-5 text-[16px]"
                  >
                    Volunteer as a Scribe
                  </Link>
                </>
              )}
            </div>
            </div>
          </div>

          <HeroShowcase />
        </div>
      </section>

      {/* Subtle white trust / coverage strip matching Chatwoot's logo strip */}
      <section className="w-full border-b border-border bg-white">
        <div
          className="cw-frame px-4 py-9 sm:px-6"
          style={{
            backgroundImage:
              "radial-gradient(#e5e7eb 1px, transparent 1px)",
            backgroundSize: "16px 16px",
          }}
        >
          <div className="flex flex-wrap items-center justify-center gap-x-10 gap-y-3 text-xs font-semibold uppercase tracking-[0.12em] text-[#6e7279]">
            <span>64 Districts Covered</span>
            <span>PostgreSQL RLS Isolation</span>
            <span>Bilingual · বাংলা / EN</span>
            <span>SDG 10 · Target 10.2</span>
            <span>Schedule 2 Reference</span>
          </div>
        </div>
      </section>

      {/* Core architecture — flush hairline grid inside .cw-frame */}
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
                  Coordination Architecture
                </span>
              </div>
              <h2 className="font-display text-[clamp(26px,3vw,38px)] font-bold leading-[1.08] tracking-[-0.035em] text-foreground">
                Built for safe, dignified examinations
              </h2>
            </div>
            <p className="max-w-sm text-sm text-muted-foreground">
              Every permission, eligibility ceiling, and contact reveal is
              enforced at the database layer—not just hidden in the UI.
            </p>
          </div>

          <div className="cw-hairline-grid grid border-t border-border md:grid-cols-3">
            <div className="bg-white p-6 transition-colors hover:bg-[#fbfcfd] sm:p-8">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-[#e6e8eb] bg-white text-[#1875ee]">
                <Lock className="h-5 w-5" />
              </span>
              <h3 className="mt-4 font-display text-lg font-semibold tracking-[-0.02em] text-foreground">
                Private Coordination
              </h3>
              <p className="mt-2 text-[14.5px] leading-relaxed text-muted-foreground">
                No public student requests or open phone directories. Invite
                verified scribes privately for Primary and Backup slots;
                WhatsApp contact unlocks only after mutual confirmation.
              </p>
            </div>

            <div className="bg-white p-6 transition-colors hover:bg-[#fbfcfd] sm:p-8">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-[#e6e8eb] bg-white text-[#12946a]">
                <Users className="h-5 w-5" />
              </span>
              <h3 className="mt-4 font-display text-lg font-semibold tracking-[-0.02em] text-foreground">
                Conflict-Free Scheduling
              </h3>
              <p className="mt-2 text-[14.5px] leading-relaxed text-muted-foreground">
                Database exclusion constraints prevent double-booking a scribe
                across overlapping sessions, paired with a student-managed
                preparation checklist and timeline.
              </p>
            </div>

            <div className="bg-white p-6 transition-colors hover:bg-[#fbfcfd] sm:p-8">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-[#e6e8eb] bg-white text-[#0f2459]">
                <BookOpen className="h-5 w-5" />
              </span>
              <h3 className="mt-4 font-display text-lg font-semibold tracking-[-0.02em] text-foreground">
                Official Form Integrity
              </h3>
              <p className="mt-2 text-[14.5px] leading-relaxed text-muted-foreground">
                ShrutiLekhok never fabricates or submits official applications.
                Download forms directly from{" "}
                <strong className="font-medium text-foreground">
                  {OFFICIAL_RESOURCES.issuingAuthority}
                </strong>{" "}
                ({OFFICIAL_RESOURCES.policyDate}).
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Public Modules — flat hairline bento with per-pillar tags */}
      <section className="w-full border-b border-border bg-white">
        <div className="cw-frame">
          <div className="px-4 pb-10 pt-14 sm:px-6 sm:pt-16">
            <p className="cw-eyebrow">Resources &amp; Workspace Tools</p>
            <h2 className="mt-2 font-display text-[clamp(26px,3vw,38px)] font-bold leading-[1.08] tracking-[-0.035em] text-foreground">
              Explore public guides and account-based tools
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
                    Policy Center
                  </span>
                </div>
                <ArrowRight className="h-4 w-4 text-[#80838d] transition-transform group-hover:translate-x-1 group-hover:text-[#1875ee]" />
              </div>
              <h3 className="mt-5 font-display text-xl font-bold tracking-[-0.025em] text-foreground group-hover:text-[#1875ee]">
                Bilingual FAQ, Eligibility &amp; Extra Time
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                Search 20 Bangla and 20 English policy drafts with direct PDF
                page citations, check qualification ceilings, and calculate
                additional exam time.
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
                    AI Assistant · Account required
                  </span>
                </div>
                <ArrowRight className="h-4 w-4 text-[#80838d] transition-transform group-hover:translate-x-1 group-hover:text-[#7e5bdc]" />
              </div>
              <h3 className="mt-5 font-display text-xl font-bold tracking-[-0.025em] text-foreground group-hover:text-[#7e5bdc]">
                Scoped Bilingual Guidance
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                Sign in for personalized policy and platform guidance with
                scope gates, pre-model PII checks, and numeral/section
                validation.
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
                    64-District Heatmap
                  </span>
                </div>
                <ArrowRight className="h-4 w-4 text-[#80838d] transition-transform group-hover:translate-x-1 group-hover:text-[#12946a]" />
              </div>
              <h3 className="mt-5 font-display text-xl font-bold tracking-[-0.025em] text-foreground group-hover:text-[#12946a]">
                Privacy-Suppressed Regional Bands
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                Inspect 14-day demand and supply gaps across Bangladesh with
                district search, filters, and an accessible table equivalent.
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
                    Scribe Impact · Account required
                  </span>
                </div>
                <ArrowRight className="h-4 w-4 text-[#80838d] transition-transform group-hover:translate-x-1 group-hover:text-[#b47b17]" />
              </div>
              <h3 className="mt-5 font-display text-xl font-bold tracking-[-0.025em] text-foreground group-hover:text-[#b47b17]">
                Shareable Bilingual Impact Cards
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                Private to signed-in scribes: celebrate verified
                student-reported contributions with PNG export and milestone
                badges—no public leaderboards or student IDs.
              </p>
            </Link>
          </div>
        </div>
      </section>

      {/* Frame-contained #FFCB47 Trust Band with subtle gridlines & 2x2 KPIs */}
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
                  Auditable &amp; Privacy-First
                </span>
              </div>

              <h2 className="font-display text-[clamp(26px,3vw,36px)] font-bold leading-[1.08] tracking-[-0.035em] text-[#3c2b10]">
                Verified RLS isolation. Consent-gated contact reveal.
              </h2>

              <p className="max-w-lg text-sm leading-relaxed text-[#3c2b10]/85">
                Every security guarantee, database contract, synthetic demo
                guard, and AI disclosure is publicly documented and tested.
              </p>

              <div className="flex flex-wrap gap-3">
                <Link
                  href="/docs"
                  className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border-2 border-[#0f1113] bg-[#0f1113] px-4 text-sm font-bold text-white shadow-[2px_2px_0_#3c2b10] hover:bg-[#1c2024]"
                >
                  <MessageSquareText className="h-4 w-4" />
                  Read Docs
                </Link>
                <Link
                  href="/privacy"
                  className="inline-flex h-10 items-center justify-center rounded-lg border-2 border-[#0f1113] bg-white px-4 text-sm font-bold text-[#0f1113] shadow-[2px_2px_0_#0f1113] hover:bg-[#fff6dc]"
                >
                  Privacy Policy
                </Link>
              </div>

              <div className="grid max-w-md grid-cols-2 gap-3 text-[#0f1113]">
                <div className="rounded-xl border-2 border-[#0f1113] bg-white p-3.5 shadow-[3px_3px_0_#0f1113]">
                  <p className="font-display text-xl font-extrabold">64</p>
                  <p className="text-[11px] font-semibold text-[#4b5563]">
                    Districts covered
                  </p>
                </div>
                <div className="rounded-xl border-2 border-[#0f1113] bg-white p-3.5 shadow-[3px_3px_0_#0f1113]">
                  <p className="font-display text-xl font-extrabold">Private</p>
                  <p className="text-[11px] font-semibold text-[#4b5563]">
                    By-design isolation
                  </p>
                </div>
                <div className="rounded-xl border-2 border-[#0f1113] bg-white p-3.5 shadow-[3px_3px_0_#0f1113]">
                  <p className="font-display text-xl font-extrabold">Consent</p>
                  <p className="text-[11px] font-semibold text-[#4b5563]">
                    Required before reveal
                  </p>
                </div>
                <div className="rounded-xl border-2 border-[#0f1113] bg-white p-3.5 shadow-[3px_3px_0_#0f1113]">
                  <p className="font-display text-xl font-extrabold">2025</p>
                  <p className="text-[11px] font-semibold text-[#4b5563]">
                    Official policy reference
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
                    Built-in Safety Promises
                  </p>
                  <p className="text-[11px] font-medium text-muted-foreground">
                    Enforced automatically for every student &amp; volunteer
                  </p>
                </div>
              </div>

              <ul className="space-y-2.5 text-sm text-[#1c2024]">
                <li className="flex items-start gap-2.5">
                  <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md border border-[#0f1113] bg-[#dbeafe] text-[#0f2459]">
                    <Lock className="h-3 w-3" aria-hidden="true" />
                  </span>
                  <span>
                    <strong className="font-bold">Zero public directories</strong> — student requests and phone numbers stay hidden until both sides confirm.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md border border-[#0f1113] bg-[#d1fae5] text-[#0b3527]">
                    <MapPin className="h-3 w-3" aria-hidden="true" />
                  </span>
                  <span>
                    <strong className="font-bold">Privacy-protected heatmap</strong> — small district counts are always suppressed to protect identity.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md border border-[#0f1113] bg-[#ede9fe] text-[#2c1d52]">
                    <Sparkles className="h-3 w-3" aria-hidden="true" />
                  </span>
                  <span>
                    <strong className="font-bold">Grounded bilingual assistant</strong> — filters out personal IDs and unverified policy claims automatically.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md border border-[#0f1113] bg-[#fef3c7] text-[#3c2b10]">
                    <BookOpen className="h-3 w-3" aria-hidden="true" />
                  </span>
                  <span>
                    <strong className="font-bold">Transparent policy status</strong> — draft summaries stay clearly labeled until official human review.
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
