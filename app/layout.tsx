import type { Metadata } from "next";
import { Inter, Noto_Sans_Bengali, Plus_Jakarta_Sans } from "next/font/google";
import Link from "next/link";
import { MainContainer } from "@/components/shared/main-container";
import { MobileBottomNav } from "@/components/shared/mobile-bottom-nav";
import { SiteHeader } from "@/components/shared/site-header";
import { getCurrentProfile } from "@/lib/auth/session";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-plus-jakarta",
  weight: ["600", "700", "800"],
  display: "swap",
});

const notoBengali = Noto_Sans_Bengali({
  subsets: ["bengali"],
  variable: "--font-bengali",
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "ShrutiLekhok — Every Voice Deserves to Be Written",
  description:
    "Policy-aware scribe coordination and exam preparation workspace for students in Bangladesh.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const profile = await getCurrentProfile();
  const dashboardHref = profile
    ? profile.role === "STUDENT"
      ? "/student"
      : profile.role === "SCRIBE"
        ? "/scribe"
        : "/admin/verification"
    : null;
  const profileHref =
    profile?.role === "STUDENT"
      ? "/student/profile"
      : profile?.role === "SCRIBE"
        ? "/scribe/profile"
        : null;

  return (
    <html
      data-scroll-behavior="smooth"
      lang="en"
      className={`${inter.variable} ${plusJakarta.variable} ${notoBengali.variable}`}
    >
      <body
        className={`min-h-screen bg-background text-foreground antialiased ${
          profile && profile.role !== "ADMIN" ? "pb-16 md:pb-0" : ""
        }`}
      >
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-md focus:bg-primary focus:px-3 focus:py-2 focus:text-sm focus:font-medium focus:text-primary-foreground"
        >
          Skip to main content
        </a>

        <SiteHeader key={profile?.id ?? "guest"} profile={profile} />

        <MainContainer>{children}</MainContainer>

        <footer className="border-t-2 border-[#0f1113] bg-[#fafbfe]">
          <div className="cw-frame px-4 py-12 sm:px-6">
            <div className="grid gap-8 md:grid-cols-[minmax(220px,1.4fr)_1fr_1fr_1fr]">
              <div className="space-y-3">
                <p className="font-display text-lg font-bold tracking-[-0.03em] text-foreground">
                  ShrutiLekhok
                </p>
                <p className="max-w-xs text-[13.5px] leading-relaxed text-muted-foreground">
                  Every Voice Deserves to Be Written. Policy-aware scribe
                  coordination for public and class examinations in Bangladesh.
                </p>
                <div className="inline-flex items-center gap-2 rounded-full border-2 border-[#0f1113] bg-white px-3 py-1 text-xs font-bold text-[#0f1113] shadow-[2px_2px_0_#0f1113]">
                  <span
                    className="h-2.5 w-2.5 rounded-full border border-[#0f1113] bg-[#12946a]"
                    aria-hidden="true"
                  />
                  SDG 10 · Target 10.2
                </div>
              </div>

              <div className="space-y-2.5 text-[13.5px]">
                <p className="cw-eyebrow">Platform</p>
                <ul className="space-y-2 text-muted-foreground">
                  <li>
                    <Link href="/student" className="hover:text-foreground">
                      Student Workspace
                    </Link>
                  </li>
                  <li>
                    <Link href="/scribe" className="hover:text-foreground">
                      Scribe Portal
                    </Link>
                  </li>
                  <li>
                    <Link href="/assistant" className="hover:text-foreground">
                      Bilingual Assistant
                    </Link>
                  </li>
                </ul>
              </div>

              <div className="space-y-2.5 text-[13.5px]">
                <p className="cw-eyebrow">Resources</p>
                <ul className="space-y-2 text-muted-foreground">
                  <li>
                    <Link href="/policy" className="hover:text-foreground">
                      Official Policy Center
                    </Link>
                  </li>
                  <li>
                    <Link href="/heatmap" className="hover:text-foreground">
                      64-District Heatmap
                    </Link>
                  </li>
                  <li>
                    <Link href="/policy#sources" className="hover:text-foreground">
                      Official Sources
                    </Link>
                  </li>
                  <li>
                    <Link href="/docs" className="hover:text-foreground">
                      Documentation
                    </Link>
                  </li>
                </ul>
              </div>

              <div className="space-y-2.5 text-[13.5px]">
                <p className="cw-eyebrow">Trust</p>
                <ul className="space-y-2 text-muted-foreground">
                  <li>
                    <Link href="/privacy" className="hover:text-foreground">
                      Privacy &amp; Safeguarding
                    </Link>
                  </li>
                  {profile && dashboardHref ? (
                    <>
                      <li>
                        <Link
                          href={dashboardHref}
                          className="hover:text-foreground"
                        >
                          My dashboard
                        </Link>
                      </li>
                      <li>
                        <Link href="/messages" className="hover:text-foreground">
                          Messages
                        </Link>
                      </li>
                      {profileHref && (
                        <li>
                          <Link
                            href={profileHref}
                            className="hover:text-foreground"
                          >
                            Profile &amp; contact
                          </Link>
                        </li>
                      )}
                    </>
                  ) : (
                    <>
                      <li>
                        <Link
                          href="/auth/sign-in"
                          className="hover:text-foreground"
                        >
                          Sign in
                        </Link>
                      </li>
                      <li>
                        <Link
                          href="/auth/sign-up"
                          className="hover:text-foreground"
                        >
                          Create account
                        </Link>
                      </li>
                    </>
                  )}
                </ul>
              </div>
            </div>

            <div className="mt-10 flex flex-col gap-2 border-t border-border pt-6 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
              <p>
                Coordination tool only — examination authorities make all formal
                decisions independently.
              </p>
              <p>© 2026 ShrutiLekhok</p>
            </div>
          </div>
        </footer>
        <MobileBottomNav profile={profile} />
      </body>
    </html>
  );
}
