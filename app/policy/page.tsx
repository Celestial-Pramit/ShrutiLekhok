import type { Metadata } from "next";
import Link from "next/link";
import { PolicyCenter } from "@/components/policy/policy-center";
import { Badge } from "@/components/ui/badge";
import { OFFICIAL_RESOURCES } from "@/config/official-resources";

export const metadata: Metadata = {
  title: "Official Scribe Policy — ShrutiLekhok",
  description:
    "Bilingual FAQ, educational eligibility checker, additional time guide, and clickable PDF citations for Bangladesh's 2025 scribe policy.",
};

export default function PolicyPage() {
  return (
    <div className="space-y-8">
      <header className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <Badge>Policy Knowledge Center</Badge>
          <Badge variant="outline">{OFFICIAL_RESOURCES.policyDate}</Badge>
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          Official Scribe Policy
        </h1>
        <p className="max-w-3xl text-base text-muted-foreground">
          Reference hub for{" "}
          <strong className="text-foreground">
            {OFFICIAL_RESOURCES.policyTitle}
          </strong>{" "}
          issued by {OFFICIAL_RESOURCES.issuingAuthority}.
        </p>
        <div className="flex flex-wrap gap-3 pt-1">
          <a
            href={OFFICIAL_RESOURCES.officialPdfUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-9 items-center justify-center rounded-md bg-primary px-3.5 text-sm font-medium text-primary-foreground hover:bg-primary/90"
          >
            Download Official PDF ↗
          </a>
          <Link
            href="/assistant"
            className="inline-flex h-9 items-center justify-center rounded-md border border-border bg-card px-3.5 text-sm font-medium text-foreground hover:bg-muted"
          >
            Ask the Assistant
          </Link>
        </div>
      </header>

      <PolicyCenter />
    </div>
  );
}
