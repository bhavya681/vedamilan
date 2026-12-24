"use client";

import Link from "next/link";

import { PageHeader, EmptyState } from "@/components/layout/page-shell";
import { GlassCard } from "@/components/ui/premium-cards";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ContentReveal, PanelSkeleton } from "@/components/ui/page-skeletons";
import {
  resolveNakshatraName,
  vimshottariLordOf,
} from "@/application/horoscope/nakshatra-catalog";
import { NakshatraGlyph } from "@/features/horoscope/components/nakshatra-glyph";
import { PlanetFieldStrip } from "@/features/horoscope/components/planet-field-strip";
import { PlanetGlyphIcon } from "@/features/horoscope/components/planet-symbols";
import { routes } from "@/lib/constants/routes";
import { useHoroscope } from "@/hooks/use-horoscope";

export default function PlanetsPage() {
  const { data, error, loading } = useHoroscope();
  const planets = data?.horoscope?.planets || [];

  return (
    <div className="relative space-y-6">
      <PageHeader
        eyebrow="KUNDLIV"
        title="Planet Details"
        description="Positions, dignity, and themes from your calculated birth chart"
        actions={
          <div className="flex flex-wrap gap-2">
            <Button asChild variant="secondary">
              <Link href={routes.kundli}>Back to kundli</Link>
            </Button>
          </div>
        }
      />
      {error ? <p className="text-destructive text-sm">{error}</p> : null}
      {loading ? <PanelSkeleton lines={6} /> : null}
      {!loading && planets.length === 0 ? (
        <EmptyState
          title="No chart yet"
          description="Generate your kundli to view planet positions."
          action={
            <Button asChild>
              <Link href={routes.kundli}>Open kundli</Link>
            </Button>
          }
        />
      ) : !loading ? (
        <ContentReveal className="space-y-4">
          <PlanetFieldStrip planets={planets} />
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {planets.map((p) => {
              const nakshatra = resolveNakshatraName(p.nakshatra);

              return (
                <GlassCard key={p.planet}>
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="font-display flex min-w-0 items-center gap-1.5 text-xl">
                      <span className="truncate">{p.planet}</span>
                      <PlanetGlyphIcon planet={p.planet} className="text-gold" />
                    </h2>
                    <Badge>{p.sign}</Badge>
                  </div>
                  <p className="text-muted-foreground mt-2 flex items-center gap-1.5 text-sm">
                    <NakshatraGlyph name={nakshatra} className="text-gold h-5 w-5" />
                    <span className="truncate">{nakshatra}</span>
                    <span className="text-muted-foreground shrink-0 text-xs">
                      · Lord {vimshottariLordOf(nakshatra)}
                    </span>
                    <span className="shrink-0">
                      {p.nakshatraPada ? `P${p.nakshatraPada}` : ""}
                    </span>
                    {p.isRetrograde ? <span className="shrink-0">· R</span> : null}
                  </p>
                  <p className="text-muted-foreground mt-1 text-xs">House {p.house}</p>
                  {p.dignity ? <p className="text-ai mt-2 text-xs">{p.dignity}</p> : null}
                </GlassCard>
              );
            })}
          </div>
        </ContentReveal>
      ) : null}
    </div>
  );
}
