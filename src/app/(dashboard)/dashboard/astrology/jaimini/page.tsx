"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  ArrowRight,
  BookOpen,
  Compass,
  Link2,
  Scale,
  Star,
  type LucideIcon,
} from "lucide-react";

import { PageHeader, EmptyState } from "@/components/layout/page-shell";
import { GlassCard } from "@/components/ui/premium-cards";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { PanelSkeleton } from "@/components/ui/page-skeletons";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { planetSymbol } from "@/features/horoscope/components/planet-symbols";
import { routes } from "@/lib/constants/routes";
import { cn } from "@/lib/utils/cn";

type DegreeParts = {
  formatted: string;
  rankingDegree: number;
  degreeInSign: number;
};

type KarakaRow = {
  code: string;
  sanskrit: string;
  abbreviation: string;
  englishRole: string;
  shortMeaning: string;
  planet: string;
  symbol: string;
  sign: string;
  house: number;
  longitude: number;
  degree: DegreeParts;
  isRetrograde: boolean;
  dignity: string | null;
  nakshatra: string | null;
  signLord: string;
  tiedWith: string[];
};

type Profile = {
  row: KarakaRow;
  d9: { available: boolean; sign: string | null; house: number | null; note: string };
  coreThemes: string[];
  growthThemes: string[];
  strengths: string[];
  challenges: string[];
  jaiminiNote: string;
  calculation: string[];
};

type JaiminiPrediction = {
  code: string;
  sanskrit: string;
  abbreviation: string;
  planet: string;
  symbol: string;
  sign: string;
  house: number;
  dignity: string | null;
  degree: string;
  isRetrograde: boolean;
  domain: string;
  houseTheme: string;
  core: string;
  planetCore: string;
  prediction: string;
  planetNote: string | null;
  strengths: string[];
  challenges: string[];
  staticPromise: string;
  dynamicTiming: string;
  calculation: string[];
};

type JaiminiLab = {
  karakas: {
    convention: string;
    conventionLabel: string;
    retrogradeMode: string;
    methodology: string;
    rows: KarakaRow[];
    notes: string[];
  };
  profiles: Profile[];
  atmakaraka: {
    profile: Profile | null;
    karakamsha: {
      available: boolean;
      sign: string | null;
      planetsInKarakamsha: string[];
      d1Sign: string | null;
      d9Sign: string | null;
    d9LagnaSign: string | null;
      d9House: number | null;
      signLord: string | null;
      relativeToD1Lagna: number | null;
      note: string;
    };
  };
  amatyakaraka: {
    row: KarakaRow;
    akLinkNote: string;
    careerThemes: string[];
    workingEnvironments: string[];
    leadership: string;
    challenges: string[];
    jaiminiPerspective: string;
    d9: { available: boolean; sign: string | null; house: number | null; note: string };
  } | null;
  darakaraka: {
    row: KarakaRow;
    partnerArchetype: string;
    communication: string;
    expectations: string;
    strengths: string[];
    challenges: string[];
    develop: string[];
    seventhHouse: {
      seventhSign: string;
      seventhLord: string;
      dkIsSeventhLord: boolean;
      dkInSeventh: boolean;
      occupants: string[];
    };
    navamsa: { available: boolean; dkSign: string | null; dkHouse: number | null; note: string };
    aspects: string[];
    disclaimer: string;
  } | null;
  map: Array<{
    fromCode: string;
    toCode: string;
    fromPlanet: string;
    toPlanet: string;
    note: string;
    link: { kind: string };
  }>;
  predictions: {
    convention: string;
    conventionLabel: string;
    methodology: string;
    karakas: JaiminiPrediction[];
    notes: string[];
    links: Array<{
      fromCode: string;
      toCode: string;
      fromPlanet: string;
      toPlanet: string;
      note: string;
    }>;
  };
  lagnaSign: string;
  methodology: string;
  charaDasha: {
    methodology: string;
    direction: string;
    periods: Array<{
      sign: string;
      lord: string;
      years: number;
      startDate: string;
      endDate: string;
      current: boolean;
    }>;
    current: {
      sign: string;
      lord: string;
      years: number;
      startDate: string;
      endDate: string;
      current: boolean;
    } | null;
  } | null;
  argala: Array<{
    targetSign: string;
    sourceSign: string;
    relativeHouse: number;
    type: string;
    planets: string[];
    obstructed: boolean;
    explanation: string;
  }>;
  arudhaPadas: {
    convention: string;
    arudhaLagna: string;
    upapadaLagna: string;
    rows: Array<{
      code: string;
      house: number;
      houseSign: string;
      lord: string;
      lordSign: string | null;
      countFromHouse: number | null;
      rawSign: string | null;
      padaSign: string;
      exception: string;
      available: boolean;
      calculation: string;
    }>;
  };
};

function _KarakaSummary({
  icon: Icon,
  label,
  row,
  accent,
  onClick,
}: {
  icon: LucideIcon;
  label: string;
  row: KarakaRow | null | undefined;
  accent: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="border-border/70 bg-card hover:border-gold/30 min-w-0 rounded-xl border p-4 text-left transition-colors sm:p-5 lg:p-6"
    >
      <div className="flex items-center justify-between gap-2">
        <p className="text-muted-foreground flex items-center gap-1.5 text-[10px] font-semibold tracking-[0.14em] uppercase">
          <Icon className="h-3.5 w-3.5" />
          {label}
        </p>
        <ArrowRight className="text-muted-foreground h-3.5 w-3.5" />
      </div>
      {row ? (
        <>
          <p className="font-display mt-2 flex items-center gap-2 text-xl">
            <span className={cn("text-2xl leading-none", accent)} aria-hidden>
              {planetSymbol(row.planet)}
            </span>
            {row.planet}
          </p>
          <p className="text-muted-foreground mt-1 text-xs">
            {row.sign} · house {row.house}
            {row.nakshatra ? ` · ${row.nakshatra}` : ""}
          </p>
        </>
      ) : (
        <p className="text-muted-foreground mt-2 text-sm">Not available</p>
      )}
    </button>
  );
}

function ThemeList({
  title,
  items,
  tone = "default",
}: {
  title: string;
  items: string[];
  tone?: "default" | "positive" | "caution";
}) {
  const dot =
    tone === "positive" ? "bg-emerald-500" : tone === "caution" ? "bg-rose" : "bg-gold/70";
  return (
    <div className="border-border/50 bg-muted/10 rounded-xl border p-3">
      <p className="text-muted-foreground text-[10px] font-semibold tracking-[0.14em] uppercase">
        {title}
      </p>
      <ul className="mt-2 space-y-1.5 text-xs leading-relaxed">
        {items.map((item) => (
          <li key={item} className="flex gap-2">
            <span className={cn("mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full", dot)} />
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}

function KarakaHeader({ row, title }: { row: KarakaRow; title: string }) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div className="flex min-w-0 items-start gap-3">
        <span className="border-gold/25 bg-gold/8 text-gold grid h-11 w-11 shrink-0 place-items-center rounded-xl border text-xl">
          {planetSymbol(row.planet)}
        </span>
        <div className="min-w-0">
          <h2 className="font-display text-xl">{title}</h2>
          <p className="text-muted-foreground text-xs">
            {row.planet}
            {row.isRetrograde ? " (R)" : ""} in {row.sign} · house {row.house}
            {row.nakshatra ? ` · ${row.nakshatra}` : ""}
            {row.dignity ? ` · ${row.dignity}` : ""}
          </p>
        </div>
      </div>
      <Badge variant="outline">{row.abbreviation}</Badge>
    </div>
  );
}

function KarakaDetail({ profile }: { profile: Profile }) {
  const { row } = profile;
  return (
    <GlassCard className="border-gold/25 bg-gold/[0.035] space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-gold/85 text-[10px] font-semibold tracking-[0.14em] uppercase">
            Selected interpretation
          </p>
          <KarakaHeader row={row} title={`${row.sanskrit} · ${row.englishRole}`} />
        </div>
        <Badge variant="secondary">{row.abbreviation}</Badge>
      </div>
      <p className="text-sm leading-relaxed">{row.shortMeaning}</p>
      <div className="grid gap-3 md:grid-cols-2">
        <ThemeList title="What this karaka represents" items={profile.coreThemes} />
        <ThemeList title="How your chart colours it" items={profile.growthThemes} />
        <ThemeList title="Potential strengths" items={profile.strengths} tone="positive" />
        <ThemeList title="Potential challenges" items={profile.challenges} tone="caution" />
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="border-border/50 bg-muted/10 rounded-xl border p-3 text-xs leading-relaxed">
          <p className="text-muted-foreground mb-1.5 text-[10px] font-semibold tracking-[0.14em] uppercase">
            Chart evidence
          </p>
          <p>{row.planet} in {row.sign}, house {row.house}, sign lord {row.signLord}.</p>
          <p className="text-muted-foreground mt-1">{row.dignity ?? "Dignity not recorded"}{row.nakshatra ? ` · ${row.nakshatra}` : ""}</p>
        </div>
        <div className="border-border/50 bg-muted/10 rounded-xl border p-3 text-xs leading-relaxed">
          <p className="text-muted-foreground mb-1.5 text-[10px] font-semibold tracking-[0.14em] uppercase">
            Navamsa context
          </p>
          <p>{profile.d9.available ? profile.d9.note : "D9 placement is not available in this chart response."}</p>
        </div>
      </div>
      <p className="border-gold/20 bg-gold/[0.04] rounded-xl border p-3 text-xs leading-relaxed">
        {profile.jaiminiNote}
      </p>
      <details className="border-border/50 bg-muted/10 rounded-lg border p-2 text-[11px]">
        <summary className="cursor-pointer font-medium">Show calculation evidence</summary>
        <ul className="text-muted-foreground mt-2 list-disc space-y-0.5 pl-4">
          {profile.calculation.map((line) => <li key={line}>{line}</li>)}
        </ul>
      </details>
    </GlassCard>
  );
}

function KarakaRelationshipCard({
  title,
  edge,
  rows,
  profiles,
}: {
  title: string;
  edge: JaiminiLab["map"][number] | undefined;
  rows: KarakaRow[];
  profiles: Profile[];
}) {
  if (!edge) return null;
  const from = rows.find((row) => row.code === edge.fromCode);
  const to = rows.find((row) => row.code === edge.toCode);
  const fromD9 = profiles.find((profile) => profile.row.code === edge.fromCode)?.d9;
  const toD9 = profiles.find((profile) => profile.row.code === edge.toCode)?.d9;
  if (!from || !to) return null;
  return (
    <GlassCard className="space-y-3">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-gold/85 text-[10px] font-semibold tracking-[0.14em] uppercase">Relationship reading</p>
          <h2 className="font-display text-lg">{title}</h2>
        </div>
        <Badge variant="outline">{edge.link.kind}</Badge>
      </div>
      <div className="grid gap-2 sm:grid-cols-2">
        {[from, to].map((row) => {
          const d9 = row.code === from.code ? fromD9 : toD9;
          return (
            <div key={row.code} className="border-border/50 bg-muted/10 rounded-xl border p-3 text-xs">
              <p className="font-medium">{row.abbreviation} · {row.planet}</p>
              <p className="text-muted-foreground mt-1">D1: {row.sign} · H{row.house} · {row.degree.formatted}</p>
              <p className="text-muted-foreground mt-1">D9: {d9?.sign ?? "unavailable"}{d9?.house ? ` · H${d9.house}` : ""}</p>
            </div>
          );
        })}
      </div>
      <p className="text-sm leading-relaxed">{edge.note}</p>
      <p className="text-muted-foreground text-[11px] leading-relaxed">
        This is a relationship between two calculated significators, not a standalone prediction. Read it with the full chart and timing systems.
      </p>
    </GlassCard>
  );
}

function PredictionCard({ row }: { row: JaiminiPrediction }) {
  return (
    <GlassCard className="space-y-3">
      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 items-start gap-3">
          <span className="border-gold/25 bg-gold/8 text-gold grid h-10 w-10 shrink-0 place-items-center rounded-xl border text-lg">
            {planetSymbol(row.planet)}
          </span>
          <div className="min-w-0">
            <p className="font-display text-lg leading-tight">{row.sanskrit}</p>
            <p className="text-muted-foreground text-xs">
              {row.abbreviation} · {row.planet} {row.sign} · H{row.house}
              {row.dignity ? ` · ${row.dignity}` : ""}
              {row.isRetrograde ? " (R)" : ""}
            </p>
          </div>
        </div>
        <Badge variant="outline">{row.code}</Badge>
      </div>

      <p className="text-muted-foreground text-xs leading-relaxed">
        {row.planetCore}
      </p>
      <p className="text-sm leading-relaxed">{row.prediction}</p>

      <div className="grid gap-2 sm:grid-cols-2">
        <ThemeList title="Core meaning" items={[row.core]} />
        <ThemeList title="Strengths" items={row.strengths} tone="positive" />
        <ThemeList title="Challenges" items={row.challenges} tone="caution" />
      </div>

      <div className="grid gap-2 sm:grid-cols-2">
        <ThemeList title="Static promise (what can happen)" items={[row.staticPromise]} />
        <ThemeList title="Dynamic timing (when it activates)" items={[row.dynamicTiming]} />
      </div>

      {row.planetNote ? (
        <p className="border-gold/20 bg-gold/[0.04] rounded-xl border p-3 text-xs leading-relaxed text-gold/90">
          {row.planetNote}
        </p>
      ) : null}

      <details className="border-border/50 bg-muted/10 rounded-lg border p-2 text-[11px]">
        <summary className="cursor-pointer underline decoration-gold/40">
          Show calculation
        </summary>
        <ul className="mt-2 text-muted-foreground list-disc space-y-0.5 pl-4">
          {row.calculation.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      </details>
    </GlassCard>
  );
}

export default function AstrologyJaiminiPage() {
  const [convention, setConvention] = useState<"sapta" | "ashta">("sapta");
  const [retrograde, setRetrograde] = useState<"direct" | "remaining">("direct");
  const [data, setData] = useState<JaiminiLab | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState("karakas");
  const [selectedKaraka, setSelectedKaraka] = useState("AK");
  const [openCalc, setOpenCalc] = useState<string | null>(null);
  const [openEdge, setOpenEdge] = useState<string | null>(null);

  const load = useCallback(() => {
    setLoading(true);
    void fetch(`/api/astrology/jaimini?convention=${convention}&retrograde=${retrograde}`)
      .then((r) => r.json())
      .then((json) => {
        if (!json.success) {
          setError(json.error?.message || "Unable to load Jaimini karakas");
          setData(null);
          return;
        }
        setError(null);
        setData(json.data);
      })
      .catch(() => setError("Unable to load Jaimini karakas"))
      .finally(() => setLoading(false));
  }, [convention, retrograde]);

  useEffect(() => {
    load();
  }, [load]);

  const predictions = data?.predictions ?? null;
  const selectedProfile = data?.profiles.find((profile) => profile.row.code === selectedKaraka) ?? data?.profiles[0] ?? null;
  const akAmkEdge = data?.map.find((edge) => edge.fromCode === "AK" && edge.toCode === "AmK");
  const akDkEdge = data?.map.find((edge) => edge.fromCode === "AK" && edge.toCode === "DK");

  return (
    <div className="relative min-w-0 space-y-5 sm:space-y-6">
      <PageHeader
        eyebrow="Jaimini · Chara Karakas"
        title="Jaimini Astrology"
        description="Understand your life's direction, career, relationships and important life themes through your Jaimini birth-chart analysis."
        actions={
          <div className="flex flex-wrap gap-2">
            <Button asChild variant="secondary">
              <Link href={routes.astrologyMarriageIntelligence}>Marriage Intelligence</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href={routes.astrologyBnn}>BNN</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href={routes.kundli}>Kundli</Link>
            </Button>
          </div>
        }
      />

      <GlassCard className="space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <p className="text-muted-foreground flex items-center gap-1.5 text-[10px] font-semibold tracking-[0.14em] uppercase">
              <Scale className="h-3.5 w-3.5" />
              Calculation convention
            </p>
            <p className="text-muted-foreground mt-1 text-xs">
              {data?.karakas.conventionLabel ?? "Loading convention…"} · retrograde mode{" "}
              {data?.karakas.retrogradeMode ?? retrograde}. The two conventions are never mixed.
            </p>
          </div>
          <Badge variant="outline">
            {data?.lagnaSign ? `Lagna ${data.lagnaSign}` : "D1 chart"}
          </Badge>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <p className="text-muted-foreground mb-1.5 text-[10px] tracking-wider uppercase">
              Karaka set
            </p>
            <div className="flex flex-wrap gap-2">
              <Button
                size="sm"
                variant={convention === "sapta" ? "secondary" : "outline"}
                onClick={() => setConvention("sapta")}
              >
                7 Karakas
              </Button>
              <Button
                size="sm"
                variant={convention === "ashta" ? "secondary" : "outline"}
                onClick={() => setConvention("ashta")}
              >
                8 Karakas · Rahu
              </Button>
            </div>
          </div>
          <div>
            <p className="text-muted-foreground mb-1.5 text-[10px] tracking-wider uppercase">
              Retrograde treatment
            </p>
            <div className="flex flex-wrap gap-2">
              <Button
                size="sm"
                variant={retrograde === "direct" ? "secondary" : "outline"}
                onClick={() => setRetrograde("direct")}
              >
                Direct degrees
              </Button>
              <Button
                size="sm"
                variant={retrograde === "remaining" ? "secondary" : "outline"}
                onClick={() => setRetrograde("remaining")}
              >
                Remaining degrees
              </Button>
            </div>
          </div>
        </div>
      </GlassCard>

      {loading ? <PanelSkeleton lines={8} /> : null}
      {error ? (
        <EmptyState
          title="Chart required"
          description={error}
          action={
            <Button asChild>
              <Link href={routes.kundli}>Generate Kundli</Link>
            </Button>
          }
        />
      ) : null}

      {data && !loading ? (
        <>
          <Tabs value={tab} onValueChange={setTab}>
            <TabsList className="h-auto flex-wrap justify-start gap-1 p-1">
              <TabsTrigger value="karakas">Chara Karakas</TabsTrigger>
              <TabsTrigger value="atma">Atmakaraka</TabsTrigger>
              <TabsTrigger value="amatya">Career</TabsTrigger>
              <TabsTrigger value="dara">Marriage</TabsTrigger>
              <TabsTrigger value="chara-dasha">Chara Dasha</TabsTrigger>
              <TabsTrigger value="argala">Argala</TabsTrigger>
              <TabsTrigger value="arudha">Arudha Padas</TabsTrigger>
              <TabsTrigger value="predictions">Predictions</TabsTrigger>
            </TabsList>

            <TabsContent value="chara-dasha" className="space-y-4">
              <GlassCard className="space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h2 className="font-display text-lg">Chara Dasha timeline</h2>
                    <p className="text-muted-foreground mt-1 text-xs leading-relaxed">
                      A sign-based Jaimini timing layer. It is shown separately from Vimshottari so
                      the two timing systems are never silently blended.
                    </p>
                  </div>
                  <Badge variant="outline">{data.charaDasha?.direction ?? "Unavailable"}</Badge>
                </div>
                {data.charaDasha ? (
                  <>
                    {data.charaDasha.current ? (
                      <div className="border-gold/25 bg-gold/[0.05] rounded-xl border p-3">
                        <p className="text-muted-foreground text-[10px] font-semibold tracking-[0.14em] uppercase">Current sign period</p>
                        <p className="font-display mt-1 text-xl">{data.charaDasha.current.sign}</p>
                        <p className="text-muted-foreground mt-1 text-xs">Lord {data.charaDasha.current.lord} · {data.charaDasha.current.years} years · {new Date(data.charaDasha.current.startDate).toLocaleDateString()} – {new Date(data.charaDasha.current.endDate).toLocaleDateString()}</p>
                      </div>
                    ) : null}
                    <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                      {data.charaDasha.periods.map((period) => (
                        <div key={`${period.sign}-${period.startDate}`} className={cn("border-border/50 rounded-xl border p-3", period.current && "border-emerald-500/40 bg-emerald-500/5")}>
                          <div className="flex items-center justify-between gap-2">
                            <p className="font-medium text-sm">{period.sign}</p>
                            {period.current ? <Badge variant="outline">Current</Badge> : null}
                          </div>
                          <p className="text-muted-foreground mt-1 text-xs">Lord {period.lord} · {period.years} years</p>
                          <p className="text-muted-foreground mt-1 text-[11px]">{new Date(period.startDate).toLocaleDateString()} – {new Date(period.endDate).toLocaleDateString()}</p>
                        </div>
                      ))}
                    </div>
                    <p className="text-muted-foreground text-[11px] leading-relaxed">{data.charaDasha.methodology}</p>
                  </>
                ) : <p className="text-muted-foreground text-sm">Birth details are required to calculate Chara Dasha.</p>}
              </GlassCard>
            </TabsContent>

            <TabsContent value="argala" className="space-y-4">
              <GlassCard className="space-y-3">
                <div>
                  <h2 className="font-display text-lg">Argala on Lagna</h2>
                  <p className="text-muted-foreground mt-1 text-xs leading-relaxed">
                    Sign-based intervention and obstruction around {data.lagnaSign}. Occupants and
                    the calculation are shown explicitly so this layer can be audited.
                  </p>
                </div>
                {data.argala.filter((row) => row.targetSign === data.lagnaSign).length ? (
                  <div className="grid gap-2 sm:grid-cols-2">
                    {data.argala.filter((row) => row.targetSign === data.lagnaSign).map((row, index) => (
                      <div key={`${row.type}-${row.sourceSign}-${index}`} className={cn("border-border/50 rounded-xl border p-3", row.type === "virodhargala" ? "bg-rose/5" : "bg-muted/10")}>
                        <div className="flex items-center justify-between gap-2">
                          <p className="font-medium text-sm capitalize">{row.type}</p>
                          <Badge variant="outline">{row.relativeHouse}th from Lagna</Badge>
                        </div>
                        <p className="text-muted-foreground mt-1 text-xs">{row.sourceSign} · {row.planets.join(", ")}</p>
                        <p className="mt-2 text-xs leading-relaxed">{row.explanation}</p>
                      </div>
                    ))}
                  </div>
                ) : <p className="text-muted-foreground text-sm">No occupied Argala positions were found for Lagna.</p>}
                <p className="text-muted-foreground text-[11px] leading-relaxed">{data.methodology}</p>
              </GlassCard>
            </TabsContent>

            <TabsContent value="arudha" className="space-y-4">
              <GlassCard className="space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h2 className="font-display text-lg">Arudha Padas</h2>
                    <p className="text-muted-foreground mt-1 text-xs leading-relaxed">
                      Image/reflection points for all twelve houses. AL is the first pada and UL is
                      the twelfth-house pada; open each row to audit the double-count and exception.
                    </p>
                  </div>
                  <div className="flex gap-1.5">
                    <Badge variant="outline">AL {data.arudhaPadas.arudhaLagna}</Badge>
                    <Badge variant="outline">UL {data.arudhaPadas.upapadaLagna}</Badge>
                  </div>
                </div>
                <p className="text-muted-foreground text-[11px] leading-relaxed">{data.arudhaPadas.convention}</p>
                <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                  {data.arudhaPadas.rows.map((row) => (
                    <details key={row.code} className="border-border/50 bg-muted/10 rounded-xl border p-3">
                      <summary className="flex cursor-pointer list-none items-center justify-between gap-2 text-sm">
                        <span className="font-medium">{row.code} · {row.padaSign}</span>
                        <Badge variant="outline">H{row.house}</Badge>
                      </summary>
                      <p className="text-muted-foreground mt-2 text-xs">{row.houseSign} · lord {row.lord}{row.lordSign ? ` in ${row.lordSign}` : " unavailable"}</p>
                      <p className="mt-2 text-[11px] leading-relaxed">{row.calculation}</p>
                    </details>
                  ))}
                </div>
              </GlassCard>
            </TabsContent>

            <TabsContent value="karakas" className="space-y-4">
              <p className="text-muted-foreground text-xs leading-relaxed">
                {data.karakas.methodology}
              </p>
              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {data.karakas.rows.map((row) => (
                  <GlassCard
                    key={row.code}
                    className={cn(
                      "flex min-w-0 flex-col gap-3",
                      selectedProfile?.row.code === row.code && "border-gold/45 bg-gold/[0.035]",
                    )}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex min-w-0 items-start gap-3">
                        <span className="border-border/60 bg-muted/25 grid h-10 w-10 shrink-0 place-items-center rounded-xl border text-lg">
                          {planetSymbol(row.planet)}
                        </span>
                        <div className="min-w-0">
                          <p className="font-display text-lg leading-tight">{row.sanskrit}</p>
                          <p className="text-muted-foreground text-xs">{row.englishRole}</p>
                        </div>
                      </div>
                      <Badge variant="outline">{row.abbreviation}</Badge>
                    </div>

                    <p className="text-sm font-medium">
                      {row.planet}
                      {row.isRetrograde ? " (R)" : ""} · {row.sign} · H{row.house}
                    </p>
                    <div className="hidden text-muted-foreground grid grid-cols-2 gap-x-3 gap-y-1 text-[11px]">
                      <p>Degree {row.degree.formatted}</p>
                      <p>Lord {row.signLord}</p>
                      <p className="col-span-2">
                        {row.nakshatra ? `Nakshatra ${row.nakshatra}` : "Nakshatra not available"}
                        {row.dignity ? ` · ${row.dignity}` : ""}
                      </p>
                      {row.tiedWith.length ? (
                        <p className="col-span-2">Tied with {row.tiedWith.join(", ")}</p>
                      ) : null}
                    </div>
                    <p className="text-xs leading-relaxed">{row.shortMeaning}</p>
                    <Button
                      variant={selectedProfile?.row.code === row.code ? "secondary" : "outline"}
                      size="sm"
                      className="w-full"
                      onClick={() => setSelectedKaraka(row.code)}
                    >
                      {selectedProfile?.row.code === row.code ? "Selected for interpretation" : "Read interpretation"}
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-auto justify-start px-0 text-xs"
                      onClick={() => setOpenCalc(openCalc === row.code ? null : row.code)}
                    >
                      {openCalc === row.code ? "Hide calculation" : "Show calculation"}
                    </Button>
                    {openCalc === row.code ? (
                      <ul className="text-muted-foreground list-disc space-y-0.5 pl-4 text-[11px]">
                        {data.profiles
                          .find((p) => p.row.code === row.code)
                          ?.calculation.map((line) => (
                            <li key={line}>{line}</li>
                          ))}
                      </ul>
                    ) : null}
                  </GlassCard>
                ))}
              </div>
              {selectedProfile ? <KarakaDetail profile={selectedProfile} /> : null}
              {data.karakas.notes.length ? (
                <p className="text-muted-foreground text-[11px]">{data.karakas.notes.join(" ")}</p>
              ) : null}

              <div className="grid gap-4 lg:grid-cols-2">
                <KarakaRelationshipCard
                  title="Atmakaraka ↔ Amatyakaraka"
                  edge={akAmkEdge}
                  rows={data.karakas.rows}
                  profiles={data.profiles}
                />
                <KarakaRelationshipCard
                  title="Atmakaraka ↔ Darakaraka"
                  edge={akDkEdge}
                  rows={data.karakas.rows}
                  profiles={data.profiles}
                />
              </div>

              {data.map.length ? (
                <GlassCard className="space-y-3">
                  <div className="flex items-start gap-3">
                    <span className="border-gold/25 bg-gold/8 text-gold grid h-9 w-9 shrink-0 place-items-center rounded-lg border">
                      <Link2 className="h-4 w-4" />
                    </span>
                    <div>
                      <h2 className="font-display text-lg">Karaka links</h2>
                      <p className="text-muted-foreground text-xs">
                        How the key karakas connect by sign, lord, or house. Open a link for the
                        exact chart reason.
                      </p>
                    </div>
                  </div>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {data.map.filter((edge) => !((edge.fromCode === "AK" && edge.toCode === "AmK") || (edge.fromCode === "AK" && edge.toCode === "DK"))).map((edge) => {
                      const id = `${edge.fromCode}-${edge.toCode}`;
                      return (
                        <button
                          key={id}
                          type="button"
                          onClick={() => setOpenEdge(openEdge === id ? null : id)}
                          className={cn(
                            "rounded-xl border px-3 py-2.5 text-left text-sm transition-colors",
                            openEdge === id
                              ? "border-gold/40 bg-gold/5"
                              : "border-border/60 hover:border-border",
                          )}
                        >
                          <p className="font-medium">
                            {edge.fromCode} {planetSymbol(edge.fromPlanet)} → {edge.toCode}{" "}
                            {planetSymbol(edge.toPlanet)}
                          </p>
                          <p className="text-muted-foreground text-[11px]">{edge.link.kind}</p>
                          {openEdge === id ? (
                            <p className="mt-2 text-xs leading-relaxed">{edge.note}</p>
                          ) : null}
                        </button>
                      );
                    })}
                  </div>
                </GlassCard>
              ) : null}
            </TabsContent>

            <TabsContent value="atma" className="space-y-4">
              {data.atmakaraka.profile ? (
                <>
                  <GlassCard className="space-y-4">
                    <KarakaHeader
                      row={data.atmakaraka.profile.row}
                      title="Atmakaraka · life direction"
                    />
                    <p className="text-muted-foreground text-xs leading-relaxed">
                      The Atmakaraka shows the soul&apos;s central hunger. Its sign and house
                      describe the field where that hunger is worked out — not a guaranteed outcome.
                    </p>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <ThemeList title="Core themes" items={data.atmakaraka.profile.coreThemes} />
                      <ThemeList title="Growth" items={data.atmakaraka.profile.growthThemes} />
                      <ThemeList
                        title="Strengths"
                        items={data.atmakaraka.profile.strengths}
                        tone="positive"
                      />
                      <ThemeList
                        title="Challenges"
                        items={data.atmakaraka.profile.challenges}
                        tone="caution"
                      />
                    </div>
                    <p className="border-gold/20 bg-gold/[0.04] rounded-xl border p-3 text-xs leading-relaxed">
                      {data.atmakaraka.profile.jaiminiNote}
                    </p>
                  </GlassCard>

                  <GlassCard className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="font-display text-lg">Karakamsha</h2>
                      <Badge variant="outline">
                        {data.atmakaraka.karakamsha.available ? "Available" : "Partial"}
                      </Badge>
                    </div>
                    <p className="text-sm">
                      {data.atmakaraka.karakamsha.available
                        ? `Karakamsha: ${data.atmakaraka.karakamsha.sign}`
                        : "Karakamsha not fully available."}
                    </p>
                    <div className="text-muted-foreground grid grid-cols-2 gap-x-3 gap-y-1 text-[11px]">
                      <p>D1 Lagna: {data.lagnaSign}</p>
                      <p>D9 Lagna: {data.atmakaraka.karakamsha.d9LagnaSign ?? "â€”"}</p>
                      <p>D1 AK sign: {data.atmakaraka.karakamsha.d1Sign ?? "—"}</p>
                      <p>D9 AK sign: {data.atmakaraka.karakamsha.d9Sign ?? "—"}</p>
                      <p>D9 house: {data.atmakaraka.karakamsha.d9House ?? "—"}</p>
                      <p>D9 sign lord: {data.atmakaraka.karakamsha.signLord ?? "—"}</p>
                      <p className="col-span-2">
                        D1 Lagna relation: {data.atmakaraka.karakamsha.relativeToD1Lagna ? `H${data.atmakaraka.karakamsha.relativeToD1Lagna}` : "—"}
                      </p>
                    </div>
                    <p className="border-border/50 bg-muted/10 rounded-lg border p-2.5 text-[11px] leading-relaxed">
                      Karakamsha is the Atmakaraka&apos;s Navamsa sign. It is not the D1 Lagna and it is not the D9 Lagna; those reference points are shown separately above.
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {data.atmakaraka.karakamsha.planetsInKarakamsha.length ? (
                        data.atmakaraka.karakamsha.planetsInKarakamsha.map((planet) => (
                          <span
                            key={planet}
                            className="border-border/60 bg-muted/20 inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px]"
                          >
                            <span className="text-gold" aria-hidden>
                              {planetSymbol(planet)}
                            </span>
                            {planet}
                          </span>
                        ))
                      ) : (
                        <span className="text-muted-foreground text-xs">
                          No grahas listed in Karakamsha.
                        </span>
                      )}
                    </div>
                    <p className="text-muted-foreground text-xs">
                      {data.atmakaraka.karakamsha.note}
                    </p>
                  </GlassCard>
                </>
              ) : (
                <p className="text-muted-foreground text-sm">Atmakaraka not available.</p>
              )}
            </TabsContent>

            <TabsContent value="amatya" className="space-y-4">
              {data.amatyakaraka ? (
                <GlassCard className="space-y-4">
                  <KarakaHeader
                    row={data.amatyakaraka.row}
                    title="Amatyakaraka · career & contribution"
                  />
                  <p className="text-xs leading-relaxed">{data.amatyakaraka.akLinkNote}</p>
                  <p className="text-muted-foreground text-xs leading-relaxed">
                    {data.amatyakaraka.jaiminiPerspective}
                  </p>
                  <div className="border-border/50 bg-muted/10 rounded-xl border p-3 text-xs leading-relaxed">
                    <p className="text-muted-foreground mb-1.5 text-[10px] font-semibold tracking-[0.14em] uppercase">
                      Navamsa context
                    </p>
                    <p>{data.amatyakaraka.d9.available ? data.amatyakaraka.d9.note : "D9 placement is unavailable."}</p>
                  </div>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {data.amatyakaraka.careerThemes.map((theme) => (
                      <div
                        key={theme}
                        className="border-border/50 bg-muted/10 rounded-xl border p-3 text-xs leading-relaxed"
                      >
                        {theme}
                      </div>
                    ))}
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <ThemeList
                      title="Working environments"
                      items={data.amatyakaraka.workingEnvironments}
                    />
                    <ThemeList
                      title="Watch-outs"
                      items={data.amatyakaraka.challenges}
                      tone="caution"
                    />
                  </div>
                  <p className="border-gold/20 bg-gold/[0.04] rounded-xl border p-3 text-xs leading-relaxed">
                    {data.amatyakaraka.leadership}
                  </p>
                  <Button asChild variant="outline" size="sm">
                    <Link href={routes.astrologyDivisionalCharts}>Open D10 / vargas</Link>
                  </Button>
                </GlassCard>
              ) : (
                <p className="text-muted-foreground text-sm">Amatyakaraka not available.</p>
              )}
            </TabsContent>

            <TabsContent value="dara" className="space-y-4">
              {data.darakaraka ? (
                <div className="grid gap-4 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
                  <GlassCard className="space-y-4">
                    <KarakaHeader row={data.darakaraka.row} title="Darakaraka · partnership" />
                    <p className="text-muted-foreground text-xs leading-relaxed">
                      {data.darakaraka.disclaimer}
                    </p>
                    <p className="text-sm leading-relaxed">{data.darakaraka.partnerArchetype}</p>
                    <div className="grid gap-2 sm:grid-cols-2">
                      <div className="border-border/50 bg-muted/10 rounded-xl border p-3">
                        <p className="text-muted-foreground text-[10px] font-semibold tracking-[0.14em] uppercase">
                          Communication
                        </p>
                        <p className="mt-1.5 text-xs leading-relaxed">
                          {data.darakaraka.communication}
                        </p>
                      </div>
                      <div className="border-border/50 bg-muted/10 rounded-xl border p-3">
                        <p className="text-muted-foreground text-[10px] font-semibold tracking-[0.14em] uppercase">
                          Expectations
                        </p>
                        <p className="mt-1.5 text-xs leading-relaxed">
                          {data.darakaraka.expectations}
                        </p>
                      </div>
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <ThemeList
                        title="Potential strengths"
                        items={data.darakaraka.strengths}
                        tone="positive"
                      />
                      <ThemeList
                        title="Potential challenges"
                        items={data.darakaraka.challenges}
                        tone="caution"
                      />
                    </div>
                    <ThemeList
                      title="What to consciously develop"
                      items={data.darakaraka.develop}
                    />
                  </GlassCard>

                  <GlassCard className="space-y-3">
                    <div className="flex items-center gap-2">
                      <Compass className="text-gold h-4 w-4" />
                      <h2 className="font-display text-lg">Chart evidence</h2>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      <Badge variant="outline">
                        7th sign {data.darakaraka.seventhHouse.seventhSign}
                      </Badge>
                      <Badge variant="outline">
                        7th lord {data.darakaraka.seventhHouse.seventhLord}
                      </Badge>
                      {data.darakaraka.seventhHouse.dkIsSeventhLord ? (
                        <Badge variant="outline">DK is 7th lord</Badge>
                      ) : null}
                      {data.darakaraka.seventhHouse.dkInSeventh ? (
                        <Badge variant="outline">DK in 7th</Badge>
                      ) : null}
                    </div>
                    <p className="text-muted-foreground text-xs">
                      Occupants of the 7th:{" "}
                      {data.darakaraka.seventhHouse.occupants.length
                        ? data.darakaraka.seventhHouse.occupants.join(", ")
                        : "none"}
                    </p>
                    <p className="text-muted-foreground text-xs">{data.darakaraka.navamsa.note}</p>
                    <div>
                      <p className="text-muted-foreground text-[10px] font-semibold tracking-[0.14em] uppercase">
                        Jaimini aspects
                      </p>
                      <ul className="mt-1.5 space-y-1.5 text-xs leading-relaxed">
                        {data.darakaraka.aspects.map((aspect) => (
                          <li key={aspect} className="flex gap-2">
                            <Star className="text-gold mt-0.5 h-3 w-3 shrink-0" />
                            {aspect}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-auto justify-start px-0 text-xs"
                      onClick={() => setOpenCalc(openCalc === "DK" ? null : "DK")}
                    >
                      {openCalc === "DK" ? "Hide calculation" : "Show calculation"}
                    </Button>
                    {openCalc === "DK" ? (
                      <p className="text-muted-foreground border-border/50 bg-muted/10 rounded-lg border p-2.5 text-[11px] leading-relaxed">
                        Darakaraka = {data.darakaraka.row.planet} ·{" "}
                        {data.darakaraka.row.degree.formatted} · {data.darakaraka.row.sign} · house{" "}
                        {data.darakaraka.row.house} · {data.karakas.conventionLabel}
                      </p>
                    ) : null}
                    <Button asChild variant="outline" size="sm">
                      <Link href={routes.astrologyMarriageIntelligence}>
                        Open Marriage Intelligence
                      </Link>
                    </Button>
                  </GlassCard>
                </div>
              ) : (
                <p className="text-muted-foreground text-sm">Darakaraka not available.</p>
              )}
            </TabsContent>

            <TabsContent value="predictions" className="space-y-4">
              {predictions ? (
                <>
                  <p className="text-muted-foreground text-xs leading-relaxed">
                    {predictions.methodology}
                  </p>
                  {predictions.notes.length ? (
                    <p className="text-muted-foreground text-[11px] leading-relaxed">
                      {predictions.notes.join(" ")}
                    </p>
                  ) : null}
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {predictions.karakas.map((row) => (
                      <PredictionCard key={row.code} row={row} />
                    ))}
                  </div>
                  {predictions.links.length ? (
                    <GlassCard className="space-y-3">
                      <div className="flex items-start gap-3">
                        <span className="border-gold/25 bg-gold/8 text-gold grid h-9 w-9 shrink-0 place-items-center rounded-lg border">
                          <Link2 className="h-4 w-4" />
                        </span>
                        <div>
                          <h2 className="font-display text-lg">Karaka links</h2>
                          <p className="text-muted-foreground text-xs">
                            How the key karakas connect by conjunction or Jaimini rashi drishti.
                          </p>
                        </div>
                      </div>
                      <div className="grid gap-2 sm:grid-cols-2">
                        {predictions.links.map((link) => (
                          <button
                            key={`${link.fromCode}-${link.toCode}`}
                            type="button"
                            className={cn(
                              "rounded-xl border px-3 py-2.5 text-left text-sm transition-colors",
                              "border-border/60 hover:border-border",
                            )}
                          >
                            <p className="font-medium">
                              {link.fromCode} {planetSymbol(link.fromPlanet)} → {link.toCode}{" "}
                              {planetSymbol(link.toPlanet)}
                            </p>
                            <p className="mt-1 text-muted-foreground text-[11px] leading-relaxed">
                              {link.note}
                            </p>
                          </button>
                        ))}
                      </div>
                    </GlassCard>
                  ) : null}
                </>
              ) : (
                <p className="text-muted-foreground text-sm">Predictions not available.</p>
              )}
            </TabsContent>
          </Tabs>
        </>
      ) : null}

      {data ? (
        <GlassCard className="border-gold/20 space-y-2">
          <p className="text-gold/85 flex items-center gap-1.5 text-[11px] font-medium tracking-[0.16em] uppercase">
            <BookOpen className="h-3.5 w-3.5" />
            Calculated from your birth chart
          </p>
          <p className="text-muted-foreground text-xs">
            AI is not used to assign karakas or rank degrees. For prose, ask Astrology AI Guru after
            reading the calculated table.
          </p>
          <Button asChild variant="outline" size="sm">
            <Link href={routes.aiInsights}>Astrology AI Guru</Link>
          </Button>
        </GlassCard>
      ) : null}
    </div>
  );
}
