import { PagePlaceholder } from "@/components/shared/page-placeholder";

export default function HeatmapPage() {
  return (
    <PagePlaceholder
      title="District Availability Heatmap"
      route="/heatmap"
      accessLabel="Public (Aggregate Only)"
      description="Privacy-preserving 14-day district demand/supply bands with accessible table equivalent. Small nonzero cells are suppressed server-side."
      docRef="docs/PRD.md FR-14 & docs/ARCHITECTURE_AND_ERD.md §13"
    />
  );
}
