import { PagePlaceholder } from "@/components/shared/page-placeholder";

export default function PrivacyPage() {
  return (
    <PagePlaceholder
      title="Privacy & Safeguarding"
      route="/privacy"
      accessLabel="Public"
      description="Data minimization, contact privacy rules, Supabase RLS guarantees, and synthetic demo data notice."
      docRef="docs/BUSINESS_RULES.md §5 & §11"
    />
  );
}
