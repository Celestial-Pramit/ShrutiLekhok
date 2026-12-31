"use client";

import * as React from "react";
import type { GeoJsonObject, Feature, Geometry } from "geojson";
import type { Layer, PathOptions } from "leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { GeoJSON, MapContainer, useMap } from "react-leaflet";
import { RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  getMapStyleForMode,
  type DistrictBandRow,
  type MapMode,
} from "@/lib/heatmap/classification";
import { getDistrictMeta, normalizeDistrictCode } from "@/lib/heatmap/districts";

interface Adm2Props {
  shapeName: string;
  shapeISO?: string;
  shapeID?: string;
}

interface FitBoundsHelperProps {
  geoData: GeoJsonObject;
  resetSignal: number;
}

function FitBoundsHelper({ geoData, resetSignal }: FitBoundsHelperProps) {
  const map = useMap();

  React.useEffect(() => {
    const layer = L.geoJSON(geoData);
    const bounds = layer.getBounds();
    if (bounds.isValid()) {
      map.fitBounds(bounds, { padding: [16, 16], maxZoom: 10 });
    }
  }, [geoData, map, resetSignal]);

  return null;
}

export interface BangladeshLeafletMapProps {
  rowsByCode: Map<string, DistrictBandRow>;
  selectedCode: string | null;
  mode: MapMode;
  locale: "en" | "bn";
  onSelectDistrict: (code: string) => void;
}

export function BangladeshLeafletMap({
  rowsByCode,
  selectedCode,
  mode,
  locale,
  onSelectDistrict,
}: BangladeshLeafletMapProps) {
  const [geoData, setGeoData] = React.useState<GeoJsonObject | null>(null);
  const [loadError, setLoadError] = React.useState<string | null>(null);
  const [resetSignal, setResetSignal] = React.useState(0);

  React.useEffect(() => {
    let active = true;
    async function loadGeo() {
      try {
        const res = await fetch("/maps/bangladesh-adm2.geojson");
        if (!res.ok) throw new Error("Failed to load local district boundaries.");
        const json = (await res.json()) as GeoJsonObject;
        if (active) setGeoData(json);
      } catch (err) {
        if (active) {
          setLoadError(
            err instanceof Error
              ? err.message
              : "Could not load Bangladesh map data.",
          );
        }
      }
    }
    void loadGeo();
    return () => {
      active = false;
    };
  }, []);

  const getStyle = React.useCallback(
    (feature?: Feature<Geometry, Adm2Props>): PathOptions => {
      const rawName = feature?.properties?.shapeName ?? "";
      const code = normalizeDistrictCode(rawName);
      const row = code ? rowsByCode.get(code) : undefined;
      const visual = getMapStyleForMode(row, mode);
      const isSelected = Boolean(code && code === selectedCode);

      return {
        fillColor: visual.fill,
        fillOpacity: isSelected ? 0.95 : 0.82,
        color: isSelected ? "#0f172a" : "#ffffff",
        weight: isSelected ? 2.8 : 1,
        opacity: 1,
      };
    },
    [mode, rowsByCode, selectedCode],
  );

  const onEachFeature = React.useCallback(
    (feature: Feature<Geometry, Adm2Props>, layer: Layer) => {
      const rawName = feature.properties?.shapeName ?? "";
      const code = normalizeDistrictCode(rawName);
      const meta = code ? getDistrictMeta(code) : undefined;
      const row = code ? rowsByCode.get(code) : undefined;
      const visual = getMapStyleForMode(row, mode);
      const displayName =
        locale === "bn"
          ? (meta?.nameBn ?? rawName)
          : (meta?.nameEn ?? rawName);
      const statusText = locale === "bn" ? visual.statusBn : visual.statusEn;
      const divText =
        locale === "bn"
          ? (meta?.divisionBn ?? "")
          : (meta?.divisionEn ?? "");

      const tooltipHtml = `<div style="font-size:12px;line-height:1.35">
        <strong>${displayName}</strong>${divText ? ` <span style="color:#64748b">(${divText})</span>` : ""}<br/>
        <span>${statusText}</span>
      </div>`;

      layer.bindTooltip(tooltipHtml, {
        sticky: true,
        direction: "top",
        opacity: 0.96,
      });

      layer.on({
        click: () => {
          if (code) onSelectDistrict(code);
        },
        mouseover: (e) => {
          const target = e.target as L.Path;
          target.setStyle({ weight: 2.2, color: "#0f2459", fillOpacity: 0.95 });
          target.bringToFront();
        },
        mouseout: (e) => {
          const target = e.target as L.Path;
          target.setStyle(getStyle(feature));
        },
      });
    },
    [getStyle, locale, mode, onSelectDistrict, rowsByCode],
  );

  if (loadError) {
    return (
      <div className="flex h-[460px] items-center justify-center rounded-lg border border-border bg-muted/40 p-6 text-center text-sm text-muted-foreground">
        {loadError} Use the accessible district table below to explore all 64
        districts.
      </div>
    );
  }

  return (
    <div className="relative overflow-hidden rounded-lg border border-border bg-[#f1f5f9]">
      <div className="absolute right-3 top-3 z-[400] flex items-center gap-2">
        <Button
          size="sm"
          variant="outline"
          className="h-8 bg-white/95 text-xs shadow-sm"
          onClick={() => setResetSignal((n) => n + 1)}
          aria-label="Reset map view to fit Bangladesh"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset view
        </Button>
      </div>

      <div
        role="img"
        aria-label="Interactive district-level map of Bangladesh showing scribe availability and demand"
        className="h-[460px] w-full sm:h-[540px]"
      >
        <MapContainer
          center={[23.685, 90.3563]}
          zoom={7}
          minZoom={6}
          maxZoom={11}
          scrollWheelZoom={true}
          attributionControl={false}
          className="h-full w-full"
          style={{ background: "#f1f5f9" }}
        >
          {geoData && (
            <>
              <GeoJSON
                key={`${mode}-${locale}-${selectedCode ?? "none"}`}
                data={geoData}
                style={getStyle}
                onEachFeature={onEachFeature}
              />
              <FitBoundsHelper geoData={geoData} resetSignal={resetSignal} />
            </>
          )}
        </MapContainer>
      </div>

      <p className="border-t border-border bg-white/90 px-3 py-1.5 text-[11px] text-muted-foreground">
        Boundaries: geoBoundaries gbOpen BGD ADM2 (BBS, OCHA ROAP) · CC BY 3.0
        IGO · Bundled locally (no external map tiles).
      </p>
    </div>
  );
}
