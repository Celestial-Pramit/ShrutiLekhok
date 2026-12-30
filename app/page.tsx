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
import { HeroCobaltCanvas } from "@/components/ui/hero-cobalt-canvas";
import { OFFICIAL_RESOURCES } from "@/config/official-resources";

export default function HomePage() {
  return (
    <div className="-mx-4 -my-8 sm:-mx-6 sm:-my-10">
      {/* Full-bleed HERO with interactive cobalt pixel hover canvas */}
      <section className="cw-rule relative left-1/2 isolate -ml-[50vw] w-screen overflow-hidden">
        <HeroCobaltCanvas />

        <div className="cw-frame relative z-10 px-4 py-16 sm:px-8 sm:py-28">
          <div className="max-w-2xl space-y-6">
            <div className="flex flex-wrap items-center gap-3">
              <span
                className="cw-sticker inline-flex items-center gap-2 rounded-md bg-white px-3 py-1 text-xs font-bold text-[#0f1113]"
                style={{ ["--sticker-rot" as string]: "-2deg" }}
              >
                <span className="h-2 w-2 rounded-full bg-[#12946a]" />
                SDG 10 · Reduced Inequalities
              </span>
              <span className="inline-flex items-center rounded-full border border-border bg-white/90 px-3 py-1 text-xs font-medium text-muted-foreground backdrop-blur-sm">
                Bangladesh · বাংলা / English
              </span>
            </div>

            <h1 className="font-display text-[clamp(34px,5vw,64px)] font-bold leading-[1.02] tracking-[-0.045em] text-[#1c2024]">
              Every Voice Deserves to Be Written.
            </h1>

            <p className="max-w-xl text-[clamp(17px,1.5vw,20px)] leading-[1.5] text-[#1c2024]/85">
              A physical barrier should never become an educational barrier.
              Connect privately with policy-eligible scribes, organize exam
              timelines, and navigate Bangladesh&apos;s official rules—with zero
              contact exposure before confirmation.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/student"
                className="cw-btn-primary inline-flex h-12 items-center justify-center gap-2 rounded-lg px-5 text-base"
              >
                Find a Scribe
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/scribe"
                className="cw-btn-secondary inline-flex h-12 items-center justify-center rounded-lg px-5 text-base"
              >
                Volunteer as a Scribe
              </Link>
              <a
                href={OFFICIAL_RESOURCES.officialPdfUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-12 items-center justify-center rounded-lg bg-white/80 px-3 text-sm font-semibold text-[#0f2459] underline decoration-[#1875ee]/40 underline-offset-4 backdrop-blur-sm hover:bg-white hover:decoration-[#1875ee]"
              >
                Official Policy PDF ↗
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Full-bleed Architectural Pixel Band Separator */}
      <div
        className="cw-pixel-band relative left-1/2 -ml-[50vw] w-screen"
        aria-hidden="true"
      />

      {/* Core pillars in hairline-divided Swiss grid */}
      <section className="cw-rule px-4 py-14 sm:px-8 sm:py-16">
        <div className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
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
            enforced at the PostgreSQL layer—not just hidden in the UI.
          </p>
        </div>

        <div className="cw-hairline-grid grid overflow-hidden rounded-lg border border-border md:grid-cols-3">
          <div className="bg-white p-6 transition-colors hover:bg-[#fbfcfd]">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-[#e6e8eb] bg-white text-[#1875ee]">
              <Lock className="h-5 w-5" />
            </span>
            <h3 className="mt-4 font-display text-lg font-semibold tracking-[-0.02em] text-foreground">
              Private Coordination
            </h3>
            <p className="mt-2 text-[14.5px] leading-relaxed text-muted-foreground">
              No public student requests or open phone directories. Invite
              verified scribes privately for Primary and Backup slots; WhatsApp
              contact unlocks only after mutual confirmation.
            </p>
          </div>

          <div className="bg-white p-6 transition-colors hover:bg-[#fbfcfd]">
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

          <div className="bg-white p-6 transition-colors hover:bg-[#fbfcfd]">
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
      </section>

      {/* Product Modules with Chatwoot-style per-pillar accents */}
      <section className="cw-rule px-4 py-14 sm:px-8 sm:py-16">
        <div className="mb-10 space-y-2">
          <p className="cw-eyebrow">Public Modules</p>
          <h2 className="font-display text-[clamp(26px,3vw,38px)] font-bold leading-[1.08] tracking-[-0.035em] text-foreground">
            Explore every tool without signing in
          </h2>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          <Link
            href="/policy"
            className="cw-card cw-card-hover group rounded-lg p-6"
          >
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
            <h3 className="mt-5 font-display text-xl font-bold tracking-[-0.025em] text-foreground group-hover:text-[#1875ee]">
              Bilingual FAQ, Eligibility &amp; Extra Time
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Search 20 Bangla and 20 English policy drafts with direct PDF page
              citations, check qualification ceilings, and calculate additional
              exam time.
            </p>
          </Link>

          <Link
            href="/assistant"
            className="cw-card cw-card-hover group rounded-lg p-6"
          >
            <div
              className="cw-section-tag"
              style={{ ["--tag-ink" as string]: "#2c1d52" }}
            >
              <span className="cw-section-tag-inner">
                <span className="inline-flex h-6 w-6 items-center justify-center rounded-[4px] bg-[#7e5bdc] text-white">
                  <Sparkles className="h-3.5 w-3.5" />
                </span>
                AI Assistant
              </span>
            </div>
            <h3 className="mt-5 font-display text-xl font-bold tracking-[-0.025em] text-foreground group-hover:text-[#7e5bdc]">
              Scoped Bilingual Guidance
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Powered by DeepSeek via Token Harbor with strict scope gates,
              pre-model PII blocking, and zero unapproved citations.
            </p>
          </Link>

          <Link
            href="/heatmap"
            className="cw-card cw-card-hover group rounded-lg p-6"
          >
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
            className="cw-card cw-card-hover group rounded-lg p-6"
          >
            <div
              className="cw-section-tag"
              style={{ ["--tag-ink" as string]: "#3c2b10" }}
            >
              <span className="cw-section-tag-inner">
                <span className="inline-flex h-6 w-6 items-center justify-center rounded-[4px] bg-[#e2a336] text-[#3c2b10]">
                  <Award className="h-3.5 w-3.5" />
                </span>
                Scribe Impact
              </span>
            </div>
            <h3 className="mt-5 font-display text-xl font-bold tracking-[-0.025em] text-foreground group-hover:text-[#b47b17]">
              Shareable Bilingual Impact Cards
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Celebrate verified student-reported contributions with PNG export
              and milestone badges—with no public leaderboards or student IDs.
            </p>
          </Link>
        </div>
      </section>

      {/* Full-bleed Warm Yellow Security/Trust Band (Chatwoot open-source inspired) */}
      <section className="relative left-1/2 -ml-[50vw] w-screen bg-[#ffcb47] text-[#3c2b10]">
        <div className="cw-frame grid items-center gap-8 px-4 py-12 sm:px-8 sm:py-14 md:grid-cols-[1.2fr_1fr]">
          <div className="space-y-3">
            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#3c2b10]/80">
              Privacy &amp; Open Documentation
            </p>
            <h2 className="font-display text-[clamp(24px,2.8vw,34px)] font-bold leading-[1.08] tracking-[-0.035em] text-[#3c2b10]">
              Auditable RLS isolation. Zero hidden contact leaks.
            </h2>
            <p className="max-w-lg text-sm leading-relaxed text-[#3c2b10]/85">
              Every security guarantee, database contract, synthetic demo guard,
              and AI disclosure is publicly documented and tested.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                href="/docs"
                className="inline-flex h-10 items-center justify-center gap-2 rounded-md bg-[#0f1113] px-4 text-sm font-semibold text-white hover:bg-[#1c2024]"
              >
                <MessageSquareText className="h-4 w-4" />
                Read Docs
              </Link>
              <Link
                href="/privacy"
                className="inline-flex h-10 items-center justify-center rounded-md border border-[#3c2b10]/25 bg-[#fff6dc] px-4 text-sm font-semibold text-[#3c2b10] hover:bg-white"
              >
                Privacy Policy
              </Link>
            </div>
          </div>

          <div className="rounded-lg bg-[#0f1113] p-5 font-mono text-xs leading-relaxed text-[#e5e7eb] shadow-[4px_4px_0_rgba(60,43,16,0.25)]">
            <p className="text-[#ffd98a]">$ npm run test:integration</p>
            <p className="mt-2 text-[#86efac]">PASS Auth health HTTP 200</p>
            <p className="text-[#86efac]">PASS district_bands: 64 rows</p>
            <p className="text-[#86efac]">PASS anon profiles: HTTP 401</p>
            <p className="text-[#86efac]">PASS anon reveal_contact: HTTP 401</p>
            <p className="mt-2 text-[#9ca3af]">
              Unit &amp; eval suites: 322/322 passing
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
