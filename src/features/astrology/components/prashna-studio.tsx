"use client";

import { useEffect, useState } from "react";
import { Clock, MapPin, MessageSquare, RefreshCw, Trash2, Star, Activity, ShieldAlert, LayoutList } from "lucide-react";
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
    <div className="grid gap-4 xl:grid-cols-[420px_minmax(0,1fr)]">
      <div className="space-y-4">
        <GlassCard className="p-4 space-y-4">
          <h3 className="font-display text-lg">Ask a Prashna</h3>
          <div className="space-y-1.5">
            <label className="text-xs text-muted-foreground">Question</label>
            <textarea value={question} onChange={(e) => setQuestion(e.target.value)} rows={4} maxLength={1000} placeholder="Ask one clear, specific question..." className="w-full rounded-md border border-border/60 bg-background/60 px-3 py-2 text-sm" />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs text-muted-foreground">Category</label>
            <select value={category} onChange={(e) => setCategory(e.target.value as PrashnaCategory)} className="w-full rounded-md border border-border/60 bg-background/60 px-3 py-2 text-sm">
              {CATEGORIES.map((cat) => <option key={cat} value={cat}>{cat}</option>)}
            </select>
          </div>
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <Switch checked={useCurrentTime} onCheckedChange={setUseCurrentTime} />
              <label className="text-xs text-muted-foreground">Use current time</label>
            </div>
            {!useCurrentTime && (
              <div className="space-y-1.5">
                <label className="text-xs text-muted-foreground flex items-center gap-1"><Clock className="size-3.5" /> Question time</label>
                <input type="datetime-local" value={askedAt} onChange={(e) => setAskedAt(e.target.value)} className="w-full rounded-md border border-border/60 bg-background/60 px-3 py-2 text-sm" />
              </div>
            )}
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs text-muted-foreground flex items-center gap-1"><MapPin className="size-3.5" /> Place</Label>
            <Input value={place.placeName} onChange={(e) => setPlace((p) => ({ ...p, placeName: e.target.value }))} placeholder="City name" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5"><Label className="text-xs text-muted-foreground">Latitude</Label><Input value={place.latitude} onChange={(e) => setPlace((p) => ({ ...p, latitude: e.target.value }))} inputMode="decimal" /></div>
            <div className="space-y-1.5"><Label className="text-xs text-muted-foreground">Longitude</Label><Input value={place.longitude} onChange={(e) => setPlace((p) => ({ ...p, longitude: e.target.value }))} inputMode="decimal" /></div>
          </div>
          <p className="text-[11px] text-muted-foreground">Timezone: {place.timezone}</p>
          {error ? <p className="text-sm text-destructive">{error}</p> : null}
          <Button onClick={submit} disabled={loading} className="w-full">{loading ? <RefreshCw className="mr-2 size-4 animate-spin" /> : null}Generate Prashna Chart</Button>
        </GlassCard>

        <GlassCard className="p-4 space-y-3">
          <h3 className="font-display text-base flex items-center gap-2"><LayoutList className="size-4" /> Recent Prashna</h3>
          {historyLoading ? <PanelSkeleton lines={3} /> : history.length === 0 ? <p className="text-sm text-muted-foreground">No Prashna charts yet.</p> : (
            <div className="space-y-2">
              {history.map((item) => (
                <div key={item._id} className={cn("rounded-md border p-3 text-sm", current?._id === item._id ? "border-gold/40 bg-gold/5" : "border-border/40")}>
                  <button className="text-left w-full" onClick={() => setCurrent(item)}>
                    <p className="font-medium line-clamp-2">{item.question}</p>
                    <p className="text-xs text-muted-foreground mt-1">{item.category} · {new Date(item.askedAt).toLocaleString()}</p>
                  </button>
                  <div className="mt-2 flex justify-end"><Button size="sm" variant="ghost" onClick={() => remove(item._id)}><Trash2 className="size-3.5" /></Button></div>
                </div>
              ))}
            </div>
          )}
        </GlassCard>
      </div>

      <div className="space-y-4">
        {!current ? <EmptyState title="No Prashna selected" description="Ask a question to generate a Prashna Kundali, or open one from recent history." /> : (
          <>
            <GlassCard className="p-4 space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="outline">{current.category}</Badge>
                <Badge variant={a?.judgment === "favorable" ? "default" : a?.judgment === "challenging" ? "destructive" : "secondary"}>{a?.judgment || "mixed"}</Badge>
                {ak && <Badge variant="secondary">Atmakaraka: {ak.planet}</Badge>}
              </div>
              <h2 className="font-display text-xl">{current.question}</h2>
              <p className="text-xs text-muted-foreground">{new Date(current.askedAt).toLocaleString()} · {current.placeName || "Selected location"} · {current.timezone}</p>
              <div className="grid gap-2 pt-1 text-sm sm:grid-cols-2">
                <p><span className="text-muted-foreground">Lagna:</span> {chart?.lagna.sign} {chart?.lagna.degreeInSign.toFixed(2)}° · {chart?.lagna.nakshatra} pada {chart?.lagna.nakshatraPada}</p>
                <p><span className="text-muted-foreground">Moon:</span> {chart?.moon ? `${chart.moon.sign} · house ${chart.moon.house} · ${chart.moon.nakshatra} pada ${chart.moon.nakshatraPada}${chart.moon.isWaxing ? " · waxing" : chart.moon.isWaxing === false ? " · waning" : ""}` : "unavailable"}</p>
              </div>
            </GlassCard>

            <div className="grid gap-4 lg:grid-cols-2">
              {chart && (
                <>
                  <GlassCard className="p-4 space-y-3"><h3 className="font-display text-base">North Indian Chart</h3><NorthIndianKundli chart={chart.chartNorth} className="mx-auto max-w-[420px]" /></GlassCard>
                  <GlassCard className="p-4 space-y-3"><h3 className="font-display text-base">South Indian Chart</h3><SouthIndianKundli chart={chart.chartSouth} className="mx-auto max-w-[420px]" /></GlassCard>
                </>
              )}
            </div>

            <GlassCard className="p-4 space-y-3">
              <h3 className="font-display text-lg flex items-center gap-2"><Activity className="size-4" /> Planetary Placement</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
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
              <GlassCard className="p-4 space-y-3">
                <h3 className="font-display text-lg flex items-center gap-2"><Star className="size-4" /> Atmakaraka (Soul Planet)</h3>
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
              <GlassCard className="p-4 space-y-3">
                <h3 className="font-display text-lg flex items-center gap-2"><ShieldAlert className="size-4" /> Yogas & Doshas</h3>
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
              <GlassCard className="p-4 space-y-3">
                <h3 className="font-display text-lg flex items-center gap-2"><LayoutList className="size-4" /> House Lords</h3>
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

            <GlassCard className="p-4 space-y-3">
              <h3 className="font-display text-lg">Prashna Reading</h3>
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

            <GlassCard className="p-4 space-y-3">
              <div className="flex items-center justify-between gap-3">
                <h3 className="font-display text-lg flex items-center gap-2"><MessageSquare className="size-4" /> AI Guru Interpretation</h3>
                <Button onClick={askAi} disabled={aiLoading} variant="secondary">{aiLoading ? <RefreshCw className="mr-2 size-4 animate-spin" /> : null}Ask AI Guru</Button>
              </div>
              {current.aiInterpretation ? <div className="text-sm whitespace-pre-wrap leading-relaxed">{current.aiInterpretation}</div> : <p className="text-sm text-muted-foreground">Generate an AI interpretation grounded in this Prashna chart. The AI will explain calculated factors only.</p>}
            </GlassCard>
          </>
        )}
      </div>
    </div>
  );
}
