import { PagePlaceholder } from "@/components/shared/page-placeholder";

export default function ScribeProfilePage() {
  return (
    <PagePlaceholder
      title="My Scribe Profile"
      route="/scribe/profile"
      accessLabel="Scribe only"
      description="Manage education level, languages, subjects, skills, district, backup willingness, and platform verification status."
      docRef="docs/PRD.md FR-02 & FR-03"
    />
  );
}
