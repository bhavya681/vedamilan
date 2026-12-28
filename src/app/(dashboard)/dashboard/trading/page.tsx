"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  CandlestickChart,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Pause,
  Play,
  RotateCcw,
} from "lucide-react";

import { useWorkspaceMode } from "@/components/providers/workspace-mode-provider";
import { PageHeader } from "@/components/layout/page-shell";
import { GlassCard } from "@/components/ui/premium-cards";
import { PanelSkeleton } from "@/components/ui/page-skeletons";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { routes } from "@/lib/constants/routes";
import {
  isNorthChart,
  NorthIndianKundli,
  type KundliRelationshipArrow,
  type NorthChartData,
} from "@/features/horoscope/components/kundli-charts";
import { cn } from "@/lib/utils/cn";
import {
  COMMODITY_PROFILES,
  type FinancialCommodity,
} from "@/application/financial-astrology/rule-library";
import { evaluateFinancialResearch } from "@/application/financial-astrology/analysis";
import {
  calculateSarvatobhadraRelationshipNotes,
  type SarvatobhadraRelationshipNote,
} from "@/application/financial-astrology/sarvatobhadra";
import { readTradingTime, writeTradingTime } from "@/lib/workspace/trading-time";

type TradingPlanet = {
  planet: string;
  sign: string;
  longitude: number;
  degreeInSign: number;
  latitude: number;
  distance: number;
  speedLongitude: number;
  speedLatitude: number;
  speedDistance: number;
  houseFromNatalLagna: number;
  nakshatra: string;
  nakshatraPada: 1 | 2 | 3 | 4;
  nakshatraLord: string;
  isRetrograde: boolean;
  note: string;
};

type TradingData = {
  asOf: string;
  timezoneNote: string;
  transitAscendant: string;
  natalLagna: string;
  natalMoon: string | null;
  highlights: string[];
  planets: TradingPlanet[];
  chartNorth: NorthChartData | null;
};

const STEP_OPTIONS = [
  { label: "1 minute", minutes: 1 },
  { label: "10 minutes", minutes: 10 },
  { label: "1 hour", minutes: 60 },
  { label: "1 day", minutes: 1440 },
] as const;

function localDateTimeValue(date: Date) {
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function parseLocalDateTime(value: string) {
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function formatDegree(value: number) {
  return `${value.toFixed(2)}°`;
}

function formatSigned(value: number, digits = 4) {
  const sign = value > 0 ? "+" : "";
  return `${sign}${value.toFixed(digits)}`;
}

function motionFor(speed: number) {
  if (Math.abs(speed) < 0.0001)
    return { label: "Stationary", className: "text-amber-700 dark:text-amber-300" };
  if (speed < 0) return { label: "Retrograde", className: "text-rose-700 dark:text-rose-300" };
  return { label: "Direct", className: "text-emerald-700 dark:text-emerald-300" };
}

function TransitRelationshipNotes({ notes }: { notes: SarvatobhadraRelationshipNote[] }) {
  return (
    <GlassCard className="space-y-3 p-4 sm:p-5">
      <div>
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="font-display text-lg sm:text-xl">Transit relationship notes</h2>
          <Badge variant="outline">Gochar research</Badge>
        </div>
        <p className="text-muted-foreground mt-1 text-xs leading-relaxed">
          The current sidereal Gochar is checked for 6/8 Shadashtaka and 5/9 Trikona relationships.
          These are observation notes, not automatic bullish or bearish signals.
        </p>
      </div>
      {notes.length ? (
        <div className="grid gap-2 sm:grid-cols-2">
          {notes.map((note) => (
            <div
              key={`${note.type}-${note.firstPlanet}-${note.secondPlanet}`}
              className="border-border/50 bg-muted/15 rounded-xl border p-3"
            >
              <div className="flex items-center justify-between gap-2">
                <Badge variant="secondary">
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
        <p className="border-border/50 text-muted-foreground rounded-xl border border-dashed p-3 text-xs">
          No 6/8 or Trikona relationship is present among the current Gochar planets.
        </p>
      )}
    </GlassCard>
  );
}

export default function TradingPage() {
  const { tradingEnabled } = useWorkspaceMode();
  const [date, setDate] = useState(() => new Date());
  const tradingTimeRestored = useRef(false);
  const [stepMinutes, setStepMinutes] = useState(60);
  const [playing, setPlaying] = useState(false);
  const [commodity, setCommodity] = useState<FinancialCommodity>("gold");
  const [data, setData] = useState<TradingData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedPlanet, setSelectedPlanet] = useState<string | null>(null);

  const fetchTransit = useCallback(async (at: Date, signal?: AbortSignal) => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`/api/gochar?date=${encodeURIComponent(at.toISOString())}`, {
        signal,
        cache: "no-store",
      });
      const json = await response.json();
      if (!json.success) {
        setData(null);
        setError(json.error?.message || "Unable to calculate planetary motion");
        return;
      }
      setData({
        ...json.data,
        chartNorth: isNorthChart(json.data.chartNorth) ? json.data.chartNorth : null,
      });
    } catch (caught) {
      if (caught instanceof DOMException && caught.name === "AbortError") return;
      setData(null);
      setError("Unable to load the transit engine. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!tradingEnabled) {
      setLoading(false);
      return;
    }
    const controller = new AbortController();
    void fetchTransit(date, controller.signal);
    return () => controller.abort();
  }, [date, fetchTransit, tradingEnabled]);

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

  const directCount = useMemo(
    () => data?.planets.filter((planet) => planet.speedLongitude > 0.0001).length ?? 0,
    [data],
  );
  const retrogradeCount = useMemo(
    () => data?.planets.filter((planet) => planet.speedLongitude < -0.0001).length ?? 0,
    [data],
  );
  const researchAnalysis = useMemo(
    () =>
      data
        ? evaluateFinancialResearch({
            commodity,
            asOf: new Date(data.asOf),
            planets: data.planets,
          })
        : null,
    [commodity, data],
  );
  const relationshipNotes = useMemo(
    () =>
      data
        ? calculateSarvatobhadraRelationshipNotes(
            data.planets.map((planet) => ({
              planet: planet.planet,
              longitude: planet.longitude,
              speedLongitude: planet.speedLongitude,
              isRetrograde: planet.isRetrograde,
            })),
          )
        : [],
    [data],
  );
  const shadashtakaPartners = useMemo(() => {
    const partners = new Map<string, string[]>();
    for (const note of relationshipNotes) {
      if (note.type !== "6/8") continue;
      const firstPartners = partners.get(note.firstPlanet) ?? [];
      const secondPartners = partners.get(note.secondPlanet) ?? [];
      if (!firstPartners.includes(note.secondPlanet)) firstPartners.push(note.secondPlanet);
      if (!secondPartners.includes(note.firstPlanet)) secondPartners.push(note.firstPlanet);
      partners.set(note.firstPlanet, firstPartners);
      partners.set(note.secondPlanet, secondPartners);
    }
    return partners;
  }, [relationshipNotes]);
  const relationshipArrows = useMemo<KundliRelationshipArrow[]>(
    () =>
      relationshipNotes
        .filter((note) => note.type === "6/8")
        .map((note) => ({
          type: note.type,
          firstPlanet: note.firstPlanet,
          secondPlanet: note.secondPlanet,
          firstToSecondHouse: note.firstToSecondHouse,
          secondToFirstHouse: note.secondToFirstHouse,
        })),
    [relationshipNotes],
  );
  const selectedRelationshipNotes = useMemo(
    () =>
      relationshipNotes.filter(
        (note) =>
          note.type === "6/8" &&
          (note.firstPlanet === selectedPlanet || note.secondPlanet === selectedPlanet),
      ),
    [relationshipNotes, selectedPlanet],
  );

  function moveBy(minutes: number) {
    setPlaying(false);
    setDate((current) => new Date(current.getTime() + minutes * 60_000));
  }

  function resetToNow() {
    setPlaying(false);
    setDate(new Date());
  }

  if (!tradingEnabled) {
    return (
      <div className="mx-auto max-w-2xl">
        <PageHeader
          eyebrow="Optional workspace"
          title="Trading desk"
          description="Enable Trading mode in Settings to explore time-aware planetary motion, speed, direction, nakshatra and pada."
        />
        <GlassCard className="space-y-4 p-5 sm:p-6">
          <div className="bg-muted/40 text-muted-foreground grid h-11 w-11 place-items-center rounded-2xl">
            <CandlestickChart className="h-5 w-5" aria-hidden />
          </div>
          <div>
            <h2 className="font-display text-xl">Turn on the Trading workspace</h2>
            <p className="text-muted-foreground mt-2 text-sm leading-relaxed">
              This is a calculation-only transit workspace. It does not produce buy/sell signals,
              price forecasts or financial advice.
            </p>
          </div>
          <Button asChild>
            <Link href={routes.settings}>Open Settings</Link>
          </Button>
        </GlassCard>
      </div>
    );
  }

  return (
    <div className="relative min-w-0 space-y-5 sm:space-y-6">
      <PageHeader
        eyebrow="Optional calculation workspace"
        title="Trading desk"
        description="Explore sidereal planetary motion at any instant. Move the sky forward, inspect speed and direction, and follow nakshatra pada changes against your natal Lagna."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button asChild variant="outline" size="sm">
              <Link href={routes.tradingSarvatobhadra}>Sarvatobhadra</Link>
            </Button>
            <Button asChild variant="outline" size="sm">
              <Link href={routes.astrologyGochar}>Gochar overview</Link>
            </Button>
          </div>
        }
      />

      <GlassCard className="space-y-4 p-4 sm:p-5">
        <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
          <div className="min-w-0 flex-1 space-y-2">
            <Label htmlFor="trading-time">Calculation time</Label>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <div className="relative min-w-0 flex-1 sm:max-w-[19rem]">
                <Clock3 className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2" />
                <Input
                  id="trading-time"
                  type="datetime-local"
                  value={localDateTimeValue(date)}
                  onChange={(event) => {
                    const next = parseLocalDateTime(event.target.value);
                    if (next) {
                      setPlaying(false);
                      setDate(next);
                    }
                  }}
                  className="pl-9"
                />
              </div>
              <Button type="button" variant="outline" onClick={resetToNow}>
                <RotateCcw className="mr-2 h-4 w-4" />
                Now
              </Button>
            </div>
            <p className="text-muted-foreground text-[11px]">
              Swiss Ephemeris · Lahiri sidereal · local display time
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="trading-step">Playback step</Label>
            <div className="flex flex-wrap items-center gap-2">
              <select
                id="trading-step"
                value={stepMinutes}
                onChange={(event) => setStepMinutes(Number(event.target.value))}
                className="border-input bg-background h-9 rounded-md border px-3 text-sm"
              >
                {STEP_OPTIONS.map((option) => (
                  <option key={option.minutes} value={option.minutes}>
                    {option.label}
                  </option>
                ))}
              </select>
              <Button
                type="button"
                variant="outline"
                size="icon"
                onClick={() => moveBy(-stepMinutes)}
                aria-label="Move backward"
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button
                type="button"
                variant={playing ? "secondary" : "default"}
                onClick={() => setPlaying((current) => !current)}
              >
                {playing ? <Pause className="mr-2 h-4 w-4" /> : <Play className="mr-2 h-4 w-4" />}
                {playing ? "Pause" : "Play sky"}
              </Button>
              <Button
                type="button"
                variant="outline"
                size="icon"
                onClick={() => moveBy(stepMinutes)}
                aria-label="Move forward"
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
        <div className="border-border/60 bg-muted/20 flex flex-wrap items-center gap-2 rounded-xl border px-3 py-2.5 text-xs">
          <Badge variant="outline" className="gap-1.5">
            <span
              className={cn("h-1.5 w-1.5 rounded-full", playing ? "bg-emerald-500" : "bg-gold")}
            />
            {playing ? "Playing time" : "Paused"}
          </Badge>
          <span className="text-muted-foreground">
            {date.toLocaleString()} · {data?.timezoneNote || "Your birth timezone"}
          </span>
          <span className="text-muted-foreground ml-auto text-[11px]">
            Updates every 4 seconds while playing
          </span>
        </div>
      </GlassCard>

      {error ? <p className="text-destructive text-sm">{error}</p> : null}
      {loading && !data ? <PanelSkeleton lines={8} /> : null}

      {!loading && data ? (
        <>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <GlassCard className="p-4">
              <p className="text-muted-foreground text-[10px] tracking-wider uppercase">
                Sky timestamp
              </p>
              <p className="font-display mt-1 text-base sm:text-lg">
                {new Date(data.asOf).toLocaleTimeString()}
              </p>
              <p className="text-muted-foreground text-[11px]">
                {new Date(data.asOf).toLocaleDateString()}
              </p>
            </GlassCard>
            <GlassCard className="p-4">
              <p className="text-muted-foreground text-[10px] tracking-wider uppercase">
                Direct motion
              </p>
              <p className="font-display mt-1 text-base sm:text-lg">{directCount}</p>
              <p className="text-muted-foreground text-[11px]">planets</p>
            </GlassCard>
            <GlassCard className="p-4">
              <p className="text-muted-foreground text-[10px] tracking-wider uppercase">
                Retrograde
              </p>
              <p className="font-display mt-1 text-base sm:text-lg">{retrogradeCount}</p>
              <p className="text-muted-foreground text-[11px]">planets</p>
            </GlassCard>
            <GlassCard className="p-4">
              <p className="text-muted-foreground text-[10px] tracking-wider uppercase">
                Transit Lagna
              </p>
              <p className="font-display mt-1 text-base sm:text-lg">{data.transitAscendant}</p>
              <p className="text-muted-foreground text-[11px]">Natal {data.natalLagna}</p>
            </GlassCard>
          </div>

          {researchAnalysis ? (
            <GlassCard className="space-y-4 p-4 sm:p-5">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-display text-lg sm:text-xl">Financial research factors</h2>
                    <Badge variant="outline">Rule-traceable</Badge>
                  </div>
                  <p className="text-muted-foreground mt-1 max-w-2xl text-xs leading-relaxed">
                    Traditional factors are shown for research review. The engine does not turn them
                    into a buy/sell signal or a fabricated probability.
                  </p>
                </div>
                <div className="min-w-[11rem] space-y-1">
                  <Label htmlFor="commodity-profile">Commodity profile</Label>
                  <select
                    id="commodity-profile"
                    value={commodity}
                    onChange={(event) => setCommodity(event.target.value as FinancialCommodity)}
                    className="border-input bg-background h-9 w-full rounded-md border px-3 text-sm"
                  >
                    {COMMODITY_PROFILES.map((profile) => (
                      <option key={profile.id} value={profile.id}>
                        {profile.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Badge
                  variant="secondary"
                  className={cn(
                    researchAnalysis.outlook === "volatility-watch" &&
                      "bg-amber-500/15 text-amber-800 dark:text-amber-300",
                  )}
                >
                  {researchAnalysis.outlook === "volatility-watch"
                    ? "Volatility watch"
                    : researchAnalysis.outlook === "mixed"
                      ? "Mixed research factors"
                      : "Neutral research state"}
                </Badge>
                <span className="text-muted-foreground text-xs">
                  Associated planets: {researchAnalysis.associatedPlanets.join(", ")}
                </span>
              </div>
              {researchAnalysis.factors.length > 0 ? (
                <div className="grid gap-2 md:grid-cols-2">
                  {researchAnalysis.factors.map((factor, index) => (
                    <div
                      key={`${factor.ruleId}-${index}`}
                      className="border-border/50 bg-muted/15 rounded-xl border p-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="text-sm font-semibold">{factor.title}</p>
                        <Badge variant="outline" className="text-[10px]">
                          {factor.outcome}
                        </Badge>
                      </div>
                      <ul className="text-muted-foreground mt-2 space-y-1 text-[11px]">
                        {factor.evidence.map((evidence) => (
                          <li key={evidence}>{evidence}</li>
                        ))}
                      </ul>
                      <p className="text-muted-foreground mt-2 text-xs leading-relaxed">
                        {factor.interpretation}
                      </p>
                      <p className="text-muted-foreground/80 mt-2 text-[10px]">
                        Source status: {factor.sourceStatus}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="border-border/50 text-muted-foreground rounded-xl border border-dashed p-4 text-xs">
                  No active rule factor for this timestamp and profile.
                </p>
              )}
              <div className="border-border/50 bg-muted/10 rounded-xl border p-3">
                <p className="text-xs font-semibold">Directional output</p>
                <p className="text-muted-foreground mt-1 text-xs leading-relaxed">
                  Not available. Directional Vedha/Teji-Mandi rules remain disabled until the exact
                  source condition, edition and page reference are verified.
                </p>
              </div>
            </GlassCard>
          ) : null}

          <TransitRelationshipNotes notes={relationshipNotes} />

          <div className="grid min-w-0 gap-4 xl:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
            <GlassCard className="min-w-0 space-y-3 p-4 sm:p-5">
              <div>
                <h2 className="font-display text-lg sm:text-xl">Transit chart</h2>
                <p className="text-muted-foreground mt-1 text-xs">
                  Whole-sign houses from natal Lagna.
                </p>
              </div>
              {data.chartNorth ? (
                <div className="border-border/60 bg-muted/20 flex justify-center overflow-hidden rounded-xl border p-3 sm:p-4">
                  <NorthIndianKundli
                    chart={data.chartNorth}
                    relationshipArrows={relationshipArrows}
                    selectedPlanet={selectedPlanet}
                    onPlanetSelect={setSelectedPlanet}
                  />
                </div>
              ) : (
                <div className="border-border/60 text-muted-foreground rounded-xl border border-dashed p-8 text-center text-xs">
                  Transit chart unavailable for this timestamp.
                </div>
              )}
              <div className="border-border/50 bg-muted/10 rounded-xl border p-3">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge className="border-rose-300 bg-rose-50 text-rose-700 dark:border-rose-700 dark:bg-rose-950/30 dark:text-rose-300">
                    6/8 Shadashtaka
                  </Badge>
                  <span className="text-muted-foreground text-[11px]">
                    Tap a planet in the chart or table to trace its relationship arrow.
                  </span>
                </div>
                {selectedPlanet ? (
                  selectedRelationshipNotes.length ? (
                    <div className="mt-2 space-y-1.5 text-xs">
                      {selectedRelationshipNotes.map((note) => {
                        const selectedIsFirst = note.firstPlanet === selectedPlanet;
                        const partner = selectedIsFirst ? note.secondPlanet : note.firstPlanet;
                        const distance = selectedIsFirst
                          ? note.firstToSecondHouse
                          : note.secondToFirstHouse;
                        return (
                          <p
                            key={`${note.firstPlanet}-${note.secondPlanet}`}
                            className="text-rose-700 dark:text-rose-300"
                          >
                            {selectedPlanet} → {partner}: {distance}th from the selected planet (
                            {selectedIsFirst ? note.secondSign : note.firstSign})
                          </p>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="text-muted-foreground mt-2 text-xs">
                      No 6/8 relationship is present for {selectedPlanet} at this timestamp.
                    </p>
                  )
                ) : (
                  <p className="text-muted-foreground mt-2 text-xs">
                    Select a planet to show red directional arrows to its 6th/8th sign partner.
                  </p>
                )}
              </div>
              <div className="flex flex-wrap gap-2 text-xs">
                <Badge variant="outline">Natal Moon · {data.natalMoon || "Unavailable"}</Badge>
                <Badge variant="outline">{data.planets.length} bodies tracked</Badge>
              </div>
            </GlassCard>

            <GlassCard className="min-w-0 space-y-3 p-4 sm:p-5">
              <div>
                <h2 className="font-display text-lg sm:text-xl">Planetary motion</h2>
                <p className="text-muted-foreground mt-1 text-xs">
                  Speed is degrees per day. Distance is astronomical units; it is not a market
                  signal.
                </p>
              </div>
              <div className="table-scroll -mx-4 sm:mx-0">
                <table className="w-full min-w-[900px] text-sm">
                  <thead>
                    <tr className="border-b">
                      {[
                        "Planet",
                        "Sidereal position",
                        "Motion",
                        "Latitude",
                        "Nakshatra / pada",
                        "Distance",
                      ].map((heading) => (
                        <th
                          key={heading}
                          className="text-muted-foreground px-2 pb-2 text-left text-[10px] font-medium tracking-wide uppercase"
                        >
                          {heading}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {data.planets.map((planet) => {
                      const motion = motionFor(planet.speedLongitude);
                      const shadashtakaWith = shadashtakaPartners.get(planet.planet) ?? [];
                      return (
                        <tr
                          key={planet.planet}
                          role="button"
                          tabIndex={0}
                          onClick={() =>
                            setSelectedPlanet((current) =>
                              current === planet.planet ? null : planet.planet,
                            )
                          }
                          onKeyDown={(event) => {
                            if (event.key === "Enter" || event.key === " ") {
                              event.preventDefault();
                              setSelectedPlanet((current) =>
                                current === planet.planet ? null : planet.planet,
                              );
                            }
                          }}
                          className={cn(
                            "hover:bg-muted/40 focus-visible:bg-muted/40 cursor-pointer border-b transition-colors last:border-0 focus-visible:outline-none",
                            selectedPlanet === planet.planet && "bg-primary/10",
                          )}
                          title={
                            shadashtakaWith.length
                              ? `${planet.planet} forms a 6/8 Shadashtaka relationship with ${shadashtakaWith.join(", ")}`
                              : undefined
                          }
                        >
                          <td className="px-2 py-3 align-top font-medium">
                            <div>{planet.planet}</div>
                            {shadashtakaWith.length ? (
                              <div className="text-muted-foreground mt-0.5 text-[10px] font-normal">
                                6/8 with {shadashtakaWith.join(", ")}
                              </div>
                            ) : null}
                          </td>
                          <td className="px-2 py-3 align-top">
                            <div>
                              {planet.sign} {formatDegree(planet.degreeInSign)}
                            </div>
                            <div className="text-muted-foreground text-[11px]">
                              {formatDegree(planet.longitude)} longitude · H
                              {planet.houseFromNatalLagna}
                            </div>
                          </td>
                          <td className="px-2 py-3 align-top">
                            <div className={cn("font-medium", motion.className)}>
                              {motion.label}
                            </div>
                            <div className="text-muted-foreground text-[11px]">
                              {formatSigned(planet.speedLongitude)}°/day
                            </div>
                          </td>
                          <td className="text-muted-foreground px-2 py-3 align-top text-xs">
                            {formatSigned(planet.latitude, 3)}°
                            <div className="text-[10px]">
                              {formatSigned(planet.speedLatitude, 4)}°/day
                            </div>
                          </td>
                          <td className="px-2 py-3 align-top">
                            <div>
                              {planet.nakshatra} · Pada {planet.nakshatraPada}
                            </div>
                            <div className="text-muted-foreground text-[11px]">
                              Lord {planet.nakshatraLord}
                            </div>
                          </td>
                          <td className="text-muted-foreground px-2 py-3 align-top text-xs">
                            {planet.distance.toFixed(4)} AU
                            <div className="text-[10px]">
                              {formatSigned(planet.speedDistance, 6)} AU/day
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </GlassCard>
          </div>

          <GlassCard className="space-y-3 p-4 sm:p-5">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-display text-lg sm:text-xl">Transit notes</h2>
              <Badge variant="outline">Engine calculated</Badge>
            </div>
            <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {data.highlights.map((highlight) => (
                <li
                  key={highlight}
                  className="border-border/50 bg-muted/15 rounded-xl border p-3 text-xs leading-relaxed"
                >
                  {highlight}
                </li>
              ))}
            </ul>
            <p className="text-muted-foreground text-[11px] leading-relaxed">
              Trading mode is an astrology research and observation tool. Planetary calculations do
              not predict prices, guarantee outcomes, or replace qualified financial advice.
            </p>
          </GlassCard>
        </>
      ) : null}
    </div>
  );
}
