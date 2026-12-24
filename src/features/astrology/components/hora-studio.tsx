"use client";

import { useEffect, useMemo, useState } from "react";
import { Calendar, Clock, MapPin, RefreshCw, Sun, Sunrise, Sunset, Moon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { GlassCard } from "@/components/ui/premium-cards";
import { Badge } from "@/components/ui/badge";
import { PanelSkeleton } from "@/components/ui/page-skeletons";
import { EmptyState } from "@/components/layout/page-shell";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useBirthPlace } from "@/hooks/use-birth-place";
import { NorthIndianKundli, SouthIndianKundli } from "@/features/horoscope/components/kundli-charts";
import type { NorthChartData, SouthChartData } from "@/features/horoscope/components/kundli-charts";
import { cn } from "@/lib/utils/cn";

type D2Response = {
  type: "D2_HORA";
  lagna: { sign: string; signId: number; degreeInSign: number };
  sunHora: { sign: "Leo"; planets: string[]; interpretation: string };
  moonHora: { sign: "Cancer"; planets: string[]; interpretation: string };
  planets: Array<{ planet: string; hora: "Sun" | "Moon"; horaSign: string; sign: string; house: number; degreeFormatted: string; nakshatra: string; dignity: string | null; isRetrograde: boolean; isCombust: boolean }>;
  chartNorth: NorthChartData;
  chartSouth: SouthChartData;
  analysis: { wealthPotential: string; incomePattern: string; savingsAndAssets: string; sunHoraStrength: string; moonHoraStrength: string; benefics: string[]; challenges: string[]; summary: string };
  disclaimer: string;
};

type HoraSlot = { index: number; lord: string; start: string; end: string; startTs: number; endTs: number; isDay: boolean; isCurrent: boolean; quality: string; traditionalUse: string };
type SubHoraSlot = { index: number; lord: string; start: string; end: string; startTs: number; endTs: number; isCurrent: boolean };
type PlanetaryHoraResponse = {
  type: "PLANETARY_HORA"; date: string; timezone: string;
  location: { latitude: number; longitude: number; placeName?: string | null; source: string };
  sunrise: { time: string; timestamp: number }; sunset: { time: string; timestamp: number }; nextSunrise: { time: string; timestamp: number };
  dayLord: string; currentHora: HoraSlot | null; nextHora: HoraSlot | null; dayHoras: HoraSlot[]; nightHoras: HoraSlot[]; disclaimer: string;
};

const HORA_SEQUENCE: string[] = ["Sun", "Venus", "Mercury", "Moon", "Saturn", "Jupiter", "Mars"];

function todayStr() { return new Date().toISOString().slice(0, 10); }

function formatTs(ts: number, timezone: string) {
  return new Intl.DateTimeFormat("en-IN", { timeZone: timezone, hour: "2-digit", minute: "2-digit", hour12: true }).format(new Date(ts));
}

function computeSubHoras(slot: HoraSlot, timezone: string): SubHoraSlot[] {
  const startLordIdx = HORA_SEQUENCE.indexOf(slot.lord);
  const duration = (slot.endTs - slot.startTs) / 7;
  return Array.from({ length: 7 }, (_, i) => {
    const lord = HORA_SEQUENCE[(startLordIdx + i) % 7]!;
    const s = Math.round(slot.startTs + i * duration);
    const e = Math.round(slot.startTs + (i + 1) * duration);
    return { index: i + 1, lord, start: formatTs(s, timezone), end: formatTs(e, timezone), startTs: s, endTs: e, isCurrent: false };
  });
}

export function HoraStudio() {
  const [tab, setTab] = useState("d2");
  const [d2, setD2] = useState<D2Response | null>(null);
  const [d2Loading, setD2Loading] = useState(true);
  const [d2Error, setD2Error] = useState<string | null>(null);
  const [date, setDate] = useState(todayStr());
  const { place, setPlace } = useBirthPlace();
  const [hora, setHora] = useState<PlanetaryHoraResponse | null>(null);
  const [horaLoading, setHoraLoading] = useState(false);
  const [horaError, setHoraError] = useState<string | null>(null);
  const [selectedSlot, setSelectedSlot] = useState<HoraSlot | null>(null);

  const loadD2 = async () => {
    setD2Loading(true); setD2Error(null);
    try {
      const res = await fetch("/api/astrology/hora", { cache: "no-store" });
      const json = await res.json();
      if (!json.success) throw new Error(json.error?.message || "Failed to load Hora Kundali");
      setD2(json.data);
    } catch (e) { setD2Error(e instanceof Error ? e.message : "Failed to load Hora Kundali"); }
    finally { setD2Loading(false); }
  };

  const loadHora = async () => {
    const lat = Number(place.latitude);
    const lon = Number(place.longitude);
    if (!Number.isFinite(lat) || !Number.isFinite(lon)) { setHoraError("Select a valid location to calculate planetary hora."); return; }
    setHoraLoading(true); setHoraError(null);
    try {
      const q = new URLSearchParams({ date, latitude: String(lat), longitude: String(lon), timezone: place.timezone || "Asia/Kolkata" });
      if (place.placeName) q.set("placeName", place.placeName);
      const res = await fetch(`/api/astrology/planetary-hora?${q.toString()}`, { cache: "no-store" });
      const json = await res.json();
      if (!json.success) throw new Error(json.error?.message || "Failed to load Planetary Hora");
      setHora(json.data);
    } catch (e) { setHoraError(e instanceof Error ? e.message : "Failed to load Planetary Hora"); }
    finally { setHoraLoading(false); }
  };

  useEffect(() => { void loadD2(); }, []);
  useEffect(() => { if (tab === "hora") void loadHora(); }, [tab, place.latitude, place.longitude, place.timezone]); // eslint-disable-line react-hooks/exhaustive-deps

  const horaTable = useMemo(() => hora ? [...hora.dayHoras, ...hora.nightHoras] : [], [hora]);

  const currentSubHorasBase = useMemo(() => {
    if (!hora?.currentHora || !hora.timezone) return [];
    return computeSubHoras(hora.currentHora, hora.timezone);
  }, [hora]);

  const currentSubHoras = currentSubHorasBase.map((s) => ({ ...s }));

  return (
    <Tabs value={tab} onValueChange={setTab} className="min-w-0 space-y-4">
      <TabsList className="grid h-auto w-full max-w-xl grid-cols-2 gap-1 rounded-2xl p-1">
        <TabsTrigger value="d2" className="min-h-10 rounded-xl text-xs sm:text-sm">
          <Sun className="mr-1.5 size-4" aria-hidden />
          D2 wealth chart
        </TabsTrigger>
        <TabsTrigger value="hora" className="min-h-10 rounded-xl text-xs sm:text-sm">
          <Clock className="mr-1.5 size-4" aria-hidden />
          Planetary hours
        </TabsTrigger>
      </TabsList>

      <TabsContent value="d2" className="space-y-4">
        {d2Loading ? <PanelSkeleton lines={8} /> : null}
        {d2Error ? <EmptyState title="Unable to load Hora Kundali" description={d2Error} action={<Button onClick={loadD2}>Retry</Button>} /> : null}
        {d2 ? (
          <>
            <div className="grid gap-4 lg:grid-cols-2">
              <GlassCard className="min-w-0 overflow-hidden p-4 space-y-3">
                <div className="flex items-center justify-between"><h3 className="font-display text-lg">North Indian D2</h3><Badge variant="outline">Lagna: {d2.lagna.sign}</Badge></div>
                <NorthIndianKundli chart={d2.chartNorth} className="mx-auto max-w-[420px]" />
              </GlassCard>
              <GlassCard className="min-w-0 overflow-hidden p-4 space-y-3">
                <div className="flex items-center justify-between"><h3 className="font-display text-lg">South Indian D2</h3><Badge variant="outline">D2 Hora</Badge></div>
                <SouthIndianKundli chart={d2.chartSouth} className="mx-auto max-w-[420px]" />
              </GlassCard>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <GlassCard className="p-4 space-y-2">
                <h3 className="font-display text-base text-gold">Sun Hora (Leo) — Wealth by Effort</h3>
                <p className="text-sm text-muted-foreground">{d2.sunHora.interpretation}</p>
                <div className="flex flex-wrap gap-2">{d2.sunHora.planets.length ? d2.sunHora.planets.map((p) => <Badge key={p} variant="secondary">{p}</Badge>) : <span className="text-xs text-muted-foreground">No planets</span>}</div>
              </GlassCard>
              <GlassCard className="p-4 space-y-2">
                <h3 className="font-display text-base text-gold">Moon Hora (Cancer) — Wealth by Flow</h3>
                <p className="text-sm text-muted-foreground">{d2.moonHora.interpretation}</p>
                <div className="flex flex-wrap gap-2">{d2.moonHora.planets.length ? d2.moonHora.planets.map((p) => <Badge key={p} variant="secondary">{p}</Badge>) : <span className="text-xs text-muted-foreground">No planets</span>}</div>
              </GlassCard>
            </div>

            <GlassCard className="min-w-0 overflow-hidden p-4 space-y-3">
              <h3 className="font-display text-lg">Planetary Hora Placement</h3>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[48rem] text-sm">
                  <thead><tr className="text-left text-muted-foreground border-b border-border/40"><th className="py-2 pr-3">Planet</th><th className="py-2 pr-3">Hora</th><th className="py-2 pr-3">Sign</th><th className="py-2 pr-3">House (D2)</th><th className="py-2 pr-3">Nakshatra</th><th className="py-2 pr-3">Degree</th><th className="py-2 pr-3">Dignity</th><th className="py-2">Motion</th></tr></thead>
                  <tbody>{d2.planets.map((p) => <tr key={p.planet} className="border-b border-border/20"><td className="py-2 pr-3 font-medium">{p.planet}</td><td className="py-2 pr-3"><Badge variant={p.hora === "Sun" ? "default" : "secondary"}>{p.hora}</Badge></td><td className="py-2 pr-3">{p.horaSign}</td><td className="py-2 pr-3">{p.house}</td><td className="py-2 pr-3">{p.nakshatra}</td><td className="py-2 pr-3">{p.degreeFormatted}</td><td className="py-2 pr-3">{p.dignity || "—"}{p.isCombust ? " (combust)" : ""}</td><td className="py-2">{p.isRetrograde ? "Retrograde" : "Direct"}</td></tr>)}</tbody>
                </table>
              </div>
            </GlassCard>

            <GlassCard className="p-4 space-y-3">
              <h3 className="font-display text-lg">Financial Interpretation</h3>
              <div className="grid gap-3 sm:grid-cols-2">
                <div><p className="text-xs text-muted-foreground uppercase tracking-wider">Wealth Potential</p><p className="text-sm">{d2.analysis.wealthPotential}</p></div>
                <div><p className="text-xs text-muted-foreground uppercase tracking-wider">Income Pattern</p><p className="text-sm">{d2.analysis.incomePattern}</p></div>
                <div><p className="text-xs text-muted-foreground uppercase tracking-wider">Savings & Assets</p><p className="text-sm">{d2.analysis.savingsAndAssets}</p></div>
                <div><p className="text-xs text-muted-foreground uppercase tracking-wider">Summary</p><p className="text-sm">{d2.analysis.summary}</p></div>
              </div>
              <p className="text-xs text-muted-foreground border-t border-border/30 pt-3">{d2.disclaimer}</p>
            </GlassCard>
          </>
        ) : null}
      </TabsContent>

      <TabsContent value="hora" className="space-y-4">
        <GlassCard className="p-4 space-y-4">
          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-5 items-end">
            <div className="space-y-1.5">
              <Label className="text-xs text-muted-foreground flex items-center gap-1"><Calendar className="size-3.5" /> Date</Label>
              <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs text-muted-foreground flex items-center gap-1"><MapPin className="size-3.5" /> Place</Label>
              <Input value={place.placeName} onChange={(e) => setPlace((p) => ({ ...p, placeName: e.target.value }))} placeholder="City name" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs text-muted-foreground">Latitude</Label>
              <Input value={place.latitude} onChange={(e) => setPlace((p) => ({ ...p, latitude: e.target.value }))} inputMode="decimal" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs text-muted-foreground">Longitude</Label>
              <Input value={place.longitude} onChange={(e) => setPlace((p) => ({ ...p, longitude: e.target.value }))} inputMode="decimal" />
            </div>
            <Button onClick={loadHora} disabled={horaLoading}><RefreshCw className={cn("mr-2 size-4", horaLoading && "animate-spin")} />Calculate</Button>
          </div>
          <p className="text-xs text-muted-foreground">Timezone: {place.timezone}. Location defaults to your saved birth details when available.</p>
        </GlassCard>

        {horaLoading ? <PanelSkeleton lines={6} /> : null}
        {horaError ? <EmptyState title="Planetary Hora unavailable" description={horaError} /> : null}
        {hora ? (
          <>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
              <GlassCard className="p-4"><p className="text-xs text-muted-foreground flex items-center gap-1"><Sunrise className="size-3.5" /> Sunrise</p><p className="font-display text-xl">{hora.sunrise.time}</p></GlassCard>
              <GlassCard className="p-4"><p className="text-xs text-muted-foreground flex items-center gap-1"><Sunset className="size-3.5" /> Sunset</p><p className="font-display text-xl">{hora.sunset.time}</p></GlassCard>
              <GlassCard className="p-4"><p className="text-xs text-muted-foreground flex items-center gap-1"><Sun className="size-3.5" /> Day Lord</p><p className="font-display text-xl">{hora.dayLord}</p></GlassCard>
              <GlassCard className="p-4"><p className="text-xs text-muted-foreground flex items-center gap-1"><Clock className="size-3.5" /> Current Hora</p><p className="font-display text-xl">{hora.currentHora?.lord || "—"}</p><p className="text-xs text-muted-foreground">{hora.currentHora ? `${hora.currentHora.start} – ${hora.currentHora.end}` : "Outside calculated range"}</p></GlassCard>
              <GlassCard className="p-4"><p className="text-xs text-muted-foreground flex items-center gap-1"><Clock className="size-3.5" /> Upcoming Hora</p><p className="font-display text-xl">{hora.nextHora?.lord || "—"}</p><p className="text-xs text-muted-foreground">{hora.nextHora ? `${hora.nextHora.start} – ${hora.nextHora.end}` : "No further hora in range"}</p></GlassCard>
            </div>

            {hora.currentHora && (
              <GlassCard className="p-4 space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h3 className="font-display text-lg flex items-center gap-2"><Moon className="size-4" /> Sub-Hora — {hora.currentHora.lord}</h3>
                    <p className="text-xs text-muted-foreground">Each {hora.currentHora.lord} hora divides into 7 sub-horas.</p>
                  </div>
                  <Button size="sm" onClick={() => setSelectedSlot(null)} variant="outline">All horas</Button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="text-left text-muted-foreground border-b border-border/40">
                        <th className="py-2 pr-3">#</th>
                        <th className="py-2 pr-3">Sub-Hora Lord</th>
                        <th className="py-2 pr-3">Start</th>
                        <th className="py-2 pr-3">End</th>
                        <th className="py-2">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {currentSubHoras.map((s) => (
                        <tr key={s.index} className="border-b border-border/20">
                          <td className="py-2 pr-3">{s.index}</td>
                          <td className="py-2 pr-3 font-medium">{s.lord}</td>
                          <td className="py-2 pr-3">{s.start}</td>
                          <td className="py-2 pr-3">{s.end}</td>
                          <td className="py-2 text-muted-foreground">Sub-hora {s.index}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </GlassCard>
            )}

            <GlassCard className="p-4 space-y-3">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between"><h3 className="font-display text-lg">24 Hora Timeline</h3><Badge variant="outline" className="w-fit">{hora.date}</Badge></div>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[42rem] text-sm">
                  <thead><tr className="text-left text-muted-foreground border-b border-border/40"><th className="py-2 pr-3">#</th><th className="py-2 pr-3">Hora Lord</th><th className="py-2 pr-3">Start</th><th className="py-2 pr-3">End</th><th className="py-2 pr-3">Phase</th><th className="py-2">Good For</th></tr></thead>
                  <tbody>
                    {horaTable.map((s) => (
                      <tr key={`${s.isDay ? "d" : "n"}-${s.index}`} className={cn("border-b border-border/20 cursor-pointer hover:bg-surface/30 transition-colors", s.isCurrent && "bg-gold/10", selectedSlot?.index === s.index && selectedSlot.isDay === s.isDay && "ring-1 ring-gold")} onClick={() => setSelectedSlot(s.isCurrent || selectedSlot?.index === s.index && selectedSlot.isDay === s.isDay ? null : s)}>
                        <td className="py-2 pr-3">{s.index}</td>
                        <td className="py-2 pr-3 font-medium">{s.lord} {s.isCurrent ? <Badge className="ml-1" variant="default">Now</Badge> : null}</td>
                        <td className="py-2 pr-3">{s.start}</td>
                        <td className="py-2 pr-3">{s.end}</td>
                        <td className="py-2 pr-3">{s.isDay ? "Day" : "Night"}</td>
                        <td className="py-2 text-muted-foreground">{s.traditionalUse}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="text-xs text-muted-foreground border-t border-border/30 pt-3">{hora.disclaimer}</p>
            </GlassCard>
          </>
        ) : null}
      </TabsContent>
    </Tabs>
  );
}
