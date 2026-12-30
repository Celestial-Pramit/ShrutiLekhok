import type { Metadata } from "next";
import Link from "next/link";
import { DistrictHeatmap } from "@/components/heatmap/district-heatmap";
import { Badge } from "@/components/ui/badge";

export const metadata: Metadata = {
  title: "District Availability Heatmap — ShrutiLekhok",
  description:
    "Privacy-preserving 14-day district demand and supply bands across all 64 districts of Bangladesh.",
};

export default function HeatmapPage() {
  return (
    <div className="space-y-8">
      <header className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <Badge>64 Districts</Badge>
          <Badge variant="outline">Public · Aggregate Only</Badge>
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          Scribe Availability Across Bangladesh
        </h1>
        <p className="max-w-3xl text-base text-muted-foreground">
          Privacy-preserving 14-day demand and supply bands from{" "}
          <code>/api/heatmap</code>. Small nonzero cells are suppressed
          server-side so individual students or scribes cannot be identified.
        </p>
        <div className="flex flex-wrap gap-3 pt-1">
          <Link
            href="/student"
            className="inline-flex h-9 items-center justify-center rounded-md bg-primary px-3.5 text-sm font-medium text-primary-foreground hover:bg-primary/90"
          >
            Find a Scribe
          </Link>
          <Link
            href="/privacy"
            className="inline-flex h-9 items-center justify-center rounded-md border border-border bg-card px-3.5 text-sm font-medium text-foreground hover:bg-muted"
          >
            Privacy Details
          </Link>
        </div>
      </header>

      <DistrictHeatmap />
    </div>
  );
}
