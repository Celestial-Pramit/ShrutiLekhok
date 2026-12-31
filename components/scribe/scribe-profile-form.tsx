"use client";

import * as React from "react";
import { setMyContact } from "@/app/actions/contact";
import {
  submitVerificationRequest,
  upsertMyScribeProfile,
} from "@/app/actions/scribe";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { EDUCATION_LEVELS } from "@/config/policy-2025";
import { formatLevel, formatVerificationStatus } from "@/lib/i18n/labels";
import type { ScribeProfileRecord } from "@/lib/validation/scribe";

const SKILL_OPTIONS = [
  "Clear pronunciation",
  "Legible handwriting",
  "Accurate spelling",
  "Fast writing",
] as const;

interface DistrictOption {
  code: string;
  name_en: string;
}

export interface ScribeProfileFormProps {
  initialProfile: ScribeProfileRecord | null;
  districts: DistrictOption[];
  initialContact: { phone: string; consent: boolean } | null;
  verificationStatus: string;
}

export function ScribeProfileForm({
  initialProfile,
  districts,
  initialContact,
  verificationStatus,
}: ScribeProfileFormProps) {
  const [educationLevel, setEducationLevel] = React.useState(
    initialProfile?.educationLevel ?? "CLASS_10",
  );
  const [districtCode, setDistrictCode] = React.useState(
    initialProfile?.districtCode ?? districts[0]?.code ?? "DHAKA",
  );
  const [institutionName, setInstitutionName] = React.useState(
    initialProfile?.institutionName ?? "",
  );
  const [languages, setLanguages] = React.useState(
    (initialProfile?.languages ?? ["Bangla"]).join(", "),
  );
  const [subjects, setSubjects] = React.useState(
    (initialProfile?.subjects ?? []).join(", "),
  );
  const [skills, setSkills] = React.useState<string[]>(
    initialProfile?.skills ?? [],
  );
  const [backupWilling, setBackupWilling] = React.useState(
    initialProfile?.backupWilling ?? true,
  );
  const [aggregateOptIn, setAggregateOptIn] = React.useState(
    initialProfile?.aggregateOptIn ?? true,
  );
  const [discoverable, setDiscoverable] = React.useState(
    initialProfile?.discoverable ?? true,
  );

  const [phone, setPhone] = React.useState(initialContact?.phone ?? "");
  const [allowReveal, setAllowReveal] = React.useState(
    initialContact?.consent ?? false,
  );

  const [status, setStatus] = React.useState(verificationStatus);
  const [message, setMessage] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState(false);
  const [contactSaved, setContactSaved] = React.useState({
    phone: initialContact?.phone ?? "",
    allowReveal: initialContact?.consent ?? false,
  });
  const [profileDirty, setProfileDirty] = React.useState(false);

  const contactDirty =
    phone !== contactSaved.phone || allowReveal !== contactSaved.allowReveal;
  const hasUnsavedChanges = profileDirty || contactDirty;

  React.useEffect(() => {
    if (!hasUnsavedChanges) return;
    const handler = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [hasUnsavedChanges]);

  const parseTags = (raw: string) =>
    raw
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 16);

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMessage(null);
    const res = await upsertMyScribeProfile({
      educationLevel,
      districtCode,
      institutionName: institutionName || null,
      languages: parseTags(languages),
      subjects: parseTags(subjects),
      skills,
      backupWilling,
      aggregateOptIn,
      discoverable,
    });
    setBusy(false);
    if (res.ok) setProfileDirty(false);
    setMessage(res.ok ? "Scribe profile saved." : res.error.message);
  }

  async function handleVerify() {
    setBusy(true);
    setMessage(null);
    const res = await submitVerificationRequest();
    setBusy(false);
    if (res.ok) {
      setStatus("PENDING");
      setMessage("Verification request submitted for admin review.");
    } else {
      setMessage(res.error.message);
    }
  }

  async function handleSaveContact(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMessage(null);
    const res = await setMyContact({ phone, allowReveal });
    setBusy(false);
    if (res.ok) setContactSaved({ phone, allowReveal });
    setMessage(res.ok ? "Private contact saved." : res.error.message);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Scribe Profile &amp; Contact
          </h1>
          <p className="text-sm text-muted-foreground">
            Do not include phone numbers or links in public profile fields.
          </p>
        </div>
        <Badge variant={status === "VERIFIED" ? "secondary" : "outline"}>
          {formatVerificationStatus(status)}
        </Badge>
      </div>

      {message && (
        <p
          role="status"
          className="rounded-md border border-border bg-muted/60 px-3 py-2 text-sm text-foreground"
        >
          {message}
        </p>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Matching Profile</CardTitle>
          <CardDescription>
            Education level is checked server-side against official ceilings.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form
            onSubmit={handleSaveProfile}
            onChange={() => setProfileDirty(true)}
            className="space-y-4"
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="space-y-1.5 text-sm">
                <span className="font-medium text-foreground">
                  Education level
                </span>
                <select
                  value={educationLevel}
                  onChange={(e) =>
                    setEducationLevel(
                      e.target.value as (typeof EDUCATION_LEVELS)[number],
                    )
                  }
                  className="h-10 w-full rounded-md border border-border bg-card px-3 text-sm"
                >
                  {EDUCATION_LEVELS.map((lvl) => (
                    <option key={lvl} value={lvl}>
                      {formatLevel(lvl)}
                    </option>
                  ))}
                </select>
              </label>

              <label className="space-y-1.5 text-sm">
                <span className="font-medium text-foreground">District</span>
                <select
                  value={districtCode}
                  onChange={(e) => setDistrictCode(e.target.value)}
                  className="h-10 w-full rounded-md border border-border bg-card px-3 text-sm"
                >
                  {districts.map((d) => (
                    <option key={d.code} value={d.code}>
                      {d.name_en}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <label className="block space-y-1.5 text-sm">
              <span className="font-medium text-foreground">
                Institution name (optional)
              </span>
              <input
                value={institutionName}
                onChange={(e) => setInstitutionName(e.target.value)}
                className="h-10 w-full rounded-md border border-border bg-card px-3 text-sm"
                placeholder="e.g. Dhaka College"
              />
            </label>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="space-y-1.5 text-sm">
                <span className="font-medium text-foreground">
                  Languages (comma-separated)
                </span>
                <input
                  value={languages}
                  onChange={(e) => setLanguages(e.target.value)}
                  className="h-10 w-full rounded-md border border-border bg-card px-3 text-sm"
                />
              </label>
              <label className="space-y-1.5 text-sm">
                <span className="font-medium text-foreground">
                  Subjects (comma-separated)
                </span>
                <input
                  value={subjects}
                  onChange={(e) => setSubjects(e.target.value)}
                  className="h-10 w-full rounded-md border border-border bg-card px-3 text-sm"
                />
              </label>
            </div>

            <fieldset className="space-y-2 text-sm">
              <legend className="font-medium text-foreground">
                Scribe skills (self-declared)
              </legend>
              <div className="flex flex-wrap gap-3">
                {SKILL_OPTIONS.map((skill) => {
                  const checked = skills.includes(skill);
                  return (
                    <label
                      key={skill}
                      className="flex cursor-pointer items-center gap-2 rounded-md border border-border bg-background px-3 py-1.5 text-xs font-medium text-foreground hover:bg-muted/60"
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={(e) => {
                          setSkills((prev) =>
                            e.target.checked
                              ? [...prev, skill]
                              : prev.filter((item) => item !== skill),
                          );
                        }}
                      />
                      {skill}
                    </label>
                  );
                })}
              </div>
            </fieldset>

            <div className="flex flex-wrap gap-5 text-sm">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={discoverable}
                  onChange={(e) => setDiscoverable(e.target.checked)}
                />
                Discoverable by eligible students
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={backupWilling}
                  onChange={(e) => setBackupWilling(e.target.checked)}
                />
                Willing to serve as Backup
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={aggregateOptIn}
                  onChange={(e) => setAggregateOptIn(e.target.checked)}
                />
                Include in aggregate heatmap counts
              </label>
            </div>

            <div className="flex flex-wrap gap-3">
              <Button type="submit" disabled={busy}>
                Save Profile
              </Button>
              <Button
                type="button"
                variant="outline"
                disabled={busy || status === "VERIFIED" || status === "PENDING"}
                onClick={handleVerify}
              >
                Request Verification
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Private WhatsApp Contact</CardTitle>
          <CardDescription>
            Hidden until a student confirms your accepted pair and consent is
            enabled.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSaveContact} className="space-y-4">
            <label className="block space-y-1.5 text-sm">
              <span className="font-medium text-foreground">
                Bangladesh mobile number
              </span>
              <input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="017XXXXXXXX or +88017XXXXXXXX"
                className="h-10 w-full rounded-md border border-border bg-card px-3 text-sm"
              />
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={allowReveal}
                onChange={(e) => setAllowReveal(e.target.checked)}
              />
              Allow contact reveal only after confirmed match
            </label>
            <div className="flex flex-wrap items-center gap-3">
              <Button type="submit" variant="secondary" disabled={busy}>
                Save Contact
              </Button>
              {contactDirty && (
                <span className="text-xs font-medium text-amber-700">
                  Unsaved contact changes
                </span>
              )}
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
