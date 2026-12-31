import Link from "next/link";
import { Flag, ShieldCheck, UserCircle2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { requireProfile } from "@/lib/auth/session";
import { formatRole } from "@/lib/i18n/labels";

export default async function AccountSettingsPage() {
  const profile = await requireProfile();
  const dashboardHref =
    profile.role === "STUDENT"
      ? "/student"
      : profile.role === "SCRIBE"
        ? "/scribe"
        : "/admin";
  const profileHref =
    profile.role === "STUDENT"
      ? "/student/profile"
      : profile.role === "SCRIBE"
        ? "/scribe/profile"
        : null;

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Account Settings
          </h1>
          <p className="text-sm text-muted-foreground">
            Review your account identity, privacy controls, and submitted
            moderation reports.
          </p>
        </div>
        <Badge variant="secondary">{formatRole(profile.role)}</Badge>
      </header>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <UserCircle2 className="h-4 w-4 text-primary" aria-hidden="true" />
            Identity
          </CardTitle>
          <CardDescription>
            Role permissions are enforced server-side.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <div>
            <p className="text-xs font-medium text-muted-foreground">
              Display name
            </p>
            <p className="mt-1 text-sm font-semibold text-foreground">
              {profile.displayName}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-muted-foreground">Role</p>
            <p className="mt-1 text-sm font-semibold text-foreground">
              {formatRole(profile.role)}
            </p>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2">
        {profileHref && (
          <Link
            href={profileHref}
            className="block rounded-lg border border-border bg-card p-5 transition-colors hover:border-primary/40 hover:bg-muted/30"
          >
            <ShieldCheck className="h-5 w-5 text-primary" aria-hidden="true" />
            <p className="mt-3 font-semibold text-foreground">
              Profile &amp; contact preferences
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Manage your WhatsApp contact sharing consent
              {profile.role === "SCRIBE"
                ? ", skills, and verification status."
                : " and private preferences."}
            </p>
          </Link>
        )}

        <Link
          href="/account/reports"
          className="block rounded-lg border border-border bg-card p-5 transition-colors hover:border-primary/40 hover:bg-muted/30"
        >
          <Flag className="h-5 w-5 text-primary" aria-hidden="true" />
          <p className="mt-3 font-semibold text-foreground">My reports</p>
          <p className="mt-1 text-xs text-muted-foreground">
            Track moderation reports you submitted from private conversations.
          </p>
        </Link>
      </div>

      <Link
        href={dashboardHref}
        className="inline-flex h-9 items-center justify-center rounded-md border border-border bg-card px-3.5 text-sm font-medium text-foreground hover:bg-muted"
      >
        Back to dashboard
      </Link>
    </div>
  );
}
