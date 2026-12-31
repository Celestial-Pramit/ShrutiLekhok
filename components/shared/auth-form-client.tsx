"use client";

import Link from "next/link";
import { signIn, signInAsDemo, signUp } from "@/app/auth/actions";
import { PasswordInput } from "@/components/shared/password-input";
import { useLocale } from "@/lib/i18n/locale-context";

const field =
  "mt-1.5 block w-full rounded-lg border-2 border-[#0f1113] bg-white p-3 text-sm font-medium text-[#0f1113] shadow-[2px_2px_0_#0f1113] placeholder:text-[#6e7279] focus:border-[#1875ee] focus:outline-none";

const COPY = {
  en: {
    signIn: "Sign in",
    createAccount: "Create account",
    subSignIn: "Welcome back to your private coordination workspace.",
    subSignUp: "Join students and volunteer scribes across Bangladesh.",
    checkEmail: "Check your inbox for a confirmation link.",
    displayName: "Display name",
    roleLegend: "How would you like to use ShrutiLekhok?",
    needScribe: "I need a scribe",
    needScribeDesc: "Find eligible scribes and organize your examinations.",
    student: "Student",
    volunteer: "I want to volunteer",
    volunteerDesc: "Offer your time to support students during exams.",
    scribe: "Scribe",
    email: "Email",
    password: "Password",
    passwordMin: " (at least 8 characters)",
    already: "Already registered? Sign in",
    createLink: "Create an account",
    demoTitle: "Judge Quick Sign-In (Synthetic Demo)",
    demoSub:
      "Isolated evaluation accounts only. Open Student in a normal window and Scribe in an Incognito window to test both sides at once.",
  },
  bn: {
    signIn: "সাইন ইন",
    createAccount: "নতুন অ্যাকাউন্ট খুলুন",
    subSignIn: "আপনার ব্যক্তিগত সমন্বয় প্যানেলে স্বাগতম।",
    subSignUp: "বাংলাদেশের শিক্ষার্থী ও স্বেচ্ছাসেবক শ্রুতিলেখকদের সাথে যুক্ত হোন।",
    checkEmail: "নিশ্চিতকরণ লিংকের জন্য আপনার ইমেইল ইনবক্স দেখুন।",
    displayName: "আপনার নাম",
    roleLegend: "আপনি শ্রুতিলেখক কীভাবে ব্যবহার করতে চান?",
    needScribe: "আমার একজন শ্রুতিলেখক দরকার",
    needScribeDesc: "যোগ্য শ্রুতিলেখক খুঁজুন ও পরীক্ষার সময়সূচি গুছিয়ে নিন।",
    student: "শিক্ষার্থী",
    volunteer: "আমি স্বেচ্ছাসেবক হতে চাই",
    volunteerDesc: "পরীক্ষায় শিক্ষার্থীদের লিখতে সহায়তা করে পাশে থাকুন।",
    scribe: "শ্রুতিলেখক",
    email: "ইমেইল",
    password: "পাসওয়ার্ড",
    passwordMin: " (কমপক্ষে ৮ অক্ষর)",
    already: "আগেই অ্যাকাউন্ট আছে? সাইন ইন করুন",
    createLink: "নতুন অ্যাকাউন্ট তৈরি করুন",
    demoTitle: "জাজদের দ্রুত সাইন ইন (নমুনা অ্যাকাউন্ট)",
    demoSub:
      "দুই পক্ষ একসাথে দেখতে সাধারণ উইন্ডোতে শিক্ষার্থী ও ইনকগনিটো উইন্ডোতে শ্রুতিলেখক অ্যাকাউন্ট খুলুন।",
  },
} as const;

export function AuthFormClient({
  register,
  error,
  checkEmail,
  nextPath,
  requestedRole,
  quickRoles,
}: {
  register: boolean;
  error: string | false;
  checkEmail: boolean;
  nextPath: string;
  requestedRole: "STUDENT" | "SCRIBE";
  quickRoles: { key: string; label: string; email: string }[];
}) {
  const { locale } = useLocale();
  const t = COPY[locale];
  const title = register ? t.createAccount : t.signIn;

  return (
    <section className="mx-auto max-w-md rounded-2xl border-2 border-[#0f1113] bg-white p-6 shadow-[4px_4px_0_#0f1113] sm:p-7">
      <div className="flex items-center gap-3">
        <span className="sl-icon-tile h-10 w-10 bg-[#1875ee] text-white">
          <span className="text-base font-extrabold leading-none">
            {locale === "bn" ? "শ্রু" : "S"}
          </span>
        </span>
        <div>
          <h1 className="font-display text-2xl font-extrabold tracking-[-0.03em] text-[#0f1113]">
            {title}
          </h1>
          <p className="text-xs font-medium text-muted-foreground">
            {register ? t.subSignUp : t.subSignIn}
          </p>
        </div>
      </div>

      {error && (
        <p role="alert" className="mt-3 text-sm font-medium text-destructive">
          {error}
        </p>
      )}
      {checkEmail && (
        <p role="status" className="mt-3 text-sm font-medium text-[#12946a]">
          {t.checkEmail}
        </p>
      )}

      <form action={register ? signUp : signIn} className="my-5 grid gap-4">
        {!register && nextPath && (
          <input type="hidden" name="next" value={nextPath} />
        )}
        {register && (
          <>
            <label className="text-sm font-semibold text-foreground">
              {t.displayName}
              <input
                className={field}
                name="display_name"
                required
                maxLength={80}
                autoComplete="nickname"
              />
            </label>
            <fieldset className="space-y-2">
              <legend className="text-sm font-semibold text-foreground">
                {t.roleLegend}
              </legend>
              <div className="grid gap-2.5 sm:grid-cols-2">
                <label className="flex cursor-pointer flex-col gap-1 rounded-xl border-2 border-[#0f1113]/25 bg-[#fafbfe] p-3.5 text-left transition-colors hover:border-[#0f1113] has-[:checked]:border-[#0f1113] has-[:checked]:bg-[#dbeafe] has-[:checked]:shadow-[2px_2px_0_#0f1113]">
                  <span className="flex items-center gap-2 text-sm font-bold text-foreground">
                    <input
                      type="radio"
                      name="role"
                      value="STUDENT"
                      defaultChecked={requestedRole === "STUDENT"}
                      className="h-4 w-4 accent-primary"
                    />
                    {t.needScribe}
                  </span>
                  <span className="pl-6 text-xs leading-relaxed text-muted-foreground">
                    {t.needScribeDesc}
                  </span>
                  <span className="pl-6 text-[11px] font-bold text-primary">
                    {t.student}
                  </span>
                </label>
                <label className="flex cursor-pointer flex-col gap-1 rounded-xl border-2 border-[#0f1113]/25 bg-[#fafbfe] p-3.5 text-left transition-colors hover:border-[#0f1113] has-[:checked]:border-[#0f1113] has-[:checked]:bg-[#d1fae5] has-[:checked]:shadow-[2px_2px_0_#0f1113]">
                  <span className="flex items-center gap-2 text-sm font-bold text-foreground">
                    <input
                      type="radio"
                      name="role"
                      value="SCRIBE"
                      defaultChecked={requestedRole === "SCRIBE"}
                      className="h-4 w-4 accent-primary"
                    />
                    {t.volunteer}
                  </span>
                  <span className="pl-6 text-xs leading-relaxed text-muted-foreground">
                    {t.volunteerDesc}
                  </span>
                  <span className="pl-6 text-[11px] font-bold text-[#12946a]">
                    {t.scribe}
                  </span>
                </label>
              </div>
            </fieldset>
          </>
        )}
        <label className="text-sm font-semibold text-foreground">
          {t.email}
          <input
            className={field}
            name="email"
            type="email"
            required
            autoComplete="email"
          />
        </label>
        <label className="text-sm font-semibold text-foreground">
          {t.password}
          {register && t.passwordMin}
          <PasswordInput
            name="password"
            required
            minLength={register ? 8 : 1}
            maxLength={256}
            autoComplete={register ? "new-password" : "current-password"}
          />
        </label>
        <button className="cw-btn-primary rounded-lg p-3 text-sm">{title}</button>
      </form>

      <Link
        className="text-sm font-bold text-[#1875ee] underline underline-offset-4 hover:text-[#0f2459]"
        href={register ? "/auth/sign-in" : "/auth/sign-up"}
      >
        {register ? t.already : t.createLink}
      </Link>

      {quickRoles.length > 0 && (
        <div className="mt-6 space-y-3 border-t-2 border-[#0f1113]/10 pt-5">
          <div className="space-y-1">
            <h2 className="text-sm font-bold text-foreground">{t.demoTitle}</h2>
            <p className="text-xs leading-relaxed text-muted-foreground">
              {t.demoSub}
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
                    className="flex h-full w-full flex-col items-start justify-center rounded-xl border-2 border-[#0f1113] bg-[#fafbfe] px-3 py-2.5 text-left text-xs font-medium text-[#0f1113] shadow-[2px_2px_0_#0f1113] transition-colors hover:bg-[#dbeafe]"
                  >
                    <span className="flex items-center gap-1.5 font-bold">
                      <span
                        className={`inline-block h-2.5 w-2.5 rounded-full border border-[#0f1113] ${
                          role.key.includes("ADMIN")
                            ? "bg-[#7e5bdc]"
                            : role.key.includes("SCRIBE") ||
                                role.key.includes("BACKUP")
                              ? "bg-[#12946a]"
                              : "bg-[#1875ee]"
                        }`}
                        aria-hidden="true"
                      />
                      {role.label}
                    </span>
                    <span className="mt-0.5 block truncate pl-4 text-[11px] font-medium text-muted-foreground">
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
