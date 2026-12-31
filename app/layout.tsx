import type { Metadata } from "next";
import { Noto_Sans_Bengali, Plus_Jakarta_Sans } from "next/font/google";
import { MainContainer } from "@/components/shared/main-container";
import { MobileBottomNav } from "@/components/shared/mobile-bottom-nav";
import { SiteFooter } from "@/components/shared/site-footer";
import { SiteHeader } from "@/components/shared/site-header";
import { getCurrentProfile } from "@/lib/auth/session";
import { LocaleProvider } from "@/lib/i18n/locale-context";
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

        <LocaleProvider>
          <SiteHeader key={profile?.id ?? "guest"} profile={profile} />

          <MainContainer>{children}</MainContainer>

          <SiteFooter dashboardHref={dashboardHref} hasProfile={Boolean(profileHref)} />
          <MobileBottomNav profile={profile} />
        </LocaleProvider>
      </body>
    </html>
  );
}
