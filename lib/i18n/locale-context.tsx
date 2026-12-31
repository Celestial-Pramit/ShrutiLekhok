"use client";

import * as React from "react";

export type AppLocale = "en" | "bn";

const STORAGE_KEY = "sl_locale";

interface LocaleContextValue {
  locale: AppLocale;
  setLocale: (next: AppLocale) => void;
  toggleLocale: () => void;
}

const LocaleContext = React.createContext<LocaleContextValue>({
  locale: "en",
  setLocale: () => {},
  toggleLocale: () => {},
});

const listeners = new Set<() => void>();

function readLocaleSnapshot(): AppLocale {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    return saved === "bn" ? "bn" : "en";
  } catch {
    return "en";
  }
}

function getServerLocaleSnapshot(): AppLocale {
  return "en";
}

function subscribeLocale(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/**
 * Global English / humanized Bangla locale provider persisted in localStorage
 * and synced with <html lang="en|bn">.
 */
export function LocaleProvider({ children }: { children: React.ReactNode }) {
  const locale = React.useSyncExternalStore(
    subscribeLocale,
    readLocaleSnapshot,
    getServerLocaleSnapshot,
  );

  React.useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  const setLocale = React.useCallback((next: AppLocale) => {
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Ignore storage write errors
    }
    document.documentElement.lang = next;
    for (const listener of listeners) listener();
  }, []);

  const toggleLocale = React.useCallback(() => {
    setLocale(locale === "en" ? "bn" : "en");
  }, [locale, setLocale]);

  const value = React.useMemo(
    () => ({ locale, setLocale, toggleLocale }),
    [locale, setLocale, toggleLocale],
  );

  return (
    <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>
  );
}

export function useLocale(): LocaleContextValue {
  return React.useContext(LocaleContext);
}

/**
 * Natural, humanized Bangla translations for shared navigation, footer,
 * account menus, and common actions (not literal word-for-word).
 */
export const UI_COPY = {
  en: {
    brand: "ShrutiLekhok",
    adminBrand: "Administration",
    nav: {
      policy: "Policy",
      heatmap: "Heatmap",
      privacy: "Privacy",
      examPlans: "My Exam Plans",
      messages: "Messages",
      assistant: "Assistant",
      invitations: "Invitations",
      availability: "Availability",
      verification: "Verification",
      reports: "Reports",
      audit: "Audit",
      signIn: "Sign in",
      getStarted: "Get started",
    },
    menu: {
      dashboard: "My dashboard",
      profile: "Profile & contact",
      messages: "Messages",
      settings: "Account settings",
      myReports: "My reports",
      policyCenter: "Policy center",
      docs: "Help & documentation",
      signOut: "Sign out",
      signingOut: "Signing out...",
    },
    notifications: {
      title: "Notifications",
      markAllRead: "Mark all read",
      loading: "Loading notifications…",
      empty: "You're all caught up — no notifications yet.",
      retry: "Retry",
    },
    footer: {
      policy: "Policy",
      heatmap: "Heatmap",
      assistant: "Assistant",
      privacy: "Privacy",
      docs: "Docs",
      dashboard: "Dashboard",
      signIn: "Sign in",
      tagline: "Every Voice Deserves to Be Written",
      subline: "Bangladesh 2025 Policy Reference",
      independent: "Independent coordination tool",
    },
    mobile: {
      plans: "Plans",
      messages: "Messages",
      assistant: "Assistant",
      profile: "Profile",
      invites: "Invites",
      schedule: "Schedule",
    },
  },
  bn: {
    brand: "শ্রুতিলেখক",
    adminBrand: "প্রশাসন",
    nav: {
      policy: "নীতিমালা",
      heatmap: "মানচিত্র",
      privacy: "গোপনীয়তা",
      examPlans: "পরীক্ষার প্ল্যান",
      messages: "বার্তা",
      assistant: "সহায়ক",
      invitations: "আমন্ত্রণ",
      availability: "সময়সূচি",
      verification: "যাচাইকরণ",
      reports: "রিপোর্ট",
      audit: "অডিট",
      signIn: "সাইন ইন",
      getStarted: "শুরু করুন",
    },
    menu: {
      dashboard: "আমার ড্যাশবোর্ড",
      profile: "প্রোফাইল ও যোগাযোগ",
      messages: "বার্তা",
      settings: "অ্যাকাউন্ট সেটিংস",
      myReports: "আমার রিপোর্ট",
      policyCenter: "নীতিমালা কেন্দ্র",
      docs: "সহায়তা ও নির্দেশিকা",
      signOut: "সাইন আউট",
      signingOut: "বের হচ্ছে...",
    },
    notifications: {
      title: "বিজ্ঞপ্তি",
      markAllRead: "সব পঠিত করুন",
      loading: "বিজ্ঞপ্তি লোড হচ্ছে…",
      empty: "আপাতত নতুন কোনো বিজ্ঞপ্তি নেই।",
      retry: "আবার চেষ্টা করুন",
    },
    footer: {
      policy: "নীতিমালা",
      heatmap: "মানচিত্র",
      assistant: "সহায়ক",
      privacy: "গোপনীয়তা",
      docs: "নির্দেশিকা",
      dashboard: "ড্যাশবোর্ড",
      signIn: "সাইন ইন",
      tagline: "প্রতিটি কণ্ঠেরই লেখায় প্রকাশ পাওয়ার অধিকার আছে",
      subline: "বাংলাদেশ ২০২৫ নীতিমালা রেফারেন্স",
      independent: "স্বাধীন সমন্বয় প্ল্যাটফর্ম",
    },
    mobile: {
      plans: "প্ল্যান",
      messages: "বার্তা",
      assistant: "সহায়ক",
      profile: "প্রোফাইল",
      invites: "আমন্ত্রণ",
      schedule: "সময়সূচি",
    },
  },
} as const;
