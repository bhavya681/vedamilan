"use client";

import { useEffect, useState } from "react";
import {
  Activity,
  CalendarClock,
  CheckCircle2,
  Clock,
  LayoutList,
  MapPin,
  MessageSquare,
  RefreshCw,
  ShieldAlert,
  Sparkles,
  Star,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { GlassCard } from "@/components/ui/premium-cards";
import { Badge } from "@/components/ui/badge";
import { PanelSkeleton } from "@/components/ui/page-skeletons";
import { EmptyState } from "@/components/layout/page-shell";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useBirthPlace } from "@/hooks/use-birth-place";
import { NorthIndianKundli, SouthIndianKundli } from "@/features/horoscope/components/kundli-charts";
import type { NorthChartData, SouthChartData } from "@/features/horoscope/components/kundli-charts";
import { cn } from "@/lib/utils/cn";

const CATEGORIES = [
  "Marriage and Relationships","Career and Profession","Business and Finance","Education","Health and Well-being","Property and Assets","Travel and Foreign Settlement","Lost Objects","Legal Matters","General Questions",
] as const;

type PrashnaCategory = (typeof CATEGORIES)[number];

type PrashnaKeyPlanet = { planet: string; reason: string; house: number; sign: string; dignity: string | null };

type PrashnaChart = {
  lagna: { sign: string; signId: number; degreeInSign: number; longitude: number; nakshatra: string; nakshatraPada: number };
  moon: { sign: string; house: number; nakshatra: string; nakshatraPada: number; longitude: number; isWaxing: boolean | null } | null;
  ayanamsha?: string;
  chartNorth: NorthChartData;
  chartSouth: SouthChartData;
  planets?: Array<{
    planet: string;
    sign: string;
    signId: number;
    house: number;
    longitude: number;
    nakshatra: string;
    nakshatraPada: number;
    isRetrograde: boolean;
    dignity: string | null;
  }>;
  houseLords?: Record<string, string>;
  yogas?: Array<{ code: string; name: string; category: string; strength: number; description: string }>;
  doshas?: Array<{ code: string; name: string; present: boolean; severity: string; notes: string }>;
  manglikStatus?: string;
};

type PrashnaAnalysis = {
  judgment: "favorable" | "mixed" | "challenging";
  questionHouse: number;
  questionHouseLabel: string;
  lagnaLord: string;
  lagnaLordPlacement: { house: number; sign: string } | null;
  moonCondition: string;
  summary: string;
  favorableFactors: string[];
  challengingFactors: string[];
  conjunctions?: string[];
  aspects?: string[];
  keyPlanets: PrashnaKeyPlanet[];
  timingNote: string;
  confidenceNote: string;
};

type PrashnaRecord = {
  _id: string; question: string; category: string; askedAt: string; timezone: string; placeName?: string | null; latitude: number; longitude: number;
  chart: PrashnaChart; analysis: PrashnaAnalysis; aiInterpretation?: string | null; createdAt?: string;
};

function nowLocalInput() {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function computeAtmakaraka(planets: PrashnaChart["planets"]) {
  if (!planets) return null;
  const classical = planets.filter((p) => ["Sun","Moon","Mars","Mercury","Jupiter","Venus","Saturn"].includes(p.planet));
  if (classical.length === 0) return null;
  return classical.reduce((best, p) => {
    const deg = p.longitude % 30;
    return deg > best.deg ? { planet: p.planet, sign: p.sign, house: p.house, deg, nakshatra: p.nakshatra } : best;
  }, { planet: "", sign: "", house: 0, deg: -1, nakshatra: "" } as { planet: string; sign: string; house: number; deg: number; nakshatra: string });
}

export function PrashnaStudio() {
  const { place, setPlace } = useBirthPlace();
  const [question, setQuestion] = useState("");
  const [category, setCategory] = useState<PrashnaCategory>("General Questions");
  const [useCurrentTime, setUseCurrentTime] = useState(true);
  const [askedAt, setAskedAt] = useState(nowLocalInput());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [current, setCurrent] = useState<PrashnaRecord | null>(null);
  const [history, setHistory] = useState<PrashnaRecord[]>([]);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [aiLoading, setAiLoading] = useState(false);

  const loadHistory = async () => {
    setHistoryLoading(true);
    try {
      const res = await fetch("/api/prashna?limit=20", { cache: "no-store" });
      const json = await res.json();
      if (json.success) setHistory(json.data?.items || []);
    } finally { setHistoryLoading(false); }
  };

  useEffect(() => { void loadHistory(); }, []);

  const submit = async () => {
    setError(null);
    const lat = Number(place.latitude);
    const lon = Number(place.longitude);
    if (question.trim().length < 5) { setError("Please enter a clear question (at least 5 characters)."); return; }
    if (!Number.isFinite(lat) || !Number.isFinite(lon)) { setError("Select a valid location for the Prashna chart."); return; }
    setLoading(true);
    try {
      const res = await fetch("/api/prashna", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: question.trim(), category, localDateTime: useCurrentTime ? undefined : askedAt,
          timezone: place.timezone || "Asia/Kolkata", latitude: lat, longitude: lon, placeName: place.placeName,
        }),
      });
      const json = await res.json();
      if (!json.success) throw new Error(json.error?.message || "Failed to create Prashna chart");
      setCurrent(json.data);
      setHistory((prev) => [json.data, ...prev.filter((p) => p._id !== json.data._id)].slice(0, 20));
    } catch (e) { setError(e instanceof Error ? e.message : "Failed to create Prashna chart"); }
    finally { setLoading(false); }
  };

  const askAi = async () => {
    if (!current?._id) return;
    setAiLoading(true); setError(null);
    try {
      const res = await fetch(`/api/prashna/${current._id}/interpret`, { method: "POST" });
      const json = await res.json();
      if (!json.success) throw new Error(json.error?.message || "AI interpretation failed");
      const interpretation = json.data?.interpretation || "";
      setCurrent((c) => c ? { ...c, aiInterpretation: interpretation } : c);
      setHistory((prev) => prev.map((p) => p._id === current._id ? { ...p, aiInterpretation: interpretation } : p));
    } catch (e) { setError(e instanceof Error ? e.message : "AI interpretation failed"); }
    finally { setAiLoading(false); }
  };

  const remove = async (id: string) => {
    const res = await fetch(`/api/prashna/${id}`, { method: "DELETE" });
    const json = await res.json();
    if (json.success) {
      setHistory((prev) => prev.filter((p) => p._id !== id));
      if (current?._id === id) setCurrent(null);
    }
  };

  const a = current?.analysis;
  const chart = current?.chart;
  const ak = computeAtmakaraka(chart?.planets);

  return (
    <div className="grid min-h-0 min-w-0 gap-5 lg:h-[calc(100dvh-var(--dashboard-chrome))] lg:max-h-[calc(100dvh-var(--dashboard-chrome))] lg:grid-cols-[minmax(18rem,22rem)_minmax(0,1fr)] lg:overflow-hidden xl:gap-7">
      <div className="min-w-0 space-y-5 lg:min-h-0 lg:overflow-y-auto lg:overscroll-contain lg:pr-2 scrollbar-premium">
        <GlassCard className="border-gold/20 min-w-0 space-y-5 rounded-3xl bg-gradient-to-b from-gold/5 to-transparent p-4 sm:p-5">
          <div className="flex items-start gap-3">
            <span className="bg-gold/12 text-gold grid h-10 w-10 shrink-0 place-items-center rounded-2xl">
              <MessageSquare className="h-5 w-5" aria-hidden />
            </span>
            <div className="min-w-0">
              <p className="text-gold text-[10px] font-semibold tracking-[0.16em] uppercase">Question chart</p>
              <h3 className="font-display mt-1 text-xl">Ask a Prashna</h3>
              <p className="text-muted-foreground mt-1 text-xs leading-relaxed">One clear question, one place, one moment.</p>
            </div>
          </div>
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label className="text-muted-foreground text-xs font-medium">Question</label>
              <span className="text-muted-foreground text-[10px] tabular-nums">{question.length}/1000</span>
            </div>
            <textarea value={question} onChange={(e) => setQuestion(e.target.value)} rows={4} maxLength={1000} placeholder="Ask one clear, specific question..." className="focus:border-gold/50 focus:ring-gold/15 min-h-28 w-full resize-y rounded-xl border border-border/60 bg-background/60 px-3 py-2.5 text-sm outline-none transition focus:ring-2" />
          </div>
          <div className="space-y-1.5">
            <label className="text-muted-foreground text-xs font-medium">Question area</label>
            <select value={category} onChange={(e) => setCategory(e.target.value as PrashnaCategory)} className="focus:border-gold/50 h-10 w-full rounded-xl border border-border/60 bg-background/60 px-3 text-sm outline-none transition focus:ring-2 focus:ring-gold/15">
              {CATEGORIES.map((cat) => <option key={cat} value={cat}>{cat}</option>)}
            </select>
          </div>
          <div className="border-border/50 bg-background/35 space-y-3 rounded-xl border p-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
              <Switch checked={useCurrentTime} onCheckedChange={setUseCurrentTime} />
                <label className="text-muted-foreground text-xs font-medium">Use current time</label>
              </div>
              <CalendarClock className="text-muted-foreground h-4 w-4" aria-hidden />
            </div>
            {!useCurrentTime && (
              <div className="space-y-1.5">
                <label className="text-muted-foreground flex items-center gap-1 text-xs"><Clock className="size-3.5" /> Question time</label>
                <input type="datetime-local" value={askedAt} onChange={(e) => setAskedAt(e.target.value)} className="focus:border-gold/50 h-10 w-full rounded-lg border border-border/60 bg-background/60 px-3 text-sm outline-none transition focus:ring-2 focus:ring-gold/15" />
              </div>
            )}
          </div>
          <div className="space-y-1.5">
            <Label className="text-muted-foreground flex items-center gap-1 text-xs font-medium"><MapPin className="size-3.5" /> Place</Label>
            <Input value={place.placeName} onChange={(e) => setPlace((p) => ({ ...p, placeName: e.target.value }))} placeholder="City name" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5"><Label className="text-muted-foreground text-xs font-medium">Latitude</Label><Input value={place.latitude} onChange={(e) => setPlace((p) => ({ ...p, latitude: e.target.value }))} inputMode="decimal" /></div>
            <div className="space-y-1.5"><Label className="text-muted-foreground text-xs font-medium">Longitude</Label><Input value={place.longitude} onChange={(e) => setPlace((p) => ({ ...p, longitude: e.target.value }))} inputMode="decimal" /></div>
          </div>
          <p className="text-muted-foreground text-[11px]">Timezone: {place.timezone}</p>
          {error ? <p className="border-destructive/20 bg-destructive/5 rounded-xl border px-3 py-2 text-sm text-destructive">{error}</p> : null}
          <Button onClick={submit} disabled={loading} className="min-h-11 w-full rounded-xl">{loading ? <RefreshCw className="mr-2 size-4 animate-spin" /> : <Sparkles className="mr-2 size-4" />} {loading ? "Calculating..." : "Generate Prashna Chart"}</Button>
        </GlassCard>

        <GlassCard className="min-w-0 space-y-3 rounded-3xl p-4 sm:p-5">
          <div className="flex items-center justify-between gap-3">
            <h3 className="font-display flex items-center gap-2 text-lg"><LayoutList className="text-gold size-4" /> Recent Prashna</h3>
            {history.length ? <Badge variant="outline">{history.length}</Badge> : null}
          </div>
          {historyLoading ? <PanelSkeleton lines={3} /> : history.length === 0 ? <p className="text-sm text-muted-foreground">No Prashna charts yet.</p> : (
            <div className="space-y-2">
              {history.map((item) => (
                <div key={item._id} className={cn("group rounded-xl border p-3 text-sm transition-colors", current?._id === item._id ? "border-gold/40 bg-gold/5" : "border-border/40 hover:border-gold/25 hover:bg-muted/30")}>
                  <button className="text-left w-full" onClick={() => setCurrent(item)}>
                    <p className="font-medium line-clamp-2">{item.question}</p>
                    <p className="text-xs text-muted-foreground mt-1">{item.category} · {new Date(item.askedAt).toLocaleString()}</p>
                  </button>
                  <div className="mt-2 flex items-center justify-between gap-2"><span className="text-muted-foreground text-[10px]">Open this reading</span><Button size="icon" variant="ghost" aria-label="Delete Prashna" onClick={() => remove(item._id)} className="h-8 w-8 opacity-70 transition-opacity group-hover:opacity-100"><Trash2 className="size-3.5" /></Button></div>
                </div>
              ))}
            </div>
          )}
        </GlassCard>
      </div>

      <div className="min-w-0 space-y-5 lg:min-h-0 lg:overflow-y-auto lg:overscroll-contain lg:pr-2 scrollbar-premium">
        {!current ? <EmptyState title="No Prashna selected" description="Ask a question to generate a Prashna Kundali, or open one from recent history." /> : (
          <>
            <GlassCard className="border-gold/20 from-card to-gold/5 min-w-0 space-y-4 rounded-3xl bg-gradient-to-br p-4 sm:p-5">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="outline">{current.category}</Badge>
                <Badge variant={a?.judgment === "favorable" ? "default" : a?.judgment === "challenging" ? "destructive" : "secondary"}>{a?.judgment || "mixed"}</Badge>
                {ak && <Badge variant="secondary">Atmakaraka: {ak.planet}</Badge>}
              </div>
              <h2 className="font-display max-w-3xl text-2xl leading-tight tracking-tight sm:text-3xl">{current.question}</h2>
              <p className="text-xs text-muted-foreground">{new Date(current.askedAt).toLocaleString()} · {current.placeName || "Selected location"} · {current.timezone}</p>
              <div className="border-border/50 grid gap-2 border-t pt-3 text-sm sm:grid-cols-2">
                <p><span className="text-muted-foreground">Lagna:</span> {chart?.lagna.sign} {chart?.lagna.degreeInSign.toFixed(2)}° · {chart?.lagna.nakshatra} pada {chart?.lagna.nakshatraPada}</p>
                <p><span className="text-muted-foreground">Moon:</span> {chart?.moon ? `${chart.moon.sign} · house ${chart.moon.house} · ${chart.moon.nakshatra} pada ${chart.moon.nakshatraPada}${chart.moon.isWaxing ? " · waxing" : chart.moon.isWaxing === false ? " · waning" : ""}` : "unavailable"}</p>
              </div>
            </GlassCard>

            <div className="grid min-w-0 gap-4 lg:grid-cols-2">
              {chart && (
                <>
                  <GlassCard className="min-w-0 overflow-hidden rounded-3xl p-3 sm:p-4"><div className="mb-2 flex items-center justify-between gap-2"><h3 className="font-display text-lg">North Indian chart</h3><Badge variant="outline">D1</Badge></div><NorthIndianKundli chart={chart.chartNorth} className="mx-auto w-full max-w-[420px]" /></GlassCard>
                  <GlassCard className="min-w-0 overflow-hidden rounded-3xl p-3 sm:p-4"><div className="mb-2 flex items-center justify-between gap-2"><h3 className="font-display text-lg">South Indian chart</h3><Badge variant="outline">D1</Badge></div><SouthIndianKundli chart={chart.chartSouth} className="mx-auto w-full max-w-[420px]" /></GlassCard>
                </>
              )}
            </div>

            <GlassCard className="min-w-0 space-y-3 rounded-3xl p-4 sm:p-5">
              <div className="flex flex-wrap items-end justify-between gap-2"><div><h3 className="font-display flex items-center gap-2 text-xl"><Activity className="text-gold size-4" /> Planetary placements</h3><p className="text-muted-foreground mt-1 text-xs">The calculated sky used for this question.</p></div><Badge variant="outline">9 grahas</Badge></div>
              <div className="table-scroll -mx-1 min-w-0 max-w-full px-1">
                <table className="w-full min-w-[40rem] text-sm sm:min-w-[42rem]">
                  <thead>
                    <tr className="border-b border-border/40 text-left text-muted-foreground">
                      <th className="py-2 pr-3">Planet</th>
                      <th className="py-2 pr-3">Sign</th>
                      <th className="py-2 pr-3">House</th>
                      <th className="py-2 pr-3">Degree</th>
                      <th className="py-2 pr-3">Nakshatra</th>
                      <th className="py-2 pr-3">Dignity</th>
                      <th className="py-2">Motion</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(chart?.planets || [])
                      .filter((p) => ["Sun", "Moon", "Mars", "Mercury", "Jupiter", "Venus", "Saturn", "Rahu", "Ketu"].includes(p.planet))
                      .map((p) => (
                        <tr key={p.planet} className={cn("border-b border-border/20", p.planet === ak?.planet && "bg-gold/5")}>
                          <td className="py-2 pr-3 font-medium">{p.planet} {p.planet === ak?.planet ? <Badge className="ml-1" variant="outline">AK</Badge> : null}</td>
                          <td className="py-2 pr-3">{p.sign}</td>
                          <td className="py-2 pr-3">{p.house}</td>
                          <td className="py-2 pr-3">{(p.longitude % 30).toFixed(2)}°</td>
                          <td className="py-2 pr-3">{p.nakshatra} {p.nakshatraPada}</td>
                          <td className="py-2 pr-3">{p.dignity || "—"}</td>
                          <td className="py-2">{p.isRetrograde ? "Retrograde" : "Direct"}</td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </GlassCard>

            {ak && (
              <GlassCard className="min-w-0 space-y-3 rounded-3xl p-4 sm:p-5">
              <h3 className="font-display flex items-center gap-2 text-xl"><Star className="text-gold size-4" /> Atmakaraka <span className="text-muted-foreground text-sm font-normal">Soul planet</span></h3>
                <div className="grid gap-3 sm:grid-cols-3">
                  <div><p className="text-xs text-muted-foreground uppercase tracking-wider">Planet</p><p className="font-medium">{ak.planet}</p></div>
                  <div><p className="text-xs text-muted-foreground uppercase tracking-wider">Sign</p><p className="font-medium">{ak.sign}</p></div>
                  <div><p className="text-xs text-muted-foreground uppercase tracking-wider">House</p><p className="font-medium">{ak.house}</p></div>
                  <div><p className="text-xs text-muted-foreground uppercase tracking-wider">Degree in Sign</p><p className="font-medium">{ak.deg.toFixed(2)}°</p></div>
                  <div><p className="text-xs text-muted-foreground uppercase tracking-wider">Nakshatra</p><p className="font-medium">{ak.nakshatra}</p></div>
                </div>
                <p className="text-xs text-muted-foreground border-t border-border/30 pt-3">The planet with the highest longitude within its sign is the Atmakaraka — significator of the soul and self in this Prashna.</p>
              </GlassCard>
            )}

            {(chart?.yogas?.length || chart?.doshas?.length || chart?.houseLords) && (
              <GlassCard className="min-w-0 space-y-3 rounded-3xl p-4 sm:p-5">
                <h3 className="font-display flex items-center gap-2 text-xl"><ShieldAlert className="text-gold size-4" /> Yogas & Doshas</h3>
                {chart?.yogas?.length && (
                  <div className="space-y-2">
                    <p className="text-xs text-muted-foreground uppercase tracking-wider">Yogas Detected</p>
                    <div className="grid gap-2 sm:grid-cols-2">
                      {chart.yogas.map((y) => (
                        <div key={y.code} className={cn("rounded border p-2 text-sm", y.strength >= 75 ? "border-gold/40 bg-gold/5" : "border-border/40")}>
                          <div className="flex justify-between items-start">
                            <div>
                              <p className="font-medium">{y.name}</p>
                              <p className="text-xs text-muted-foreground">{y.category}</p>
                            </div>
                            <Badge variant={y.strength >= 75 ? "default" : "secondary"}>{y.strength}</Badge>
                          </div>
                          <p className="text-xs text-muted-foreground mt-1">{y.description}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                {chart?.doshas?.some((d) => d.present) && (
                  <div className="mt-3 space-y-2">
                    <p className="text-xs text-muted-foreground uppercase tracking-wider">Doshas</p>
                    <div className="grid gap-2 sm:grid-cols-2">
                      {chart.doshas.filter((d) => d.present).map((d) => (
                        <div key={d.code} className="rounded border border-rose/40 bg-rose/5 p-2 text-sm">
                          <p className="font-medium text-rose">{d.name}</p>
                          <p className="text-xs text-muted-foreground mt-1">{d.severity}</p>
                          <p className="text-xs text-muted-foreground mt-1">{d.notes}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                {chart?.manglikStatus && chart?.manglikStatus !== "NON_MANGLIK" && (
                  <div className="mt-3 rounded border border-rose/40 bg-rose/5 p-2 text-sm">
                    <p className="font-medium text-rose">Manglik Status: {chart.manglikStatus}</p>
                  </div>
                )}
              </GlassCard>
            )}

            {chart?.houseLords && (
              <GlassCard className="min-w-0 space-y-3 rounded-3xl p-4 sm:p-5">
                <h3 className="font-display flex items-center gap-2 text-xl"><LayoutList className="text-gold size-4" /> House Lords</h3>
                <div className="grid gap-2 sm:grid-cols-4 lg:grid-cols-6">
                  {Object.entries(chart.houseLords).map(([house, lord]) => (
                    <div key={house} className="rounded border p-2 text-center text-sm">
                      <p className="text-xs text-muted-foreground">H{house}</p>
                      <p className="font-medium">{lord}</p>
                    </div>
                  ))}
                </div>
              </GlassCard>
            )}

            <GlassCard className="min-w-0 space-y-3 rounded-3xl p-4 sm:p-5">
              <h3 className="font-display flex items-center gap-2 text-xl"><CheckCircle2 className="text-emerald h-4 w-4" /> Prashna reading</h3>
              <p className="text-sm">{a?.summary}</p>
              <div className="grid gap-3 sm:grid-cols-2">
                <div><p className="text-xs text-muted-foreground uppercase tracking-wider">Question House</p><p className="text-sm">{a?.questionHouse} — {a?.questionHouseLabel}</p></div>
                <div><p className="text-xs text-muted-foreground uppercase tracking-wider">Lagna Lord</p><p className="text-sm">{a?.lagnaLord}{a?.lagnaLordPlacement ? ` in house ${a.lagnaLordPlacement.house} (${a.lagnaLordPlacement.sign})` : ""}</p></div>
                <div className="sm:col-span-2"><p className="text-xs text-muted-foreground uppercase tracking-wider">Moon Condition</p><p className="text-sm">{a?.moonCondition}</p></div>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div><p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Favorable Factors</p><ul className="text-sm space-y-1">{(a?.favorableFactors || []).map((f: string, i: number) => <li key={i}>• {f}</li>)}</ul></div>
                <div><p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Challenging Factors</p><ul className="text-sm space-y-1">{(a?.challengingFactors || []).map((f: string, i: number) => <li key={i}>• {f}</li>)}</ul></div>
              </div>
              <div><p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Key Planets</p>
                <div className="flex flex-wrap gap-2">{(a?.keyPlanets || []).map((p: PrashnaKeyPlanet) => <Badge key={p.planet} variant="secondary">{p.planet}: H{p.house} {p.sign}</Badge>)}</div>
              </div>
              {a?.conjunctions?.length || a?.aspects?.length ? (
                <div className="grid gap-3 sm:grid-cols-2">
                  <div><p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Conjunctions</p><ul className="text-sm space-y-1">{(a?.conjunctions || []).map((v: string, i: number) => <li key={i}>• {v}</li>)}{a?.conjunctions?.length ? null : <li className="text-muted-foreground">None detected</li>}</ul></div>
                  <div><p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Aspects</p><ul className="text-sm space-y-1">{(a?.aspects || []).map((v: string, i: number) => <li key={i}>• {v}</li>)}{a?.aspects?.length ? null : <li className="text-muted-foreground">None detected</li>}</ul></div>
                </div>
              ) : null}
              <p className="text-xs text-muted-foreground border-t border-border/30 pt-3">{a?.timingNote} {a?.confidenceNote}</p>
            </GlassCard>

            <GlassCard className="min-w-0 space-y-4 rounded-3xl border-gold/20 bg-gradient-to-br from-gold/5 to-transparent p-4 sm:p-5">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <h3 className="font-display flex items-center gap-2 text-xl"><Sparkles className="text-gold size-4" /> AI Guru interpretation</h3>
                <Button onClick={askAi} disabled={aiLoading} variant="secondary" className="w-full sm:w-auto">{aiLoading ? <RefreshCw className="mr-2 size-4 animate-spin" /> : <Sparkles className="mr-2 size-4" />} {aiLoading ? "Preparing..." : "Ask AI Guru"}</Button>
              </div>
              {current.aiInterpretation ? <div className="text-sm whitespace-pre-wrap leading-relaxed">{current.aiInterpretation}</div> : <p className="text-sm text-muted-foreground">Generate an AI interpretation grounded in this Prashna chart. The AI will explain calculated factors only.</p>}
            </GlassCard>
          </>
        )}
      </div>
    </div>
  );
}
