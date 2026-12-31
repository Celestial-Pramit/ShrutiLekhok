"use client";

import Link from "next/link";
import { UI_COPY, useLocale } from "@/lib/i18n/locale-context";

export function SiteFooter({
  dashboardHref,
  hasProfile,
}: {
  dashboardHref: string | null;
  hasProfile: boolean;
}) {
  const { locale } = useLocale();
  const t = UI_COPY[locale];

  return (
    <footer className="border-t-2 border-[#0f1113] bg-[#fafbfe]">
      <div className="cw-frame px-4 py-8 sm:px-6">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-3">
            <p className="font-display text-base font-extrabold tracking-[-0.03em] text-[#0f1113]">
              {t.brand}
            </p>
            <span className="text-xs font-medium text-muted-foreground">
              {t.footer.tagline}
            </span>
          </div>

          <nav
            aria-label="Footer links"
            className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[13px] font-semibold text-[#4b5563]"
          >
            <Link href="/policy" className="hover:text-[#0f1113]">
              {t.footer.policy}
            </Link>
            <Link href="/heatmap" className="hover:text-[#0f1113]">
              {t.footer.heatmap}
            </Link>
            <Link href="/assistant" className="hover:text-[#0f1113]">
              {t.footer.assistant}
            </Link>
            <Link href="/privacy" className="hover:text-[#0f1113]">
              {t.footer.privacy}
            </Link>
            <Link href="/docs" className="hover:text-[#0f1113]">
              {t.footer.docs}
            </Link>
            {dashboardHref ? (
              <Link href={dashboardHref} className="hover:text-[#0f1113]">
                {t.footer.dashboard}
              </Link>
            ) : (
              <Link href="/auth/sign-in" className="hover:text-[#0f1113]">
                {t.footer.signIn}
              </Link>
            )}
          </nav>
        </div>

        <div className="mt-6 flex flex-col gap-1 border-t border-[#0f1113]/15 pt-4 text-xs font-medium text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>{hasProfile ? t.footer.independent : t.footer.subline}</p>
          <p>© 2026 {t.brand}</p>
        </div>
      </div>
    </footer>
  );
}
