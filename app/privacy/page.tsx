import type { Metadata } from "next";
import { PrivacyContent } from "@/components/privacy/privacy-content";

export const metadata: Metadata = {
  title: "Privacy & Safety — ShrutiLekhok",
  description:
    "Concise overview of data minimization, consent-based contact reveal, RLS isolation, and AI safety in ShrutiLekhok.",
};

export default function PrivacyPage() {
  return <PrivacyContent />;
}
