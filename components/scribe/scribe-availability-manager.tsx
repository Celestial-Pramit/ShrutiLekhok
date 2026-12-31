"use client";

import * as React from "react";
import { CalendarClock, Pencil, Trash2 } from "lucide-react";
import {
  addAvailabilityWindow,
  deleteAvailabilityWindow,
  updateAvailabilityWindow,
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
import { formatDateTimeBd, formatDistrictCode } from "@/lib/i18n/labels";
import {
  isoToBangladeshLocal,
  parseBangladeshLocalToIso,
} from "@/lib/time/bangladesh";
import type { AvailabilityWindowRecord } from "@/lib/validation/scribe";

interface DistrictOption {
  code: string;
  name_en: string;
}

export interface ScribeAvailabilityManagerProps {
  initialWindows: AvailabilityWindowRecord[];
  districts: DistrictOption[];
}

export function ScribeAvailabilityManager({
  initialWindows,
  districts,
}: ScribeAvailabilityManagerProps) {
  const [windows, setWindows] =
    React.useState<AvailabilityWindowRecord[]>(initialWindows);
  const [districtCode, setDistrictCode] = React.useState(
    districts[0]?.code ?? "DHAKA",
  );
  const [startLocal, setStartLocal] = React.useState("");
  const [endLocal, setEndLocal] = React.useState("");
  const [editingId, setEditingId] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState(false);
  const [feedback, setFeedback] = React.useState<{
    kind: "ok" | "error";
    text: string;
  } | null>(null);
  const [nowMs, setNowMs] = React.useState(() => Date.now());

  React.useEffect(() => {
    const tick = () => setNowMs(Date.now());
    const onFocus = () => tick();
    const onVisibility = () => {
      if (document.visibilityState === "visible") tick();
    };
    const interval = window.setInterval(tick, 60_000);
    window.addEventListener("focus", onFocus);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.clearInterval(interval);
      window.removeEventListener("focus", onFocus);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  const sorted = React.useMemo(
    () =>
      [...windows].sort(
        (a, b) => Date.parse(a.startAt) - Date.parse(b.startAt),
      ),
    [windows],
  );
  const upcomingWindows = sorted.filter((w) => Date.parse(w.endAt) >= nowMs);
  const pastWindows = sorted.filter((w) => Date.parse(w.endAt) < nowMs);

  function startEdit(w: AvailabilityWindowRecord) {
    setEditingId(w.id);
    setDistrictCode(w.districtCode);
    setStartLocal(isoToBangladeshLocal(w.startAt));
    setEndLocal(isoToBangladeshLocal(w.endAt));
    setFeedback(null);
  }

  function cancelEdit() {
    setEditingId(null);
    setStartLocal("");
    setEndLocal("");
    setDistrictCode(districts[0]?.code ?? "DHAKA");
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!startLocal || !endLocal) return;

    const startAt = parseBangladeshLocalToIso(startLocal);
    const endAt = parseBangladeshLocalToIso(endLocal);
    if (!startAt || !endAt) {
      setFeedback({
        kind: "error",
        text: "Enter valid start and end dates in Bangladesh time (Asia/Dhaka).",
      });
      return;
    }
    if (Date.parse(endAt) <= Date.parse(startAt)) {
      setFeedback({
        kind: "error",
        text: "End time must be after start time.",
      });
      return;
    }

    setBusy(true);
    setFeedback(null);

    if (editingId) {
      const res = await updateAvailabilityWindow({
        windowId: editingId,
        districtCode,
        startAt,
        endAt,
      });
      setBusy(false);
      if (!res.ok) {
        setFeedback({ kind: "error", text: res.error.message });
        return;
      }
      setWindows((prev) =>
        prev.map((w) =>
          w.id === editingId ? { ...w, districtCode, startAt, endAt } : w,
        ),
      );
      setEditingId(null);
      setStartLocal("");
      setEndLocal("");
      setNowMs(Date.now());
      setFeedback({ kind: "ok", text: "Availability window updated." });
      return;
    }

    const res = await addAvailabilityWindow({
      districtCode,
      startAt,
      endAt,
    });
    setBusy(false);
    if (!res.ok) {
      setFeedback({ kind: "error", text: res.error.message });
      return;
    }
    setWindows((prev) => [
      ...prev,
      { id: res.data.windowId, districtCode, startAt, endAt },
    ]);
    setStartLocal("");
    setEndLocal("");
    setNowMs(Date.now());
    setFeedback({ kind: "ok", text: "Availability window added." });
  }

  async function handleDelete(windowId: string) {
    setBusy(true);
    setFeedback(null);
    const res = await deleteAvailabilityWindow({ windowId });
    setBusy(false);
    if (!res.ok) {
      setFeedback({ kind: "error", text: res.error.message });
      return;
    }
    setWindows((prev) => prev.filter((w) => w.id !== windowId));
    if (editingId === windowId) cancelEdit();
    setFeedback({ kind: "ok", text: "Availability window removed." });
  }

  function renderWindowCard(w: AvailabilityWindowRecord, isPast: boolean) {
    const isEditing = editingId === w.id;
    return (
      <Card
        key={w.id}
        className={`${isPast ? "opacity-75" : ""} ${
          isEditing ? "border-primary" : ""
        }`}
      >
        <CardContent className="flex items-center justify-between gap-3 p-4 text-sm">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <p className="font-semibold text-foreground">
                {formatDistrictCode(w.districtCode)}
              </p>
              <Badge variant={isPast ? "outline" : "secondary"}>
                {isPast ? "Past" : "Upcoming"}
              </Badge>
            </div>
            <p className="text-xs text-muted-foreground">
              {formatDateTimeBd(w.startAt)} → {formatDateTimeBd(w.endAt)} ·
              Bangladesh time
            </p>
          </div>
          <div className="flex items-center gap-1.5">
            {!isPast && (
              <Button
                size="icon"
                variant="outline"
                disabled={busy}
                aria-label={`Edit ${formatDistrictCode(w.districtCode)} availability window`}
                onClick={() => startEdit(w)}
              >
                <Pencil className="h-4 w-4" aria-hidden="true" />
              </Button>
            )}
            <Button
              size="icon"
              variant="outline"
              disabled={busy}
              aria-label={`Remove ${formatDistrictCode(w.districtCode)} availability window`}
              onClick={() => handleDelete(w.id)}
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          My Availability
        </h1>
        <p className="text-sm text-muted-foreground">
          Add or update date and time windows when you are free to support
          examinations. All times are interpreted and displayed in Bangladesh
          time (Asia/Dhaka, UTC+06:00).
        </p>
      </div>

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
          <CardTitle className="text-base">
            {editingId ? "Edit availability window" : "Add availability window"}
          </CardTitle>
          <CardDescription>
            Entered times are always saved as Bangladesh Standard Time
            (UTC+06:00), regardless of your device&apos;s timezone setting.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-4">
            <label className="space-y-1 text-sm">
              <span className="font-medium text-foreground">District</span>
              <select
                value={districtCode}
                onChange={(e) => setDistrictCode(e.target.value)}
                className="h-10 w-full rounded-md border border-border bg-card px-2 text-sm"
              >
                {districts.map((d) => (
                  <option key={d.code} value={d.code}>
                    {d.name_en}
                  </option>
                ))}
              </select>
            </label>
            <label className="space-y-1 text-sm">
              <span className="font-medium text-foreground">
                Start (BD time)
              </span>
              <input
                type="datetime-local"
                required
                value={startLocal}
                onChange={(e) => setStartLocal(e.target.value)}
                className="h-10 w-full rounded-md border border-border bg-card px-2 text-sm"
              />
            </label>
            <label className="space-y-1 text-sm">
              <span className="font-medium text-foreground">
                End (BD time)
              </span>
              <input
                type="datetime-local"
                required
                value={endLocal}
                onChange={(e) => setEndLocal(e.target.value)}
                className="h-10 w-full rounded-md border border-border bg-card px-2 text-sm"
              />
            </label>
            <div className="flex items-end gap-2">
              <Button type="submit" disabled={busy} className="flex-1">
                {editingId ? "Save changes" : "Add window"}
              </Button>
              {editingId && (
                <Button
                  type="button"
                  variant="outline"
                  disabled={busy}
                  onClick={cancelEdit}
                >
                  Cancel
                </Button>
              )}
            </div>
          </form>
        </CardContent>
      </Card>

      <section className="space-y-3">
        <h2 className="flex items-center gap-2 text-lg font-semibold text-foreground">
          <CalendarClock className="h-4 w-4 text-primary" aria-hidden="true" />
          Upcoming windows ({upcomingWindows.length})
        </h2>
        {upcomingWindows.length === 0 ? (
          <Card>
            <CardContent className="p-6 text-sm text-muted-foreground">
              No upcoming availability windows added yet. Add a window above so
              eligible students can match with you.
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-3 md:grid-cols-2">
            {upcomingWindows.map((w) => renderWindowCard(w, false))}
          </div>
        )}
      </section>

      {pastWindows.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-base font-semibold text-muted-foreground">
            Past windows ({pastWindows.length})
          </h2>
          <div className="grid gap-3 md:grid-cols-2">
            {pastWindows.map((w) => renderWindowCard(w, true))}
          </div>
        </section>
      )}
    </div>
  );
}
