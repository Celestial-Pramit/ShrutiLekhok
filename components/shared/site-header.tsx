"use client";

import * as React from "react";
import Link from "next/link";
import { Menu, PenTool, X } from "lucide-react";

const NAV_LINKS = [
  { href: "/policy", label: "Policy" },
  { href: "/heatmap", label: "Heatmap" },
  { href: "/assistant", label: "Assistant" },
  { href: "/docs", label: "Docs" },
  { href: "/privacy", label: "Privacy" },
] as const;

export function SiteHeader() {
  const [open, setOpen] = React.useState(false);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-white/80 backdrop-blur-lg backdrop-saturate-[1.8]">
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
              ShrutiLekhok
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
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="rounded-[7px] px-2.5 py-1.5 text-[13.5px] font-medium text-muted-foreground transition-colors hover:bg-[#f4f4f6] hover:text-foreground"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="hidden items-center gap-2.5 md:flex">
          <Link
            href="/auth/sign-in"
            className="rounded-[7px] px-2.5 py-1.5 text-[13.5px] font-medium text-muted-foreground transition-colors hover:bg-[#f4f4f6] hover:text-foreground"
          >
            Sign in
          </Link>
          <Link
            href="/student"
            className="cw-btn-secondary inline-flex h-9 items-center justify-center rounded-md px-3.5 text-[13.5px]"
          >
            Exam Plan
          </Link>
          <Link
            href="/auth/sign-up"
            className="cw-btn-primary inline-flex h-9 items-center justify-center rounded-md px-3.5 text-[13.5px]"
          >
            Get started
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls="mobile-nav"
          aria-label={open ? "Close menu" : "Open menu"}
          className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-border bg-white text-foreground hover:bg-[#f4f4f6] md:hidden"
        >
          {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </div>

      {open && (
        <div
          id="mobile-nav"
          className="border-t border-border bg-white px-4 py-4 shadow-[0_24px_48px_-24px_rgba(16,24,40,0.18)] md:hidden"
        >
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className="rounded-md px-3 py-2 text-sm font-medium text-foreground hover:bg-[#f6f6f8]"
              >
                {link.label}
              </Link>
            ))}
          </nav>
          <div className="mt-4 flex flex-col gap-2 border-t border-border pt-4">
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
          </div>
        </div>
      )}
    </header>
  );
}
