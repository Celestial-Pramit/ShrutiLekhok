import type { Metadata } from "next";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Page Not Found — ShrutiLekhok",
};

export default function NotFound() {
  return (
    <Card className="mx-auto max-w-xl">
      <CardContent className="space-y-4 p-8 text-center">
        <p className="text-sm font-semibold uppercase tracking-wider text-primary">
          404 — Page Not Found
        </p>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          We couldn&apos;t find that page
        </h1>
        <p className="text-sm text-muted-foreground">
          The link may have moved or you may not have access to it. Use one of
          the quick links below to continue.
        </p>
        <div className="flex flex-wrap justify-center gap-2 pt-2">
          <Link
            href="/"
            className="inline-flex h-9 items-center justify-center rounded-md bg-primary px-3.5 text-sm font-medium text-primary-foreground hover:bg-primary/90"
          >
            Back to Home
          </Link>
          <Link
            href="/policy"
            className="inline-flex h-9 items-center justify-center rounded-md border border-border bg-card px-3.5 text-sm font-medium text-foreground hover:bg-muted"
          >
            Policy Center
          </Link>
          <Link
            href="/heatmap"
            className="inline-flex h-9 items-center justify-center rounded-md border border-border bg-card px-3.5 text-sm font-medium text-foreground hover:bg-muted"
          >
            Heatmap
          </Link>
          <Link
            href="/docs"
            className="inline-flex h-9 items-center justify-center rounded-md border border-border bg-card px-3.5 text-sm font-medium text-foreground hover:bg-muted"
          >
            Docs
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
