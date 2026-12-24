"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ChevronDown } from "lucide-react";

import { PageHeader, EmptyState } from "@/components/layout/page-shell";
import { GlassCard } from "@/components/ui/premium-cards";
import { Button } from "@/components/ui/button";
import { PanelSkeleton } from "@/components/ui/page-skeletons";
import { routes } from "@/lib/constants/routes";
import { useHoroscope } from "@/hooks/use-horoscope";
import { cn } from "@/lib/utils/cn";
import { isDashaCurrent } from "@/application/horoscope/dasha-engine";
import {
  buildDashaView,
  dashaLevelLabel,
  dashaProgress,
  dashaYearsBetween,
  type DashaTreePeriod,
  formatDashaDay,
} from "@/features/horoscope/dasha-view";

const DASHA_THEMES: Record<string, string> = {
  Sun: "Authority, vitality, father, government, and self-expression",
  Moon: "Emotions, mind, mother, public, and nourishment",
  Mars: "Energy, courage, siblings, property, and technical skill",
  Mercury: "Intellect, communication, business, education, and dexterity",
  Jupiter: "Wisdom, dharma, children, wealth, and spiritual growth",
  Venus: "Pleasure, partnership, arts, vehicles, and luxury",
  Saturn: "Discipline, delay, service, longevity, and karma",
  Rahu: "Ambition, foreign influence, obsession, and unconventional paths",
  Ketu: "Detachment, spirituality, sudden events, and liberation",
};

const DASHA_LEVEL_STYLE: Record<
  DashaTreePeriod["level"],
  { accent: string; dot: string; surface: string; border: string; rail: string; badge: string }
> = {
  MAHA: {
    accent: "text-gold",
    dot: "bg-gold",
    surface: "bg-gold/10",
    border: "border-gold/35",
    rail: "border-gold/40",
    badge: "bg-gold/15 text-gold",
  },
  ANTAR: {
    accent: "text-primary",
    dot: "bg-primary",
    surface: "bg-primary/10",
    border: "border-primary/25",
    rail: "border-primary/35",
    badge: "bg-primary/10 text-primary",
  },
  PRATYANTAR: {
    accent: "text-cosmic dark:text-cosmic",
    dot: "bg-cosmic",
    surface: "bg-cosmic/10",
    border: "border-cosmic/25",
    rail: "border-cosmic/30",
    badge: "bg-cosmic/10 text-cosmic dark:text-cosmic",
  },
  SUKSHMA: {
    accent: "text-emerald",
    dot: "bg-emerald",
    surface: "bg-emerald/10",
    border: "border-emerald/25",
    rail: "border-emerald/30",
    badge: "bg-emerald/10 text-emerald",
  },
};

export default function AstrologyDashaPage() {
  const { data, error, loading } = useHoroscope();
  const periods = useMemo(() => data?.dasha?.periods || [], [data?.dasha?.periods]);
  const { maha, antarsByMaha, currentMaha, currentAntar } = useMemo(
    () => buildDashaView(periods),
    [periods],
  );
  const [openPeriods, setOpenPeriods] = useState<Record<string, boolean>>({});

  const mahaProgress = currentMaha
    ? dashaProgress(currentMaha.startDate, currentMaha.endDate)
    : 0;
  const antarProgress = currentAntar
    ? dashaProgress(currentAntar.startDate, currentAntar.endDate)
    : 0;
  const currentPratyantar = currentAntar?.children.find((period) =>
    isDashaCurrent(period.startDate, period.endDate),
  );

  return (
    <div className="relative space-y-8">
      <PageHeader
        title="Dasha Journey"
        description="Follow Vimshottari timing from Mahadasha to Antardasha, Pratyantardasha, and Sookshma layers."
        actions={
          <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
            <Button asChild>
              <Link href={routes.kundli}>Open Kundli</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href={routes.astrology}>Astrology home</Link>
            </Button>
          </div>
        }
      />

      {error ? <p className="text-destructive text-sm">{error}</p> : null}
      {loading ? <PanelSkeleton lines={6} /> : null}

      {!loading && maha.length === 0 ? (
        <EmptyState
          title="No dasha yet"
          description="Generate your kundli to compute the Vimshottari dasha timeline."
          action={
            <Button asChild>
              <Link href={routes.kundli}>Generate kundli</Link>
            </Button>
          }
        />
      ) : null}

      {!loading && maha.length > 0 ? (
        <>
          <section className="border-border/60 grid gap-6 border-y py-6 sm:grid-cols-2">
            <GlassCard className="space-y-3">
              <p className="text-muted-foreground text-[11px] font-medium tracking-[0.14em] uppercase">
                Current Mahadasha
              </p>
              <p className="font-display text-3xl sm:text-4xl">
                {currentMaha?.lord || data?.dasha?.currentMaha || "—"}
              </p>
              {currentMaha ? (
                <>
                  <p className="text-muted-foreground text-sm">
                    {formatDashaDay(currentMaha.startDate)} – {formatDashaDay(currentMaha.endDate)}
                    {dashaYearsBetween(currentMaha.startDate, currentMaha.endDate) != null ? (
                      <span>
                        {" "}· {dashaYearsBetween(currentMaha.startDate, currentMaha.endDate)!.toFixed(1)} yrs
                      </span>
                    ) : null}
                  </p>
                  <ProgressBar value={mahaProgress} tone="gold" />
                  <p className="text-muted-foreground text-xs">
                    {Math.round(mahaProgress * 100)}% through this Mahadasha
                  </p>
                </>
              ) : null}
              <p className="text-muted-foreground text-xs leading-relaxed">
                {DASHA_THEMES[currentMaha?.lord || ""] || "Theme will appear when active."}
              </p>
            </GlassCard>

            <GlassCard className="space-y-3">
              <p className="text-muted-foreground text-[11px] font-medium tracking-[0.14em] uppercase">
                Current Antardasha
              </p>
              <p className="font-display text-3xl sm:text-4xl">
                {currentAntar?.lord || data?.dasha?.currentAntar || "—"}
              </p>
              {currentAntar ? (
                <>
                  <p className="text-muted-foreground text-sm">
                    {formatDashaDay(currentAntar.startDate)} – {formatDashaDay(currentAntar.endDate)}
                  </p>
                  <ProgressBar value={antarProgress} />
                  <p className="text-muted-foreground text-xs">
                    {Math.round(antarProgress * 100)}% through this Antardasha
                  </p>
                  {currentPratyantar ? (
                    <div className="border-border/60 bg-muted/30 rounded-xl border px-3 py-2">
                      <p className="text-muted-foreground text-[10px] font-semibold tracking-wider uppercase">
                        Current Pratyantardasha
                      </p>
                      <p className="mt-1 text-sm font-medium">{currentPratyantar.lord}</p>
                      <p className="text-muted-foreground mt-0.5 text-[11px]">
                        {formatDashaDay(currentPratyantar.startDate)} – {formatDashaDay(currentPratyantar.endDate)}
                      </p>
                    </div>
                  ) : null}
                </>
              ) : (
                <p className="text-muted-foreground text-sm">
                  Expand a Mahadasha below to browse its nested periods.
                </p>
              )}
              <p className="text-muted-foreground text-xs leading-relaxed">
                {DASHA_THEMES[currentAntar?.lord || ""] || "Theme will appear when active."}
              </p>
            </GlassCard>
          </section>

          <section className="space-y-3">
            <div>
              <h2 className="font-display text-2xl">Mahadasha timeline</h2>
              <p className="text-muted-foreground mt-1 text-sm">
                Open any layer to move from Mahadasha into Antardasha, Pratyantardasha, and Sookshma.
              </p>
            </div>

            <div className="divide-border/60 border-border/60 divide-y rounded-2xl border">
              {maha.map((period, index) => {
                const key = `${period.lord}::${period.startDate}`;
                const node: DashaTreePeriod = {
                  key,
                  lord: period.lord,
                  level: "MAHA",
                  startDate: new Date(period.startDate),
                  endDate: new Date(period.endDate),
                  parentLord: null,
                  children: antarsByMaha.get(key) || [],
                };
                return (
                  <DashaTreeNode
                    key={`${period.lord}-${index}`}
                    node={node}
                    depth={0}
                    openPeriods={openPeriods}
                    onToggle={(nodeKey, open) =>
                      setOpenPeriods((current) => ({ ...current, [nodeKey]: open }))
                    }
                  />
                );
              })}
            </div>
          </section>
        </>
      ) : null}
    </div>
  );
}

function ProgressBar({ value, tone = "primary" }: { value: number; tone?: "gold" | "primary" }) {
  return (
    <div className="bg-muted h-2 overflow-hidden rounded-full">
      <div
        className={cn(
          "h-full rounded-full transition-[width] duration-500",
          tone === "gold" ? "bg-gold" : "bg-primary",
        )}
        style={{ width: `${Math.round(value * 100)}%` }}
      />
    </div>
  );
}

function hasCurrentDescendant(node: DashaTreePeriod): boolean {
  return (
    isDashaCurrent(node.startDate, node.endDate) || node.children.some(hasCurrentDescendant)
  );
}

function compactDashaLevelLabel(level: DashaTreePeriod["level"]) {
  if (level === "ANTAR") return "Antar";
  if (level === "PRATYANTAR") return "Pratyantar";
  if (level === "SUKSHMA") return "Sookshma";
  return "Mahadasha";
}

function DashaTreeNode({
  node,
  depth,
  openPeriods,
  onToggle,
}: {
  node: DashaTreePeriod;
  depth: number;
  openPeriods: Record<string, boolean>;
  onToggle: (key: string, open: boolean) => void;
}) {
  const active = isDashaCurrent(node.startDate, node.endDate);
  const hasChildren = node.children.length > 0;
  const defaultOpen = hasChildren && depth < 3 && hasCurrentDescendant(node);
  const open = hasChildren && (openPeriods[node.key] ?? defaultOpen);
  const years = dashaYearsBetween(node.startDate, node.endDate);
  const levelStyle = DASHA_LEVEL_STYLE[node.level];
  const nested = depth > 0;

  return (
    <div className={cn(active && levelStyle.surface, depth === 0 && "rounded-none")}>
      <button
        type="button"
        disabled={!hasChildren}
        className={cn(
          "flex w-full items-start justify-between gap-3 text-left transition-colors",
          depth === 0
            ? "hover:bg-muted/40 px-4 py-3.5 sm:px-5"
            : cn(
                "border bg-card/45 hover:bg-muted/40 rounded-lg px-2.5 py-1.5",
                levelStyle.border,
              ),
          !hasChildren && "cursor-default",
        )}
        onClick={() => {
          if (hasChildren) onToggle(node.key, !open);
        }}
        aria-expanded={hasChildren ? open : undefined}
      >
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className={cn("h-2 w-2 shrink-0 rounded-full", levelStyle.dot)} />
            <p className={cn(
              "font-medium leading-tight",
              depth === 0 ? "font-display text-lg" : depth === 1 ? "text-xs" : "text-[11px]",
            )}>
              {node.lord}
            </p>
            <span className={cn("rounded-full px-1.5 py-0.5 text-[8px] font-semibold tracking-wide uppercase", levelStyle.badge)}>
              {nested ? compactDashaLevelLabel(node.level) : dashaLevelLabel(node.level)}
            </span>
            {active ? (
              <span className="bg-gold/20 text-foreground rounded-full px-1.5 py-0.5 text-[8px] font-semibold tracking-wide uppercase">
                Now
              </span>
            ) : null}
          </div>
          <p className="text-muted-foreground mt-0.5 text-[10px] sm:text-[11px]">
            {formatDashaDay(node.startDate)} – {formatDashaDay(node.endDate)}
            {years != null ? ` · ${years.toFixed(2)} years` : ""}
          </p>
          <p className={cn("text-muted-foreground mt-0.5 line-clamp-1 text-[10px] leading-relaxed sm:text-[11px]", nested && "hidden")}>
            {DASHA_THEMES[node.lord] || "Traditional themes apply."}
          </p>
        </div>
        {hasChildren ? (
          <ChevronDown
            className={cn(
              cn(levelStyle.accent, "mt-0.5 h-3.5 w-3.5 shrink-0 transition-transform duration-200"),
              open && "rotate-180",
            )}
            aria-hidden
          />
        ) : null}
      </button>

      {open ? (
        <div className={cn("border-border/50 border-t", depth === 0 ? "px-4 pb-3 sm:px-5" : "ml-3 mr-1 pb-1.5")}>
          <div className={cn("mt-1.5 space-y-1 border-l-2 pl-1.5", levelStyle.rail)}>
            {node.children.map((child) => (
              <DashaTreeNode
                key={child.key}
                node={child}
                depth={depth + 1}
                openPeriods={openPeriods}
                onToggle={onToggle}
              />
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}
