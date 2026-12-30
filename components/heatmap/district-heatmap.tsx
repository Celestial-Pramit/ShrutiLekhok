"use client";

import * as React from "react";
import { AlertCircle, Info, Search } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export interface DistrictBand {
  district_code: string;
  window_start: string;
  window_end: string;
  calculated_at: string;
  source_mode: string;
  demand_band: string | null;
  supply_band: string | null;
  gap_band: string | null;
  suppressed: boolean;
}

type FilterKey = "ALL" | "DEMAND_HIGHER" | "SIMILAR" | "SUPPLY_HIGHER" | "SUPPRESSED";

function formatDistrictName(code: string): string {
  return code
    .toLowerCase()
    .split(/[_\s-]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function getGapMeta(row: DistrictBand): {
  label: string;
  tileClass: string;
  badgeClass: string;
  filterKey: Exclude<FilterKey, "ALL">;
} {
  if (row.suppressed || row.gap_band === null) {
    return {
      label: "Suppressed (privacy)",
      tileClass: "border-slate-300 bg-slate-100 text-slate-800 hover:bg-slate-200",
      badgeClass: "border-slate-300 bg-slate-100 text-slate-800",
      filterKey: "SUPPRESSED",
    };
  }
  if (row.gap_band === "DEMAND_HIGHER") {
    return {
      label: "Demand higher",
      tileClass: "border-amber-300 bg-amber-100 text-amber-950 hover:bg-amber-200",
      badgeClass: "border-amber-300 bg-amber-100 text-amber-950",
      filterKey: "DEMAND_HIGHER",
    };
  }
  if (row.gap_band === "SUPPLY_HIGHER") {
    return {
      label: "Supply higher",
      tileClass: "border-emerald-300 bg-emerald-100 text-emerald-950 hover:bg-emerald-200",
      badgeClass: "border-emerald-300 bg-emerald-100 text-emerald-950",
      filterKey: "SUPPLY_HIGHER",
    };
  }
  return {
    label: "Similar bands",
    tileClass: "border-teal-300 bg-teal-100 text-teal-950 hover:bg-teal-200",
    badgeClass: "border-teal-300 bg-teal-100 text-teal-950",
    filterKey: "SIMILAR",
  };
}

export function DistrictHeatmap() {
  const [rows, setRows] = React.useState<DistrictBand[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [query, setQuery] = React.useState("");
  const [filter, setFilter] = React.useState<FilterKey>("ALL");
  const [selectedCode, setSelectedCode] = React.useState<string | null>(null);

  React.useEffect(() => {
    let active = true;
    async function load() {
      try {
        setLoading(true);
        setError(null);
        const res = await fetch("/api/heatmap");
        const json = (await res.json()) as {
          ok: boolean;
          data?: DistrictBand[];
          error?: { message?: string };
        };
        if (!res.ok || !json.ok || !Array.isArray(json.data)) {
          throw new Error(json.error?.message ?? "Unable to load district heatmap.");
        }
        if (active) {
          const sorted = [...json.data].sort((a, b) =>
            a.district_code.localeCompare(b.district_code),
          );
          setRows(sorted);
          const dhaka = sorted.find((r) => r.district_code === "DHAKA");
          setSelectedCode(dhaka?.district_code ?? sorted[0]?.district_code ?? null);
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load district availability bands.",
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, []);

  const summary = React.useMemo(() => {
    const counts = {
      total: rows.length,
      demandHigher: 0,
      similar: 0,
      supplyHigher: 0,
      suppressed: 0,
    };
    for (const row of rows) {
      const key = getGapMeta(row).filterKey;
      if (key === "DEMAND_HIGHER") counts.demandHigher += 1;
      else if (key === "SIMILAR") counts.similar += 1;
      else if (key === "SUPPLY_HIGHER") counts.supplyHigher += 1;
      else counts.suppressed += 1;
    }
    return counts;
  }, [rows]);

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows.filter((row) => {
      if (filter !== "ALL" && getGapMeta(row).filterKey !== filter) return false;
      if (!q) return true;
      const name = formatDistrictName(row.district_code).toLowerCase();
      return name.includes(q) || row.district_code.toLowerCase().includes(q);
    });
  }, [rows, query, filter]);

  const selected = React.useMemo(
    () => rows.find((r) => r.district_code === selectedCode) ?? null,
    [rows, selectedCode],
  );

  const sampleMeta = rows[0] ?? null;

  if (loading) {
    return (
      <Card>
        <CardContent className="p-8 text-center text-sm text-muted-foreground">
          Loading published district availability bands…
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card className="border-destructive/40">
        <CardContent className="flex items-start gap-3 p-6 text-sm text-destructive">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
          <div className="space-y-1">
            <p className="font-medium">Heatmap unavailable</p>
            <p className="text-muted-foreground">{error}</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (rows.length === 0) {
    return (
      <Card>
        <CardContent className="p-8 text-center text-sm text-muted-foreground">
          No published district snapshot is available yet.
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {sampleMeta && (
        <div className="flex flex-wrap items-start gap-2.5 rounded-lg border border-border bg-muted/60 p-4 text-sm text-muted-foreground">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
          <p>
            <strong className="text-foreground">Snapshot window:</strong>{" "}
            {sampleMeta.window_start} to {sampleMeta.window_end} ·{" "}
            <strong className="text-foreground">Source mode:</strong>{" "}
            <Badge variant="outline" className="ml-1 align-middle">
              {sampleMeta.source_mode}
            </Badge>{" "}
            {sampleMeta.source_mode.toUpperCase().includes("SYNTHETIC") &&
              "— Demonstration data only. "}
            Small nonzero cells are suppressed server-side for privacy. A
            suppressed district does <strong>not</strong> mean zero scribes.
          </p>
        </div>
      )}

      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="p-4">
            <p className="text-xs font-medium text-muted-foreground">
              Total districts
            </p>
            <p className="mt-1 text-2xl font-bold text-foreground">
              {summary.total}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-xs font-medium text-muted-foreground">
              Demand higher
            </p>
            <p className="mt-1 text-2xl font-bold text-amber-800">
              {summary.demandHigher}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-xs font-medium text-muted-foreground">
              Similar / Supply higher
            </p>
            <p className="mt-1 text-2xl font-bold text-teal-800">
              {summary.similar + summary.supplyHigher}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-xs font-medium text-muted-foreground">
              Suppressed (privacy)
            </p>
            <p className="mt-1 text-2xl font-bold text-slate-700">
              {summary.suppressed}
            </p>
          </CardContent>
        </Card>
      </section>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div
          className="flex flex-wrap gap-2"
          role="group"
          aria-label="Filter districts by band"
        >
          {(
            [
              ["ALL", "All"],
              ["DEMAND_HIGHER", "Demand higher"],
              ["SIMILAR", "Similar"],
              ["SUPPLY_HIGHER", "Supply higher"],
              ["SUPPRESSED", "Suppressed"],
            ] as const
          ).map(([key, label]) => (
            <Button
              key={key}
              size="sm"
              variant={filter === key ? "default" : "outline"}
              onClick={() => setFilter(key)}
              aria-pressed={filter === key}
            >
              {label}
            </Button>
          ))}
        </div>

        <label className="relative block w-full sm:max-w-xs">
          <span className="sr-only">Search district</span>
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search district..."
            className="h-9 w-full rounded-md border border-border bg-card pl-9 pr-3 text-sm text-foreground placeholder:text-muted-foreground"
          />
        </label>
      </div>

      <section className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">
              District Tile Map ({filtered.length} shown)
            </CardTitle>
            <CardDescription>
              Select any district to inspect its authorized aggregate bands.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {filtered.length === 0 ? (
              <p className="py-6 text-center text-sm text-muted-foreground">
                No districts match the current search and filter.
              </p>
            ) : (
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 md:grid-cols-4">
                {filtered.map((row) => {
                  const meta = getGapMeta(row);
                  const isSelected = row.district_code === selectedCode;
                  return (
                    <button
                      key={row.district_code}
                      type="button"
                      onClick={() => setSelectedCode(row.district_code)}
                      aria-pressed={isSelected}
                      className={`rounded-md border px-2.5 py-2 text-left text-xs transition-colors ${meta.tileClass} ${
                        isSelected ? "ring-2 ring-primary ring-offset-1" : ""
                      }`}
                    >
                      <div className="truncate font-semibold">
                        {formatDistrictName(row.district_code)}
                      </div>
                      <div className="truncate opacity-80">{meta.label}</div>
                    </button>
                  );
                })}
              </div>
            )}

            <div className="flex flex-wrap gap-3 border-t border-border pt-3 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-3 w-3 rounded-sm border border-amber-300 bg-amber-100" />
                Demand higher
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-3 w-3 rounded-sm border border-teal-300 bg-teal-100" />
                Similar bands
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-3 w-3 rounded-sm border border-emerald-300 bg-emerald-100" />
                Supply higher
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-3 w-3 rounded-sm border border-slate-300 bg-slate-100" />
                Suppressed (not zero)
              </span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">
              {selected
                ? formatDistrictName(selected.district_code)
                : "Select a district"}
            </CardTitle>
            <CardDescription>
              Aggregate 14-day demand and supply bands.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            {selected ? (
              <>
                <div>
                  <span
                    className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${getGapMeta(selected).badgeClass}`}
                  >
                    {getGapMeta(selected).label}
                  </span>
                </div>
                <dl className="divide-y divide-border rounded-md border border-border">
                  <div className="flex items-center justify-between px-3 py-2">
                    <dt className="text-muted-foreground">District code</dt>
                    <dd className="font-mono text-xs font-medium text-foreground">
                      {selected.district_code}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between px-3 py-2">
                    <dt className="text-muted-foreground">Demand band</dt>
                    <dd className="font-medium text-foreground">
                      {selected.suppressed
                        ? "Suppressed"
                        : (selected.demand_band ?? "Unavailable")}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between px-3 py-2">
                    <dt className="text-muted-foreground">Supply band</dt>
                    <dd className="font-medium text-foreground">
                      {selected.suppressed
                        ? "Suppressed"
                        : (selected.supply_band ?? "Unavailable")}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between px-3 py-2">
                    <dt className="text-muted-foreground">Gap band</dt>
                    <dd className="font-medium text-foreground">
                      {selected.suppressed
                        ? "Suppressed"
                        : (selected.gap_band ?? "Unavailable")}
                    </dd>
                  </div>
                </dl>
                {selected.suppressed && (
                  <p className="text-xs text-muted-foreground">
                    This district&apos;s counts are hidden to protect participant
                    privacy. Suppressed never implies zero registered scribes.
                  </p>
                )}
              </>
            ) : (
              <p className="text-muted-foreground">
                Pick a district tile or table row to view details.
              </p>
            )}
          </CardContent>
        </Card>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold text-foreground">
          Accessible District Table
        </h2>
        <div className="overflow-x-auto rounded-lg border border-border bg-card">
          <table className="w-full text-left text-sm">
            <caption className="sr-only">
              Published district availability bands across Bangladesh
            </caption>
            <thead className="border-b border-border bg-muted/60 text-foreground">
              <tr>
                <th scope="col" className="px-4 py-3 font-medium">
                  District
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  Demand band
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  Supply band
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  Status
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border text-muted-foreground">
              {filtered.map((row) => {
                const meta = getGapMeta(row);
                return (
                  <tr
                    key={row.district_code}
                    className={
                      row.district_code === selectedCode ? "bg-muted/40" : ""
                    }
                  >
                    <th
                      scope="row"
                      className="px-4 py-2.5 font-medium text-foreground"
                    >
                      <button
                        type="button"
                        onClick={() => setSelectedCode(row.district_code)}
                        className="text-left hover:underline"
                      >
                        {formatDistrictName(row.district_code)}
                      </button>
                    </th>
                    <td className="px-4 py-2.5">
                      {row.suppressed ? "Suppressed" : (row.demand_band ?? "—")}
                    </td>
                    <td className="px-4 py-2.5">
                      {row.suppressed ? "Suppressed" : (row.supply_band ?? "—")}
                    </td>
                    <td className="px-4 py-2.5">
                      <span
                        className={`inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium ${meta.badgeClass}`}
                      >
                        {meta.label}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
