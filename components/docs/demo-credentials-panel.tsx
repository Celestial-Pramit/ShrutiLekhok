"use client";

import * as React from "react";
import Link from "next/link";
import { Check, Copy, Eye, EyeOff, Info } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export interface DemoAccountRow {
  key: string;
  label: string;
  scope: string;
  email: string;
  password: string;
}

const FALLBACK_ROWS = [
  {
    key: "student",
    label: "Student (Primary Demo)",
    email: "sl-student@example.com (synthetic)",
    scope:
      "Exam plan creation, discovery, invitations, confirmation, timeline & messaging",
  },
  {
    key: "student2",
    label: "Student 2 (Isolation & Discovery)",
    email: "sl-student2@example.com (synthetic)",
    scope:
      "Independent HSC discovery plan and cross-student access-denial checks",
  },
  {
    key: "scribe",
    label: "Scribe (Primary)",
    email: "sl-scribe@example.com (synthetic)",
    scope:
      "Verified profile, availability, invitation response, messaging & impact card",
  },
  {
    key: "backup",
    label: "Scribe (Backup)",
    email: "sl-backup@example.com (synthetic)",
    scope:
      "Independent backup invitation, non-conflicting availability & approval separation",
  },
  {
    key: "admin",
    label: "Administrator",
    email: "sl-admin@example.com (synthetic)",
    scope:
      "Platform scribe verification queue, moderation reports & immutable audit log",
  },
];

export function DemoCredentialsPanel({
  accounts,
  enabled,
}: {
  accounts: DemoAccountRow[];
  enabled: boolean;
}) {
  const [revealed, setRevealed] = React.useState<Record<string, boolean>>({});
  const [copiedId, setCopiedId] = React.useState<string | null>(null);

  const hasLiveAccounts = enabled && accounts.length > 0;

  async function handleCopy(id: string, value: string) {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedId(id);
      window.setTimeout(() => {
        setCopiedId((current) => (current === id ? null : current));
      }, 1800);
    } catch {
      // Clipboard API may be unavailable on restricted contexts; users can select text directly.
    }
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <CardTitle className="text-base">
            Role Accounts for Evaluation
          </CardTitle>
          <Badge variant={hasLiveAccounts ? "default" : "outline"}>
            {hasLiveAccounts
              ? "Live Demo Access Enabled"
              : "Portal-Distributed Credentials"}
          </Badge>
        </div>
        <CardDescription>
          {hasLiveAccounts
            ? "Isolated synthetic demo accounts provisioned specifically for judging. Passwords are supplied at runtime via server environment variables—never committed to Git or Supabase owner credentials."
            : "Passwords are never committed to Git. Active demo passwords are provided in the official SEU CS SPARK 2026 submission portal. These accounts are isolated synthetic fixtures—never Supabase owner credentials or real user data."}
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-4">
        <div
          role="note"
          className="flex items-start gap-2.5 rounded-md border border-border bg-muted/60 p-3 text-xs leading-relaxed text-muted-foreground"
        >
          <Info
            className="mt-0.5 h-4 w-4 shrink-0 text-primary"
            aria-hidden="true"
          />
          <p>
            <strong className="text-foreground">Testing both roles:</strong>{" "}
            Supabase sessions live in browser cookies. To test{" "}
            <strong>Student</strong> and <strong>Scribe</strong> side by side,
            open Student in a normal window and Scribe in an{" "}
            <strong>Incognito / Private</strong> window (or use Sign Out between
            roles). Never enter real personal data, phone numbers, NIDs, or
            medical records.
          </p>
        </div>

        {/* Mobile-friendly stacked cards (avoids cramped table columns at 360-390px) */}
        <div className="space-y-3 md:hidden [overflow-wrap:normal]">
          {(hasLiveAccounts ? accounts : FALLBACK_ROWS).map((entry) => {
            const emailCopyId = `${entry.key}-m-email`;
            const pwdCopyId = `${entry.key}-m-pwd`;
            const isShown = Boolean(revealed[entry.key]);
            const pwd =
              "password" in entry && typeof entry.password === "string"
                ? entry.password
                : null;

            return (
              <div
                key={entry.key}
                className="space-y-2 rounded-md border border-border bg-card p-3.5 text-sm"
              >
                <p className="font-semibold text-foreground">{entry.label}</p>
                <div className="flex flex-wrap items-center gap-2">
                  <code className="break-all rounded bg-muted/60 px-1.5 py-0.5 text-xs text-foreground">
                    {entry.email}
                  </code>
                  {hasLiveAccounts && (
                    <button
                      type="button"
                      onClick={() => handleCopy(emailCopyId, entry.email)}
                      aria-label={`Copy email for ${entry.label}`}
                      className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded border border-border bg-background text-muted-foreground hover:bg-muted hover:text-foreground"
                    >
                      {copiedId === emailCopyId ? (
                        <Check
                          className="h-3.5 w-3.5 text-emerald-600"
                          aria-hidden="true"
                        />
                      ) : (
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                    </button>
                  )}
                </div>
                {hasLiveAccounts && pwd && (
                  <div className="flex items-center gap-1.5">
                    <code className="rounded bg-muted/60 px-1.5 py-0.5 text-xs text-foreground">
                      {isShown ? pwd : "••••••••••••"}
                    </code>
                    <button
                      type="button"
                      onClick={() =>
                        setRevealed((prev) => ({
                          ...prev,
                          [entry.key]: !prev[entry.key],
                        }))
                      }
                      aria-label={`${isShown ? "Hide" : "Show"} password for ${entry.label}`}
                      className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded border border-border bg-background text-muted-foreground hover:bg-muted hover:text-foreground"
                    >
                      {isShown ? (
                        <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                      ) : (
                        <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleCopy(pwdCopyId, pwd)}
                      aria-label={`Copy password for ${entry.label}`}
                      className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded border border-border bg-background text-muted-foreground hover:bg-muted hover:text-foreground"
                    >
                      {copiedId === pwdCopyId ? (
                        <Check
                          className="h-3.5 w-3.5 text-emerald-600"
                          aria-hidden="true"
                        />
                      ) : (
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                )}
                <p className="text-xs leading-relaxed text-muted-foreground">
                  {entry.scope}
                </p>
              </div>
            );
          })}
        </div>

        {/* Desktop table */}
        <div className="hidden overflow-x-auto rounded-md border border-border md:block [overflow-wrap:normal]">
          <table className="w-full min-w-[600px] text-left text-sm">
            <thead className="border-b border-border bg-muted/60 text-foreground">
              <tr>
                <th className="px-4 py-2.5 font-medium">Role</th>
                <th className="px-4 py-2.5 font-medium">Demo Email</th>
                {hasLiveAccounts && (
                  <th className="px-4 py-2.5 font-medium">Password</th>
                )}
                <th className="px-4 py-2.5 font-medium">Primary Scope</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border text-muted-foreground">
              {(hasLiveAccounts ? accounts : FALLBACK_ROWS).map((entry) => {
                const emailCopyId = `${entry.key}-email`;
                const pwdCopyId = `${entry.key}-pwd`;
                const isShown = Boolean(revealed[entry.key]);
                const pwd =
                  "password" in entry && typeof entry.password === "string"
                    ? entry.password
                    : null;

                return (
                  <tr key={entry.key}>
                    <td className="whitespace-nowrap px-4 py-2.5 font-medium text-foreground">
                      {entry.label}
                    </td>
                    <td className="px-4 py-2.5">
                      <div className="flex items-center gap-2">
                        <code className="text-xs text-foreground">
                          {entry.email}
                        </code>
                        {hasLiveAccounts && (
                          <button
                            type="button"
                            onClick={() => handleCopy(emailCopyId, entry.email)}
                            aria-label={`Copy email for ${entry.label}`}
                            className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded border border-border bg-background text-muted-foreground hover:bg-muted hover:text-foreground"
                          >
                            {copiedId === emailCopyId ? (
                              <Check
                                className="h-3.5 w-3.5 text-emerald-600"
                                aria-hidden="true"
                              />
                            ) : (
                              <Copy
                                className="h-3.5 w-3.5"
                                aria-hidden="true"
                              />
                            )}
                          </button>
                        )}
                      </div>
                    </td>
                    {hasLiveAccounts && pwd && (
                      <td className="px-4 py-2.5">
                        <div className="flex items-center gap-1.5">
                          <code className="min-w-[8ch] text-xs text-foreground">
                            {isShown ? pwd : "••••••••••••"}
                          </code>
                          <button
                            type="button"
                            onClick={() =>
                              setRevealed((prev) => ({
                                ...prev,
                                [entry.key]: !prev[entry.key],
                              }))
                            }
                            aria-label={`${isShown ? "Hide" : "Show"} password for ${entry.label}`}
                            className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded border border-border bg-background text-muted-foreground hover:bg-muted hover:text-foreground"
                          >
                            {isShown ? (
                              <EyeOff
                                className="h-3.5 w-3.5"
                                aria-hidden="true"
                              />
                            ) : (
                              <Eye
                                className="h-3.5 w-3.5"
                                aria-hidden="true"
                              />
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleCopy(pwdCopyId, pwd)}
                            aria-label={`Copy password for ${entry.label}`}
                            className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded border border-border bg-background text-muted-foreground hover:bg-muted hover:text-foreground"
                          >
                            {copiedId === pwdCopyId ? (
                              <Check
                                className="h-3.5 w-3.5 text-emerald-600"
                                aria-hidden="true"
                              />
                            ) : (
                              <Copy
                                className="h-3.5 w-3.5"
                                aria-hidden="true"
                              />
                            )}
                          </button>
                        </div>
                      </td>
                    )}
                    <td className="px-4 py-2.5 text-xs sm:text-sm">
                      {entry.scope}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="grid gap-3 pt-1 sm:grid-cols-3">
          <div className="rounded-md border border-border bg-card p-3 text-xs text-muted-foreground">
            <p className="font-semibold text-foreground">1. Window A · Student</p>
            <p className="mt-1">
              Open <code>Synthetic HSC discovery</code>, check ceilings, and
              send private Primary / Backup invitations.
            </p>
          </div>
          <div className="rounded-md border border-border bg-card p-3 text-xs text-muted-foreground">
            <p className="font-semibold text-foreground">
              2. Window B · Scribe / Backup
            </p>
            <p className="mt-1">
              In an Incognito window, accept invitations, test private thread &amp;
              consent reveal, and preview the zero-PII impact card.
            </p>
          </div>
          <div className="rounded-md border border-border bg-card p-3 text-xs text-muted-foreground">
            <p className="font-semibold text-foreground">3. Admin Review</p>
            <p className="mt-1">
              Inspect <code>/admin/verification</code>,{" "}
              <code>/admin/reports</code>, and <code>/admin/audit</code>{" "}
              (app-level moderator only).
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs text-muted-foreground">
          <span aria-live="polite">
            {copiedId ? "Copied to clipboard." : "\u00A0"}
          </span>
          <Link
            href="/auth/sign-in"
            className="font-medium text-primary underline underline-offset-2"
          >
            Go to Sign In{hasLiveAccounts ? " (1-click quick login available)" : ""} →
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
