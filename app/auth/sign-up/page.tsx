import { PagePlaceholder } from "@/components/shared/page-placeholder";

export default function SignUpPage() {
  return (
    <PagePlaceholder
      title="Create account"
      route="/auth/sign-up"
      accessLabel="Public"
      description="Role-aware registration flow. Roles are enforced server-side and via Supabase RLS; browser-supplied role values are never trusted."
      docRef="docs/PRD.md FR-01 & docs/ARCHITECTURE_AND_ERD.md §14"
    />
  );
}
