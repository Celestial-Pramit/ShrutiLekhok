import type { Metadata } from "next";
import { PolicyCenter } from "@/components/policy/policy-center";

export const metadata: Metadata = {
  title: "Policy Center — ShrutiLekhok",
  description:
    "Bangladesh 2025 scribe policy guide, eligibility checker, extra-time calculator, bilingual FAQ, and organized official sources.",
};

export default function PolicyPage() {
  return <PolicyCenter />;
}
