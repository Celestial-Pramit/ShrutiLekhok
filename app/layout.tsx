import type { Metadata } from "next";
import { Noto_Sans_Bengali, Plus_Jakarta_Sans } from "next/font/google";
import Link from "next/link";
import { MainContainer } from "@/components/shared/main-container";
import { MobileBottomNav } from "@/components/shared/mobile-bottom-nav";
import { SiteHeader } from "@/components/shared/site-header";
import { getCurrentProfile } from "@/lib/auth/session";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-plus-jakarta",
  weight: ["400", "500", "600", "700", "800"],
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
      className={`${plusJakarta.variable} ${notoBengali.variable}`}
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
          <div className="cw-frame px-4 py-8 sm:px-6">
            <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-wrap items-center gap-3">
                <p className="font-display text-base font-extrabold tracking-[-0.03em] text-[#0f1113]">
                  ShrutiLekhok
                </p>
                <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#0f1113] bg-white px-2.5 py-0.5 text-[11px] font-bold text-[#0f1113] shadow-[2px_2px_0_#0f1113]">
                  <span
                    className="h-2 w-2 rounded-full border border-[#0f1113] bg-[#12946a]"
                    aria-hidden="true"
                  />
                  SDG 10 · Target 10.2
                </span>
              </div>

              <nav
                aria-label="Footer links"
                className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[13px] font-semibold text-[#4b5563]"
              >
                <Link href="/policy" className="hover:text-[#0f1113]">
                  Policy
                </Link>
                <Link href="/heatmap" className="hover:text-[#0f1113]">
                  Heatmap
                </Link>
                <Link href="/assistant" className="hover:text-[#0f1113]">
                  Assistant
                </Link>
                <Link href="/privacy" className="hover:text-[#0f1113]">
                  Privacy
                </Link>
                <Link href="/docs" className="hover:text-[#0f1113]">
                  Docs
                </Link>
                {profile && dashboardHref ? (
                  <Link href={dashboardHref} className="hover:text-[#0f1113]">
                    Dashboard
                  </Link>
                ) : (
                  <Link href="/auth/sign-in" className="hover:text-[#0f1113]">
                    Sign in
                  </Link>
                )}
              </nav>
            </div>

            <div className="mt-6 flex flex-col gap-1 border-t border-[#0f1113]/15 pt-4 text-xs font-medium text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
              <p>Every Voice Deserves to Be Written · {profileHref ? "Independent coordination tool" : "Bangladesh 2025 Policy Reference"}</p>
              <p>© 2026 ShrutiLekhok</p>
            </div>
          </div>
        </footer>
        <MobileBottomNav profile={profile} />
      </body>
    </html>
  );
}
