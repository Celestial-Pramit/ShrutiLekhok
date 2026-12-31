"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import {
  AlertCircle,
  ArrowUpDown,
  Info,
  MapPin,
  Search,
  Users,
} from "lucide-react";
import { DistrictComparisonChart } from "@/components/heatmap/district-comparison-chart";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  AVAILABILITY_LEGEND,
  BAND_ORDER,
  DEMAND_LEGEND,
  SHORTAGE_LEGEND,
  SHORTAGE_META_BY_TIER,
  classifyDistrictBand,
  computeNationwideSummary,
  formatGapBand,
  getMapStyleForMode,
  type DistrictBandRow,
  type MapMode,
} from "@/lib/heatmap/classification";
import { getDistrictMeta, normalizeDistrictCode } from "@/lib/heatmap/districts";

const BangladeshLeafletMap = dynamic(
  () =>
    import("@/components/heatmap/bangladesh-leaflet-map").then(
      (mod) => mod.BangladeshLeafletMap,
    ),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[460px] items-center justify-center rounded-lg border border-border bg-muted/40 text-sm text-muted-foreground sm:h-[540px]">
        Loading interactive Bangladesh map…
      </div>
    ),
  },
);

export type DistrictBand = DistrictBandRow;

type SortKey = "name" | "division" | "demand" | "supply" | "status";

export function DistrictHeatmap() {
  const [rows, setRows] = React.useState<DistrictBandRow[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [locale, setLocale] = React.useState<"en" | "bn">("en");
  const [mode, setMode] = React.useState<MapMode>("SHORTAGE");
  const [query, setQuery] = React.useState("");
  const [selectedCode, setSelectedCode] = React.useState<string | null>(null);
  const [sortKey, setSortKey] = React.useState<SortKey>("name");
  const [sortAsc, setSortAsc] = React.useState(true);

  React.useEffect(() => {
    let active = true;
    async function load() {
      try {
        setLoading(true);
        setError(null);
        const res = await fetch("/api/heatmap");
        const json = (await res.json()) as {
          ok: boolean;
          data?: DistrictBandRow[];
          error?: { message?: string };
        };
        if (!res.ok || !json.ok || !Array.isArray(json.data)) {
          throw new Error(
            json.error?.message ?? "Unable to load district heatmap.",
          );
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

  const rowsByCode = React.useMemo(() => {
    const map = new Map<string, DistrictBandRow>();
    for (const row of rows) map.set(row.district_code, row);
    return map;
  }, [rows]);

  const summary = React.useMemo(() => computeNationwideSummary(rows), [rows]);

  const publishedDistricts = React.useMemo(() => {
    return rows.filter((row) => !row.suppressed);
  }, [rows]);

  const filteredAndSorted = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    const normalizedQuery = q ? normalizeDistrictCode(q) : null;

    const list = rows.filter((row) => {
      if (!q) return true;
      if (normalizedQuery && row.district_code === normalizedQuery) return true;
      const meta = getDistrictMeta(row.district_code);
      return (
        row.district_code.toLowerCase().includes(q) ||
        (meta?.nameEn.toLowerCase().includes(q) ?? false) ||
        (meta?.nameBn.includes(q) ?? false) ||
        (meta?.divisionEn.toLowerCase().includes(q) ?? false) ||
        (meta?.divisionBn.includes(q) ?? false)
      );
    });

    list.sort((a, b) => {
      const ma = getDistrictMeta(a.district_code);
      const mb = getDistrictMeta(b.district_code);
      let cmp = 0;
      if (sortKey === "name") {
        cmp = (ma?.nameEn ?? a.district_code).localeCompare(
          mb?.nameEn ?? b.district_code,
        );
      } else if (sortKey === "division") {
        cmp = (ma?.divisionEn ?? "").localeCompare(mb?.divisionEn ?? "");
      } else if (sortKey === "demand") {
        const va = a.suppressed ? -1 : (BAND_ORDER[a.demand_band ?? ""] ?? -1);
        const vb = b.suppressed ? -1 : (BAND_ORDER[b.demand_band ?? ""] ?? -1);
        cmp = va - vb;
      } else if (sortKey === "supply") {
        const va = a.suppressed ? -1 : (BAND_ORDER[a.supply_band ?? ""] ?? -1);
        const vb = b.suppressed ? -1 : (BAND_ORDER[b.supply_band ?? ""] ?? -1);
        cmp = va - vb;
      } else {
        const sa = getMapStyleForMode(a, mode).statusEn;
        const sb = getMapStyleForMode(b, mode).statusEn;
        cmp = sa.localeCompare(sb);
      }
      return sortAsc ? cmp : -cmp;
    });

    return list;
  }, [mode, query, rows, sortAsc, sortKey]);

  const selected = React.useMemo(
    () => (selectedCode ? rowsByCode.get(selectedCode) ?? null : null),
    [rowsByCode, selectedCode],
  );
  const selectedMeta = selected ? getDistrictMeta(selected.district_code) : undefined;
  const selectedClass = selected ? classifyDistrictBand(selected) : null;
  const selectedTierVisual = selectedClass
    ? SHORTAGE_META_BY_TIER.get(selectedClass.tier)
    : null;
  const sampleMeta = rows[0] ?? null;

  function toggleSort(key: SortKey) {
    if (sortKey === key) setSortAsc((prev) => !prev);
    else {
      setSortKey(key);
      setSortAsc(true);
    }
  }

  if (loading) {
    return (
      <Card>
        <CardContent className="p-8 text-center text-sm text-muted-foreground">
          Loading published Bangladesh district availability data…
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

  const activeLegend =
    mode === "SHORTAGE"
      ? SHORTAGE_LEGEND
      : mode === "DEMAND"
        ? DEMAND_LEGEND
        : AVAILABILITY_LEGEND;

  return (
    <div className="space-y-6">
      {sampleMeta && (
        <div className="flex flex-wrap items-start gap-2.5 rounded-lg border border-border bg-muted/60 p-4 text-sm text-muted-foreground">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
          <p>
            {locale === "bn" ? (
              <>
                <strong className="text-foreground">১৪ দিনের সময়কাল:</strong>{" "}
                {sampleMeta.window_start} থেকে {sampleMeta.window_end} ·{" "}
                <strong className="text-foreground">উৎস:</strong>{" "}
                <Badge variant="outline" className="ml-1 align-middle">
                  {sampleMeta.source_mode}
                </Badge>{" "}
                {sampleMeta.source_mode.toUpperCase().includes("SYNTHETIC") &&
                  "— শুধুমাত্র প্রদর্শনমূলক সিন্থেটিক ডেটা (সরকারি জাতীয় পরিসংখ্যান নয়)। "}
                ছোট শূন্য-নয় এমন গোষ্ঠী (১–৪ জন স্বতন্ত্র অবদানকারী) গোপনীয়তার
                জন্য সার্ভার থেকে লুকানো থাকে। লুকানো মানে শূন্য শ্রুতিলেখক নয়।
              </>
            ) : (
              <>
                <strong className="text-foreground">14-day window:</strong>{" "}
                {sampleMeta.window_start} to {sampleMeta.window_end} ·{" "}
                <strong className="text-foreground">Source mode:</strong>{" "}
                <Badge variant="outline" className="ml-1 align-middle">
                  {sampleMeta.source_mode}
                </Badge>{" "}
                {sampleMeta.source_mode.toUpperCase().includes("SYNTHETIC") &&
                  "— Illustrative demonstration data only (not official national statistics). "}
                Small nonzero groups (1–4 distinct contributors) are suppressed
                server-side. Suppressed never implies zero scribes.
              </>
            )}
          </p>
        </div>
      )}

      {/* Nationwide Aggregate Statistics */}
      <section aria-label={locale === "bn" ? "সারাদেশের সারসংক্ষেপ" : "Nationwide aggregate statistics"} className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        <Card>
          <CardContent className="p-4">
            <p className="text-xs font-medium text-muted-foreground">
              {locale === "bn" ? "মোট জেলা" : "Total districts"}
            </p>
            <p className="mt-1 text-2xl font-bold text-foreground">
              {summary.totalDistricts}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-xs font-medium text-muted-foreground">
              {locale === "bn" ? "প্রকাশিত ব্যান্ড" : "Published bands"}
            </p>
            <p className="mt-1 text-2xl font-bold text-[#1875ee]">
              {summary.publishedDistricts}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-xs font-medium text-muted-foreground">
              {locale === "bn" ? "ঘাটতিপূর্ণ জেলা" : "Shortage districts"}
            </p>
            <p className="mt-1 text-2xl font-bold text-red-700">
              {summary.shortageDistricts}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-xs font-medium text-muted-foreground">
              {locale === "bn" ? "ভারসাম্যপূর্ণ / উদ্বৃত্ত" : "Balanced / Surplus"}
            </p>
            <p className="mt-1 text-2xl font-bold text-emerald-700">
              {summary.balancedOrSurplusDistricts}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-xs font-medium text-muted-foreground">
              {locale === "bn" ? "গোপনীয়তার জন্য লুকানো" : "Suppressed (privacy)"}
            </p>
            <p className="mt-1 text-2xl font-bold text-slate-700">
              {summary.suppressedDistricts}
            </p>
          </CardContent>
        </Card>
      </section>

      {/* Toolbar: 3 Map Modes, Language Toggle, Searchable District Selector */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <div
            className="flex flex-wrap gap-1.5"
            role="group"
            aria-label="Map mode"
          >
            {(
              [
                ["SHORTAGE", locale === "bn" ? "ঘাটতি মানচিত্র" : "Shortage Map"],
                ["DEMAND", locale === "bn" ? "শিক্ষার্থীর চাহিদা" : "Student Demand"],
                ["AVAILABILITY", locale === "bn" ? "শ্রুতিলেখক উপলব্ধতা" : "Scribe Availability"],
              ] as const
            ).map(([key, label]) => (
              <Button
                key={key}
                size="sm"
                variant={mode === key ? "default" : "outline"}
                onClick={() => setMode(key)}
                aria-pressed={mode === key}
              >
                {label}
              </Button>
            ))}
          </div>

          <div
            className="inline-flex rounded-md border border-border bg-card p-0.5"
            role="group"
            aria-label="District label language"
          >
            <Button
              size="sm"
              className="h-7 px-2.5 text-xs"
              variant={locale === "en" ? "secondary" : "ghost"}
              onClick={() => setLocale("en")}
              aria-pressed={locale === "en"}
            >
              EN
            </Button>
            <Button
              size="sm"
              className="h-7 px-2.5 text-xs"
              variant={locale === "bn" ? "secondary" : "ghost"}
              onClick={() => setLocale("bn")}
              aria-pressed={locale === "bn"}
            >
              বাংলা
            </Button>
          </div>
        </div>

        <label className="relative block w-full lg:max-w-xs">
          <span className="sr-only">Search district or division</span>
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              locale === "bn"
                ? "জেলা বা বিভাগ খুঁজুন…"
                : "Search district (e.g. Bogra, Dhaka)…"
            }
            className="h-9 w-full rounded-md border border-border bg-card pl-9 pr-3 text-sm text-foreground placeholder:text-muted-foreground"
          />
        </label>
      </div>

      {/* Main 60% / 40% Dashboard Layout */}
      <section className="grid gap-6 lg:grid-cols-[3fr_2fr]">
        <div className="space-y-3">
          <BangladeshLeafletMap
            rowsByCode={rowsByCode}
            selectedCode={selectedCode}
            mode={mode}
            locale={locale}
            onSelectDistrict={setSelectedCode}
          />

          {/* Published / active sample quick-jump pills */}
          {publishedDistricts.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 rounded-lg border border-border bg-card p-3 text-xs">
              <span className="font-semibold text-foreground">
                {locale === "bn"
                  ? "সক্রিয় নমুনা জেলা:"
                  : "Active sample districts:"}
              </span>
              {publishedDistricts.map((row) => {
                const meta = getDistrictMeta(row.district_code);
                const { tier } = classifyDistrictBand(row);
                const isShortage =
                  tier === "CRITICAL" || tier === "HIGH" || tier === "MODERATE";
                const isSelected = row.district_code === selectedCode;
                return (
                  <button
                    key={row.district_code}
                    type="button"
                    onClick={() => setSelectedCode(row.district_code)}
                    className={`rounded-full border px-2.5 py-0.5 font-medium transition-colors ${
                      isSelected
                        ? "border-primary bg-primary text-primary-foreground"
                        : isShortage
                          ? "border-red-200 bg-red-50 text-red-900 hover:bg-red-100"
                          : "border-emerald-200 bg-emerald-50 text-emerald-900 hover:bg-emerald-100"
                    }`}
                  >
                    {locale === "bn"
                      ? (meta?.nameBn ?? row.district_code)
                      : (meta?.nameEn ?? row.district_code)}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Selected District Statistics Panel */}
        <Card className="h-fit">
          <CardHeader className="pb-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-primary" />
                <CardTitle className="text-lg">
                  {selected
                    ? locale === "bn"
                      ? (selectedMeta?.nameBn ?? selected.district_code)
                      : (selectedMeta?.nameEn ?? selected.district_code)
                    : "Select a district"}
                </CardTitle>
              </div>
              {selected && selectedMeta && (
                <Badge variant="outline">
                  {locale === "bn"
                    ? `${selectedMeta.divisionBn} বিভাগ`
                    : `${selectedMeta.divisionEn} Division`}
                </Badge>
              )}
            </div>
            <CardDescription>
              {locale === "bn"
                ? "আগামী ১৪ দিনের অনুমোদিত গোপনীয়তা-সুরক্ষিত ব্যান্ড।"
                : "Privacy-safe 14-day aggregate demand and supply bands."}
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-4 text-sm" aria-live="polite">
            {selected && selectedTierVisual ? (
              <>
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${selectedTierVisual.badgeClass}`}
                  >
                    {locale === "bn"
                      ? selectedTierVisual.labelBn
                      : selectedTierVisual.labelEn}
                  </span>
                  {selectedClass?.ratio !== null &&
                    selectedClass?.ratio !== undefined && (
                      <span className="text-xs font-medium text-muted-foreground">
                        Band midpoint ratio: ~{selectedClass.ratio}%
                      </span>
                    )}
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
                    <dd className="font-semibold text-foreground">
                      {selected.suppressed
                        ? "Suppressed"
                        : (selected.demand_band ?? "Unavailable")}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between px-3 py-2">
                    <dt className="text-muted-foreground">Supply band</dt>
                    <dd className="font-semibold text-foreground">
                      {selected.suppressed
                        ? "Suppressed"
                        : (selected.supply_band ?? "Unavailable")}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between px-3 py-2">
                    <dt className="text-muted-foreground">Gap classification</dt>
                    <dd className="font-medium text-foreground">
                      {selected.suppressed
                        ? locale === "bn"
                          ? "গোপনীয়তার জন্য লুকানো"
                          : "Suppressed"
                        : formatGapBand(selected.gap_band, locale)}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between px-3 py-2">
                    <dt className="text-muted-foreground">Last updated</dt>
                    <dd className="text-xs text-foreground">
                      {new Date(selected.calculated_at).toLocaleDateString()}
                    </dd>
                  </div>
                </dl>

                <DistrictComparisonChart
                  districtName={
                    locale === "bn"
                      ? (selectedMeta?.nameBn ?? selected.district_code)
                      : (selectedMeta?.nameEn ?? selected.district_code)
                  }
                  row={selected}
                  locale={locale}
                />

                {selected.suppressed && (
                  <p className="rounded-md border border-slate-200 bg-slate-50 p-3 text-xs text-slate-700">
                    Exact values for small groups (1–4 contributors) are
                    suppressed to protect participant privacy. Suppressed never
                    means zero registered scribes.
                  </p>
                )}

                <p className="text-[11px] text-muted-foreground">
                  Academic eligibility ceilings and exact session schedules
                  remain individual matching constraints. This is not an
                  official approval indicator.
                </p>

                <div className="flex flex-wrap gap-2 pt-1">
                  <Link
                    href="/student"
                    className="cw-btn-primary inline-flex h-9 items-center justify-center rounded-md px-3.5 text-xs"
                  >
                    Find a Scribe
                  </Link>
                  <Link
                    href="/scribe"
                    className="cw-btn-secondary inline-flex h-9 items-center justify-center gap-1.5 rounded-md px-3.5 text-xs"
                  >
                    <Users className="h-3.5 w-3.5" />
                    Volunteer / Update Availability
                  </Link>
                </div>
              </>
            ) : (
              <p className="text-muted-foreground">
                Click any district on the map or select a row in the table below
                to inspect authorized aggregate bands.
              </p>
            )}
          </CardContent>
        </Card>
      </section>

      {/* Mode-Specific Legend */}
      <section
        aria-label="Map legend"
        className="rounded-lg border border-border bg-card p-4"
      >
        <h2 className="text-sm font-semibold text-foreground">
          {mode === "SHORTAGE"
            ? "Shortage Map Legend (Supply-to-Demand Ratio)"
            : mode === "DEMAND"
              ? "Student Demand Map Legend"
              : "Scribe Availability Map Legend"}
        </h2>
        <div className="mt-3 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
          {activeLegend.map((item) => (
            <div key={item.labelEn} className="flex items-start gap-2.5 text-xs">
              <span
                className="mt-0.5 h-3.5 w-3.5 shrink-0 rounded-sm border"
                style={{ backgroundColor: item.fill, borderColor: item.stroke }}
                aria-hidden="true"
              />
              <div>
                <p className="font-medium text-foreground">
                  {locale === "bn" ? item.labelBn : item.labelEn}
                </p>
                <p className="text-muted-foreground">{item.descriptionEn}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Sortable & Accessible District Comparison Table */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xl font-semibold text-foreground">
            {locale === "bn"
              ? `সকল জেলার তুলনামূলক তালিকা (${filteredAndSorted.length})`
              : `Accessible District Comparison Table (${filteredAndSorted.length})`}
          </h2>
          <p className="text-xs text-muted-foreground">
            Click any column heading to sort or select a district row to inspect.
          </p>
        </div>

        <div className="overflow-x-auto rounded-lg border border-border bg-card">
          <table className="w-full text-left text-sm">
            <caption className="sr-only">
              Published 14-day district scribe availability and demand bands
              across all 64 districts of Bangladesh
            </caption>
            <thead className="border-b border-border bg-muted/60 text-foreground">
              <tr>
                {(
                  [
                    ["name", "District"],
                    ["division", "Division"],
                    ["demand", "Demand band"],
                    ["supply", "Supply band"],
                    ["status", "Status"],
                  ] as const
                ).map(([key, label]) => (
                  <th key={key} scope="col" className="px-4 py-3 font-medium">
                    <button
                      type="button"
                      onClick={() => toggleSort(key)}
                      className="inline-flex items-center gap-1 hover:text-primary"
                    >
                      {label}
                      <ArrowUpDown className="h-3.5 w-3.5 opacity-60" />
                    </button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border text-muted-foreground">
              {filteredAndSorted.map((row) => {
                const meta = getDistrictMeta(row.district_code);
                const visual = getMapStyleForMode(row, mode);
                const { tier } = classifyDistrictBand(row);
                const badgeClass =
                  SHORTAGE_META_BY_TIER.get(tier)?.badgeClass ??
                  "border-slate-300 bg-slate-100 text-slate-800";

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
                        {locale === "bn"
                          ? (meta?.nameBn ?? row.district_code)
                          : (meta?.nameEn ?? row.district_code)}
                      </button>
                    </th>
                    <td className="px-4 py-2.5">
                      {locale === "bn"
                        ? (meta?.divisionBn ?? "—")
                        : (meta?.divisionEn ?? "—")}
                    </td>
                    <td className="px-4 py-2.5">
                      {row.suppressed ? "Suppressed" : (row.demand_band ?? "—")}
                    </td>
                    <td className="px-4 py-2.5">
                      {row.suppressed ? "Suppressed" : (row.supply_band ?? "—")}
                    </td>
                    <td className="px-4 py-2.5">
                      <span
                        className={`inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium ${badgeClass}`}
                      >
                        {locale === "bn" ? visual.statusBn : visual.statusEn}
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
