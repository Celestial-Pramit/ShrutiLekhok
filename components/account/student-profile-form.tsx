"use client";

import * as React from "react";
import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { setMyContact } from "@/app/actions/contact";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export interface StudentProfileFormProps {
  displayName: string;
  initialContact: { phone: string; consent: boolean } | null;
}

export function StudentProfileForm({
  displayName,
  initialContact,
}: StudentProfileFormProps) {
  const [phone, setPhone] = React.useState(initialContact?.phone ?? "");
  const [allowReveal, setAllowReveal] = React.useState(
    initialContact?.consent ?? false,
  );
  const [savedPhone, setSavedPhone] = React.useState(initialContact?.phone ?? "");
  const [savedAllowReveal, setSavedAllowReveal] = React.useState(
    initialContact?.consent ?? false,
  );
  const [busy, setBusy] = React.useState(false);
  const [feedback, setFeedback] = React.useState<{
    kind: "ok" | "error";
    text: string;
  } | null>(null);

  const isDirty = phone !== savedPhone || allowReveal !== savedAllowReveal;

  React.useEffect(() => {
    if (!isDirty) return;
    const handler = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [isDirty]);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setFeedback(null);
    const res = await setMyContact({ phone, allowReveal });
    setBusy(false);
    if (!res.ok) {
      setFeedback({ kind: "error", text: res.error.message });
      return;
    }
    setSavedPhone(phone);
    setSavedAllowReveal(allowReveal);
    setFeedback({
      kind: "ok",
      text: allowReveal
        ? "Contact preferences saved. Your confirmed scribe can reveal this number while both parties consent."
        : "Contact preferences saved. Contact reveal is currently disabled.",
    });
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <p className="text-xs font-medium text-muted-foreground">
            <Link href="/student" className="hover:underline">
              My Exam Plans
            </Link>{" "}
            / Profile &amp; Contact
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Profile &amp; Contact Settings
          </h1>
          <p className="text-sm text-muted-foreground">
            Manage your private WhatsApp contact preferences. We never ask for
            medical records or national ID scans.
          </p>
        </div>
        <Badge variant="secondary">Student</Badge>
      </header>

      {feedback && (
        <p
          role={feedback.kind === "error" ? "alert" : "status"}
          className={`rounded-md border px-3 py-2 text-sm ${
            feedback.kind === "error"
              ? "border-destructive/40 bg-destructive/10 text-destructive"
              : "border-border bg-muted/60 text-foreground"
          }`}
        >
          {feedback.text}
        </p>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Account Information</CardTitle>
          <CardDescription>
            Your name is shown only inside authorized invitations and private
            conversations.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <div>
            <p className="text-xs font-medium text-muted-foreground">
              Display name
            </p>
            <p className="mt-1 text-sm font-semibold text-foreground">
              {displayName}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-muted-foreground">Role</p>
            <p className="mt-1 text-sm font-semibold text-foreground">
              Student
            </p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Private WhatsApp Contact</CardTitle>
          <CardDescription>
            Hidden from all scribes until a nomination is confirmed and both
            participants enable contact sharing.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSave} className="space-y-4">
            <label className="block space-y-1.5 text-sm">
              <span className="font-medium text-foreground">
                Bangladesh mobile number
              </span>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="017XXXXXXXX or +88017XXXXXXXX"
                autoComplete="tel"
                className="h-10 w-full rounded-md border border-border bg-card px-3 text-sm"
              />
            </label>

            <label className="flex items-start gap-2.5 text-sm">
              <input
                type="checkbox"
                checked={allowReveal}
                onChange={(e) => setAllowReveal(e.target.checked)}
                className="mt-1 h-4 w-4 accent-primary"
              />
              <span className="text-foreground">
                Allow my confirmed scribe to reveal this number
                <span className="block text-xs text-muted-foreground">
                  Optional. You can turn this off at any time.
                </span>
              </span>
            </label>

            <div className="flex flex-wrap items-center gap-3">
              <Button type="submit" disabled={busy}>
                {busy ? "Saving..." : "Save contact preferences"}
              </Button>
              {isDirty && (
                <span className="text-xs font-medium text-amber-700">
                  Unsaved changes
                </span>
              )}
            </div>
          </form>
        </CardContent>
      </Card>

      <Card className="bg-muted/30">
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center gap-2 text-sm font-semibold">
            <ShieldCheck className="h-4 w-4 text-primary" aria-hidden="true" />
            How your contact number is protected
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-1.5 text-xs leading-relaxed text-muted-foreground">
          <p>
            Pending or merely accepted invitations do not unlock your number.
            Both you and your confirmed scribe must opt in.
          </p>
          <p>
            Cancelling a nomination, replacing a scribe, or blocking a
            conversation revokes future contact reveals. Revoking consent cannot
            erase information someone already viewed earlier.
          </p>
          <p>
            Synthetic demo numbers are clearly marked and have direct WhatsApp
            links disabled.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
