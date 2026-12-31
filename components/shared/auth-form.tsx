import { AuthFormClient } from "@/components/shared/auth-form-client";
import { getDemoQuickRoles } from "@/lib/auth/demo-access";

const errors = new Map([
  ["not_configured", "Sign-in is unavailable until Supabase is configured."],
  ["access", "Your profile is unavailable. Contact the team for help."],
  ["credentials", "Check your email and password and try again."],
  ["email_unconfirmed", "Please confirm your email address before signing in."],
  ["demo_disabled", "Demo quick sign-in is disabled or not configured."],
  ["registration", "Could not register. Check your details and try again."],
  ["auth_callback", "This link could not be verified. Request a new email."],
]);

export async function AuthForm({
  register,
  searchParams,
}: {
  register: boolean;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const query = await searchParams;
  const error =
    typeof query.error === "string" ? (errors.get(query.error) ?? false) : false;
  const nextPath =
    typeof query.next === "string" &&
    query.next.startsWith("/") &&
    !query.next.startsWith("//") &&
    !query.next.includes("\\")
      ? query.next
      : "";
  const requestedRole = query.role === "SCRIBE" ? "SCRIBE" : "STUDENT";
  const quickRoles = register ? [] : getDemoQuickRoles();

  return (
    <AuthFormClient
      register={register}
      error={error}
      checkEmail={query.check === "email"}
      nextPath={nextPath}
      requestedRole={requestedRole}
      quickRoles={quickRoles}
    />
  );
}
