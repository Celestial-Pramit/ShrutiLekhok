import { PagePlaceholder } from "@/components/shared/page-placeholder";

export default function ScribeAvailabilityPage() {
  return (
    <PagePlaceholder
      title="My Availability"
      route="/scribe/availability"
      accessLabel="Scribe only"
      description="Declare district availability windows used for full-session conflict checks and eligibility matching."
      docRef="docs/PRD.md FR-16 & docs/ARCHITECTURE_AND_ERD.md §6"
    />
  );
}
