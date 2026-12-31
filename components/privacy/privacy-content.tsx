"use client";

import Link from "next/link";
import { Lock, ShieldAlert, ShieldCheck, UserCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useLocale } from "@/lib/i18n/locale-context";

const COPY = {
  en: {
    badge1: "Privacy & Safety",
    badge2: "Consent-First",
    h1: "Your Privacy Matters",
    sub: "Minimal data, private invitations, and consent-gated contact for every student and volunteer.",
    sources: "Official sources →",
    docs: "Documentation →",
    pillars: [
      {
        icon: Lock,
        title: "Hidden Until Confirmed",
        items: [
          "No public student requests or open phone directory.",
          "Contact numbers unlock only after acceptance, confirmation, and mutual consent.",
          "Canceling or replacing immediately revokes future access.",
        ],
      },
      {
        icon: UserCheck,
        title: "Minimum Data Only",
        items: [
          "Matching needs only role, district, education level, and availability.",
          "No NID scans or medical certificates are uploaded to the app.",
          "Impact cards show only count and badge — zero names or dates.",
        ],
      },
      {
        icon: ShieldCheck,
        title: "Database & AI Isolation",
        items: [
          "Every account can only access its own authorized records.",
          "Emails, phones, NIDs, and tokens stop locally before any AI call.",
          "Unauthenticated assistant requests redirect straight to Sign in.",
        ],
      },
      {
        icon: ShieldAlert,
        title: "Clear Boundaries",
        items: [
          "Platform verification is not government approval.",
          "Administrators review safety reports without reading unrelated private chats.",
          "Demo accounts and heatmap bands are strictly synthetic.",
        ],
      },
    ],
  },
  bn: {
    badge1: "গোপনীয়তা ও নিরাপত্তা",
    badge2: "সম্মতিভিত্তিক",
    h1: "আপনার গোপনীয়তা আমাদের কাছে সবচেয়ে গুরুত্বপূর্ণ",
    sub: "কম তথ্য সংগ্রহ, ব্যক্তিগত আমন্ত্রণ এবং উভয় পক্ষের সম্মতিতেই যোগাযোগ—প্রতিটি শিক্ষার্থী ও স্বেচ্ছাসেবকের জন্য।",
    sources: "অফিশিয়াল তথ্যসূত্র →",
    docs: "নির্দেশিকা →",
    pillars: [
      {
        icon: Lock,
        title: "নিশ্চিত হওয়ার আগে নম্বর গোপন",
        items: [
          "কোনো উন্মুক্ত ফোন তালিকা বা পাবলিক অনুরোধ নেই।",
          "আমন্ত্রণ গ্রহণ, চূড়ান্ত নিশ্চিতকরণ ও উভয় পক্ষের সম্মতির পরেই কেবল নম্বর দেখা যায়।",
          "বাতিল বা পরিবর্তন করলে সাথে সাথেই পরবর্তী যোগাযোগ বন্ধ হয়ে যায়।",
        ],
      },
      {
        icon: UserCheck,
        title: "কেবল প্রয়োজনীয় ন্যূনতম তথ্য",
        items: [
          "যোগ্য শ্রুতিলেখক খুঁজতে শুধু ভূমিকা, জেলা, শিক্ষাগত যোগ্যতা ও সময়সূচি প্রয়োজন।",
          "অ্যাপে কোনো এনআইডি স্ক্যান বা মেডিকেল সনদ আপলোড করতে হয় না।",
          "ইমপ্যাক্ট কার্ডে শুধু সংখ্যা ও ব্যাজ থাকে—কোনো নাম বা তারিখ নয়।",
        ],
      },
      {
        icon: ShieldCheck,
        title: "ডেটা ও সহায়ক নিরাপত্তা",
        items: [
          "প্রতিটি অ্যাকাউন্ট কেবল তার নিজের অনুমোদিত তথ্যই দেখতে পারে।",
          "ইমেইল, ফোন নম্বর ও আইডি যেকোনো বাহ্যিক কলের আগেই স্থানীয়ভাবে আটকে দেওয়া হয়।",
          "সাইন ইন ছাড়া সহায়কের পেজে গেলে সরাসরি সাইন ইন পেজে নিয়ে যায়।",
        ],
      },
      {
        icon: ShieldAlert,
        title: "স্পষ্ট সীমারেখা",
        items: [
          "প্ল্যাটফর্মের যাচাইকরণ মানেই সরকারি অনুমোদন নয়।",
          "প্রশাসক কেবল রিপোর্ট করা নিরাপত্তা বিষয় পর্যালোচনা করেন, অপ্রাসঙ্গিক ব্যক্তিগত চ্যাট নয়।",
          "ডেমো অ্যাকাউন্ট ও মানচিত্রের ব্যান্ডগুলো সম্পূর্ণ প্রতীকী।",
        ],
      },
    ],
  },
} as const;

export function PrivacyContent() {
  const { locale } = useLocale();
  const t = COPY[locale];

  return (
    <div className="space-y-8">
      <header className="space-y-2.5 border-b border-border pb-5">
        <div className="flex flex-wrap items-center gap-2">
          <Badge>{t.badge1}</Badge>
          <Badge variant="outline">{t.badge2}</Badge>
        </div>
        <h1 className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
          {t.h1}
        </h1>
        <p className="max-w-2xl text-sm font-medium text-muted-foreground sm:text-base">
          {t.sub}
        </p>
      </header>

      <section className="grid gap-4 md:grid-cols-2">
        {t.pillars.map(({ icon: Icon, title, items }) => (
          <Card key={title}>
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2.5 text-base">
                <span className="sl-icon-tile h-8 w-8 bg-[#dbeafe] text-[#0f2459]">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
                <span>{title}</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="list-disc space-y-1.5 pl-4 text-sm font-medium text-muted-foreground">
                {items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </CardContent>
          </Card>
        ))}
      </section>

      <div className="flex flex-wrap gap-4 text-sm font-bold">
        <Link
          href="/policy#sources"
          className="text-primary underline underline-offset-4"
        >
          {t.sources}
        </Link>
        <Link
          href="/docs"
          className="text-primary underline underline-offset-4"
        >
          {t.docs}
        </Link>
      </div>
    </div>
  );
}
