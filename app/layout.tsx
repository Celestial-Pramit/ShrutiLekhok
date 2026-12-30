import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "ShrutiLekhok — Every Voice Deserves to Be Written",
  description:
    "Policy-aware scribe coordination and exam preparation workspace for students in Bangladesh.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-primary focus:px-3 focus:py-2 focus:text-sm focus:font-medium focus:text-primary-foreground"
        >
          Skip to main content
        </a>

        <header className="border-b border-border bg-card">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
            <Link
              href="/"
              className="flex flex-col leading-tight focus-visible:rounded-sm"
            >
              <span className="text-base font-bold tracking-tight text-foreground">
                ShrutiLekhok
              </span>
              <span className="text-xs text-muted-foreground">
                Every Voice Deserves to Be Written
              </span>
            </Link>

            <nav
              aria-label="Primary navigation"
              className="flex flex-wrap items-center gap-3 text-sm font-medium text-muted-foreground sm:gap-5"
            >
              <Link href="/policy" className="hover:text-foreground">
                Policy
              </Link>
              <Link href="/heatmap" className="hover:text-foreground">
                Heatmap
              </Link>
              <Link href="/assistant" className="hover:text-foreground">
                Assistant
              </Link>
              <Link
                href="/auth/sign-in"
                className="rounded-md border border-border bg-card px-3 py-1.5 text-foreground hover:bg-muted"
              >
                Sign in
              </Link>
            </nav>
          </div>
        </header>

        <main
          id="main-content"
          className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10"
        >
          {children}
        </main>

        <footer className="border-t border-border bg-card">
          <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-6 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <p>
              Coordination tool only — examination authorities make all formal
              decisions independently.
            </p>
            <div className="flex items-center gap-4">
              <Link href="/privacy" className="hover:text-foreground">
                Privacy
              </Link>
              <Link href="/docs" className="hover:text-foreground">
                Docs
              </Link>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
