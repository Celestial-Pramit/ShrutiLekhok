import { PagePlaceholder } from "@/components/shared/page-placeholder";
import { OFFICIAL_RESOURCES } from "@/config/official-resources";

export default function PolicyPage() {
  return (
    <PagePlaceholder
      title="Official Scribe Policy"
      route="/policy"
      accessLabel="Public"
      description={`Reference for ${OFFICIAL_RESOURCES.policyTitle} (${OFFICIAL_RESOURCES.policyDate}). Original PDF: ${OFFICIAL_RESOURCES.officialPdfUrl}`}
      docRef="docs/BUSINESS_RULES.md & docs/ARCHITECTURE_AND_ERD.md §14"
    />
  );
}
