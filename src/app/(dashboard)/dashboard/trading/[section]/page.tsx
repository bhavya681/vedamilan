"use client";

import Link from "next/link";
import { useAppPathname } from "@/components/i18n/locale-navigation";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  BookOpen,
  Calculator,
  CalendarDays,
  Database,
  ShieldAlert,
} from "lucide-react";

import { useWorkspaceMode } from "@/components/providers/workspace-mode-provider";
import { PageHeader } from "@/components/layout/page-shell";
import { GlassCard } from "@/components/ui/premium-cards";
import { PanelSkeleton } from "@/components/ui/page-skeletons";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { routes } from "@/lib/constants/routes";

type CalendarEvent = {
  eventType?: string;
  title?: string;
  startDate?: string;
  endDate?: string;
  description?: string;
};

const EDUCATION_TOPICS = [
  [
    "Capital management",
    "Protect capital first; define the amount at risk before considering a trade.",
  ],
  [
    "Accounting and records",
    "Keep entries, exits, costs and reasons visible so decisions can be reviewed.",
  ],
  [
    "Market information",
    "Separate observed market data from interpretation and record the timestamp.",
  ],
  [
    "Supply and demand",
    "Study the underlying market context instead of relying on one indicator or one transit.",
  ],
  ["Business discipline", "Use a repeatable process, written limits and post-trade review."],
  [
    "Insurance and risk protection",
    "Plan for adverse outcomes and never treat an astrological factor as protection.",
  ],
] as const;

function ConnectionState({ title, description }: { title: string; description: string }) {
  return (
    <GlassCard className="space-y-4 p-5 sm:p-6">
      <div className="bg-muted/40 text-muted-foreground grid h-11 w-11 place-items-center rounded-2xl">
        <Database className="h-5 w-5" aria-hidden />
      </div>
      <div>
        <h2 className="font-display text-xl">{title}</h2>
        <p className="text-muted-foreground mt-2 max-w-2xl text-sm leading-relaxed">
          {description}
        </p>
      </div>
      <div className="border-border/50 bg-muted/15 rounded-xl border p-3 text-xs">
        <p className="font-semibold">Connection status</p>
        <p className="text-muted-foreground mt-1">
          No licensed provider is connected. No live, delayed or historical market values are being
          displayed.
        </p>
      </div>
    </GlassCard>
  );
}

function RiskCalculator() {
  const [capital, setCapital] = useState("100000");
  const [riskPercent, setRiskPercent] = useState("1");
  const [entry, setEntry] = useState("100");
  const [stop, setStop] = useState("95");
  const [target, setTarget] = useState("110");

  const result = useMemo(() => {
    const capitalValue = Number(capital);
    const riskValue = Number(riskPercent);
    const entryValue = Number(entry);
    const stopValue = Number(stop);
    const targetValue = Number(target);
    if (![capitalValue, riskValue, entryValue, stopValue, targetValue].every(Number.isFinite))
      return null;
    if (
      capitalValue <= 0 ||
      riskValue <= 0 ||
      entryValue <= 0 ||
      stopValue <= 0 ||
      targetValue <= 0
    )
      return null;
    const riskAmount = capitalValue * (riskValue / 100);
    const riskPerUnit = Math.abs(entryValue - stopValue);
    const rewardPerUnit = Math.abs(targetValue - entryValue);
    if (riskPerUnit <= 0) return null;
    return {
      riskAmount,
      quantity: Math.floor(riskAmount / riskPerUnit),
      rewardRisk: rewardPerUnit / riskPerUnit,
    };
  }, [capital, entry, riskPercent, stop, target]);

  return (
    <GlassCard className="space-y-4 p-4 sm:p-5">
      <div className="flex items-center gap-2">
        <Calculator className="text-gold h-5 w-5" aria-hidden />
        <div>
          <h2 className="font-display text-lg">Position sizing calculator</h2>
          <p className="text-muted-foreground text-xs">
            Uses only the values you enter. It does not place orders.
          </p>
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {[
          ["capital", "Trading capital", capital, setCapital],
          ["risk", "Risk per trade (%)", riskPercent, setRiskPercent],
          ["entry", "Entry price", entry, setEntry],
          ["stop", "Stop-loss price", stop, setStop],
          ["target", "Target price", target, setTarget],
        ].map(([id, label, value, setter]) => (
          <div key={id as string} className="space-y-2">
            <Label htmlFor={`risk-${id}`}>{label as string}</Label>
            <Input
              id={`risk-${id}`}
              inputMode="decimal"
              value={value as string}
              onChange={(event) => (setter as (value: string) => void)(event.target.value)}
            />
          </div>
        ))}
      </div>
      {result ? (
        <div className="grid grid-cols-3 gap-3">
          <div className="border-border/50 rounded-xl border p-3">
            <p className="text-muted-foreground text-[10px] uppercase">Max risk</p>
            <p className="font-display mt-1 text-lg">{result.riskAmount.toFixed(2)}</p>
          </div>
          <div className="border-border/50 rounded-xl border p-3">
            <p className="text-muted-foreground text-[10px] uppercase">Quantity</p>
            <p className="font-display mt-1 text-lg">{result.quantity}</p>
          </div>
          <div className="border-border/50 rounded-xl border p-3">
            <p className="text-muted-foreground text-[10px] uppercase">Reward / risk</p>
            <p className="font-display mt-1 text-lg">{result.rewardRisk.toFixed(2)}R</p>
          </div>
        </div>
      ) : (
        <p className="text-destructive text-xs">
          Enter positive values and use different entry and stop-loss prices.
        </p>
      )}
      <p className="text-muted-foreground text-[11px] leading-relaxed">
        This is an educational calculator. It does not account for slippage, taxes, liquidity,
        leverage or exchange rules.
      </p>
    </GlassCard>
  );
}

function TradingCalendar() {
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const from = new Date();
    const to = new Date(from);
    to.setDate(to.getDate() + 30);
    const params = new URLSearchParams({
      from: from.toISOString().slice(0, 10),
      to: to.toISOString().slice(0, 10),
      include: "transit,retrograde,conjunction,lunar,eclipse,panchanga",
      dailyDays: "14",
    });
    void fetch(`/api/calendar?${params.toString()}`, { cache: "no-store" })
      .then((response) => response.json())
      .then((json) => {
        if (!json.success) {
          setError(json.error?.message || "Unable to load calculated events");
          return;
        }
        setEvents((json.data?.events || []) as CalendarEvent[]);
      })
      .catch(() => setError("Unable to load calculated events"))
      .finally(() => setLoading(false));
  }, []);

  return (
    <GlassCard className="space-y-4 p-4 sm:p-5">
      <div className="flex items-center gap-2">
        <CalendarDays className="text-gold h-5 w-5" aria-hidden />
        <div>
          <h2 className="font-display text-lg">Calculated astro-market calendar</h2>
          <p className="text-muted-foreground text-xs">
            Swiss Ephemeris transit and Panchanga events for the next 30 days.
          </p>
        </div>
      </div>
      {loading ? <PanelSkeleton lines={6} /> : null}
      {error ? <p className="text-destructive text-sm">{error}</p> : null}
      {!loading && !error && events.length === 0 ? (
        <p className="text-muted-foreground border-border/50 rounded-xl border border-dashed p-5 text-sm">
          No calculated events found for this range.
        </p>
      ) : null}
      {!loading && events.length > 0 ? (
        <div className="space-y-2">
          {events.slice(0, 40).map((event, index) => (
            <details
              key={`${event.eventType}-${event.startDate}-${index}`}
              className="border-border/50 rounded-xl border p-3"
            >
              <summary className="flex cursor-pointer list-none flex-wrap items-center gap-2 text-sm font-medium">
                <Badge variant="outline">{event.eventType || "event"}</Badge>
                <span>{event.title || "Calculated astrology event"}</span>
                <span className="text-muted-foreground ml-auto text-[11px]">
                  {event.startDate
                    ? new Date(event.startDate).toLocaleString()
                    : "Time unavailable"}
                </span>
              </summary>
              <p className="text-muted-foreground mt-2 text-xs leading-relaxed">
                {event.description ||
                  "This event is calculated from the existing Vedic calendar engine."}
              </p>
            </details>
          ))}
        </div>
      ) : null}
    </GlassCard>
  );
}

export default function TradingSectionPage() {
  const { tradingEnabled } = useWorkspaceMode();
  const pathname = useAppPathname();
  const section = pathname.split("/").filter(Boolean).at(-1) || "market-watch";

  if (!tradingEnabled) {
    return (
      <div className="mx-auto max-w-2xl">
        <PageHeader
          eyebrow="Trading workspace"
          title="Trading mode is disabled"
          description="Enable it from Settings to access this research workspace."
        />
        <Button asChild>
          <Link href={routes.settings}>Open Settings</Link>
        </Button>
      </div>
    );
  }

  const meta: Record<string, { title: string; description: string }> = {
    "market-watch": {
      title: "Market Watch",
      description:
        "Real market prices will appear here only after a licensed provider is connected.",
    },
    "astro-market": {
      title: "Astro Market",
      description:
        "Combine calculated planetary motion with clearly labelled market data when available.",
    },
    calendar: {
      title: "Trading Calendar",
      description:
        "Review calculated planetary, Nakshatra and Panchanga events without invented market values.",
    },
    historical: {
      title: "Historical Analysis",
      description:
        "Compare calculated astrology dates with real historical OHLCV data after a provider is connected.",
    },
    backtesting: {
      title: "Backtesting Lab",
      description:
        "Run look-ahead-safe research only against imported or licensed historical data.",
    },
    risk: {
      title: "Capital & Risk",
      description: "Work through position sizing and reward/risk before placing any order.",
    },
    journal: {
      title: "Trading Journal",
      description:
        "The journal interface will be connected to authenticated trade records in the next persistence phase.",
    },
    economic: {
      title: "Economic Intelligence",
      description:
        "RBI, macroeconomic and financial events require a configured provider and timestamps.",
    },
    guru: {
      title: "Trading Guru",
      description:
        "Use existing AI Guru infrastructure only with deterministic astrology evidence and connected data.",
    },
    education: {
      title: "Vyapar-Shiksha",
      description:
        "Business and trading discipline topics inspired by the supplied educational reference.",
    },
  };
  const current = meta[section] || meta["market-watch"]!;

  return (
    <div className="min-w-0 space-y-5 sm:space-y-6">
      <PageHeader
        eyebrow="Trading workspace"
        title={current.title}
        description={current.description}
      />

      {section === "market-watch" ||
      section === "historical" ||
      section === "backtesting" ||
      section === "economic" ? (
        <ConnectionState
          title={
            section === "market-watch"
              ? "Market data connection required"
              : "Research data connection required"
          }
          description="KUNDLIV will not display sample prices or fabricated historical performance. Connect a licensed provider or import a validated dataset before using this workspace."
        />
      ) : null}

      {section === "astro-market" ? (
        <GlassCard className="space-y-4 p-5 sm:p-6">
          <div className="flex items-start gap-3">
            <ShieldAlert className="text-gold mt-0.5 h-5 w-5 shrink-0" aria-hidden />
            <div>
              <h2 className="font-display text-xl">Astrology research, not a market signal</h2>
              <p className="text-muted-foreground mt-2 text-sm leading-relaxed">
                Planetary factors are deterministic and source-labelled. No directional Teji/Mandi
                conclusion is shown until the rule source and market dataset are independently
                verified.
              </p>
            </div>
          </div>
          <Button asChild>
            <Link href={routes.tradingTransits}>
              Open planetary motion desk <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </GlassCard>
      ) : null}

      {section === "calendar" ? <TradingCalendar /> : null}
      {section === "risk" ? <RiskCalculator /> : null}

      {section === "journal" ? (
        <ConnectionState
          title="Authenticated journal storage is next"
          description="Trade journal persistence requires a dedicated server model, authorization checks, validation and export contract. The workspace intentionally does not store trades in browser-only storage."
        />
      ) : null}

      {section === "guru" ? (
        <GlassCard className="space-y-4 p-5 sm:p-6">
          <h2 className="font-display text-xl">Evidence-first Trading Guru</h2>
          <p className="text-muted-foreground text-sm leading-relaxed">
            Ask the existing AI Guru about calculated transits. Market-data questions remain
            unavailable until a real provider is connected.
          </p>
          <Button asChild>
            <Link href={routes.aiInsights}>
              Open AI Guru <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </GlassCard>
      ) : null}

      {section === "education" ? (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {EDUCATION_TOPICS.map(([title, text]) => (
            <GlassCard key={title} className="space-y-2 p-4">
              <BookOpen className="text-gold h-4 w-4" aria-hidden />
              <h2 className="font-display text-base">{title}</h2>
              <p className="text-muted-foreground text-xs leading-relaxed">{text}</p>
            </GlassCard>
          ))}
        </div>
      ) : null}
    </div>
  );
}
