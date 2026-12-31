"use client";

import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { useLocale } from "@/lib/i18n/locale-context";

export function NotFoundContent() {
  const { locale } = useLocale();
  const bn = locale === "bn";

  return (
    <Card className="mx-auto max-w-xl">
      <CardContent className="space-y-4 p-8 pt-8 text-center">
        <p className="text-sm font-bold uppercase tracking-wider text-primary">
          {bn ? "৪০৪ — পেজটি পাওয়া যায়নি" : "404 — Page Not Found"}
        </p>
        <h1 className="text-2xl font-extrabold tracking-tight text-foreground">
          {bn ? "আমরা এই পেজটি খুঁজে পাইনি" : "We couldn't find that page"}
        </h1>
        <p className="text-sm font-medium text-muted-foreground">
          {bn
            ? "লিংকটি পরিবর্তিত হতে পারে অথবা আপনার এই পেজে প্রবেশের অনুমতি নেই। নিচের যেকোনো লিংকে ক্লিক করে চালিয়ে যান।"
            : "The link may have moved or you may not have access to it. Use one of the quick links below to continue."}
        </p>
        <div className="flex flex-wrap justify-center gap-2 pt-2">
          <Link
            href="/"
            className="cw-btn-primary inline-flex h-9 items-center justify-center rounded-lg px-3.5 text-sm"
          >
            {bn ? "হোমে ফিরে যান" : "Back to Home"}
          </Link>
          <Link
            href="/policy"
            className="cw-btn-secondary inline-flex h-9 items-center justify-center rounded-lg px-3.5 text-sm"
          >
            {bn ? "নীতিমালা কেন্দ্র" : "Policy Center"}
          </Link>
          <Link
            href="/heatmap"
            className="cw-btn-secondary inline-flex h-9 items-center justify-center rounded-lg px-3.5 text-sm"
          >
            {bn ? "মানচিত্র" : "Heatmap"}
          </Link>
          <Link
            href="/docs"
            className="cw-btn-secondary inline-flex h-9 items-center justify-center rounded-lg px-3.5 text-sm"
          >
            {bn ? "নির্দেশিকা" : "Docs"}
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
