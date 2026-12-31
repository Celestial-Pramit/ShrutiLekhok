import type { Metadata } from "next";
import Link from "next/link";
import { DistrictHeatmap } from "@/components/heatmap/district-heatmap";
import { Badge } from "@/components/ui/badge";
import { getCurrentProfile } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "District Heatmap — ShrutiLekhok",
  description:
    "Illustrative 14-day scribe demand and supply bands across all 64 districts of Bangladesh.",
};

function getPrimaryAction(role: string | null) {
  switch (role) {
    case "STUDENT":
      return { href: "/student", label: "Find eligible scribes" };
    case "SCRIBE":
      return { href: "/scribe/availability", label: "Manage availability" };
    case "ADMIN":
      return { href: "/admin", label: "Open administration" };
    default:
      return { href: "/auth/sign-up?role=STUDENT", label: "Find a Scribe" };
  }
}

export default async function HeatmapPage() {
  const profile = await getCurrentProfile();
  const primaryAction = getPrimaryAction(profile?.role ?? null);

  return (
    <div className="space-y-6">
      <header className="space-y-2.5 border-b border-border pb-5">
        <div className="flex flex-wrap items-center gap-2">
          <Badge>64 Districts</Badge>
          <Badge variant="outline">Synthetic · Aggregate Only</Badge>
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          District Availability
        </h1>
        <p className="max-w-2xl text-sm text-muted-foreground sm:text-base">
          Privacy-suppressed 14-day bands —{" "}
          <span className="font-medium text-foreground">
            ৬৪ জেলার শ্রুতিলেখক প্রাপ্যতা
          </span>
          . Small counts stay hidden.
        </p>
        <div className="flex flex-wrap gap-2.5 pt-1">
          <Link
            href={primaryAction.href}
            className="inline-flex h-9 items-center justify-center rounded-md bg-primary px-3.5 text-sm font-medium text-primary-foreground hover:bg-primary/90"
          >
            {primaryAction.label}
          </Link>
          <Link
            href="/privacy"
            className="inline-flex h-9 items-center justify-center rounded-md border border-border bg-card px-3.5 text-sm font-medium text-foreground hover:bg-muted"
          >
            Privacy
          </Link>
        </div>
      </header>

      <DistrictHeatmap />
    </div>
  );
}
