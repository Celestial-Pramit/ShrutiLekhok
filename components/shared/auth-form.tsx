import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { signIn, signUp } from "@/app/auth/actions";

const errors = new Map([
  ["not_configured", "Sign-in is unavailable until Supabase is configured."],
  ["access", "Your profile is unavailable. Contact the team for help."],
  ["credentials", "Check your email and password and try again."],
  ["registration", "Could not register. Check your details and try again."],
  ["auth_callback", "This link could not be verified. Request a new email."],
]);
const field = "mt-1 block w-full rounded-md border border-border bg-background p-3";

export async function AuthForm({ register, searchParams }: {
  register: boolean;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const query = await searchParams;
  const error = typeof query.error === "string" && errors.get(query.error);
  const title = register ? "Create account" : "Sign in";
  return (
    <section className="mx-auto max-w-md rounded-xl border border-border bg-card p-6">
      <h1 className="text-2xl font-bold">{title}</h1>
      {error && <p role="alert" className="mt-3">{error}</p>}
      {query.check === "email" && <p role="status">Check your inbox for a confirmation link.</p>}
      <form action={register ? signUp : signIn} className="my-5 grid gap-4">
        {register && <>
          <label>Display name<input className={field} name="display_name" required maxLength={80} autoComplete="nickname" /></label>
          <label className="block">
            Account type
            <span className="relative mt-1 block">
              <select
                className={`${field} mt-0 h-12 appearance-none pr-10 text-foreground`}
                name="role"
              >
                <option value="STUDENT">Student</option>
                <option value="SCRIBE">Scribe</option>
              </select>
              <ChevronDown
                className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
            </span>
          </label>
        </>}
        <label>Email<input className={field} name="email" type="email" required autoComplete="email" /></label>
        <label>Password{register && " (at least 8 characters)"}
          <input className={field} name="password" type="password" required minLength={register ? 8 : 1}
            maxLength={256} autoComplete={register ? "new-password" : "current-password"} />
        </label>
        <button className="rounded-md bg-primary p-3 font-semibold text-primary-foreground">{title}</button>
      </form>
      <Link className="underline" href={register ? "/auth/sign-in" : "/auth/sign-up"}>
        {register ? "Already registered? Sign in" : "Create an account"}
      </Link>
    </section>
  );
}
