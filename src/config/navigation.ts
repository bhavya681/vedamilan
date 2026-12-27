import { routes } from "@/lib/constants/routes";
import type { WorkspaceMode } from "@/lib/workspace/mode";

export type NavItem = {
  title: string;
  href: string;
  description?: string;
  external?: boolean;
  group?: string;
  /** Which workspace modes show this item. Omit = both (shared). */
  modes?: WorkspaceMode[];
};

/** Keep landing nav short — product-first, like top matrimony apps */
export const mainNav: NavItem[] = [
  { title: "How it works", href: "/#how", description: "Platform capabilities" },
  { title: "Compatibility", href: "/#compatibility", description: "Guna Milan & AI" },
  { title: "Pricing", href: routes.pricing, description: "Membership plans" },
  { title: "FAQ", href: routes.faq, description: "Common questions" },
];

export const footerNav: Record<string, NavItem[]> = {
  Product: [
    { title: "AI Matchmaking", href: "/#features" },
    { title: "Kundli", href: routes.kundli },
    { title: "Compatibility", href: routes.compatibility },
    { title: "Pricing", href: routes.pricing },
  ],
  Company: [
    { title: "About", href: routes.about },
    { title: "Blog", href: routes.blog },
    { title: "Contact", href: routes.contact },
    { title: "Help", href: routes.help },
  ],
  Legal: [
    { title: "Privacy", href: routes.privacy },
    { title: "Terms", href: routes.terms },
    { title: "Cookies", href: routes.cookies },
  ],
};

/**
 * Dashboard nav — filtered by workspace mode in shell components.
 * Shared items (no `modes`) appear in every mode.
 */
export const dashboardNav: NavItem[] = [
  {
    title: "Astrology home",
    href: routes.astrology,
    group: "Main",
    modes: ["astrology"],
  },
  {
    title: "Matrimony home",
    href: routes.matrimony,
    group: "Main",
    modes: ["matrimony"],
  },
  {
    title: "Wisdom home",
    href: routes.vedicWisdom,
    group: "Main",
    modes: ["wisdom"],
  },
  { title: "My Kundli", href: routes.kundli, group: "My Chart", modes: ["astrology"] },
  {
    title: "Planets & Nakshatra",
    href: routes.planets,
    group: "My Chart",
    modes: ["astrology"],
  },
  { title: "Varna & Gana", href: routes.natalProfile, group: "My Chart", modes: ["astrology"] },
  { title: "Dashas", href: routes.astrologyDasha, group: "My Chart", modes: ["astrology"] },
  {
    title: "Yogas & Doshas",
    href: routes.astrologyYogas,
    group: "My Chart",
    modes: ["astrology"],
  },
  {
    title: "Divisional Charts",
    href: routes.astrologyDivisionalCharts,
    group: "My Chart",
    modes: ["astrology"],
  },
  { title: "Birth Details", href: routes.birthDetails, group: "My Chart", modes: ["astrology"] },

  {
    title: "Horoscope & Predictions",
    href: routes.horoscope,
    description: "Today, week, and month guidance",
    group: "Today & Timing",
    modes: ["astrology"],
  },
  {
    title: "Gochar",
    href: routes.astrologyGochar,
    group: "Today & Timing",
    modes: ["astrology"],
  },
  {
    title: "Hora Kundali",
    href: routes.astrologyHora,
    group: "Today & Timing",
    modes: ["astrology"],
  },
  {
    title: "Prashna Kundali",
    href: routes.astrologyPrashna,
    group: "Today & Timing",
    modes: ["astrology"],
  },
  {
    title: "Life Timeline",
    href: routes.lifeTimeline,
    group: "Today & Timing",
    modes: ["astrology"],
  },
  {
    title: "Vedic Calendar",
    href: routes.astrologyPanchanga,
    description: "Panchanga, festivals, transits, and muhurta",
    group: "Today & Timing",
    modes: ["astrology"],
  },

  {
    title: "Trading desk",
    href: routes.trading,
    description: "Time-aware planetary motion and transit tracking",
    group: "Trading",
    modes: ["trading"],
  },
  {
    title: "Planet motion",
    href: routes.tradingTransits,
    description: "Speed, direction, nakshatra and pada at any time",
    group: "Trading",
    modes: ["trading"],
  },
  {
    title: "Sarvatobhadra Analysis",
    href: routes.tradingSarvatobhadra,
    description: "Transit vedha, nakshatra rays and market-time research context",
    group: "Trading",
    modes: ["trading"],
  },
  { title: "Trading Calendar", href: routes.tradingCalendar, group: "Trading", modes: ["trading"] },
  { title: "Capital & Risk", href: routes.tradingRisk, group: "Practice", modes: ["trading"] },
  { title: "Trading Guru", href: routes.tradingGuru, group: "Guidance", modes: ["trading"] },
  {
    title: "Vyapar-Shiksha",
    href: routes.tradingEducation,
    group: "Guidance",
    modes: ["trading"],
  },

  {
    title: "Planet Strength",
    href: routes.astrologyPlanetStrength,
    group: "Advanced Analysis",
    modes: ["astrology"],
  },
  {
    title: "Shadbala",
    href: routes.astrologyShadbala,
    group: "Advanced Analysis",
    modes: ["astrology"],
  },
  {
    title: "Ashtakavarga",
    href: routes.astrologyAshtakavarga,
    group: "Advanced Analysis",
    modes: ["astrology"],
  },
  {
    title: "Jaimini Karakas",
    href: routes.astrologyJaimini,
    group: "Advanced Analysis",
    modes: ["astrology"],
  },
  {
    title: "BNN",
    href: routes.astrologyBnn,
    group: "Advanced Analysis",
    modes: ["astrology"],
  },
  {
    title: "Marriage Intelligence",
    href: routes.astrologyMarriageIntelligence,
    group: "Advanced Analysis",
    modes: ["astrology"],
  },
  {
    title: "Celebrity Charts",
    href: routes.astrologyCelebrities,
    group: "Advanced Analysis",
    modes: ["astrology"],
  },
  {
    title: "Chart Comparison",
    href: routes.astrologyChartComparison,
    group: "Advanced Analysis",
    modes: ["astrology"],
  },
  {
    title: "Numerology",
    href: routes.numerology,
    group: "Advanced Analysis",
    modes: ["astrology"],
  },
  {
    title: "Celestial Horizon",
    href: routes.astrologyNorthHorizon,
    group: "Advanced Analysis",
    modes: ["astrology"],
  },

  { title: "AI Guru", href: routes.aiInsights, group: "Guidance & Learning", modes: ["astrology"] },
  {
    title: "Virtual Astrologers",
    href: routes.consultation,
    description: "Choose a tradition lens for chat or voice",
    group: "Guidance & Learning",
    modes: ["astrology"],
  },
  {
    title: "Remedies & Sadhana",
    href: routes.astrologyRemedies,
    group: "Guidance & Learning",
    modes: ["astrology"],
  },
  { title: "Lal Kitab", href: routes.lalKitab, group: "Guidance & Learning", modes: ["astrology"] },

  { title: "Matches", href: routes.matches, group: "Discover", modes: ["matrimony"] },
  { title: "Search", href: routes.search, group: "Discover", modes: ["matrimony"] },
  { title: "Compatibility", href: routes.compatibility, group: "Discover", modes: ["matrimony"] },
  {
    title: "Marriage AI Guru",
    href: routes.marriageGuru,
    group: "Discover",
    modes: ["matrimony"],
  },
  {
    title: "Precautions",
    href: routes.matrimonyPrecautions,
    description: "Chart cautions for marriage",
    group: "Discover",
    modes: ["matrimony"],
  },
  {
    title: "Partner preferences",
    href: routes.preferences,
    group: "Discover",
    modes: ["matrimony"],
  },
  {
    title: "Situational quiz",
    href: routes.situationalAlignment,
    group: "Discover",
    modes: ["matrimony"],
  },

  { title: "Messages", href: routes.chat, group: "Connect", modes: ["matrimony"] },
  { title: "Connections", href: routes.connections, group: "Connect", modes: ["matrimony"] },
  { title: "Shortlist", href: routes.shortlisted, group: "Connect", modes: ["matrimony"] },
  { title: "Your Connection", href: routes.yourConnection, group: "Connect", modes: ["matrimony"] },

  { title: "Ask the Sages", href: routes.askTheSages, group: "Wisdom", modes: ["wisdom"] },
  { title: "Wisdom Journal", href: routes.wisdomJournal, group: "Wisdom", modes: ["wisdom"] },

  { title: "My profile", href: routes.profile, group: "Account" },
  { title: "Notifications", href: routes.notifications, group: "Account" },
  { title: "Premium", href: routes.premium, group: "Account" },
  { title: "Settings", href: routes.settings, group: "Account" },
];

export function navForMode(mode: WorkspaceMode): NavItem[] {
  return dashboardNav.filter((item) => !item.modes || item.modes.includes(mode));
}

const GROUP_ORDER: Record<WorkspaceMode, string[]> = {
  astrology: [
    "Main",
    "My Chart",
    "Today & Timing",
    "Advanced Analysis",
    "Guidance & Learning",
    "Account",
  ],
  matrimony: ["Main", "Discover", "Connect", "Account"],
  wisdom: ["Main", "Wisdom", "Account"],
  trading: ["Main", "Trading", "Practice", "Guidance", "Account"],
};

export function navGroupsForMode(mode: WorkspaceMode): string[] {
  const present = new Set(navForMode(mode).map((item) => item.group ?? "Menu"));
  const ordered = (GROUP_ORDER[mode] || []).filter((group) => present.has(group));
  for (const group of present) {
    if (!ordered.includes(group)) ordered.push(group);
  }
  return ordered;
}

export const adminNav: NavItem[] = [
  { title: "Overview", href: routes.admin },
  { title: "Users", href: routes.adminUsers },
  { title: "Reports", href: routes.adminReports },
  { title: "Payments", href: routes.adminPayments },
  { title: "AI Usage", href: routes.adminAi },
  { title: "Analytics", href: routes.adminAnalytics },
  { title: "CMS", href: routes.adminCms },
];
