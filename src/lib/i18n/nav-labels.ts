import { routes } from "@/lib/constants/routes";

/** href → navigation.* translation key */
export const NAV_HREF_KEYS: Record<string, string> = {
  [routes.dashboard]: "navigation.home",
  [routes.astrology]: "navigation.astrologyHome",
  [routes.matrimony]: "navigation.matrimonyHome",
  [routes.vedicWisdom]: "navigation.rishiSageHome",
  [routes.kundli]: "navigation.myKundli",
  [routes.grahaKatha]: "navigation.grahaKatha",
  [routes.dasha]: "navigation.dashas",
  [routes.astrologyDasha]: "navigation.dashas",
  [routes.divisionalCharts]: "navigation.charts",
  [routes.astrologyDivisionalCharts]: "navigation.charts",
  [routes.astrologyAshtakavarga]: "navigation.ashtakavarga",
  [routes.astrologyShadbala]: "navigation.shadbala",
  [routes.astrologyJaimini]: "navigation.jaimini",
  [routes.astrologyBnn]: "navigation.bnn",
  [routes.astrologyMarriageIntelligence]: "navigation.marriageIntelligence",
  [routes.marriageGuru]: "navigation.marriageGuru",
  [routes.matrimonyPrecautions]: "navigation.precautions",
  [routes.preferences]: "navigation.partnerPreferences",
  [routes.situationalAlignment]: "navigation.situationalQuiz",
  [routes.natalProfile]: "navigation.varnaGana",
  [routes.astrologyYogas]: "navigation.yogas",
  [routes.astrologyNakshatra]: "navigation.nakshatra",
  [routes.astrologyCelebrities]: "navigation.celebrities",
  [routes.astrologyMuhurta]: "navigation.muhurta",
  [routes.astrologyPanchanga]: "navigation.vedicCalendar",
  [routes.astrologyHora]: "navigation.hora",
  [routes.astrologyPrashna]: "navigation.prashna",
  [routes.astrologyPlanetStrength]: "navigation.planetStrength",
  [routes.astrologySpiritualJourney]: "navigation.spiritualJourney",
  [routes.astrologyChartComparison]: "navigation.chartComparison",
  [routes.lalKitab]: "navigation.lalKitab",
  [routes.astrologyRemedies]: "navigation.remedies",
  [routes.predictions]: "navigation.predictions",
  [routes.gochar]: "navigation.gochar",
  [routes.astrologyGochar]: "navigation.gochar",
  [routes.astrologyNorthHorizon]: "navigation.northHorizon",
  [routes.horoscope]: "navigation.horoscope",
  [routes.numerology]: "navigation.numerology",
  [routes.calendar]: "navigation.calendar",
  [routes.lifeTimeline]: "navigation.lifeTimeline",
  [routes.vedicCalendar]: "navigation.vedicCalendar",
  [routes.aiInsights]: "navigation.aiInsights",
  [routes.askTheSages]: "navigation.askTheSages",
  [routes.wisdomJournal]: "navigation.wisdomJournal",
  [routes.birthDetails]: "navigation.birthDetails",
  [routes.matches]: "navigation.matches",
  [routes.search]: "navigation.search",
  [routes.connections]: "navigation.connections",
  [routes.yourConnection]: "navigation.yourConnection",
  [routes.chat]: "navigation.messages",
  [routes.shortlisted]: "navigation.shortlisted",
  [routes.compatibility]: "navigation.compatibility",
  [routes.profile]: "navigation.profile",
  [routes.premium]: "navigation.premium",
  [routes.consultation]: "navigation.consultation",
  [routes.notifications]: "navigation.notifications",
  [routes.settings]: "navigation.settings",
  [routes.languageRegion]: "navigation.languageRegion",
  [routes.pricing]: "navigation.pricing",
  [routes.faq]: "navigation.faq",
  [routes.about]: "navigation.about",
  [routes.blog]: "navigation.blog",
  [routes.contact]: "navigation.contact",
  [routes.help]: "navigation.help",
  [routes.privacy]: "navigation.privacy",
  [routes.terms]: "navigation.terms",
  [routes.cookies]: "navigation.cookies",
  [routes.admin]: "navigation.adminOverview",
  [routes.adminUsers]: "navigation.adminUsers",
  [routes.adminReports]: "navigation.adminReports",
  [routes.adminPayments]: "navigation.adminPayments",
  [routes.adminAi]: "navigation.adminAi",
  [routes.adminAnalytics]: "navigation.adminAnalytics",
  [routes.adminCms]: "navigation.adminCms",
};

export const NAV_GROUP_KEYS: Record<string, string> = {
  Main: "navigation.groupMain",
  Today: "navigation.groupToday",
  Chart: "navigation.groupChart",
  Analysis: "navigation.groupAnalysis",
  Guidance: "navigation.groupGuidance",
  Astrology: "navigation.groupAstrology",
  Discover: "navigation.groupDiscover",
  Connect: "navigation.groupConnect",
  Shared: "navigation.groupShared",
  Wisdom: "navigation.groupWisdom",
  Account: "navigation.groupAccount",
  "My Chart": "navigation.groupChart",
  "Today & Timing": "navigation.groupToday",
  "Advanced Analysis": "navigation.groupAnalysis",
  "Explore & Compare": "navigation.groupExplore",
  "Guidance & Learning": "navigation.groupGuidance",
  Menu: "navigation.groupMenu",
  Product: "navigation.product",
  Company: "navigation.company",
  Legal: "navigation.legal",
};

export function navTitleKey(href: string, fallbackTitle?: string): string {
  return NAV_HREF_KEYS[href] || (fallbackTitle ? fallbackTitle : "navigation.home");
}

export function navGroupKey(group: string): string {
  return NAV_GROUP_KEYS[group] || "navigation.groupMenu";
}

/** Resolve a navigation label while retaining a useful English fallback when a locale
 * has not yet added a key for a newly consolidated group or item. */
export function navItemLabel(href: string, fallbackTitle: string): string {
  return NAV_HREF_KEYS[href] ? NAV_HREF_KEYS[href] : fallbackTitle;
}

export function navGroupLabel(group: string): string {
  return NAV_GROUP_KEYS[group] ? NAV_GROUP_KEYS[group] : group;
}

type NavTranslator = (key: string) => string;

export function translateNavItem(t: NavTranslator, href: string, fallbackTitle: string): string {
  const key = NAV_HREF_KEYS[href];
  return key ? t(key) : fallbackTitle;
}

export function translateNavGroup(t: NavTranslator, group: string): string {
  const key = NAV_GROUP_KEYS[group];
  return key ? t(key) : group;
}
