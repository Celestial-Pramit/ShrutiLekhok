"use client";

import * as React from "react";
import { Award, Download, Share2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  IMPACT_TIERS,
  getNextImpactTier,
  resolveImpactBadgeLabel,
} from "@/lib/scribe/impact";

export interface ScribeImpactCardProps {
  /** Distinct student count from public.my_impact(). */
  studentsHelped: number;
  /** Optional server-derived badge string from public.my_impact(). */
  badge?: string | null;
}

/**
 * Privacy-safe shareable impact card.
 * Includes only students_helped, derived badge, and "Based on student reports"
 * — never student names, districts, exam dates, or identifiers.
 */
export function ScribeImpactCard({
  studentsHelped,
  badge,
}: ScribeImpactCardProps) {
  const [locale, setLocale] = React.useState<"en" | "bn">("en");
  const [shareNote, setShareNote] = React.useState<string | null>(null);

  const safeCount = Number.isFinite(studentsHelped)
    ? Math.max(0, Math.floor(studentsHelped))
    : 0;
  const badgeLabel = resolveImpactBadgeLabel(safeCount, badge, locale);
  const nextTier = getNextImpactTier(safeCount);

  const copy =
    locale === "bn"
      ? {
          title: "আমার অবদান",
          subtitle: "শিক্ষার্থীকে সহায়তা",
          source: "শিক্ষার্থীদের প্রতিবেদনের ভিত্তিতে",
          tagline: "প্রতিটি কণ্ঠস্বর লেখার অধিকার রাখে",
          noBadge: "প্রথম অবদানের পথে",
          next: nextTier
            ? `পরবর্তী ব্যাজ "${nextTier.badgeBn}" পেতে আরও ${nextTier.minStudents - safeCount} জন শিক্ষার্থী`
            : "সর্বোচ্চ ব্যাজ অর্জিত!",
          download: "PNG ডাউনলোড",
          share: "শেয়ার করুন",
        }
      : {
          title: "MY IMPACT",
          subtitle: safeCount === 1 ? "Student Supported" : "Students Supported",
          source: "Based on student reports",
          tagline: "Every Voice Deserves to Be Written",
          noBadge: "Ready for your first contribution",
          next: nextTier
            ? `${nextTier.minStudents - safeCount} more to unlock "${nextTier.badgeEn}"`
            : "Highest milestone reached!",
          download: "Download PNG",
          share: "Share",
        };

  async function handleDownloadPng() {
    const canvas = document.createElement("canvas");
    canvas.width = 900;
    canvas.height = 540;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.fillStyle = "#f8fafc";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = "#0f766e";
    ctx.lineWidth = 6;
    ctx.strokeRect(24, 24, canvas.width - 48, canvas.height - 48);

    ctx.fillStyle = "#0f766e";
    ctx.font = "bold 28px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("ShrutiLekhok", canvas.width / 2, 92);

    ctx.fillStyle = "#475569";
    ctx.font = "600 18px system-ui, sans-serif";
    ctx.fillText(copy.title, canvas.width / 2, 138);

    ctx.fillStyle = "#0f172a";
    ctx.font = "bold 112px system-ui, sans-serif";
    ctx.fillText(String(safeCount), canvas.width / 2, 265);

    ctx.fillStyle = "#334155";
    ctx.font = "600 26px system-ui, sans-serif";
    ctx.fillText(copy.subtitle, canvas.width / 2, 314);

    ctx.fillStyle = "#0f766e";
    ctx.font = "bold 24px system-ui, sans-serif";
    ctx.fillText(badgeLabel ?? copy.noBadge, canvas.width / 2, 376);

    ctx.fillStyle = "#64748b";
    ctx.font = "18px system-ui, sans-serif";
    ctx.fillText(copy.source, canvas.width / 2, 424);

    ctx.fillStyle = "#0f172a";
    ctx.font = "italic 18px system-ui, sans-serif";
    ctx.fillText(copy.tagline, canvas.width / 2, 474);

    const url = canvas.toDataURL("image/png");
    const link = document.createElement("a");
    link.download = `shrutilekhok-impact-${locale}.png`;
    link.href = url;
    link.click();
  }

  async function handleShare() {
    const text =
      locale === "bn"
        ? `ShrutiLekhok-এ আমি ${safeCount} জন শিক্ষার্থীকে সহায়তা করেছি${badgeLabel ? ` (${badgeLabel})` : ""}। ${copy.source}। ${copy.tagline}`
        : `I supported ${safeCount} ${copy.subtitle.toLowerCase()} on ShrutiLekhok${badgeLabel ? ` (${badgeLabel})` : ""}. ${copy.source}. ${copy.tagline}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: "ShrutiLekhok Impact", text });
        setShareNote(null);
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(text);
        setShareNote(locale === "bn" ? "বার্তা কপি হয়েছে।" : "Impact summary copied.");
      }
    } catch {
      setShareNote(null);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div
          className="inline-flex rounded-md border border-border bg-card p-0.5"
          role="group"
          aria-label="Impact card language"
        >
          <Button
            size="sm"
            variant={locale === "en" ? "default" : "ghost"}
            onClick={() => setLocale("en")}
            aria-pressed={locale === "en"}
          >
            English
          </Button>
          <Button
            size="sm"
            variant={locale === "bn" ? "default" : "ghost"}
            onClick={() => setLocale("bn")}
            aria-pressed={locale === "bn"}
          >
            বাংলা
          </Button>
        </div>

        <div className="flex gap-2">
          <Button size="sm" variant="outline" onClick={handleDownloadPng}>
            <Download className="h-4 w-4" />
            {copy.download}
          </Button>
          <Button size="sm" onClick={handleShare}>
            <Share2 className="h-4 w-4" />
            {copy.share}
          </Button>
        </div>
      </div>

      <Card className="mx-auto max-w-lg border-2 border-primary/40 bg-gradient-to-b from-card to-muted/40">
        <CardContent className="space-y-4 p-8 text-center">
          <p className="text-sm font-bold tracking-wide text-primary">
            ShrutiLekhok
          </p>
          <p className="text-xs font-semibold tracking-widest text-muted-foreground">
            {copy.title}
          </p>
          <div>
            <p className="text-6xl font-bold tracking-tight text-foreground">
              {safeCount}
            </p>
            <p className="mt-1 text-base font-medium text-foreground">
              {copy.subtitle}
            </p>
          </div>
          <div className="flex justify-center">
            <Badge className="gap-1.5 px-3 py-1 text-sm">
              <Award className="h-4 w-4" />
              {badgeLabel ?? copy.noBadge}
            </Badge>
          </div>
          <p className="text-xs text-muted-foreground">{copy.source}</p>
          <p className="border-t border-border pt-3 text-xs italic text-muted-foreground">
            {copy.tagline}
          </p>
        </CardContent>
      </Card>

      <div className="space-y-2 text-center">
        <p className="text-xs text-muted-foreground">{copy.next}</p>
        {shareNote && (
          <p className="text-xs font-medium text-primary" role="status">
            {shareNote}
          </p>
        )}
        <div className="flex flex-wrap justify-center gap-1.5 pt-1">
          {IMPACT_TIERS.map((tier) => {
            const unlocked = safeCount >= tier.minStudents;
            return (
              <Badge
                key={tier.minStudents}
                variant={unlocked ? "default" : "outline"}
                className={unlocked ? "" : "opacity-60"}
              >
                {tier.minStudents}+ {locale === "bn" ? tier.badgeBn : tier.badgeEn}
              </Badge>
            );
          })}
        </div>
      </div>
    </div>
  );
}
