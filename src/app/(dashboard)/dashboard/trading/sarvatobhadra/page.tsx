"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Clock3,
  Grid3X3,
  Info,
  Orbit,
  Pause,
  Play,
  RotateCcw,
  ShieldAlert,
} from "lucide-react";

import {
  buildSarvatobhadraAnalysis,
  cellKey,
  hasFixedGrahaDrishtiOnStar,
  NAKSHATRA_NAME_SYLLABLES,
  sarvatobhadraPosition,
  VEDHA_RESEARCH_EFFECTS,
  type SarvatobhadraAnalysis,
  type SarvatobhadraNakshatra,
  type SarvatobhadraPlanetPlacement,
} from "@/application/financial-astrology/sarvatobhadra";
import {
  classifyPlanetSpeed,
  PLANET_SPEED_REFERENCE,
  type SpeedBand,
} from "@/application/financial-astrology/analysis";
import { useWorkspaceMode } from "@/components/providers/workspace-mode-provider";
import { PageHeader } from "@/components/layout/page-shell";
import { GlassCard } from "@/components/ui/premium-cards";
import { PanelSkeleton } from "@/components/ui/page-skeletons";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { routes } from "@/lib/constants/routes";
import { cn } from "@/lib/utils/cn";
import { readTradingTime, writeTradingTime } from "@/lib/workspace/trading-time";

type TransitPlanet = {
  planet: string;
  longitude: number;
  speedLongitude?: number;
  isRetrograde?: boolean;
};

type TransitPayload = {
  asOf: string;
  planets: TransitPlanet[];
};

function localDateTimeValue(date: Date) {
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function compactLabel(label: string) {
  const replacements: Record<string, string> = {
    Dhanishta: "Dhani",
    Shatabhisha: "Shata",
    "Purva Bhadrapada": "PBha",
    "Uttara Bhadrapada": "UBha",
    Revati: "Reva",
    Ashwini: "Aswi",
    Bharani: "Bhar",
    Krittika: "Krit",
    Rohini: "Rohi",
    Mrigashira: "Mrig",
    Ardra: "Ardr",
    Punarvasu: "Puna",
    Pushya: "Push",
    Ashlesha: "Asle",
    "Purva Phalguni": "PPhā",
    "Uttara Phalguni": "UPhā",
    "Uttara Ashadha": "UAsh",
    "Purva Ashadha": "PAsh",
    Shravana: "Shrav",
    Anuradha: "Anu",
    Jyeshtha: "Jye",
  };
  return replacements[label] || label;
}

function planetGlyph(planet: string) {
  const glyphs: Record<string, string> = {
    Sun: "Su",
    Moon: "Mo",
    Mars: "Ma",
    Mercury: "Me",
    Jupiter: "Ju",
    Venus: "Ve",
    Saturn: "Sa",
    Rahu: "Ra",
    Ketu: "Ke",
  };
  return glyphs[planet] || planet.slice(0, 2);
}

function motionFor(placement: SarvatobhadraPlanetPlacement) {
  const speed = placement.speedLongitude ?? 0;
  if (placement.retrograde) return "Retrograde";
  if (Math.abs(speed) < 0.0001) return "Stationary";
  return "Direct";
}

function formatPlanetSpeed(speed: number | undefined) {
  if (speed == null || !Number.isFinite(speed)) return "Unavailable";
  const sign = speed > 0 ? "+" : "";
  const direction =
    speed < -0.0001 ? "retrograde" : Math.abs(speed) < 0.0001 ? "stationary" : "direct";
  return `${sign}${speed.toFixed(4)}°/day · ${direction}`;
}

type HighlightMode = "all" | "from" | "on" | "fixed" | "latta";

const HIGHLIGHT_OPTIONS: Array<{ id: HighlightMode; label: string }> = [
  { id: "all", label: "Highlight vedhas, aspects and lattas on this star" },
  { id: "from", label: "Highlight aspects (vedhas) FROM this star" },
  { id: "on", label: "Highlight aspects (vedhas) ON this box" },
  { id: "fixed", label: "Highlight fixed graha drishti on this star" },
  { id: "latta", label: "Highlight lattas on this star" },
];

function speedBandLabel(band: SpeedBand | null) {
  if (band === "very-fast") return "Very fast";
  if (band === "fast") return "Fast";
  if (band === "normal") return "Normal";
  return "Not classified";
}

function RayLegend() {
  return (
    <div className="text-muted-foreground flex flex-wrap gap-x-4 gap-y-2 text-[11px]">
      <span className="flex items-center gap-1.5">
        <i className="bg-gold h-2.5 w-2.5 rounded-full dark:bg-white" />
        Selected origin
      </span>
      <span className="flex items-center gap-1.5">
        <i className="h-2.5 w-2.5 rounded-full bg-amber-500 dark:bg-zinc-500" />
        Front ray
      </span>
      <span className="flex items-center gap-1.5">
        <i className="h-2.5 w-2.5 rounded-full bg-violet-500 dark:bg-zinc-400" />
        Clockwise ray
      </span>
      <span className="flex items-center gap-1.5">
        <i className="h-2.5 w-2.5 rounded-full bg-emerald-500 dark:bg-zinc-300" />
        Counter-clockwise ray
      </span>
      <span className="text-muted-foreground">R = retrograde</span>
      <span className="text-muted-foreground">A = Vedha affliction watch</span>
    </div>
  );
}

function SarvatobhadraBoard({
  analysis,
  selectedPlanet,
  selectedNakshatra,
  onSelectNakshatra,
  highlightMode,
  onHighlightModeChange,
}: {
  analysis: SarvatobhadraAnalysis;
  selectedPlanet: string | null;
  selectedNakshatra: string | null;
  onSelectNakshatra: (nakshatra: string, planet?: string) => void;
  highlightMode: HighlightMode;
  onHighlightModeChange: (mode: HighlightMode) => void;
}) {
  const selected = analysis.placements.find((placement) => placement.planet === selectedPlanet);
  const rayKinds = useMemo(() => {
    const targetNakshatra = selectedNakshatra as SarvatobhadraNakshatra | null;
    const targetCoordinate = targetNakshatra
      ? sarvatobhadraPosition(targetNakshatra)
      : analysis.placements.find((placement) => placement.planet === selectedPlanet)?.origin;
    const targetPlacements = targetCoordinate
      ? analysis.placements.filter(
          (placement) => cellKey(placement.origin) === cellKey(targetCoordinate),
        )
      : [];
    const incomingPlacements = targetCoordinate
      ? analysis.placements.filter(
          (placement) =>
            !targetPlacements.includes(placement) &&
            placement.rays.some((ray) =>
              ray.cells.some((cell) => cellKey(cell) === cellKey(targetCoordinate)),
            ),
        )
      : [];
    const fixedDrishtiPlacements = targetNakshatra
      ? analysis.placements.filter((placement) =>
          hasFixedGrahaDrishtiOnStar(placement, targetNakshatra),
        )
      : [];
    const lattaPlacements = incomingPlacements.filter((placement) =>
      targetPlacements.some((target) => target.afflictedBy.includes(placement.planet)),
    );
    const highlightPlacements =
      highlightMode === "from"
        ? targetPlacements.length
          ? targetPlacements
          : analysis.placements.find((placement) => placement.planet === selectedPlanet)
            ? [analysis.placements.find((placement) => placement.planet === selectedPlanet)!]
            : []
        : highlightMode === "on"
          ? incomingPlacements
          : highlightMode === "fixed"
            ? fixedDrishtiPlacements
            : highlightMode === "latta"
              ? lattaPlacements
              : [
                  ...new Map(
                    [...targetPlacements, ...incomingPlacements].map((item) => [item.planet, item]),
                  ).values(),
                ];
    const map = new Map<string, string>();
    highlightPlacements.forEach((placement) => {
      placement.rays.forEach((ray) => {
        ray.cells.forEach((coordinate) => {
          if (!map.has(cellKey(coordinate))) map.set(cellKey(coordinate), ray.kind);
        });
      });
    });
    return map;
  }, [analysis, highlightMode, selectedNakshatra, selectedPlanet]);
  const placementsByCell = useMemo(() => {
    const map = new Map<string, SarvatobhadraPlanetPlacement[]>();
    analysis.placements.forEach((placement) => {
      const placementKey = cellKey(placement.origin);
      const current = map.get(placementKey) ?? [];
      current.push(placement);
      map.set(placementKey, current);
    });
    return map;
  }, [analysis.placements]);

  return (
    <div className="space-y-4">
      <div className="mx-auto w-full max-w-[760px] overflow-hidden rounded-2xl border border-black/10 bg-stone-100 p-1.5 shadow-inner sm:p-3 dark:border-zinc-800 dark:bg-black">
        <div className="grid aspect-square grid-cols-9 grid-rows-9 overflow-hidden rounded-xl border border-black/20 dark:border-zinc-800">
          {analysis.grid.map((cell) => {
            const cellRay = rayKinds.get(cellKey(cell));
            const cellPlanets = placementsByCell.get(cellKey(cell)) ?? [];
            const origin =
              selected?.origin.row === cell.row && selected.origin.column === cell.column;
            const isActiveTithi = cell.kind === "tithi" && cell.group === analysis.tithi?.group;
            const isActiveWeekday =
              cell.kind === "weekday" && cell.group === analysis.weekday.planet;
            const isSelectedNakshatra =
              cell.kind === "nakshatra" && cell.label === selectedNakshatra;
            return (
              <div
                key={cellKey(cell)}
                role={cell.kind === "nakshatra" ? "button" : undefined}
                tabIndex={cell.kind === "nakshatra" ? 0 : undefined}
                onClick={
                  cell.kind === "nakshatra"
                    ? () => onSelectNakshatra(cell.label, cellPlanets[0]?.planet)
                    : undefined
                }
                onKeyDown={
                  cell.kind === "nakshatra"
                    ? (event) => {
                        if (event.key === "Enter" || event.key === " ") {
                          event.preventDefault();
                          onSelectNakshatra(cell.label, cellPlanets[0]?.planet);
                        }
                      }
                    : undefined
                }
                className={cn(
                  "relative flex min-w-0 items-center justify-center border-[0.5px] border-black/15 p-0.5 text-center text-[7px] leading-tight text-slate-700 transition-colors sm:text-[10px] dark:border-white/10 dark:text-slate-300",
                  cell.kind === "nakshatra" && "bg-lime-50/80 font-medium dark:bg-black",
                  cell.kind === "rashi" && "bg-sky-50/80 dark:bg-zinc-950",
                  cell.kind === "tithi" && "bg-fuchsia-50/80 dark:bg-zinc-900",
                  cell.kind === "weekday" && "bg-amber-50/80 dark:bg-zinc-900",
                  cell.kind === "vowel" && "bg-white dark:bg-black",
                  cell.kind === "letter" && "bg-slate-50 dark:bg-zinc-950",
                  cell.kind === "corner" &&
                    "bg-slate-200/70 text-[6px] tracking-wide uppercase dark:bg-zinc-800",
                  cellRay === "front" && "ring-2 ring-amber-400/80 ring-inset dark:ring-zinc-500",
                  cellRay === "clockwise" &&
                    "ring-2 ring-violet-400/80 ring-inset dark:ring-zinc-400",
                  cellRay === "counter-clockwise" &&
                    "ring-2 ring-emerald-400/80 ring-inset dark:ring-zinc-300",
                  origin &&
                    "bg-gold/85 ring-gold text-slate-950 ring-2 ring-inset dark:bg-white dark:text-black dark:ring-white",
                  isActiveTithi && "ring-2 ring-fuchsia-500 ring-inset dark:ring-zinc-300",
                  isActiveWeekday && "ring-2 ring-amber-500 ring-inset dark:ring-zinc-300",
                  isSelectedNakshatra &&
                    "z-20 cursor-pointer ring-2 ring-sky-500 ring-inset dark:ring-zinc-200",
                  cell.kind === "nakshatra" &&
                    "cursor-pointer hover:bg-sky-100/80 dark:hover:bg-zinc-900",
                )}
                title={`${cell.label}${cell.kind === "nakshatra" ? " · Nakshatra" : ""}${cellPlanets.length ? ` · ${cellPlanets.map((placement) => `${placement.planet}: ${formatPlanetSpeed(placement.speedLongitude)}`).join(", ")}` : ""}`}
              >
                <span className="max-w-full truncate">{compactLabel(cell.label)}</span>
                {cellPlanets.length ? (
                  <span className="font-display absolute inset-x-0 bottom-0 z-10 flex flex-wrap justify-center gap-0.5 px-0.5 text-[13px] leading-none font-semibold text-rose-600 drop-shadow-sm sm:text-[22px] dark:text-white">
                    {cellPlanets.map((placement) => (
                      <span
                        key={placement.planet}
                        title={`${placement.planet} · ${placement.nakshatra}`}
                        className="rounded-sm bg-white/45 px-0.5 dark:bg-black/60"
                      >
                        {planetGlyph(placement.planet)}
                        <sup className="ml-0.5 text-[7px] font-bold sm:text-[9px]">
                          {placement.retrograde ? "R" : ""}
                          {placement.afflictedBy.length ? "A" : ""}
                        </sup>
                      </span>
                    ))}
                  </span>
                ) : null}
                {origin ? (
                  <span className="absolute top-0.5 right-0.5 rounded-full bg-slate-950 px-1 text-[6px] font-semibold text-white sm:text-[8px]">
                    {selected.planet.slice(0, 2)}
                  </span>
                ) : null}
              </div>
            );
          })}
        </div>
      </div>
      {selectedNakshatra ? (
        <div className="border-border/60 bg-background rounded-xl border p-2.5 shadow-sm">
          <p className="text-muted-foreground px-2 pb-1.5 text-[10px] font-semibold tracking-wide uppercase">
            Highlight on {selectedNakshatra}
          </p>
          <div className="grid gap-1">
            {HIGHLIGHT_OPTIONS.map((option) => (
              <button
                key={option.id}
                type="button"
                onClick={() => onHighlightModeChange(option.id)}
                className={cn(
                  "hover:bg-muted/60 cursor-pointer rounded-lg px-2 py-2 text-left text-xs transition-colors",
                  highlightMode === option.id && "bg-muted font-semibold",
                )}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>
      ) : null}
      <RayLegend />
      <p className="text-muted-foreground text-[11px] leading-relaxed">
        The selected planet is placed in its calculated 28-star Nakshatra cell. The three
        highlighted paths are the board&apos;s explicit geometric front and diagonal rays;
        traditional directional interpretation varies by lineage and is intentionally not converted
        into a trade signal. A is a research-only Vedha affliction watch from Mars, Saturn, Rahu or
        Ketu rays; it is not a guaranteed affliction judgment.
      </p>
    </div>
  );
}

function TradingReferenceCharts({
  analysis,
  selectedPlanet,
  selectedNakshatra,
}: {
  analysis: SarvatobhadraAnalysis;
  selectedPlanet: string | null;
  selectedNakshatra: string | null;
}) {
  const selected = analysis.placements.find((placement) => placement.planet === selectedPlanet);
  const reflectedPlanets = selectedNakshatra
    ? analysis.placements.filter((placement) => placement.nakshatra === selectedNakshatra)
    : [];
  const contextNakshatra = selected?.nakshatra ?? selectedNakshatra;
  const selectedBand = selected
    ? classifyPlanetSpeed(selected.planet, selected.speedLongitude ?? 0)
    : null;
  const selectedSyllables = contextNakshatra
    ? NAKSHATRA_NAME_SYLLABLES[contextNakshatra as keyof typeof NAKSHATRA_NAME_SYLLABLES]
    : undefined;

  return (
    <GlassCard className="space-y-4 p-4 sm:p-5">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-muted-foreground text-[11px] font-medium tracking-[0.16em] uppercase">
            Vyapar Ratna reference
          </p>
          <h2 className="font-display mt-1 text-xl">Motion and name-syllable charts</h2>
        </div>
        <Badge variant="outline">Research reference · not a market signal</Badge>
      </div>
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.35fr)_minmax(260px,0.65fr)]">
        <div className="border-border/60 overflow-x-auto rounded-xl border">
          <table className="w-full min-w-[560px] text-left text-xs">
            <thead className="bg-muted/40 text-muted-foreground text-[10px] tracking-wide uppercase">
              <tr>
                <th className="px-3 py-2.5 font-medium">Planet</th>
                <th className="px-3 py-2.5 font-medium">Normal reference</th>
                <th className="px-3 py-2.5 font-medium">Fast from</th>
                <th className="px-3 py-2.5 font-medium">Very fast from</th>
                <th className="px-3 py-2.5 font-medium">Live result</th>
              </tr>
            </thead>
            <tbody>
              {PLANET_SPEED_REFERENCE.map((reference) => {
                const live = analysis.placements.find(
                  (placement) => placement.planet === reference.planet,
                );
                const band = live
                  ? classifyPlanetSpeed(reference.planet, live.speedLongitude ?? 0)
                  : null;
                return (
                  <tr key={reference.planet} className="border-border/50 border-t">
                    <td className="px-3 py-2.5 font-medium">{reference.planet}</td>
                    <td className="text-muted-foreground px-3 py-2.5">
                      {reference.normal}{" "}
                      <span className="text-[10px]">({reference.normalDegrees}°/day)</span>
                    </td>
                    <td className="px-3 py-2.5">{reference.fastFrom}</td>
                    <td className="px-3 py-2.5">{reference.veryFastFrom}</td>
                    <td className="px-3 py-2.5">
                      {live ? (
                        <span
                          className={cn(
                            "font-medium",
                            band === "very-fast" && "text-rose-600 dark:text-zinc-200",
                            band === "fast" && "text-amber-600 dark:text-zinc-300",
                            band === "normal" && "text-emerald-600 dark:text-zinc-400",
                          )}
                        >
                          {speedBandLabel(band)} · {Math.abs(live.speedLongitude ?? 0).toFixed(4)}
                          °/day
                        </span>
                      ) : (
                        <span className="text-muted-foreground">Unavailable</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div className="border-border/60 bg-muted/15 rounded-xl border p-4">
          <div className="flex items-center justify-between gap-3">
            <h3 className="font-display text-base">Selected chart context</h3>
            <Badge variant="secondary">{selected?.planet || contextNakshatra || "—"}</Badge>
          </div>
          {selected ? (
            <div className="mt-3 space-y-3 text-xs">
              <div className="border-border/50 flex items-center justify-between rounded-lg border p-2.5">
                <span className="text-muted-foreground">Motion band</span>
                <span className="font-medium">{speedBandLabel(selectedBand)}</span>
              </div>
              <div className="border-border/50 flex items-center justify-between rounded-lg border p-2.5">
                <span className="text-muted-foreground">Calculated speed</span>
                <span className="text-right font-medium">
                  {formatPlanetSpeed(selected.speedLongitude)}
                  <span className="text-muted-foreground block text-[10px] font-normal">
                    {Math.abs(selected.speedLongitude ?? 0) * 60 < 0.01
                      ? "0.00"
                      : (Math.abs(selected.speedLongitude ?? 0) * 60).toFixed(2)}{" "}
                    arcmin/day
                  </span>
                </span>
              </div>
              <div className="border-border/50 flex items-center justify-between rounded-lg border p-2.5">
                <span className="text-muted-foreground">Nakshatra</span>
                <span className="font-medium">
                  {selected.nakshatra} · Pada {selected.pada}
                </span>
              </div>
              <div>
                <p className="text-muted-foreground mb-1.5">Name syllables for this Nakshatra</p>
                <div className="flex flex-wrap gap-1.5">
                  {(selectedSyllables ?? []).map((syllable) => (
                    <span
                      key={syllable}
                      className="bg-background border-border/60 rounded-md border px-2 py-1 font-medium"
                    >
                      {syllable}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ) : selectedNakshatra ? (
            <div className="mt-3 space-y-3 text-xs">
              <div className="border-border/50 rounded-lg border p-2.5">
                <p className="font-medium">{selectedNakshatra}</p>
                <p className="text-muted-foreground mt-1 leading-relaxed">
                  {reflectedPlanets.length
                    ? `Current transit occupant${reflectedPlanets.length > 1 ? "s" : ""}: ${reflectedPlanets.map((placement) => placement.planet).join(", ")}.`
                    : "No current transit planet occupies this Nakshatra cell."}
                </p>
              </div>
              <div>
                <p className="text-muted-foreground mb-1.5">Name syllables</p>
                <div className="flex flex-wrap gap-1.5">
                  {(selectedSyllables ?? []).map((syllable) => (
                    <span
                      key={syllable}
                      className="bg-background border-border/60 rounded-md border px-2 py-1 font-medium"
                    >
                      {syllable}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <p className="text-muted-foreground mt-3 text-xs leading-relaxed">
              Click any Nakshatra cell to see its reflection, current transit occupant and name
              syllables.
            </p>
          )}
        </div>
      </div>
      <p className="text-muted-foreground text-[11px] leading-relaxed">
        The speed thresholds are transcribed from the supplied reference image and are tagged as
        user-provided research data. They classify motion only; they do not predict price direction,
        entry, exit or returns. Verify the source edition before publishing a formal rule set.
      </p>
    </GlassCard>
  );
}

function AfflictionNotes({ analysis }: { analysis: SarvatobhadraAnalysis }) {
  const affected = analysis.placements.filter((placement) => placement.afflictedBy.length > 0);

  return (
    <GlassCard className="space-y-4 p-4 sm:p-5">
      <div>
        <p className="text-muted-foreground text-[11px] font-medium tracking-[0.16em] uppercase">
          Vedha research notes
        </p>
        <h2 className="font-display mt-1 text-xl">Afflicted planets and possible effects</h2>
        <p className="text-muted-foreground mt-1 text-xs leading-relaxed">
          This explains which watch planet reaches each affected Nakshatra cell. It is a traditional
          research lens, not a guaranteed market or life-event prediction.
        </p>
      </div>
      {affected.length ? (
        <div className="grid gap-3 md:grid-cols-2">
          {affected.map((placement) => (
            <div
              key={placement.planet}
              className="border-border/60 bg-muted/15 rounded-xl border p-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-sm font-semibold">{placement.planet}</p>
                  <p className="text-muted-foreground text-[11px]">
                    {placement.nakshatra} · Pada {placement.pada}
                  </p>
                </div>
                <Badge variant="outline">A · Affliction watch</Badge>
              </div>
              <div className="mt-3 space-y-2">
                {placement.afflictedBy.map((source) => (
                  <div key={source} className="border-border/50 rounded-lg border p-2.5">
                    <p className="text-xs font-semibold">Afflicted by {source}</p>
                    <p className="text-muted-foreground mt-1 text-[11px] leading-relaxed">
                      {VEDHA_RESEARCH_EFFECTS[source] ||
                        "Review the source planet's traditional Vedha significance and confirm the lineage used."}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <p className="border-border/60 text-muted-foreground rounded-xl border border-dashed p-4 text-xs">
          No Mars, Saturn, Rahu or Ketu Vedha affliction watch is active for the selected time.
        </p>
      )}
    </GlassCard>
  );
}

function RelationshipNotes({ analysis }: { analysis: SarvatobhadraAnalysis }) {
  return (
    <GlassCard className="space-y-3 p-4 sm:p-5">
      <div>
        <p className="text-muted-foreground text-[11px] font-medium tracking-[0.16em] uppercase">
          Transit relationship notes
        </p>
        <h2 className="font-display mt-1 text-xl">6/8 and Trikona relationships</h2>
        <p className="text-muted-foreground mt-1 text-xs leading-relaxed">
          These notes compare the sidereal signs occupied by the calculated transit planets. They
          are observation context, not a directional trade signal.
        </p>
      </div>
      {analysis.relationshipNotes.length ? (
        <div className="grid gap-2 sm:grid-cols-2">
          {analysis.relationshipNotes.map((note) => (
            <div
              key={`${note.type}-${note.firstPlanet}-${note.secondPlanet}`}
              className="border-border/60 bg-muted/15 rounded-xl border p-3"
            >
              <div className="flex items-center justify-between gap-2">
                <Badge variant="outline">
                  {note.type === "6/8" ? "6/8 · Shadashtaka" : "5/9 · Trikona"}
                </Badge>
                <span className="text-muted-foreground text-[10px]">
                  {note.firstPlanet} · {note.secondPlanet}
                </span>
              </div>
              <p className="text-muted-foreground mt-2 text-xs leading-relaxed">
                {note.description}
              </p>
            </div>
          ))}
        </div>
      ) : (
        <p className="border-border/60 text-muted-foreground rounded-xl border border-dashed p-4 text-xs">
          No 6/8 or Trikona sign relationship is present among the current calculated transit
          planets.
        </p>
      )}
    </GlassCard>
  );
}

export default function SarvatobhadraPage() {
  const { tradingEnabled } = useWorkspaceMode();
  const [date, setDate] = useState(() => new Date());
  const tradingTimeRestored = useRef(false);
  const [data, setData] = useState<TransitPayload | null>(null);
  const [analysis, setAnalysis] = useState<SarvatobhadraAnalysis | null>(null);
  const [selectedPlanet, setSelectedPlanet] = useState<string | null>(null);
  const [selectedNakshatra, setSelectedNakshatra] = useState<string | null>(null);
  const [highlightMode, setHighlightMode] = useState<HighlightMode>("all");
  const selectedPlanetRef = useRef<string | null>(null);
  const [stepMinutes, setStepMinutes] = useState(60);
  const [playing, setPlaying] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!tradingEnabled) {
      setLoading(false);
      return;
    }
    const controller = new AbortController();
    setLoading(true);
    setError(null);
    void fetch(`/api/gochar?date=${encodeURIComponent(date.toISOString())}`, {
      signal: controller.signal,
      cache: "no-store",
    })
      .then(async (response) => {
        const json = await response.json();
        if (!response.ok || !json.success)
          throw new Error(json.error?.message || "Unable to calculate transits");
        const payload = json.data as TransitPayload;
        const nextAnalysis = buildSarvatobhadraAnalysis(payload.planets, date);
        setData(payload);
        setAnalysis(nextAnalysis);
        const currentPlanet = selectedPlanetRef.current;
        const nextPlanet =
          currentPlanet &&
          nextAnalysis.placements.some((placement) => placement.planet === currentPlanet)
            ? currentPlanet
            : nextAnalysis.placements[0]?.planet || null;
        const nextPlacement = nextAnalysis.placements.find(
          (placement) => placement.planet === nextPlanet,
        );
        setSelectedPlanet(nextPlanet);
        setSelectedNakshatra((current) =>
          currentPlanet
            ? nextPlacement?.nakshatra || null
            : current || nextPlacement?.nakshatra || null,
        );
      })
      .catch((caught) => {
        if (caught instanceof DOMException && caught.name === "AbortError") return;
        setData(null);
        setAnalysis(null);
        setError(caught instanceof Error ? caught.message : "Unable to load Sarvatobhadra data");
      })
      .finally(() => setLoading(false));
    return () => controller.abort();
  }, [date, tradingEnabled]);

  useEffect(() => {
    selectedPlanetRef.current = selectedPlanet;
  }, [selectedPlanet]);

  useEffect(() => {
    if (!playing || !tradingEnabled) return;
    const timer = window.setInterval(() => {
      setDate((current) => new Date(current.getTime() + stepMinutes * 60_000));
    }, 4000);
    return () => window.clearInterval(timer);
  }, [playing, stepMinutes, tradingEnabled]);

  useEffect(() => {
    const stored = readTradingTime();
    if (stored.getTime() !== date.getTime()) setDate(stored);
    tradingTimeRestored.current = true;
    // Restore once after hydration; subsequent changes are persisted below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!tradingTimeRestored.current) return;
    writeTradingTime(date);
  }, [date]);

  function resetToNow() {
    setPlaying(false);
    setDate(new Date());
  }

  function moveBy(minutes: number) {
    setPlaying(false);
    setDate((current) => new Date(current.getTime() + minutes * 60_000));
  }

  function selectNakshatra(nakshatra: string, planet?: string) {
    setSelectedNakshatra(nakshatra);
    setSelectedPlanet(planet || null);
    setHighlightMode("all");
  }

  function selectPlanet(planet: string) {
    const placement = analysis?.placements.find((item) => item.planet === planet);
    setSelectedPlanet(planet);
    setSelectedNakshatra(placement?.nakshatra || null);
    setHighlightMode("all");
  }

  if (!tradingEnabled) {
    return (
      <div className="mx-auto max-w-2xl">
        <PageHeader
          eyebrow="Trading workspace"
          title="Trading mode is disabled"
          description="Enable it from Settings to access Sarvatobhadra Analysis."
        />
        <Button asChild>
          <Link href={routes.settings}>Open Settings</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="min-w-0 space-y-5 sm:space-y-6">
      <PageHeader
        eyebrow="Trading workspace · Transit intelligence"
        title="Sarvatobhadra Analysis"
        description="A deterministic 9×9 Nakshatra board for viewing transit placement and vedha rays at a selected time."
        actions={
          <Button variant="outline" size="sm" onClick={resetToNow} className="shrink-0">
            <RotateCcw className="mr-2 h-3.5 w-3.5" aria-hidden />
            Now
          </Button>
        }
      />

      <GlassCard className="space-y-4 p-4 sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <label className="space-y-1.5 text-sm">
            <span className="text-muted-foreground flex items-center gap-2 text-xs font-medium tracking-wide uppercase">
              <Clock3 className="h-3.5 w-3.5" aria-hidden />
              Analysis time
            </span>
            <input
              type="datetime-local"
              value={localDateTimeValue(date)}
              onChange={(event) => {
                const next = new Date(event.target.value);
                if (!Number.isNaN(next.getTime())) setDate(next);
              }}
              className="border-border bg-background h-9 rounded-lg border px-3 text-sm outline-none focus:ring-2 focus:ring-amber-400/50 dark:focus:ring-zinc-500/70"
            />
          </label>
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="outline">
              <Orbit className="mr-1.5 h-3 w-3" aria-hidden />
              Transit layer
            </Badge>
            <span className="text-muted-foreground text-[11px]">
              {data?.asOf ? new Date(data.asOf).toLocaleString() : "Loading calculated time…"}
            </span>
          </div>
        </div>
        <div className="flex flex-wrap items-end gap-2">
          <label className="space-y-1.5 text-[11px] font-medium tracking-wide uppercase">
            <span className="text-muted-foreground block">Move by</span>
            <select
              value={stepMinutes}
              onChange={(event) => setStepMinutes(Number(event.target.value))}
              className="border-input bg-background h-9 rounded-md border px-3 text-sm font-normal tracking-normal normal-case"
            >
              <option value={1}>1 minute</option>
              <option value={10}>10 minutes</option>
              <option value={60}>1 hour</option>
              <option value={1440}>1 day</option>
            </select>
          </label>
          <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={() => moveBy(-stepMinutes)}
            aria-label="Move Sarvatobhadra analysis backward"
            title="Move backward"
          >
            <ChevronLeft aria-hidden />
          </Button>
          <Button
            type="button"
            variant={playing ? "secondary" : "default"}
            size="sm"
            onClick={() => setPlaying((current) => !current)}
            aria-label={playing ? "Pause Sarvatobhadra playback" : "Play Sarvatobhadra playback"}
          >
            {playing ? <Pause aria-hidden /> : <Play aria-hidden />}
            {playing ? "Pause" : "Play"}
          </Button>
          <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={() => moveBy(stepMinutes)}
            aria-label="Move Sarvatobhadra analysis forward"
            title="Move forward"
          >
            <ChevronRight aria-hidden />
          </Button>
        </div>
        <div className="border-border/60 bg-muted/20 flex gap-2 rounded-xl border p-3 text-xs leading-relaxed">
          <Info className="text-gold mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          <p>
            Sarvatobhadra is shown as research context. The engine does not infer a guaranteed
            bullish or bearish outcome and does not place orders.
          </p>
        </div>
      </GlassCard>

      {loading ? <PanelSkeleton lines={10} /> : null}
      {error ? (
        <GlassCard className="border-destructive/40 p-5">
          <p className="text-destructive text-sm">{error}</p>
          <p className="text-muted-foreground mt-2 text-xs">
            Try another time or return to Planet motion.
          </p>
        </GlassCard>
      ) : null}

      {!loading && !error && analysis ? (
        <>
          <div className="grid min-w-0 gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
            <GlassCard className="min-w-0 space-y-4 p-3 sm:p-5">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <p className="text-muted-foreground text-[11px] font-medium tracking-[0.16em] uppercase">
                    Sarvatobhadra Chakra
                  </p>
                  <h2 className="font-display mt-1 text-xl sm:text-2xl">Transit vedha board</h2>
                </div>
                <Badge variant="secondary">28 Nakshatras · Abhijit included</Badge>
              </div>
              <SarvatobhadraBoard
                analysis={analysis}
                selectedPlanet={selectedPlanet}
                selectedNakshatra={selectedNakshatra}
                onSelectNakshatra={selectNakshatra}
                highlightMode={highlightMode}
                onHighlightModeChange={setHighlightMode}
              />
            </GlassCard>

            <div className="min-w-0 space-y-5">
              <GlassCard className="space-y-3 p-4 sm:p-5">
                <div className="flex items-center gap-2">
                  <Grid3X3 className="text-gold h-4 w-4" aria-hidden />
                  <h2 className="font-display text-lg">Calculated placements</h2>
                </div>
                <p className="text-muted-foreground text-xs leading-relaxed">
                  Select a graha to highlight its origin and three geometric paths on the board.
                </p>
                <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-1">
                  {analysis.placements.map((placement) => (
                    <button
                      type="button"
                      key={placement.planet}
                      onClick={() => selectPlanet(placement.planet)}
                      className={cn(
                        "border-border/60 hover:bg-muted/40 flex items-center justify-between rounded-xl border p-3 text-left transition-colors",
                        selectedPlanet === placement.planet &&
                          "border-gold/70 bg-gold/10 dark:border-zinc-500 dark:bg-zinc-900",
                      )}
                    >
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-medium">
                          {placement.planet}
                        </span>
                        <span className="text-muted-foreground block truncate text-[11px]">
                          {placement.nakshatra} · Pada {placement.pada}
                        </span>
                      </span>
                      <span className="ml-2 shrink-0 text-right text-[10px]">
                        <span className="block font-semibold">{motionFor(placement)}</span>
                        <span className="text-muted-foreground block text-[10px]">
                          {formatPlanetSpeed(placement.speedLongitude)}
                        </span>
                        <span className="text-muted-foreground">
                          {speedBandLabel(
                            classifyPlanetSpeed(placement.planet, placement.speedLongitude ?? 0),
                          )}{" "}
                          · Ruler / deity: {placement.nakshatraLord}
                        </span>
                        {placement.retrograde || placement.afflictedBy.length ? (
                          <span className="mt-1 flex justify-end gap-1">
                            {placement.retrograde ? (
                              <Badge variant="outline" className="px-1 py-0 text-[9px]">
                                R · Retrograde
                              </Badge>
                            ) : null}
                            {placement.afflictedBy.length ? (
                              <Badge variant="outline" className="px-1 py-0 text-[9px]">
                                A · {placement.afflictedBy.join(", ")}
                              </Badge>
                            ) : null}
                          </span>
                        ) : null}
                      </span>
                    </button>
                  ))}
                </div>
              </GlassCard>

              <GlassCard className="space-y-3 p-4 sm:p-5">
                <h2 className="font-display text-lg">Time factors</h2>
                {analysis.tithi ? (
                  <div className="border-border/60 flex items-center justify-between rounded-xl border p-3">
                    <span className="text-muted-foreground text-xs">Current Tithi</span>
                    <span className="text-sm font-medium">
                      {analysis.tithi.number} · {analysis.tithi.group}
                    </span>
                  </div>
                ) : null}
                <div className="border-border/60 flex items-center justify-between rounded-xl border p-3">
                  <span className="text-muted-foreground text-xs">Weekday</span>
                  <span className="text-sm font-medium">
                    {analysis.weekday.name} · {analysis.weekday.planet}
                  </span>
                </div>
                <p className="text-muted-foreground text-[11px] leading-relaxed">
                  Tithi is derived from the calculated Sun–Moon elongation. Weekday follows the
                  selected local analysis time.
                </p>
              </GlassCard>
            </div>
          </div>
          <TradingReferenceCharts
            analysis={analysis}
            selectedPlanet={selectedPlanet}
            selectedNakshatra={selectedNakshatra}
          />
          <RelationshipNotes analysis={analysis} />
          <AfflictionNotes analysis={analysis} />
        </>
      ) : null}

      <GlassCard className="space-y-3 p-4 sm:p-5">
        <div className="flex items-start gap-3">
          <ShieldAlert className="text-gold mt-0.5 h-5 w-5 shrink-0" aria-hidden />
          <div>
            <h2 className="font-display text-lg">Method and limitations</h2>
            <p className="text-muted-foreground mt-1 text-xs leading-relaxed">
              This workspace uses the common 9×9 Sarvatobhadra layout with 28 Nakshatras, including
              Abhijit, and keeps transit positions separate from a natal chart. Ray geometry is
              displayed explicitly so a practitioner can apply the chosen lineage; no unsupported
              Teji/Mandi label, price prediction, or investment advice is generated.
            </p>
          </div>
        </div>
        <Button asChild variant="outline" size="sm">
          <Link href={routes.tradingTransits}>Open Planet motion desk</Link>
        </Button>
      </GlassCard>
    </div>
  );
}
