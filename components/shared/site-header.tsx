"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useFormStatus } from "react-dom";
import { BookOpen, ChevronDown, LogOut, Menu, PenTool, X } from "lucide-react";
import { getMyUnreadCounts } from "@/app/actions/notifications";
import { signOut } from "@/app/auth/actions";
import { NotificationBell } from "@/components/shared/notification-bell";
import type { ProfileSummary } from "@/lib/auth/session";
import { formatRole, getInitials } from "@/lib/i18n/labels";
import { UI_COPY, useLocale } from "@/lib/i18n/locale-context";
import { formatUnreadBadge } from "@/lib/supabase/notifications-rpc";

interface NavLink {
  href: string;
  label: string;
  matchPrefix?: string;
}

const GUEST_LINKS: readonly NavLink[] = [
  { href: "/policy", label: "Policy", matchPrefix: "/policy" },
  { href: "/heatmap", label: "Heatmap", matchPrefix: "/heatmap" },
  { href: "/privacy", label: "Privacy", matchPrefix: "/privacy" },
];

const STUDENT_LINKS: readonly NavLink[] = [
  { href: "/student", label: "My Exam Plans", matchPrefix: "/student" },
  { href: "/messages", label: "Messages", matchPrefix: "/messages" },
  { href: "/assistant", label: "Assistant", matchPrefix: "/assistant" },
  { href: "/heatmap", label: "Heatmap", matchPrefix: "/heatmap" },
  { href: "/policy", label: "Policy", matchPrefix: "/policy" },
];

const SCRIBE_LINKS: readonly NavLink[] = [
  { href: "/scribe", label: "Invitations", matchPrefix: "/scribe" },
  {
    href: "/scribe/availability",
    label: "Availability",
    matchPrefix: "/scribe/availability",
  },
  { href: "/messages", label: "Messages", matchPrefix: "/messages" },
  { href: "/assistant", label: "Assistant", matchPrefix: "/assistant" },
  { href: "/heatmap", label: "Heatmap", matchPrefix: "/heatmap" },
];

const ADMIN_LINKS: readonly NavLink[] = [
  {
    href: "/admin/verification",
    label: "Verification",
    matchPrefix: "/admin/verification",
  },
  { href: "/admin/reports", label: "Reports", matchPrefix: "/admin/reports" },
  { href: "/admin/audit", label: "Audit", matchPrefix: "/admin/audit" },
  { href: "/heatmap", label: "Heatmap", matchPrefix: "/heatmap" },
  { href: "/policy", label: "Policy", matchPrefix: "/policy" },
];

function getNavLinks(profile: ProfileSummary | null): readonly NavLink[] {
  if (!profile) return GUEST_LINKS;
  switch (profile.role) {
    case "STUDENT":
      return STUDENT_LINKS;
    case "SCRIBE":
      return SCRIBE_LINKS;
    case "ADMIN":
      return ADMIN_LINKS;
  }
}

function getDashboardHref(profile: ProfileSummary): string {
  switch (profile.role) {
    case "STUDENT":
      return "/student";
    case "SCRIBE":
      return "/scribe";
    case "ADMIN":
      return "/admin";
  }
}

function getProfileHref(profile: ProfileSummary): string | null {
  switch (profile.role) {
    case "STUDENT":
      return "/student/profile";
    case "SCRIBE":
      return "/scribe/profile";
    case "ADMIN":
      return null;
  }
}

function isLinkActive(pathname: string, link: NavLink): boolean {
  if (link.href === "/scribe") {
    return pathname === "/scribe";
  }
  const target = link.matchPrefix ?? link.href;
  return pathname === target || pathname.startsWith(`${target}/`);
}

function SignOutButton({ mobile = false }: { mobile?: boolean }) {
  const { pending } = useFormStatus();
  return (
    <button
      role={mobile ? undefined : "menuitem"}
      type="submit"
      disabled={pending}
      className={mobile
        ? "inline-flex h-10 w-full items-center justify-center gap-2 rounded-md border border-border bg-white px-4 text-sm font-medium text-destructive hover:bg-destructive/5 disabled:opacity-60"
        : "flex w-full items-center gap-2 px-3.5 py-2 text-left text-sm font-medium text-destructive hover:bg-destructive/5 disabled:opacity-60"}
    >
      <LogOut className="h-4 w-4" aria-hidden="true" />
      {pending ? "Signing out..." : "Sign out"}
    </button>
  );
}

export function SiteHeader({
  profile,
}: {
  profile: ProfileSummary | null;
}) {
  const pathname = usePathname() ?? "/";
  const { locale, setLocale } = useLocale();
  const t = UI_COPY[locale];
  const [openPath, setOpenPath] = React.useState<string | null>(null);
  const [menuPath, setMenuPath] = React.useState<string | null>(null);
  const [unreadMessages, setUnreadMessages] = React.useState(0);
  const [unreadNotifications, setUnreadNotifications] = React.useState(0);
  const menuRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (!profile) return;
    let active = true;
    const poll = async () => {
      if (!active || document.hidden) return;
      const res = await getMyUnreadCounts();
      if (active && res.ok) {
        setUnreadMessages(res.data.messages);
        setUnreadNotifications(res.data.notifications);
      }
    };
    void poll();
    const timer = window.setInterval(() => {
      void poll();
    }, 30_000);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, [profile]);

  const effectiveUnreadMessages = profile ? unreadMessages : 0;
  const effectiveUnreadNotifications = profile ? unreadNotifications : 0;
  const msgBadge = formatUnreadBadge(effectiveUnreadMessages);

  const open = openPath === pathname;
  const menuOpen = menuPath === pathname;
  const setOpen = (next: boolean | ((prev: boolean) => boolean)) => {
    const value = typeof next === "function" ? next(open) : next;
    setOpenPath(value ? pathname : null);
  };
  const setMenuOpen = (next: boolean | ((prev: boolean) => boolean)) => {
    const value = typeof next === "function" ? next(menuOpen) : next;
    setMenuPath(value ? pathname : null);
  };

  const navLinks = getNavLinks(profile).map((link) => {
    const labelMap: Record<string, string> = {
      "/policy": t.nav.policy,
      "/heatmap": t.nav.heatmap,
      "/privacy": t.nav.privacy,
      "/student": t.nav.examPlans,
      "/messages": t.nav.messages,
      "/assistant": t.nav.assistant,
      "/scribe": t.nav.invitations,
      "/scribe/availability": t.nav.availability,
      "/admin/verification": t.nav.verification,
      "/admin/reports": t.nav.reports,
      "/admin/audit": t.nav.audit,
    };
    return { ...link, label: labelMap[link.href] ?? link.label };
  });
  const initials = profile ? getInitials(profile.displayName) : "";
  const roleLabel = profile
    ? locale === "bn"
      ? profile.role === "STUDENT"
        ? "শিক্ষার্থী"
        : profile.role === "SCRIBE"
          ? "শ্রুতিলেখক"
          : "প্রশাসক"
      : formatRole(profile.role)
    : "";
  const dashboardHref = profile ? getDashboardHref(profile) : "/";
  const profileHref = profile ? getProfileHref(profile) : null;

  React.useEffect(() => {
    if (!menuOpen) return;
    function handleOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuPath(null);
      }
    }
    function handleKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setMenuPath(null);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleKey);
    };
  }, [menuOpen]);

  return (
    <header className="sticky top-0 z-50 w-full border-b-2 border-[#0f1113] bg-white/95 backdrop-blur-lg">
      <div className="cw-frame flex min-h-[60px] items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex items-center gap-4">
          <Link
            href="/"
            onClick={() => setOpen(false)}
            className="flex items-center gap-2.5 focus-visible:rounded-sm"
          >
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-[#1875ee] text-white shadow-[1.5px_1.5px_0_#0f1113]">
              <PenTool className="h-4 w-4" aria-hidden="true" />
            </span>
            <span className="font-display text-[17px] font-bold tracking-[-0.03em] text-foreground">
              {profile?.role === "ADMIN" ? t.adminBrand : t.brand}
            </span>
          </Link>

          <span
            className="hidden h-4 w-px bg-border md:inline-block"
            aria-hidden="true"
          />

          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-1 md:flex"
          >
            {navLinks.map((link) => {
              const active = isLinkActive(pathname, link);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[13.5px] font-bold transition-colors ${
                    active
                      ? "border-[1.5px] border-[#0f1113] bg-[#dbeafe] text-[#0f2459] shadow-[2px_2px_0_#0f1113]"
                      : "border-[1.5px] border-transparent text-[#4b5563] hover:border-[#0f1113]/20 hover:bg-[#f4f6fa] hover:text-[#0f1113]"
                  }`}
                >
                  {link.label}
                  {link.href === "/messages" && msgBadge && (
                    <span
                      aria-label={`${unreadMessages} unread`}
                      className="inline-flex min-w-[18px] items-center justify-center rounded-full bg-[#1875ee] px-1 text-[10px] font-bold leading-[18px] text-white"
                    >
                      {msgBadge}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        {profile ? (
          <div className="relative hidden items-center gap-2 md:flex" ref={menuRef}>
            <Link
              href="/docs"
              aria-current={pathname === "/docs" ? "page" : undefined}
              className={`inline-flex h-9 items-center gap-1.5 rounded-xl border-2 border-[#0f1113] px-2.5 text-xs font-bold shadow-[2px_2px_0_#0f1113] transition-colors ${
                pathname === "/docs"
                  ? "bg-[#dbeafe] text-[#0f2459]"
                  : "bg-white text-[#0f1113] hover:bg-[#fef3c7]"
              }`}
            >
              <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{locale === "bn" ? "নির্দেশিকা" : "Documentation"}</span>
            </Link>
            <div
              role="group"
              aria-label="Language"
              className="inline-flex rounded-xl border-2 border-[#0f1113] bg-white p-0.5 shadow-[2px_2px_0_#0f1113]"
            >
              <button
                type="button"
                onClick={() => setLocale("en")}
                aria-pressed={locale === "en"}
                className={`rounded-lg px-2 py-1 text-[11px] font-bold transition-colors ${
                  locale === "en"
                    ? "bg-[#1875ee] text-white"
                    : "text-[#4b5563] hover:text-[#0f1113]"
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => setLocale("bn")}
                aria-pressed={locale === "bn"}
                className={`rounded-lg px-2 py-1 text-[11px] font-bold transition-colors ${
                  locale === "bn"
                    ? "bg-[#1875ee] text-white"
                    : "text-[#4b5563] hover:text-[#0f1113]"
                }`}
              >
                বাংলা
              </button>
            </div>
            <NotificationBell
              unreadCount={effectiveUnreadNotifications}
              onCountChange={setUnreadNotifications}
            />
            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              aria-expanded={menuOpen}
              aria-haspopup="menu"
              aria-label={`Account menu for ${profile.displayName}`}
              className="flex items-center gap-2.5 rounded-xl border-2 border-[#0f1113] bg-white px-2.5 py-1.5 text-left shadow-[2px_2px_0_#0f1113] transition-colors hover:bg-[#f4f6fa] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1875ee]"
            >
              <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md border-[1.5px] border-[#0f1113] bg-[#1875ee] text-xs font-bold text-white">
                {initials}
              </span>
              <span className="min-w-0 leading-tight">
                <span className="block max-w-[140px] truncate text-[13px] font-semibold text-foreground">
                  {profile.displayName}
                </span>
                <span className="block text-[11px] font-medium text-muted-foreground">
                  {roleLabel}
                </span>
              </span>
              <ChevronDown
                className={`h-3.5 w-3.5 text-muted-foreground transition-transform ${
                  menuOpen ? "rotate-180" : ""
                }`}
                aria-hidden="true"
              />
            </button>

            {menuOpen && (
              <div
                role="menu"
                aria-label="Account options"
                className="absolute right-0 top-[calc(100%+10px)] w-60 overflow-hidden rounded-xl border-2 border-[#0f1113] bg-white py-1.5 shadow-[4px_4px_0_#0f1113]"
              >
                <div className="border-b border-border px-3.5 py-2.5">
                  <p className="truncate text-sm font-semibold text-foreground">
                    {profile.displayName}
                  </p>
                  <p className="text-xs text-muted-foreground">{roleLabel}</p>
                </div>
                <div className="py-1">
                  <Link
                    role="menuitem"
                    href={dashboardHref}
                    className="block px-3.5 py-2 text-sm font-medium text-foreground hover:bg-[#f4f4f6]"
                  >
                    {t.menu.dashboard}
                  </Link>
                  {profileHref && (
                    <Link
                      role="menuitem"
                      href={profileHref}
                      className="block px-3.5 py-2 text-sm font-medium text-foreground hover:bg-[#f4f4f6]"
                    >
                      {t.menu.profile}
                    </Link>
                  )}
                  <Link
                    role="menuitem"
                    href="/messages"
                    className="block px-3.5 py-2 text-sm font-medium text-foreground hover:bg-[#f4f4f6]"
                  >
                    {t.menu.messages}
                  </Link>
                  <Link
                    role="menuitem"
                    href="/account"
                    className="block px-3.5 py-2 text-sm font-medium text-foreground hover:bg-[#f4f4f6]"
                  >
                    {t.menu.settings}
                  </Link>
                  <Link
                    role="menuitem"
                    href="/account/reports"
                    className="block px-3.5 py-2 text-sm font-medium text-foreground hover:bg-[#f4f4f6]"
                  >
                    {t.menu.myReports}
                  </Link>
                </div>
                <div className="border-t border-border py-1">
                  <Link
                    role="menuitem"
                    href="/policy"
                    className="block px-3.5 py-2 text-sm font-medium text-muted-foreground hover:bg-[#f4f4f6] hover:text-foreground"
                  >
                    {t.menu.policyCenter}
                  </Link>
                  <Link
                    role="menuitem"
                    href="/docs"
                    className="block px-3.5 py-2 text-sm font-medium text-muted-foreground hover:bg-[#f4f4f6] hover:text-foreground"
                  >
                    {t.menu.docs}
                  </Link>
                </div>
                <div className="border-t border-border pt-1">
                  <form action={signOut}>
                    <SignOutButton />
                  </form>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="hidden items-center gap-2.5 md:flex">
            <Link
              href="/docs"
              aria-current={pathname === "/docs" ? "page" : undefined}
              className={`inline-flex h-9 items-center gap-1.5 rounded-xl border-2 border-[#0f1113] px-2.5 text-xs font-bold shadow-[2px_2px_0_#0f1113] transition-colors ${
                pathname === "/docs"
                  ? "bg-[#dbeafe] text-[#0f2459]"
                  : "bg-white text-[#0f1113] hover:bg-[#fef3c7]"
              }`}
            >
              <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{locale === "bn" ? "নির্দেশিকা" : "Documentation"}</span>
            </Link>
            <div
              role="group"
              aria-label="Language"
              className="inline-flex rounded-xl border-2 border-[#0f1113] bg-white p-0.5 shadow-[2px_2px_0_#0f1113]"
            >
              <button
                type="button"
                onClick={() => setLocale("en")}
                aria-pressed={locale === "en"}
                className={`rounded-lg px-2 py-1 text-[11px] font-bold transition-colors ${
                  locale === "en"
                    ? "bg-[#1875ee] text-white"
                    : "text-[#4b5563] hover:text-[#0f1113]"
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => setLocale("bn")}
                aria-pressed={locale === "bn"}
                className={`rounded-lg px-2 py-1 text-[11px] font-bold transition-colors ${
                  locale === "bn"
                    ? "bg-[#1875ee] text-white"
                    : "text-[#4b5563] hover:text-[#0f1113]"
                }`}
              >
                বাংলা
              </button>
            </div>
            <Link
              href="/auth/sign-in"
              className="rounded-[7px] px-2.5 py-1.5 text-[13.5px] font-bold text-[#4b5563] transition-colors hover:bg-[#f4f4f6] hover:text-[#0f1113]"
            >
              {t.nav.signIn}
            </Link>
            <Link
              href="/auth/sign-up"
              className="cw-btn-primary inline-flex h-9 items-center justify-center rounded-lg px-3.5 text-[13.5px]"
            >
              {t.nav.getStarted}
            </Link>
          </div>
        )}

        <div className="flex items-center gap-2 md:hidden">
          <button
            type="button"
            onClick={() => setLocale(locale === "en" ? "bn" : "en")}
            aria-label={locale === "en" ? "Switch to Bangla" : "Switch to English"}
            className="inline-flex h-9 items-center justify-center rounded-lg border-2 border-[#0f1113] bg-white px-2 text-xs font-bold text-[#0f1113] shadow-[2px_2px_0_#0f1113]"
          >
            {locale === "en" ? "বাংলা" : "EN"}
          </button>
          {profile ? (
            <>
              <NotificationBell
              unreadCount={effectiveUnreadNotifications}
              onCountChange={setUnreadNotifications}
            />
              <Link
                href={profileHref ?? dashboardHref}
                aria-label={`${profile.displayName} (${roleLabel})`}
                className="inline-flex h-9 w-9 items-center justify-center rounded-md bg-[#e8f2fe] text-xs font-bold text-[#1875ee]"
              >
                {initials}
              </Link>
            </>
          ) : (
            <Link
              href="/auth/sign-in"
              className="rounded-md px-2.5 py-1.5 text-sm font-medium text-foreground hover:bg-[#f4f4f6]"
            >
              Sign in
            </Link>
          )}
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? "Close menu" : "Open menu"}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border-2 border-[#0f1113] bg-white text-[#0f1113] shadow-[2px_2px_0_#0f1113] hover:bg-[#f4f6fa]"
          >
            {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {open && (
        <div
          id="mobile-nav"
          className="border-t border-border bg-white px-4 py-4 shadow-[0_24px_48px_-24px_rgba(16,24,40,0.18)] md:hidden"
        >
          {profile && (
            <div className="mb-3 flex items-center gap-3 rounded-md border border-border bg-[#fcfcfd] px-3 py-2.5">
              <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-[#e8f2fe] text-xs font-bold text-[#1875ee]">
                {initials}
              </span>
              <div className="min-w-0 leading-tight">
                <p className="truncate text-sm font-semibold text-foreground">
                  {profile.displayName}
                </p>
                <p className="text-xs text-muted-foreground">{roleLabel}</p>
              </div>
            </div>
          )}

          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            {navLinks.map((link) => {
              const active = isLinkActive(pathname, link);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  onClick={() => setOpen(false)}
                  className={`flex items-center justify-between rounded-md px-3 py-2.5 text-sm font-medium ${
                    active
                      ? "bg-[#e8f2fe] text-[#1875ee]"
                      : "text-foreground hover:bg-[#f6f6f8]"
                  }`}
                >
                  <span>{link.label}</span>
                  {link.href === "/messages" && msgBadge && (
                    <span className="inline-flex min-w-[20px] items-center justify-center rounded-full bg-[#1875ee] px-1.5 text-[11px] font-bold leading-[20px] text-white">
                      {msgBadge}
                    </span>
                  )}
                </Link>
              );
            })}
            {profile && profileHref && (
              <Link
                href={profileHref}
                onClick={() => setOpen(false)}
                className="rounded-md px-3 py-2.5 text-sm font-medium text-foreground hover:bg-[#f6f6f8]"
              >
                {t.menu.profile}
              </Link>
            )}
            <Link
              href="/docs"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2 rounded-md px-3 py-2.5 text-sm font-bold text-[#0f1113] hover:bg-[#fef3c7]"
            >
              <BookOpen className="h-4 w-4" aria-hidden="true" />
              {locale === "bn" ? "নির্দেশিকা" : "Documentation"}
            </Link>
          </nav>

          <div className="mt-4 flex flex-col gap-2 border-t border-border pt-4">
            {profile ? (
              <form action={signOut}>
                <SignOutButton mobile />
              </form>
            ) : (
              <>
                <Link
                  href="/auth/sign-in"
                  onClick={() => setOpen(false)}
                  className="cw-btn-secondary inline-flex h-10 items-center justify-center rounded-md px-4 text-sm"
                >
                  Sign in
                </Link>
                <Link
                  href="/auth/sign-up"
                  onClick={() => setOpen(false)}
                  className="cw-btn-primary inline-flex h-10 items-center justify-center rounded-md px-4 text-sm"
                >
                  Get started
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
