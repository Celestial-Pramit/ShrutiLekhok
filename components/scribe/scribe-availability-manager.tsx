"use client";

import * as React from "react";
import { Trash2 } from "lucide-react";
import {
  addAvailabilityWindow,
  deleteAvailabilityWindow,
} from "@/app/actions/scribe";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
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
  const [busy, setBusy] = React.useState(false);
  const [feedback, setFeedback] = React.useState<string | null>(null);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!startLocal || !endLocal) return;
    setBusy(true);
    setFeedback(null);
    const startAt = new Date(startLocal).toISOString();
    const endAt = new Date(endLocal).toISOString();
    const res = await addAvailabilityWindow({
      districtCode,
      startAt,
      endAt,
    });
    setBusy(false);
    if (!res.ok) {
      setFeedback(res.error.message);
      return;
    }
    setWindows((prev) => [
      ...prev,
      { id: res.data.windowId, districtCode, startAt, endAt },
    ]);
    setStartLocal("");
    setEndLocal("");
    setFeedback("Availability window added.");
  }

  async function handleDelete(windowId: string) {
    setBusy(true);
    setFeedback(null);
    const res = await deleteAvailabilityWindow({ windowId });
    setBusy(false);
    if (!res.ok) {
      setFeedback(res.error.message);
      return;
    }
    setWindows((prev) => prev.filter((w) => w.id !== windowId));
    setFeedback("Window removed.");
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          Scribe Availability
        </h1>
        <p className="text-sm text-muted-foreground">
          Add date/time windows when you are free to support examinations.
        </p>
      </div>

      {feedback && (
        <p
          role="status"
          className="rounded-md border border-border bg-muted/60 px-3 py-2 text-sm text-foreground"
        >
          {feedback}
        </p>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Add Window</CardTitle>
          <CardDescription>Times are converted to ISO timestamps.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleAdd} className="grid gap-4 sm:grid-cols-4">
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
              <span className="font-medium text-foreground">Start</span>
              <input
                type="datetime-local"
                required
                value={startLocal}
                onChange={(e) => setStartLocal(e.target.value)}
                className="h-10 w-full rounded-md border border-border bg-card px-2 text-sm"
              />
            </label>
            <label className="space-y-1 text-sm">
              <span className="font-medium text-foreground">End</span>
              <input
                type="datetime-local"
                required
                value={endLocal}
                onChange={(e) => setEndLocal(e.target.value)}
                className="h-10 w-full rounded-md border border-border bg-card px-2 text-sm"
              />
            </label>
            <div className="flex items-end">
              <Button type="submit" disabled={busy} className="w-full">
                Add Window
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <div className="space-y-3">
        <h2 className="text-lg font-semibold text-foreground">
          Scheduled Windows ({windows.length})
        </h2>
        {windows.length === 0 ? (
          <Card>
            <CardContent className="p-6 text-sm text-muted-foreground">
              No availability windows added yet.
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-3 md:grid-cols-2">
            {windows.map((w) => (
              <Card key={w.id}>
                <CardContent className="flex items-center justify-between gap-3 p-4 text-sm">
                  <div>
                    <p className="font-semibold text-foreground">
                      {w.districtCode}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(w.startAt).toLocaleString()} →{" "}
                      {new Date(w.endAt).toLocaleString()}
                    </p>
                  </div>
                  <Button
                    size="icon"
                    variant="outline"
                    disabled={busy}
                    aria-label="Delete availability window"
                    onClick={() => handleDelete(w.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
