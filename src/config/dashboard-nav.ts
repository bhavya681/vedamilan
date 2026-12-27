import type { LucideIcon } from "lucide-react";
import {
  Bell,
  BookOpen,
  BotMessageSquare,
  BrainCircuit,
  Cake,
  CalendarDays,
  CalendarRange,
  ClipboardCheck,
  Clock,
  Compass,
  Crown,
  Eclipse,
  Flame,
  Gauge,
  Gem,
  GitBranch,
  GitCompare,
  Grid3X3,
  Hash,
  Headphones,
  Heart,
  HeartHandshake,
  Hourglass,
  LayoutDashboard,
  LayoutGrid,
  Leaf,
  Library,
  MessageCircle,
  MessagesSquare,
  MoonStar,
  NotebookPen,
  Orbit,
  CandlestickChart,
  PieChart,
  Scale,
  ScanHeart,
  ScrollText,
  Search,
  Settings,
  Shapes,
  ShieldAlert,
  SlidersHorizontal,
  Star,
  Sunrise,
  Table2,
  Telescope,
  UserRound,
  UsersRound,
  Waypoints,
} from "lucide-react";

import { routes } from "@/lib/constants/routes";

/**
 * Sidebar / sheet icons — one unique Lucide glyph per destination.
 * Same feature on two routes (e.g. Gochar) may share an icon; different tabs never do.
 */
export const dashboardNavIcons: Record<string, LucideIcon> = {
  [routes.dashboard]: LayoutDashboard,
  [routes.astrology]: Telescope,
  [routes.matrimony]: HeartHandshake,
  [routes.vedicWisdom]: Library,

  [routes.horoscope]: Sunrise,
  [routes.astrologyPanchanga]: CalendarDays,
  [routes.astrologyNorthHorizon]: Eclipse,
  [routes.astrologyHora]: Clock,
  [routes.astrologyPrashna]: Compass,
  [routes.calendar]: CalendarRange,
  [routes.lifeTimeline]: CalendarRange,
  [routes.vedicCalendar]: CalendarDays,
  [routes.gochar]: Orbit,
  [routes.astrologyGochar]: Orbit,
  [routes.trading]: CandlestickChart,
  [routes.tradingTransits]: Orbit,
  [routes.tradingSarvatobhadra]: Grid3X3,
  [routes.tradingMarketWatch]: Table2,
  [routes.tradingAstroMarket]: CandlestickChart,
  [routes.tradingCalendar]: CalendarDays,
  [routes.tradingHistorical]: CalendarRange,
  [routes.tradingBacktest]: GitCompare,
  [routes.tradingRisk]: Scale,
  [routes.tradingJournal]: NotebookPen,
  [routes.tradingEconomic]: PieChart,
  [routes.tradingGuru]: BrainCircuit,
  [routes.tradingEducation]: BookOpen,

  [routes.kundli]: PieChart,
  [routes.planets]: Table2,
  [routes.dasha]: Hourglass,
  [routes.astrologyDasha]: Hourglass,
  [routes.divisionalCharts]: LayoutGrid,
  [routes.astrologyDivisionalCharts]: LayoutGrid,
  [routes.predictions]: Telescope,
  [routes.astrologyYogas]: Gem,
  [routes.astrologyNakshatra]: MoonStar,

  [routes.astrologyPlanetStrength]: Gauge,
  [routes.astrologyShadbala]: Scale,
  [routes.astrologyAshtakavarga]: Table2,
  [routes.astrologyJaimini]: Waypoints,
  [routes.astrologyBnn]: GitBranch,
  [routes.astrologyMarriageIntelligence]: ScanHeart,
  [routes.natalProfile]: Shapes,
  [routes.astrologyChartComparison]: GitCompare,
  [routes.astrologyCelebrities]: Star,

  [routes.aiInsights]: BrainCircuit,
  [routes.consultation]: Headphones,
  [routes.astrologyMuhurta]: Clock,
  [routes.astrologyRemedies]: Leaf,
  [routes.lalKitab]: BookOpen,
  [routes.grahaKatha]: ScrollText,
  [routes.numerology]: Hash,
  [routes.birthDetails]: Cake,
  [routes.astrologySpiritualJourney]: Flame,

  [routes.matches]: Heart,
  [routes.search]: Search,
  [routes.compatibility]: Compass,
  [routes.marriageGuru]: BotMessageSquare,
  [routes.matrimonyPrecautions]: ShieldAlert,
  [routes.preferences]: SlidersHorizontal,
  [routes.situationalAlignment]: ClipboardCheck,
  [routes.chat]: MessageCircle,
  [routes.connections]: UsersRound,
  [routes.shortlisted]: Star,
  [routes.yourConnection]: HeartHandshake,

  [routes.askTheSages]: MessagesSquare,
  [routes.wisdomJournal]: NotebookPen,

  [routes.profile]: UserRound,
  [routes.notifications]: Bell,
  [routes.premium]: Crown,
  [routes.settings]: Settings,
};

/** Kundli sub-routes that have their own sidebar entries — parent “My Kundli” stays inactive on these. */
const KUNDLI_NAV_CHILDREN = [
  routes.planets,
  routes.grahaKatha,
  routes.dasha,
  routes.divisionalCharts,
  routes.astrologyAshtakavarga,
  routes.natalProfile,
  routes.gochar,
] as const;

function matchesPath(pathname: string, href: string) {
  const cleanHref = href.split("?")[0];
  return pathname === cleanHref || pathname.startsWith(`${cleanHref}/`);
}

export function isDashboardNavActive(pathname: string, href: string, search = "") {
  const [hrefPath, hrefQuery] = href.split("?");
  if (pathname === hrefPath) {
    if (!hrefQuery) return true;
    const expected = new URLSearchParams(hrefQuery).get("view");
    const actual = new URLSearchParams(search).get("view");
    return actual === expected || (!actual && expected === "life");
  }

  // Mode / hub homes: exact match only (already handled above).
  if (
    href === routes.dashboard ||
    href === routes.astrology ||
    href === routes.matrimony ||
    href === routes.vedicWisdom
  ) {
    return false;
  }

  // My Kundli: active on the hub itself, or on kundli pages that are not separate nav tabs.
  if (href === routes.kundli) {
    if (!pathname.startsWith(`${routes.kundli}/`)) return false;
    return !KUNDLI_NAV_CHILDREN.some((child) => matchesPath(pathname, child));
  }

  if (href === routes.matches) return matchesPath(pathname, routes.matches);
  if (href === routes.chat) {
    return matchesPath(pathname, routes.chat) || matchesPath(pathname, routes.messages);
  }
  if (href === routes.aiInsights) return matchesPath(pathname, routes.aiInsights);
  if (href === routes.compatibility) return matchesPath(pathname, routes.compatibility);
  if (href === routes.matrimonyPrecautions)
    return matchesPath(pathname, routes.matrimonyPrecautions);
  if (href === routes.settings) return matchesPath(pathname, routes.settings);
  if (href === routes.profile) return matchesPath(pathname, routes.profile);
  if (href === routes.consultation) return matchesPath(pathname, routes.consultation);
  if (href === routes.search) return matchesPath(pathname, routes.search);
  if (href === routes.premium) return matchesPath(pathname, routes.premium);
  if (href === routes.askTheSages) return matchesPath(pathname, routes.askTheSages);
  if (href === routes.wisdomJournal) return matchesPath(pathname, routes.wisdomJournal);
  if (href === routes.numerology) return matchesPath(pathname, routes.numerology);
  if (href === routes.astrologyYogas) return matchesPath(pathname, routes.astrologyYogas);
  if (href === routes.trading) return pathname === routes.trading;
  if (href === routes.tradingTransits) return matchesPath(pathname, routes.tradingTransits);
  if (href === routes.tradingSarvatobhadra)
    return matchesPath(pathname, routes.tradingSarvatobhadra);
  if (href === routes.tradingMarketWatch) return matchesPath(pathname, routes.tradingMarketWatch);
  if (href === routes.tradingAstroMarket) return matchesPath(pathname, routes.tradingAstroMarket);
  if (href === routes.tradingCalendar) return matchesPath(pathname, routes.tradingCalendar);
  if (href === routes.tradingHistorical) return matchesPath(pathname, routes.tradingHistorical);
  if (href === routes.tradingBacktest) return matchesPath(pathname, routes.tradingBacktest);
  if (href === routes.tradingRisk) return matchesPath(pathname, routes.tradingRisk);
  if (href === routes.tradingJournal) return matchesPath(pathname, routes.tradingJournal);
  if (href === routes.tradingEconomic) return matchesPath(pathname, routes.tradingEconomic);
  if (href === routes.tradingGuru) return matchesPath(pathname, routes.tradingGuru);
  if (href === routes.tradingEducation) return matchesPath(pathname, routes.tradingEducation);
  if (href === routes.astrologyNakshatra) return matchesPath(pathname, routes.astrologyNakshatra);
  if (href === routes.astrologyDasha) return matchesPath(pathname, routes.astrologyDasha);
  if (href === routes.astrologyDivisionalCharts)
    return matchesPath(pathname, routes.astrologyDivisionalCharts);
  if (href === routes.astrologyRemedies) return matchesPath(pathname, routes.astrologyRemedies);
  if (href === routes.astrologySpiritualJourney)
    return matchesPath(pathname, routes.astrologySpiritualJourney);
  if (href === routes.astrologyPanchanga) {
    return (
      matchesPath(pathname, routes.astrologyPanchanga) ||
      matchesPath(pathname, routes.astrologyMuhurta)
    );
  }
  if (href === routes.astrologyNorthHorizon)
    return matchesPath(pathname, routes.astrologyNorthHorizon);
  if (href === routes.astrologyHora) return matchesPath(pathname, routes.astrologyHora);
  if (href === routes.astrologyPrashna) return matchesPath(pathname, routes.astrologyPrashna);
  if (href === routes.astrologyPlanetStrength)
    return matchesPath(pathname, routes.astrologyPlanetStrength);
  if (href === routes.astrologyShadbala) return matchesPath(pathname, routes.astrologyShadbala);
  if (href === routes.astrologyJaimini) return matchesPath(pathname, routes.astrologyJaimini);
  if (href === routes.astrologyBnn) return matchesPath(pathname, routes.astrologyBnn);
  if (href === routes.astrologyMarriageIntelligence)
    return matchesPath(pathname, routes.astrologyMarriageIntelligence);
  if (href === routes.astrologyChartComparison)
    return matchesPath(pathname, routes.astrologyChartComparison);
  if (href === routes.astrologyAshtakavarga)
    return matchesPath(pathname, routes.astrologyAshtakavarga);
  if (href === routes.astrologyGochar) return matchesPath(pathname, routes.astrologyGochar);
  if (href === routes.astrologyCelebrities)
    return matchesPath(pathname, routes.astrologyCelebrities);
  if (href === routes.planets) return matchesPath(pathname, routes.planets);
  if (href === routes.lifeTimeline || href === routes.vedicCalendar) {
    if (!matchesPath(pathname, routes.calendar)) return false;
    const expected = new URLSearchParams(href.split("?")[1] || "").get("view");
    const actual = new URLSearchParams(search).get("view");
    return actual === expected || (!actual && expected === "life");
  }

  // Partner preferences vs Situational quiz share a path prefix — keep tabs exclusive.
  if (href === routes.preferences) {
    return pathname === routes.preferences;
  }
  if (href === routes.situationalAlignment) {
    return matchesPath(pathname, routes.situationalAlignment);
  }
  if (href === routes.grahaKatha) {
    return matchesPath(pathname, routes.grahaKatha);
  }

  // Default: require a path segment boundary so /kundli does not match /kundli/dasha via bare prefix.
  return pathname.startsWith(`${href}/`);
}
