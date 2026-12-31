"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CalendarClock,
  ClipboardList,
  Inbox,
  MessageSquareText,
  Sparkles,
  UserCircle2,
} from "lucide-react";
import type { ProfileSummary } from "@/lib/auth/session";
import { UI_COPY, useLocale } from "@/lib/i18n/locale-context";

interface BottomNavItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  matchExact?: boolean;
}

const STUDENT_ITEMS: readonly BottomNavItem[] = [
  { href: "/student", label: "Plans", icon: ClipboardList },
  { href: "/messages", label: "Messages", icon: MessageSquareText },
  { href: "/assistant", label: "Assistant", icon: Sparkles },
  { href: "/student/profile", label: "Profile", icon: UserCircle2 },
];

const SCRIBE_ITEMS: readonly BottomNavItem[] = [
  { href: "/scribe", label: "Invites", icon: Inbox, matchExact: true },
  { href: "/scribe/availability", label: "Schedule", icon: CalendarClock },
  { href: "/messages", label: "Messages", icon: MessageSquareText },
  { href: "/scribe/profile", label: "Profile", icon: UserCircle2 },
];

export function MobileBottomNav({
  profile,
}: {
  profile: ProfileSummary | null;
}) {
  const pathname = usePathname() ?? "/";
  const { locale } = useLocale();
  const t = UI_COPY[locale].mobile;
  if (!profile || profile.role === "ADMIN") return null;

  const items = (profile.role === "STUDENT" ? STUDENT_ITEMS : SCRIBE_ITEMS).map(
    (item) => {
      const labelMap: Record<string, string> = {
        "/student": t.plans,
        "/messages": t.messages,
        "/assistant": t.assistant,
        "/student/profile": t.profile,
        "/scribe": t.invites,
        "/scribe/availability": t.schedule,
        "/scribe/profile": t.profile,
      };
      return { ...item, label: labelMap[item.href] ?? item.label };
    },
  );

  return (
    <nav
      aria-label="Mobile quick navigation"
      className="fixed inset-x-0 bottom-0 z-40 border-t-2 border-[#0f1113] bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:hidden"
    >
      <div className="grid grid-cols-4">
        {items.map(({ href, label, icon: Icon, matchExact }) => {
          const active = matchExact
            ? pathname === href
            : pathname === href || pathname.startsWith(`${href}/`);
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={`flex min-h-[56px] flex-col items-center justify-center gap-0.5 text-[11px] font-bold transition-colors ${
                active
                  ? "bg-[#dbeafe] text-[#0f2459]"
                  : "text-[#4b5563] hover:text-[#0f1113]"
              }`}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              <span>{label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
