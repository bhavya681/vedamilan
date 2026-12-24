"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  CalendarDays,
  Clock,
  Compass,
  Gauge,
  Gem,
  GitBranch,
  GitCompare,
  Hourglass,
  IdCard,
  LayoutGrid,
  Leaf,
  MoonStar,
  Orbit,
  Scale,
  Star,
  Table2,
  Telescope,
  Waypoints,
} from "lucide-react";

import { PageHeader } from "@/components/layout/page-shell";
import { Button } from "@/components/ui/button";
import { ContentReveal, DashboardHomeSkeleton } from "@/components/ui/page-skeletons";
import { CrossModeCta } from "@/features/workspace/cross-mode-cta";
import { useWorkspaceMode } from "@/components/providers/workspace-mode-provider";
import { useSession } from "@/lib/auth/client";
import { routes } from "@/lib/constants/routes";
import {
  fetchJson,
  fetchJsonWhenAuthed,
  isAbortError,
  isUnauthorizedPayload,
} from "@/lib/http/session-fetch";
import { formatPersonName } from "@/lib/utils/person-name";
import { resolveCurrentDasha } from "@/application/horoscope/dasha-engine";
import Markdown from "react-markdown";

type AstrologyBundle = {
  userName: string;
  ascendant: string | null;
  moonSign: string | null;
  sunSign: string | null;
  nakshatra: string | null;
  currentMaha: string | null;
  currentAntar: string | null;
  insight: string | null;
  gocharHighlights: string[];
  gocharError: boolean;
  needsSetup: boolean;
};

function greetingForHour(hour: number) {
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

const LIFE_AREAS = [
  { title: "Horoscope & Predictions", href: routes.horoscope, hint: "Today, week, and month guidance", icon: Telescope },
  { title: "Dashas", href: routes.astrologyDasha, hint: "Mahadasha and Antardasha timeline", icon: Hourglass },
  {
    title: "Charts",
    href: routes.astrologyDivisionalCharts,
    hint: "Moon, Sun, D9, D10, D7, D12 & more Vargas",
    icon: LayoutGrid,
  },
  { title: "Yogas", href: routes.astrologyYogas, hint: "Yogas, doshas, and karmic patterns", icon: Gem },
  { title: "Nakshatra", href: routes.astrologyNakshatra, hint: "Janma Nakshatra intelligence", icon: MoonStar },
  {
    title: "Celebrities",
    href: routes.astrologyCelebrities,
    hint: "Browse famous kundalis and chart patterns",
    icon: Star,
  },
  {
    title: "Horizon",
    href: routes.astrologyNorthHorizon,
    hint: "See what is rising, setting, and moving across the sky",
    icon: Orbit,
  },
  { title: "Remedies & Lal Kitab", href: routes.astrologyRemedies, hint: "Practical, reflective upaya guidance", icon: Leaf },
] as const;

const ADVANCED_AREAS = [
  {
    title: "Hora Kundali",
    href: routes.astrologyHora,
    hint: "D2 Hora chart and planetary hora timing",
    icon: Clock,
  },
  {
    title: "Prashna Kundali",
    href: routes.astrologyPrashna,
    hint: "Ask a question and get a chart for that moment",
    icon: Compass,
  },
  {
    title: "Planet Strength",
    href: routes.astrologyPlanetStrength,
    hint: "Dignity, house, and retrograde analysis",
    icon: Gauge,
  },
  {
    title: "Shadbala",
    href: routes.astrologyShadbala,
    hint: "Six-fold planetary strength analysis",
    icon: Scale,
  },
  {
    title: "Ashtakavarga",
    href: routes.astrologyAshtakavarga,
    hint: "SAV and BAV bindu strength by house",
    icon: Table2,
  },
  {
    title: "Jaimini Karakas",
    href: routes.astrologyJaimini,
    hint: "Chara Karakas, Atmakaraka, Darakaraka",
    icon: Waypoints,
  },
  {
    title: "BNN",
    href: routes.astrologyBnn,
    hint: "Bhrigu Nandi Nadi planetary patterns",
    icon: GitBranch,
  },
  {
    title: "Panchanga & Muhurta",
    href: routes.astrologyPanchanga,
    hint: "Daily five limbs and auspicious windows",
    icon: CalendarDays,
  },
  { title: "Varna & Gana", href: routes.natalProfile, hint: "Your Moon-based guna profile", icon: IdCard },
  {
    title: "Chart Comparison",
    href: routes.astrologyChartComparison,
    hint: "Structural comparison with another chart",
    icon: GitCompare,
  },
] as const;

const AI_PROMPTS = [
  "Why am I feeling stuck lately?",
  "What is influencing my career right now?",
  "What does my current Dasha mean?",
  "What should I focus on this month?",
  "What does my chart say about marriage?",
] as const;

type ProfilePayload = {
  success?: boolean;
  data?: {
    profile?: {
      gender?: string;
      city?: string;
      profession?: string;
      education?: string;
      photos?: unknown[];
      completion?: { score?: number };
    };
    user?: { name?: string };
    birthDetails?: { birthDate?: string };
  };
};

type ChartPayload = {
  success?: boolean;
  data?: {
    horoscope?: {
      lagnaSign?: string;
      ascendant?: string;
      lagna?: string;
      moonSign?: string;
      sunSign?: string;
      moonNakshatra?: string;
      nakshatra?: string;
    };
    dasha?: {
      currentMaha?: string;
      currentAntar?: string;
      periods?: Array<{
        level: string;
        parentLord?: string | null;
        lord: string;
        startDate: string;
        endDate: string;
      }>;
    };
  };
};

export default function AstrologyHomePage() {
  const { isPending } = useSession();
  const { setMode } = useWorkspaceMode();
  const [bundle, setBundle] = useState<AstrologyBundle | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [greeting, setGreeting] = useState("Hello");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setMode("astrology", { navigate: false });
  }, [setMode]);

  useEffect(() => {
    setGreeting(greetingForHour(new Date().getHours()));
  }, []);

  useEffect(() => {
    if (isPending) return;

    const ac = new AbortController();
    let cancelled = false;

    async function load() {
      try {
        setLoading(true);
        setError(null);

        const [meRaw, profileRaw, chartRaw] = await Promise.all([
          fetchJsonWhenAuthed("/api/auth/me", ac.signal),
          fetchJsonWhenAuthed("/api/profile", ac.signal),
          fetchJsonWhenAuthed("/api/horoscope", ac.signal),
        ]);
        if (cancelled) return;

        const me = meRaw as { user?: { name?: string } };
        const profile = profileRaw as ProfilePayload;
        const chartRes = chartRaw as ChartPayload;

        if (
          isUnauthorizedPayload(profileRaw) ||
          isUnauthorizedPayload(meRaw) ||
          !profile.success
        ) {
          setError("Failed to load astrology overview");
        }

        const profileData = profile.data;
        const chart = chartRes.success ? chartRes.data : null;
        const horoscope = chart?.horoscope;
        const dasha = chart?.dasha;
        const periods = dasha?.periods || [];
        const resolved = resolveCurrentDasha(periods);
        const currentMahaLord = resolved.currentMaha || dasha?.currentMaha || null;
        const currentAntarLord = resolved.currentAntar || dasha?.currentAntar || null;

        const needsSetup =
          !profile.success ||
          !profileData?.birthDetails?.birthDate ||
          !chartRes.success ||
          !horoscope;

        setBundle({
          userName: formatPersonName(me.user?.name || profileData?.user?.name, "Friend"),
          ascendant: horoscope?.lagnaSign || horoscope?.ascendant || horoscope?.lagna || null,
          moonSign: horoscope?.moonSign || null,
          sunSign: horoscope?.sunSign || null,
          nakshatra: horoscope?.moonNakshatra || horoscope?.nakshatra || null,
          currentMaha: currentMahaLord,
          currentAntar: currentAntarLord,
          insight: null,
          gocharHighlights: [],
          gocharError: false,
          needsSetup,
        });

        void Promise.all([
          fetchJson("/api/ai/insights", ac.signal),
          fetchJson("/api/gochar", ac.signal),
        ])
          .then(([aiRaw, gocharRaw]) => {
            if (cancelled) return;
            const ai = aiRaw as {
              success?: boolean;
              data?: { insights?: Array<{ body?: string }>; openingMessage?: string };
            };
            const gocharRes = gocharRaw as {
              success?: boolean;
              data?: { highlights?: string[] };
            };
            const insightBody = ai.success
              ? ai.data?.insights?.[0]?.body || ai.data?.openingMessage
              : null;
            setBundle((prev) =>
              prev
                ? {
                    ...prev,
                    insight: insightBody ? String(insightBody).slice(0, 360) : null,
                    gocharHighlights: gocharRes.success ? gocharRes.data?.highlights || [] : [],
                    gocharError: !gocharRes.success,
                  }
                : prev,
            );
          })
          .catch((error) => {
            if (cancelled || isAbortError(error)) return;
            setBundle((prev) => (prev ? { ...prev, gocharError: true } : prev));
          });
      } catch (error) {
        if (cancelled || isAbortError(error)) return;
        setError("Failed to load astrology overview");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void load();
    return () => {
      cancelled = true;
      ac.abort();
    };
  }, [isPending]);

  const firstName = bundle?.userName?.split(" ")[0] ?? "friend";

  if (loading && !bundle) {
    return <DashboardHomeSkeleton />;
  }

  return (
    <div className="min-w-0 space-y-7 sm:space-y-10">
      <ContentReveal className="min-w-0 space-y-7 sm:space-y-10">
        <PageHeader
          title={`${greeting}, ${firstName}`}
          description="Your Vedic profile — what is active in your chart right now."
          actions={
            <div className="flex w-full min-w-0 flex-col gap-2 sm:w-auto sm:flex-row">
              <Button asChild className="w-full sm:w-auto">
                <Link href={routes.kundli}>
                  Open Kundli
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button asChild variant="outline" className="w-full sm:w-auto">
                <Link href={routes.aiInsights}>Ask about your chart</Link>
              </Button>
            </div>
          }
        />

        {error ? <p className="text-destructive text-sm">{error}</p> : null}

        {bundle?.needsSetup ? (
          <div className="border-gold/25 bg-gold/5 flex flex-col gap-3 rounded-2xl border p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <p className="font-medium">Finish setup for a personal chart</p>
              <p className="text-muted-foreground mt-1 text-sm leading-relaxed">
                Your profile, birth details, or Kundli are not ready yet. You can still browse modes
                and ask AI guidance while you finish.
              </p>
            </div>
            <Button asChild size="sm" variant="outline" className="w-full shrink-0 sm:w-auto">
              <Link href={routes.birthDetails}>
                Add birth details
                <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
            </Button>
          </div>
        ) : null}

        {bundle ? (
          <>
            <section className="border-border/60 grid min-w-0 gap-5 border-y py-5 sm:grid-cols-2 sm:gap-6 md:grid-cols-3 md:gap-8">
              <div className="min-w-0">
                <p className="text-muted-foreground flex items-center gap-1.5 text-xs tracking-wide uppercase">
                  <Hourglass className="h-3.5 w-3.5 shrink-0" /> Current period
                </p>
                <p className="text-muted-foreground mt-2 text-[10px] font-semibold tracking-[0.14em] uppercase">
                  Mahadasha
                </p>
                <p className="font-display mt-0.5 text-2xl break-words sm:text-3xl">
                  {bundle.currentMaha || "—"}
                </p>
                <p className="text-muted-foreground mt-1 text-sm break-words">
                  Antardasha: {bundle.currentAntar || "—"}
                </p>
                <Button asChild variant="link" className="mt-1 h-auto px-0 text-sm">
                  <Link href={routes.astrologyDasha}>Open full Dashas</Link>
                </Button>
              </div>
              <div className="min-w-0">
                <p className="text-muted-foreground text-xs tracking-wide uppercase">
                  Your Vedic profile
                </p>
                <dl className="mt-2 space-y-1.5 text-sm">
                  <div className="flex justify-between gap-3">
                    <dt className="text-muted-foreground shrink-0">Lagna</dt>
                    <dd className="text-right font-medium break-words">
                      {bundle.ascendant || "—"}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-muted-foreground shrink-0">Moon</dt>
                    <dd className="text-right font-medium break-words">{bundle.moonSign || "—"}</dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-muted-foreground shrink-0">Sun</dt>
                    <dd className="text-right font-medium break-words">{bundle.sunSign || "—"}</dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    {bundle.nakshatra && (
                      <>
                        {" "}
                        <dt className="text-muted-foreground shrink-0">Nakshatra</dt>
                        <dd className="text-right font-medium break-words">
                          {bundle.nakshatra || "—"}
                        </dd>
                      </>
                    )}
                  </div>
                </dl>
              </div>
              <div className="min-w-0 sm:col-span-2 md:col-span-1">
                <p className="text-muted-foreground text-xs tracking-wide uppercase">
                  Current transits
                </p>
                {bundle.gocharHighlights.length ? (
                  <ul className="mt-2 space-y-1.5 text-sm">
                    {bundle.gocharHighlights.slice(0, 3).map((h) => (
                      <li key={h} className="break-words">
                        · {h}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-2 text-sm leading-relaxed">
                    {bundle.gocharError
                      ? "Transit analysis needs birth details and a calculated Kundli."
                      : "Loading Gochar…"}
                  </p>
                )}
                <Button asChild variant="link" className="mt-1 h-auto px-0 text-sm">
                  <Link href={routes.gochar}>Open Gochar</Link>
                </Button>
                <p className="text-muted-foreground mt-2 text-[11px]">
                  Calculated from your Kundli · deterministic planetary data
                </p>
              </div>
            </section>

            <section className="space-y-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <h2 className="font-display text-2xl">Dashas</h2>
                  <p className="text-muted-foreground mt-1 max-w-2xl text-sm leading-relaxed">
                    Your Vimshottari timeline — Mahadasha for the long arc, Antardasha for the
                    chapter you are in now.
                  </p>
                </div>
                <Button asChild className="w-full sm:w-auto">
                  <Link href={routes.astrologyDasha}>
                    Explore Dashas
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
              </div>
              <div className="border-border/60 grid gap-4 rounded-2xl border p-4 sm:grid-cols-2 sm:p-5">
                <div>
                  <p className="text-muted-foreground text-[11px] font-medium tracking-[0.14em] uppercase">
                    Mahadasha
                  </p>
                  <p className="font-display mt-1 text-2xl">{bundle.currentMaha || "—"}</p>
                </div>
                <div>
                  <p className="text-muted-foreground text-[11px] font-medium tracking-[0.14em] uppercase">
                    Antardasha
                  </p>
                  <p className="font-display mt-1 text-2xl">{bundle.currentAntar || "—"}</p>
                </div>
                <p className="text-muted-foreground text-xs leading-relaxed sm:col-span-2">
                  Open Dashas for progress bars, the full Mahadasha list, and expandable Antardasha
                  sub-periods.
                </p>
              </div>
            </section>

            {bundle.insight ? (
              <section className="space-y-3">
                <div>
                  <h2 className="font-display text-2xl">What this means for you</h2>
                  <p className="text-muted-foreground mt-1 text-sm">
                    Interpretation of your chart context — astrology calculates; guidance explains.
                  </p>
                </div>
                <div className="space-y-3">
                  <Markdown>{bundle.insight}</Markdown>
                  <Button asChild variant="outline" size="sm">
                    <Link href={routes.aiInsights}>Continue the conversation</Link>
                  </Button>
                </div>
              </section>
            ) : null}

            <section className="space-y-4">
              <div>
                <h2 className="font-display text-2xl">Areas of life</h2>
                <p className="text-muted-foreground mt-1 text-sm">
                  Explore themes without leaving your astrology workspace.
                </p>
              </div>
              <div className="divide-border/60 border-border/60 divide-y border-y">
                {LIFE_AREAS.map((area) => (
                  <Link
                    key={area.title}
                    href={area.href}
                    className="group hover:bg-muted/40 flex min-w-0 items-center justify-between gap-3 py-3.5 transition-colors sm:gap-4 sm:px-1"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="bg-gold/10 text-gold grid h-9 w-9 shrink-0 place-items-center rounded-xl">
                        <area.icon className="h-4 w-4" aria-hidden />
                      </span>
                      <div className="min-w-0">
                        <p className="font-medium">{area.title}</p>
                        <p className="text-muted-foreground mt-0.5 text-sm leading-snug">
                          {area.hint}
                        </p>
                      </div>
                    </div>
                    <ArrowRight className="text-muted-foreground h-4 w-4 shrink-0 transition-transform group-hover:translate-x-0.5" />
                  </Link>
                ))}
              </div>
            </section>

            <section className="space-y-4">
              <div>
                <h2 className="font-display text-2xl">Vedic Intelligence Studio</h2>
                <p className="text-muted-foreground mt-1 text-sm">
                  Deeper chart analysis, timing, and personalized guidance.
                </p>
              </div>
              <div className="divide-border/60 border-border/60 divide-y border-y">
                {ADVANCED_AREAS.map((area) => (
                  <Link
                    key={area.title}
                    href={area.href}
                    className="group hover:bg-muted/40 flex min-w-0 items-center justify-between gap-3 py-3.5 transition-colors sm:gap-4 sm:px-1"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="bg-muted text-muted-foreground grid h-9 w-9 shrink-0 place-items-center rounded-xl">
                        <area.icon className="h-4 w-4" aria-hidden />
                      </span>
                      <div className="min-w-0">
                        <p className="font-medium">{area.title}</p>
                        <p className="text-muted-foreground mt-0.5 text-sm leading-snug">
                          {area.hint}
                        </p>
                      </div>
                    </div>
                    <ArrowRight className="text-muted-foreground h-4 w-4 shrink-0 transition-transform group-hover:translate-x-0.5" />
                  </Link>
                ))}
              </div>
            </section>

            <section className="border-border/60 space-y-3 border-t pt-8">
              <h2 className="font-display text-xl">Reflect on your chart</h2>
              <p className="text-muted-foreground text-sm">
                Start a conversation grounded in your calculated Kundli.
              </p>
              <div className="flex flex-wrap gap-2">
                {AI_PROMPTS.map((prompt) => (
                  <Link
                    key={prompt}
                    href={`${routes.aiInsights}?q=${encodeURIComponent(prompt)}`}
                    className="border-border/60 hover:border-foreground/25 rounded-md border px-3 py-1.5 text-xs transition-colors sm:text-sm"
                  >
                    {prompt}
                  </Link>
                ))}
              </div>
            </section>

            <CrossModeCta />
          </>
        ) : null}
      </ContentReveal>
    </div>
  );
}
