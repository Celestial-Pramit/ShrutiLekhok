import { PagePlaceholder } from "@/components/shared/page-placeholder";

export default function SignInPage() {
  return (
    <PagePlaceholder
      title="Sign in"
      route="/auth/sign-in"
      accessLabel="Public"
      description="Supabase authentication sign-in with allowed internal redirects only."
      docRef="docs/ARCHITECTURE_AND_ERD.md §14"
    />
  );
}
