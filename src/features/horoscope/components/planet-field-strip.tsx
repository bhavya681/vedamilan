import {
  resolveNakshatraName,
  vimshottariLordOf,
} from "@/application/horoscope/nakshatra-catalog";
import { cn } from "@/lib/utils/cn";

import { NakshatraGlyph } from "./nakshatra-glyph";
import { PlanetGlyphIcon } from "./planet-symbols";

type PlanetField = {
  planet: string;
  nakshatra?: string | null;
};

/** A compact visual summary pairing every graha with its birth Nakshatra. */
export function PlanetFieldStrip({
  planets,
  selectedPlanet,
  className,
}: {
  planets: PlanetField[];
  selectedPlanet?: string | null;
  className?: string;
}) {
  const visiblePlanets = planets.slice(0, 9);

  if (visiblePlanets.length === 0) return null;

  return (
    <div className={cn("border-border/60 bg-background/35 overflow-hidden rounded-2xl border", className)}>
       <div className="flex items-center justify-between gap-3 px-4 pt-4 sm:px-5">
       <div className="min-w-0">
          <p className="text-gold text-[10px] font-semibold tracking-[0.18em] uppercase">
            Graha & Nakshatra
          </p>
          <p className="text-muted-foreground mt-1 text-xs">
            Each planet paired with its birth star
          </p>
        </div>
        <span className="text-muted-foreground shrink-0 text-[10px] tabular-nums">
          {visiblePlanets.length} grahas
        </span>
      </div>

      <div className="grid grid-cols-1 gap-2 px-3 pb-3 pt-3 sm:grid-cols-3 sm:px-4 lg:grid-cols-5">
        {visiblePlanets.map((item) => {
          const nakshatra = item.nakshatra ? resolveNakshatraName(item.nakshatra) : null;
          const active = selectedPlanet === item.planet;

          return (
            <div
              key={item.planet}
              className={cn(
                "border-border/50 bg-background/30 flex min-w-0 items-center gap-2 rounded-xl border px-2.5 py-2",
                active && "border-gold/45 bg-gold/10",
              )}
            >
              <span className={cn("text-gold/80", active && "text-gold")}>
                <PlanetGlyphIcon planet={item.planet} />
              </span>
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold">{item.planet}</p>
                {nakshatra ? (
                  <p className="text-muted-foreground mt-0.5 flex min-w-0 items-center gap-1 text-[10px]">
                    <NakshatraGlyph name={nakshatra} className="text-gold h-3.5 w-3.5" />
                    <span className="truncate">{nakshatra}</span>
                    <span className="shrink-0">· {vimshottariLordOf(nakshatra)}</span>
                  </p>
                ) : null}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
