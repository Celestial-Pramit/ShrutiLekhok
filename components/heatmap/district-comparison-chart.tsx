"use client";

import * as React from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  bandDisplayValue,
  type DistrictBandRow,
} from "@/lib/heatmap/classification";

export interface DistrictComparisonChartProps {
  districtName: string;
  row: DistrictBandRow;
  locale: "en" | "bn";
}

export function DistrictComparisonChart({
  districtName,
  row,
  locale,
}: DistrictComparisonChartProps) {
  if (row.suppressed || row.demand_band === null || row.supply_band === null) {
    return (
      <div className="rounded-md border border-dashed border-border bg-muted/40 p-4 text-center text-xs text-muted-foreground">
        {locale === "bn"
          ? "গোপনীয়তার কারণে এই জেলার তুলনামূলক চার্ট দেখানো হচ্ছে না।"
          : "Comparison chart is hidden because this district is privacy-suppressed (1–4 contributors or missing data)."}
      </div>
    );
  }

  const data = [
    {
      metric: locale === "bn" ? "চাহিদা ব্যান্ড" : "Demand band",
      value: bandDisplayValue(row.demand_band),
      bandLabel: row.demand_band,
      color: "#1875ee",
    },
    {
      metric: locale === "bn" ? "উপলব্ধ ব্যান্ড" : "Supply band",
      value: bandDisplayValue(row.supply_band),
      bandLabel: row.supply_band,
      color: "#12946a",
    },
  ];

  return (
    <figure className="space-y-2">
      <div className="h-[190px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            margin={{ top: 10, right: 12, left: -16, bottom: 4 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
            <XAxis
              dataKey="metric"
              tick={{ fontSize: 12, fill: "#475569" }}
              axisLine={{ stroke: "#cbd5e1" }}
            />
            <YAxis
              domain={[0, 28]}
              ticks={[0, 7, 14.5, 24]}
              tickFormatter={(v) =>
                v === 0 ? "0" : v === 7 ? "5–9" : v === 14.5 ? "10–19" : "20+"
              }
              tick={{ fontSize: 11, fill: "#64748b" }}
              axisLine={{ stroke: "#cbd5e1" }}
            />
            <Tooltip
              formatter={(_val, _name, item) => [
                String(
                  (item?.payload as { bandLabel?: string } | undefined)
                    ?.bandLabel ?? "—",
                ),
                locale === "bn" ? "অনুমোদিত ব্যান্ড" : "Authorized band",
              ]}
            />
            <Bar dataKey="value" radius={[6, 6, 0, 0]} maxBarSize={56}>
              {data.map((entry) => (
                <Cell key={entry.metric} fill={entry.color} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
      <figcaption className="text-[11px] text-muted-foreground">
        {locale === "bn"
          ? `${districtName}: চাহিদা (${row.demand_band}) বনাম উপলব্ধতা (${row.supply_band}) — ব্যান্ড-ভিত্তিক ভিজ্যুয়াল তুলনা।`
          : `${districtName}: Demand band (${row.demand_band}) vs. Supply band (${row.supply_band}) — plotted using non-reconstructive band midpoints.`}
      </figcaption>
    </figure>
  );
}
