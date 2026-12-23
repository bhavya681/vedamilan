"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  Activity,
  BookOpen,
  Briefcase,
  CircleHelp,
  Coins,
  Flame,
  GraduationCap,
  Heart,
  Plane,
  Star,
  type LucideIcon,
  Users,
} from "lucide-react";

import { PageHeader, EmptyState } from "@/components/layout/page-shell";
import { GlassCard } from "@/components/ui/premium-cards";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { DashaPeriodBadges } from "@/features/horoscope/components/dasha-period-display";
import { planetSymbol } from "@/features/horoscope/components/planet-symbols";
import { PanelSkeleton } from "@/components/ui/page-skeletons";
import { routes } from "@/lib/constants/routes";
import { cn } from "@/lib/utils/cn";

type Pattern = {
  id: string;
  kind: string;
  planets: string[];
  signs: string[];
  houses: number[];
  evidence: string;
};

type Theme = {
  theme: string;
  title: string;
  patterns: Pattern[];
  planets: string[];
  why: string;
  manifestation: string;
  activation: { status: "activated" | "not-activated" | "unknown"; reason: string };
};

type SaturnCareer = {
  house: number;
  sign: string;
  signLord: string;
  degree: string;
  houseTheme: string;
  workEnvironment: string;
  careers: string[];
  planetModifier: string | null;
  nextSteps: string[];
  calculation: string[];
};

type NakshatraPrediction = {
  name: string;
  index: number;
  nadi: string;
  lord: string;
  lordYears: number;
  pada: number;
  padaSign: string;
  padaPurushartha: string;
  degree: string;
  personality: string[];
  mindset: string;
  career: string[];
  workEnvironment: string;
  relationship: string[];
  marriage: string[];
  wealth: string[];
  spirituality: string[];
  health: string[];
  ancestors: string[];
  compatibility: string[];
  deshKaalPatra: string[];
  calculation: string[];
};

type NakshatraPredictions = {
  available: boolean;
  method: string;
  birthNakshatra: NakshatraPrediction | null;
  moonNakshatra: NakshatraPrediction | null;
  compatibility: {
    sampat: NakshatraPrediction | null;
    atimitra: NakshatraPrediction | null;
    note: string;
  };
  notes: string[];
};

type BnnAdvanced = {
  question: string;
  methodology: string;
  jupiterReference: { sign: string | null; signId: number | null };
  signGroups: Array<{ label: string; signs: string[]; planets: string[] }>;
  degreeSequence: Array<{
    planet: string;
    sign: string;
    degreeInSign: number;
    isRetrograde: boolean;
    order: number;
  }>;
  retrogradeInfluences: Array<{
    planet: string;
    actualSign: string;
    previousSign: string;
    included: boolean;
    explanation: string;
  }>;
  hits: Array<{
    id: string;
    title: string;
    planets: string[];
    relationship: string;
    technicalExplanation: string;
    supportiveExpression: string;
    challengingExpression: string;
    timingIndicators: string[];
    confidence: string;
    limitation: string;
  }>;
  transitActivations: Array<{
    hitId: string;
    transitPlanet: string;
    natalPlanet: string;
    transitSign: string;
    explanation: string;
  }>;
  limitations: string[];
};

type BnnLab = {
  methodology: string;
  lagnaSign: string;
  patterns: Pattern[];
  themes: Theme[];
  strongest: string[];
  dasha: { currentMaha: string | null; currentAntar: string | null };
  transitNote: string | null;
  emptyNote: string | null;
  saturnCareer: {
    available: boolean;
    saturn: SaturnCareer | null;
    method: string;
    notes: string[];
  };
  nakshatraPredictions: NakshatraPredictions;
  advanced: BnnAdvanced;
};

const THEME_ICON: Record<string, LucideIcon> = {
  career: Briefcase,
  relationships: Heart,
  wealth: Coins,
  family: Users,
  health: Activity,
  learning: GraduationCap,
  travel: Plane,
  spirituality: Flame,
};

const STATUS_LABEL: Record<Theme["activation"]["status"], string> = {
  activated: "Active now",
  "not-activated": "Latent",
  unknown: "Activation unknown",
};

function statusTone(status: Theme["activation"]["status"]) {
  if (status === "activated") return "border-emerald-500/40 bg-emerald-500/10";
  if (status === "not-activated") return "border-border/60 bg-muted/20";
  return "border-amber-500/40 bg-amber-500/10";
}

function relationshipLabel(relationship: string): string {
  if (relationship === "same_sign") return "Same-sign link";
  if (relationship === "trinal") return "Trinal sign link";
  if (relationship === "degree_sequence") return "Degree-sequence link";
  return relationship;
}

function ThemeCard({
  theme,
  open,
  onToggle,
}: {
  theme: Theme;
  open: boolean;
  onToggle: () => void;
}) {
  const Icon = THEME_ICON[theme.theme] ?? CircleHelp;
  const active = theme.activation.status === "activated";

  return (
    <GlassCard
      className={cn(
        "flex min-w-0 flex-col gap-3",
        active && "border-emerald-500/30",
        !active && "bg-muted/10",
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-3">
          <span
            className={cn(
              "grid h-10 w-10 shrink-0 place-items-center rounded-xl border",
              active
                ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-300"
                : "border-border/60 bg-muted/30 text-muted-foreground",
            )}
          >
            <Icon className="h-4 w-4" />
          </span>
          <div className="min-w-0">
            <h3 className="font-display text-lg leading-tight">{theme.title}</h3>
            <p className="text-muted-foreground mt-0.5 text-[11px]">
              {theme.patterns.length} pattern{theme.patterns.length === 1 ? "" : "s"} matched
            </p>
          </div>
        </div>
        <Badge
          variant="outline"
          className={cn(
            "shrink-0 text-[9px] tracking-wide uppercase",
            statusTone(theme.activation.status),
          )}
        >
          {STATUS_LABEL[theme.activation.status]}
        </Badge>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {theme.planets.map((planet) => (
          <span
            key={planet}
            className="border-border/60 bg-background/60 inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px]"
          >
            <span className="text-gold text-sm leading-none" aria-hidden>
              {planetSymbol(planet)}
            </span>
            {planet}
          </span>
        ))}
      </div>

      <p className="text-muted-foreground text-xs leading-relaxed">{theme.manifestation}</p>
      <p
        className={cn(
          "rounded-lg border px-2.5 py-2 text-[11px] leading-relaxed",
          active
            ? "border-emerald-500/20 bg-emerald-500/5"
            : "border-border/50 bg-background/40 text-muted-foreground",
        )}
      >
        {theme.activation.reason}
      </p>

      <Button
        variant="ghost"
        size="sm"
        className="h-auto justify-start px-0 text-xs"
        onClick={onToggle}
      >
        {open ? "Hide nadi evidence" : "Show nadi evidence"}
      </Button>
      {open ? (
        <ul className="text-muted-foreground space-y-1.5 text-[11px]">
          {theme.patterns.map((pattern) => (
            <li key={pattern.id} className="border-border/40 border-l-2 pl-2.5 leading-relaxed">
              <span className="text-foreground font-medium capitalize">{pattern.kind}</span> ·{" "}
              {pattern.evidence}
            </li>
          ))}
        </ul>
      ) : null}
    </GlassCard>
  );
}

function ThemeListBnn({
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

function SaturnCareerCard({ saturn }: { saturn: SaturnCareer }) {
  return (
    <GlassCard className="space-y-3">
      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 items-start gap-3">
          <span className="border-gold/25 bg-gold/8 text-gold grid h-10 w-10 shrink-0 place-items-center rounded-xl border text-lg">
            <Briefcase className="h-5 w-5" />
          </span>
          <div className="min-w-0">
            <h3 className="font-display text-lg leading-tight">Saturn Career — karma &amp; destiny in work</h3>
            <p className="text-muted-foreground text-xs">
              {saturn.sign} · H{saturn.house} · {saturn.degree} · lord {saturn.signLord}
            </p>
          </div>
        </div>
        <Badge variant="outline">BNN</Badge>
      </div>

      <p className="text-muted-foreground text-xs leading-relaxed">
        {saturn.houseTheme}
      </p>
      <p className="text-sm leading-relaxed">{saturn.workEnvironment}</p>

      <div className="grid gap-2 sm:grid-cols-2">
        <ThemeListBnn title="Career indications" items={saturn.careers} />
      </div>

      {saturn.planetModifier ? (
        <p className="border-gold/20 bg-gold/[0.04] rounded-xl border p-3 text-xs leading-relaxed text-gold/90">
          {saturn.planetModifier}
        </p>
      ) : null}

      <ThemeListBnn title="Next steps" items={saturn.nextSteps} />

      <details className="border-border/50 bg-muted/10 rounded-lg border p-2 text-[11px]">
        <summary className="cursor-pointer underline decoration-gold/40">
          Show calculation
        </summary>
        <ul className="mt-2 text-muted-foreground list-disc space-y-0.5 pl-4">
          {saturn.calculation.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      </details>
    </GlassCard>
  );
}

function NakshatraCard({ nak }: { nak: NakshatraPrediction }) {
  return (
    <GlassCard className="space-y-3">
      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 items-start gap-3">
          <span className="border-gold/25 bg-gold/8 text-gold grid h-10 w-10 shrink-0 place-items-center rounded-xl border text-lg">
            <Star className="h-5 w-5" />
          </span>
          <div className="min-w-0">
            <h3 className="font-display text-lg leading-tight">
              {nak.name} — birth nakshatra
            </h3>
            <p className="text-muted-foreground text-xs">
              {nak.padaSign} · pada {nak.pada} · {nak.degree} · lord {nak.lord} ({nak.nadi})
            </p>
          </div>
        </div>
        <Badge variant="outline">Nakshatra</Badge>
      </div>

      <p className="text-muted-foreground text-xs leading-relaxed">{nak.mindset}</p>
      <p className="text-sm leading-relaxed">{nak.personality.join(" ")}</p>

      <div className="grid gap-2 sm:grid-cols-2">
        <ThemeListBnn title="Career inclinations" items={nak.career} />
        <ThemeListBnn title="Relationship" items={nak.relationship} />
        <ThemeListBnn title="Marriage" items={nak.marriage} tone="caution" />
        <ThemeListBnn title="Wealth" items={nak.wealth} tone="positive" />
        <ThemeListBnn title="Spirituality" items={nak.spirituality} />
        <ThemeListBnn title="Health" items={nak.health} tone="caution" />
        <ThemeListBnn title="Ancestors" items={nak.ancestors} />
        <ThemeListBnn title="Desh, Kaal, Patra" items={nak.deshKaalPatra} />
        <ThemeListBnn title="Compatibility (Sampat/Atimitra)" items={nak.compatibility} />
      </div>

      <details className="border-border/50 bg-muted/10 rounded-lg border p-2 text-[11px]">
        <summary className="cursor-pointer underline decoration-gold/40">
          Show calculation
        </summary>
        <ul className="mt-2 text-muted-foreground list-disc space-y-0.5 pl-4">
          {nak.calculation.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      </details>
    </GlassCard>
  );
}

export default function AstrologyBnnPage() {
  const [question, setQuestion] = useState("general");
  const [data, setData] = useState<BnnLab | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [openWhy, setOpenWhy] = useState<string | null>(null);
  const [showAllThemes, setShowAllThemes] = useState(false);

  useEffect(() => {
    setLoading(true);
    void fetch(`/api/astrology/bnn?question=${question}`)
      .then((r) => r.json())
      .then((json) => {
        if (!json.success) {
          setError(json.error?.message || "Unable to load BNN analysis");
          return;
        }
        setData(json.data);
      })
      .catch(() => setError("Unable to load BNN analysis"))
      .finally(() => setLoading(false));
  }, [question]);

  const activeThemes = data?.themes.filter((t) => t.activation.status === "activated") ?? [];
  const latentThemes = data?.themes.filter((t) => t.activation.status !== "activated") ?? [];
  const visibleThemes = showAllThemes
    ? [...activeThemes, ...latentThemes]
    : [...activeThemes, ...latentThemes].slice(0, 3);

  return (
    <div className="relative min-w-0 space-y-5 sm:space-y-6">
      <PageHeader
        eyebrow="BNN · Nadi pattern analysis"
        title="Bhrigu Nandi Nadi"
        description="Discover important life themes through planetary relationships in your birth chart."
        actions={
          <div className="flex flex-wrap gap-2">
            <Button asChild variant="secondary">
              <Link href={routes.astrologyJaimini}>Jaimini</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href={routes.astrologyDasha}>Dashas</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href={routes.astrologyGochar}>Gochar</Link>
            </Button>
          </div>
        }
      />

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

      {data ? (
        <div className="space-y-5">
          <div className="hidden grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <GlassCard className="space-y-1">
              <p className="text-muted-foreground text-[10px] font-semibold tracking-[0.14em] uppercase">
                Chart lagna
              </p>
              <p className="font-display text-2xl">{data.lagnaSign}</p>
              <p className="text-muted-foreground text-[11px]">D1 basis · whole-sign houses</p>
            </GlassCard>
            <GlassCard className="space-y-1">
              <p className="text-muted-foreground text-[10px] font-semibold tracking-[0.14em] uppercase">
                Strongest theme
              </p>
              <p className="font-display text-2xl">
                {data.strongest.length ? data.strongest.join(" · ") : "None matched"}
              </p>
              <p className="text-muted-foreground text-[11px]">From matched Nadi patterns</p>
            </GlassCard>
            <GlassCard className="space-y-1">
              <p className="text-muted-foreground text-[10px] font-semibold tracking-[0.14em] uppercase">
                Patterns found
              </p>
              <p className="font-display text-2xl">{data.patterns.length}</p>
              <p className="text-muted-foreground text-[11px]">No pattern, no interpretation</p>
            </GlassCard>
            <GlassCard className="space-y-1">
              <p className="text-muted-foreground text-[10px] font-semibold tracking-[0.14em] uppercase">
                Vimshottari period
              </p>
              {data.dasha.currentMaha || data.dasha.currentAntar ? (
                <DashaPeriodBadges maha={data.dasha.currentMaha} antar={data.dasha.currentAntar} />
              ) : (
                <p className="font-display text-2xl">—</p>
              )}
              <p className="text-muted-foreground text-[11px]">Activates matching themes</p>
            </GlassCard>
          </div>

          {data.transitNote ? (
            <p className="text-muted-foreground border-border/50 bg-muted/10 rounded-lg border px-3 py-2 text-xs">
              {data.transitNote}
            </p>
          ) : null}

          {data.emptyNote ? (
            <GlassCard className="border-gold/25 bg-gold/[0.04] text-sm">
              {data.emptyNote}
            </GlassCard>
          ) : null}

          <GlassCard className="border-gold/25 bg-gold/[0.035] space-y-3">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-gold/85 text-[10px] font-semibold tracking-[0.14em] uppercase">
                  Reading summary
                </p>
                <h2 className="font-display mt-1 text-xl">
                  {data.advanced.hits.length
                    ? `${data.advanced.hits.length} complete ${data.advanced.question} combination${data.advanced.hits.length === 1 ? "" : "s"} found`
                    : `No complete ${data.advanced.question} combination found`}
                </h2>
              </div>
              <Badge variant="outline">Natal evidence first</Badge>
            </div>
            <p className="text-muted-foreground text-sm leading-relaxed">
              {data.advanced.hits.length
                ? "These are complete rule matches in the stored natal chart. Read the supportive expression together with the caution and timing context below."
                : "The selected focus has no complete documented rule match. The engine does not turn partial planets or isolated transits into a confirmed combination."}
            </p>
            <div className="flex flex-wrap gap-2 text-[11px]">
              <Badge variant="outline">{activeThemes.length} active theme{activeThemes.length === 1 ? "" : "s"}</Badge>
              <Badge variant="outline">{latentThemes.length} background theme{latentThemes.length === 1 ? "" : "s"}</Badge>
              <Badge variant="outline">{data.advanced.transitActivations.length} transit review signal{data.advanced.transitActivations.length === 1 ? "" : "s"}</Badge>
              {data.dasha.currentMaha ? <Badge variant="outline">Dasha: {data.dasha.currentMaha}{data.dasha.currentAntar ? ` / ${data.dasha.currentAntar}` : ""}</Badge> : null}
            </div>
          </GlassCard>

          <GlassCard className="space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <h2 className="font-display text-xl">Advanced BNN synthesis</h2>
                <p className="text-muted-foreground mt-1 text-xs leading-relaxed">
                  Jupiter-reference sign groups, degree order, retrograde context and a focused
                  question filter. These are interpretive indicators and remain subordinate to
                  dasha, transit and real-life context.
                </p>
                <p className="text-muted-foreground mt-2 text-[11px]">
                  D1 Lagna: {data.lagnaSign} · Jupiter reference: {data.advanced.jupiterReference.sign ?? "unavailable"} · Strongest themes: {data.strongest.length ? data.strongest.join(", ") : "none matched"}
                </p>
              </div>
              <label className="text-muted-foreground flex items-center gap-2 text-xs">
                Focus
                <select
                  value={question}
                  onChange={(event) => setQuestion(event.target.value)}
                  className="border-border bg-background text-foreground rounded-lg border px-2.5 py-2 text-xs"
                >
                  {[
                    ["general", "General"],
                    ["career", "Career"],
                    ["business", "Business"],
                    ["wealth", "Wealth"],
                    ["marriage", "Marriage"],
                    ["property", "Property"],
                    ["education", "Education"],
                    ["spirituality", "Spirituality"],
                    ["family", "Family"],
                  ].map(([value, label]) => (
                    <option key={value} value={value}>{label}</option>
                  ))}
                </select>
              </label>
            </div>

            <div className="hidden grid gap-3 sm:grid-cols-3">
              <div className="border-border/50 bg-muted/10 rounded-xl border p-3">
                <p className="text-muted-foreground text-[10px] font-semibold tracking-[0.14em] uppercase">Jupiter reference</p>
                <p className="font-display mt-1 text-xl">{data.advanced.jupiterReference.sign ?? "Unavailable"}</p>
                <p className="text-muted-foreground mt-1 text-[11px]">1–5–9, 3–7–11, 2–6–10 and 4–8–12 groups</p>
              </div>
              <div className="border-border/50 bg-muted/10 rounded-xl border p-3">
                <p className="text-muted-foreground text-[10px] font-semibold tracking-[0.14em] uppercase">Advanced combinations</p>
                <p className="font-display mt-1 text-xl">{data.advanced.hits.length}</p>
                <p className="text-muted-foreground mt-1 text-[11px]">Filtered for {data.advanced.question}</p>
              </div>
              <div className="border-border/50 bg-muted/10 rounded-xl border p-3">
                <p className="text-muted-foreground text-[10px] font-semibold tracking-[0.14em] uppercase">Transit review windows</p>
                <p className="font-display mt-1 text-xl">{data.advanced.transitActivations.length}</p>
                <p className="text-muted-foreground mt-1 text-[11px]">Activation is a review signal, not a promise</p>
              </div>
            </div>

            <details className="border-border/50 bg-muted/10 rounded-xl border p-3">
              <summary className="cursor-pointer text-sm font-medium">Show technical evidence</summary>
              <div className="mt-3 space-y-3">
            <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
              <div className="border-border/50 bg-muted/10 rounded-xl border p-3">
                <p className="text-muted-foreground text-[10px] font-semibold tracking-[0.14em] uppercase">Degree sequence</p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {data.advanced.degreeSequence.length ? data.advanced.degreeSequence.map((row) => (
                    <Badge key={`${row.planet}-${row.order}`} variant="outline">
                      {row.order}. {row.planet} {row.degreeInSign.toFixed(1)}° {row.isRetrograde ? "R" : ""}
                    </Badge>
                  )) : <span className="text-muted-foreground text-xs">Exact longitude unavailable.</span>}
                </div>
              </div>
              <div className="border-border/50 bg-muted/10 rounded-xl border p-3">
                <p className="text-muted-foreground text-[10px] font-semibold tracking-[0.14em] uppercase">Retrograde context</p>
                <ul className="mt-2 space-y-1.5 text-xs leading-relaxed">
                  {data.advanced.retrogradeInfluences.length ? data.advanced.retrogradeInfluences.map((row) => (
                    <li key={row.planet}>{row.explanation}</li>
                  )) : <li className="text-muted-foreground">No retrograde planets recorded.</li>}
                </ul>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {data.advanced.signGroups.map((group) => (
                <div key={group.label} className="border-border/50 bg-muted/10 rounded-xl border p-3">
                  <p className="text-muted-foreground text-[10px] font-semibold tracking-[0.14em] uppercase">Jupiter {group.label}</p>
                  <p className="mt-1 text-xs">{group.signs.join(" · ") || "Unavailable"}</p>
                  <p className="text-muted-foreground mt-1 text-[11px]">{group.planets.length ? group.planets.join(", ") : "No natal planets"}</p>
                </div>
              ))}
            </div>
              </div>
            </details>

            {data.advanced.hits.length ? (
              <div className="grid gap-3 md:grid-cols-2">
                {data.advanced.hits.map((hit) => (
                  <div key={hit.id} className="border-border/50 bg-muted/10 rounded-xl border p-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-medium text-sm">{hit.title}</h3>
                        <p className="text-muted-foreground mt-1 text-[11px]">{hit.planets.join(" + ")} · {hit.relationship}</p>
                      </div>
                      <div className="flex shrink-0 flex-col items-end gap-1">
                        <Badge variant="outline">Complete natal rule</Badge>
                        <Badge variant="outline">{hit.confidence}</Badge>
                      </div>
                    </div>
                    <p className="text-muted-foreground text-[11px]">{relationshipLabel(hit.relationship)} · {hit.planets.length} required planets present</p>
                    <p className="mt-2 text-xs leading-relaxed">{hit.supportiveExpression}</p>
                    <p className="text-muted-foreground mt-2 text-[11px] leading-relaxed">Evidence: {hit.technicalExplanation}</p>
                    <p className="text-muted-foreground mt-2 text-xs leading-relaxed">Caution: {hit.challengingExpression}</p>
                    <p className="text-muted-foreground mt-2 text-[11px] leading-relaxed">{hit.timingIndicators.join(" ")}</p>
                  </div>
                ))}
              </div>
            ) : <p className="text-muted-foreground text-xs">No complete advanced combination matched this focus. Nothing has been inferred from partial evidence.</p>}

            {data.advanced.transitActivations.length ? (
              <div className="border-border/50 bg-muted/10 rounded-xl border p-3">
                <p className="text-muted-foreground text-[10px] font-semibold tracking-[0.14em] uppercase">Transit activations</p>
                <ul className="mt-2 space-y-1.5 text-xs leading-relaxed">
                  {data.advanced.transitActivations.slice(0, 6).map((activation, index) => (
                    <li key={`${activation.hitId}-${activation.transitPlanet}-${activation.natalPlanet}-${index}`}>
                      {activation.explanation}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            <p className="text-muted-foreground border-border/50 border-t pt-3 text-[11px] leading-relaxed">
              {data.advanced.methodology} {data.advanced.limitations.join(" ")}
            </p>
          </GlassCard>

          {visibleThemes.length ? (
            <section className="space-y-3">
              <div className="flex flex-wrap items-end justify-between gap-2">
                <div>
                  <h2 className="font-display text-xl">Your strongest Nadi themes</h2>
                  <p className="text-muted-foreground text-xs">
                    Active themes are shown first; background patterns remain temperament, not a pending event.
                  </p>
                </div>
                <Badge variant="outline">{activeThemes.length} active · {latentThemes.length} background</Badge>
              </div>
              <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                {visibleThemes.map((theme) => (
                  <ThemeCard
                    key={theme.theme}
                    theme={theme}
                    open={openWhy === theme.theme}
                    onToggle={() => setOpenWhy(openWhy === theme.theme ? null : theme.theme)}
                  />
                ))}
              </div>
              {activeThemes.length + latentThemes.length > visibleThemes.length ? (
                <Button variant="outline" size="sm" onClick={() => setShowAllThemes(true)}>
                  Show all themes
                </Button>
              ) : null}
            </section>
          ) : null}

          {data.saturnCareer.available && data.saturnCareer.saturn ? (
            <section className="space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h2 className="font-display text-xl">Saturn Career (BNN)</h2>
                  <p className="text-muted-foreground text-xs">
                    Combine the house Saturn occupies with its sign and sign lord — then factor in
                    connected planets.
                  </p>
                </div>
              </div>
              <SaturnCareerCard saturn={data.saturnCareer.saturn} />
            </section>
          ) : null}

          {data.nakshatraPredictions.available && data.nakshatraPredictions.birthNakshatra ? (
            <section className="space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h2 className="font-display text-xl">Nakshatra Predictions</h2>
                  <p className="text-muted-foreground text-xs">
                    Birth nakshatra sets the tonal backdrop; pada maps to the D9 sign and
                    purushartha. Read with Desh, Kaal, Patra.
                  </p>
                </div>
              </div>
              <div className="grid gap-3 md:grid-cols-2">
                <NakshatraCard nak={data.nakshatraPredictions.birthNakshatra} />
                {data.nakshatraPredictions.moonNakshatra && (
                  <NakshatraCard nak={data.nakshatraPredictions.moonNakshatra} />
                )}
              </div>
              {data.nakshatraPredictions.compatibility.note && (
                <p className="text-muted-foreground text-xs leading-relaxed">
                  {data.nakshatraPredictions.compatibility.note}
                </p>
              )}
              {data.nakshatraPredictions.notes.length ? (
                <p className="text-muted-foreground text-[11px] leading-relaxed">
                  {data.nakshatraPredictions.notes.join(" ")}
                </p>
              ) : null}
            </section>
          ) : null}

          <GlassCard className="space-y-3">
            <div className="flex items-start gap-3">
              <span className="bg-gold/10 text-gold border-gold/25 grid h-10 w-10 shrink-0 place-items-center rounded-xl border">
                <BookOpen className="h-4 w-4" />
              </span>
              <div>
                <h2 className="font-display text-lg">Method & limits</h2>
                <p className="text-muted-foreground text-xs leading-relaxed">{data.methodology}</p>
              </div>
            </div>
            <p className="text-muted-foreground text-xs leading-relaxed">
              Activation uses the stored Vimshottari Maha/Antar and current Jupiter/Saturn gochar
              against natal BNN patterns. This page never creates a second prediction engine and
              never states that an event will occur on a date.
            </p>
            <div className="flex flex-wrap gap-2">
              <Button asChild variant="outline" size="sm">
                <Link href={routes.astrologyGochar}>Open Gochar</Link>
              </Button>
              <Button asChild variant="outline" size="sm">
                <Link href={routes.calendar}>Open Calendar</Link>
              </Button>
            </div>
          </GlassCard>
        </div>
      ) : null}
    </div>
  );
}
