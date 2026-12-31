import type { Metadata } from "next";
import Link from "next/link";
import { PolicyCenter } from "@/components/policy/policy-center";
import { Badge } from "@/components/ui/badge";
import { OFFICIAL_RESOURCES } from "@/config/official-resources";

export const metadata: Metadata = {
  title: "Policy Center — ShrutiLekhok",
  description:
    "Bangladesh 2025 scribe policy guide, eligibility checker, extra-time calculator, bilingual FAQ, and organized official sources.",
};

export default function PolicyPage() {
  return (
    <div className="space-y-8">
      <header className="space-y-3 border-b border-border pb-6">
        <div className="flex flex-wrap items-center gap-2">
          <Badge>Policy Center</Badge>
          <Badge variant="outline">BD 2025 · {OFFICIAL_RESOURCES.policyDate}</Badge>
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          Scribe Policy Guide
        </h1>
        <p className="max-w-2xl text-sm text-muted-foreground sm:text-base">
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
        </p>
        <div className="flex flex-wrap gap-2.5 pt-1">
          <a
            href="#sources"
            className="inline-flex h-9 items-center justify-center rounded-md bg-primary px-3.5 text-sm font-medium text-primary-foreground hover:bg-primary/90"
          >
            Sources &amp; PDF ↓
          </a>
          <Link
            href="/assistant"
            className="inline-flex h-9 items-center justify-center rounded-md border border-border bg-card px-3.5 text-sm font-medium text-foreground hover:bg-muted"
          >
            Ask AI Assistant
          </Link>
        </div>
      </header>

      <PolicyCenter />
    </div>
  );
}
