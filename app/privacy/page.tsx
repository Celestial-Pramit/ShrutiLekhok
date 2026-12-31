import type { Metadata } from "next";
import Link from "next/link";
import { Lock, ShieldAlert, ShieldCheck, UserCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Privacy & Safety — ShrutiLekhok",
  description:
    "Concise overview of data minimization, consent-based contact reveal, RLS isolation, and AI safety in ShrutiLekhok.",
};

const PILLARS = [
  {
    icon: Lock,
    title: "Hidden Until Confirmed",
    titleBn: "কনফার্মের আগে নম্বর গোপন",
    items: [
      "No public student requests or open phone directory.",
      "WhatsApp reveals only after acceptance, confirmation, and mutual consent.",
      "Canceling or replacing immediately revokes future access.",
    ],
  },
  {
    icon: UserCheck,
    title: "Minimum Data Only",
    titleBn: "ন্যূনতম তথ্য সংগ্রহ",
    items: [
      "Matching needs only role, district, education level, and availability.",
      "No NID scans or medical certificates uploaded to the app.",
      "Impact cards show only count + badge — zero names or dates.",
    ],
  },
  {
    icon: ShieldCheck,
    title: "Database & AI Isolation",
    titleBn: "ডেটাবেস ও AI নিরাপত্তা",
    items: [
      "All 30 tables enforce PostgreSQL RLS inside a private schema.",
      "Emails, phones, NIDs, and tokens stop locally before any AI call.",
      "Unauthenticated /assistant requests redirect straight to Sign in.",
    ],
  },
  {
    icon: ShieldAlert,
    title: "Clear Boundaries",
    titleBn: "স্পষ্ট সীমারেখা",
    items: [
      "Platform verification is not government approval.",
      "Admins review moderation reports without reading full private chats.",
      "Demo accounts and heatmap bands are strictly synthetic.",
    ],
  },
] as const;

export default function PrivacyPage() {
  return (
    <div className="space-y-8">
      <header className="space-y-2.5 border-b border-border pb-5">
        <div className="flex flex-wrap items-center gap-2">
          <Badge>Privacy &amp; Safety</Badge>
          <Badge variant="outline">RLS · Consent-First</Badge>
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          Your Privacy Matters
        </h1>
        <p className="max-w-2xl text-sm text-muted-foreground sm:text-base">
          Minimal data, private invitations, and consent-gated contact —{" "}
          <span className="font-medium text-foreground">
            আপনার ব্যক্তিগত তথ্য নিরাপদ
          </span>
          .
        </p>
      </header>

      <section className="grid gap-4 md:grid-cols-2">
        {PILLARS.map(({ icon: Icon, title, titleBn, items }) => (
          <Card key={title}>
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2 text-base">
                <Icon className="h-4 w-4 text-primary" aria-hidden="true" />
                <span>{title}</span>
              </CardTitle>
              <p className="text-xs text-muted-foreground">{titleBn}</p>
            </CardHeader>
            <CardContent>
              <ul className="list-disc space-y-1.5 pl-4 text-sm text-muted-foreground">
                {items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </CardContent>
          </Card>
        ))}
      </section>

      <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
        <Link
          href="/policy#sources"
          className="font-medium text-primary underline underline-offset-2"
        >
          Official sources →
        </Link>
        <Link
          href="/docs"
          className="font-medium text-primary underline underline-offset-2"
        >
          Technical docs →
        </Link>
      </div>
    </div>
  );
}
