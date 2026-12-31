import Link from "next/link";
import { signIn, signInAsDemo, signUp } from "@/app/auth/actions";
import { PasswordInput } from "@/components/shared/password-input";
import { getDemoQuickRoles } from "@/lib/auth/demo-access";

const errors = new Map([
  ["not_configured", "Sign-in is unavailable until Supabase is configured."],
  ["access", "Your profile is unavailable. Contact the team for help."],
  ["credentials", "Check your email and password and try again."],
  ["demo_disabled", "Demo quick sign-in is disabled or not configured."],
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
  const nextPath =
    typeof query.next === "string" &&
    query.next.startsWith("/") &&
    !query.next.startsWith("//") &&
    !query.next.includes("\\")
      ? query.next
      : "";
  const title = register ? "Create account" : "Sign in";
  const requestedRole = query.role === "SCRIBE" ? "SCRIBE" : "STUDENT";
  const quickRoles = register ? [] : getDemoQuickRoles();
  return (
    <section className="mx-auto max-w-md rounded-xl border border-border bg-card p-6">
      <h1 className="text-2xl font-bold">{title}</h1>
      {error && <p role="alert" className="mt-3 text-sm text-destructive">{error}</p>}
      {query.check === "email" && <p role="status">Check your inbox for a confirmation link.</p>}
      <form action={register ? signUp : signIn} className="my-5 grid gap-4">
        {!register && nextPath && <input type="hidden" name="next" value={nextPath} />}
        {register && <>
          <label className="text-sm font-medium text-foreground">Display name<input className={field} name="display_name" required maxLength={80} autoComplete="nickname" /></label>
          <fieldset className="space-y-2">
            <legend className="text-sm font-medium text-foreground">
              How would you like to use ShrutiLekhok?
            </legend>
            <div className="grid gap-2.5 sm:grid-cols-2">
              <label className="flex cursor-pointer flex-col gap-1 rounded-lg border border-border bg-background p-3.5 text-left transition-colors hover:bg-muted/60 has-[:checked]:border-primary has-[:checked]:bg-primary/5">
                <span className="flex items-center gap-2 text-sm font-semibold text-foreground">
                  <input
                    type="radio"
                    name="role"
                    value="STUDENT"
                    defaultChecked={requestedRole === "STUDENT"}
                    className="h-4 w-4 accent-primary"
                  />
                  I need a scribe
                </span>
                <span className="pl-6 text-xs leading-relaxed text-muted-foreground">
                  Find eligible scribes and organize your examinations.
                </span>
                <span className="pl-6 text-[11px] font-medium text-primary">
                  Student
                </span>
              </label>
              <label className="flex cursor-pointer flex-col gap-1 rounded-lg border border-border bg-background p-3.5 text-left transition-colors hover:bg-muted/60 has-[:checked]:border-primary has-[:checked]:bg-primary/5">
                <span className="flex items-center gap-2 text-sm font-semibold text-foreground">
                  <input
                    type="radio"
                    name="role"
                    value="SCRIBE"
                    defaultChecked={requestedRole === "SCRIBE"}
                    className="h-4 w-4 accent-primary"
                  />
                  I want to volunteer
                </span>
                <span className="pl-6 text-xs leading-relaxed text-muted-foreground">
                  Offer your time to support students during exams.
                </span>
                <span className="pl-6 text-[11px] font-medium text-primary">
                  Scribe
                </span>
              </label>
            </div>
          </fieldset>
        </>}
        <label>Email<input className={field} name="email" type="email" required autoComplete="email" /></label>
        <label className="text-sm font-medium text-foreground">Password{register && " (at least 8 characters)"}
          <PasswordInput
            name="password"
            required
            minLength={register ? 8 : 1}
            maxLength={256}
            autoComplete={register ? "new-password" : "current-password"}
          />
        </label>
        <button className="rounded-md bg-primary p-3 font-semibold text-primary-foreground">{title}</button>
      </form>
      <Link className="underline" href={register ? "/auth/sign-in" : "/auth/sign-up"}>
        {register ? "Already registered? Sign in" : "Create an account"}
      </Link>

      {quickRoles.length > 0 && (
        <div className="mt-6 space-y-3 border-t border-border pt-5">
          <div className="space-y-1">
            <h2 className="text-sm font-semibold text-foreground">
              Judge Quick Sign-In (Synthetic Demo)
            </h2>
            <p className="text-xs leading-relaxed text-muted-foreground">
              Isolated evaluation accounts only. Open Student in a normal window
              and Scribe in an Incognito window to test both sides at once.
            </p>
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            {quickRoles.map((role, index) => {
              const spanLast =
                quickRoles.length % 2 === 1 && index === quickRoles.length - 1;
              return (
                <form
                  key={role.key}
                  action={signInAsDemo}
                  className={spanLast ? "sm:col-span-2" : undefined}
                >
                  <input type="hidden" name="demo_role" value={role.key} />
                  {nextPath && <input type="hidden" name="next" value={nextPath} />}
                  <button
                    type="submit"
                    className={`flex h-full w-full flex-col justify-center rounded-md border border-border bg-muted/50 px-3 py-2 text-xs font-medium text-foreground transition-colors hover:bg-muted ${
                      spanLast ? "items-center text-center" : "items-start text-left"
                    }`}
                  >
                    <span className="block font-semibold">{role.label}</span>
                    <span className="block truncate text-[11px] font-normal text-muted-foreground">
                      {role.email}
                    </span>
                  </button>
                </form>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
