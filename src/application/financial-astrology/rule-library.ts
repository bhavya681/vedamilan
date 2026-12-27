/**
 * Financial astrology rule metadata.
 *
 * The supplied Vyapar Ratna notes do not include a verifiable edition/page
 * reference. Rules are therefore deliberately tagged as user-provided and
 * unverified until a reviewer supplies the exact source citation. No rule in
 * this file is presented as a financial fact or a guaranteed market signal.
 */

export type FinancialCommodity =
  | "gold"
  | "silver"
  | "copper"
  | "aluminium"
  | "zinc"
  | "nickel"
  | "lead"
  | "crude-oil"
  | "natural-gas"
  | "wheat"
  | "rice"
  | "cotton"
  | "sugar";

export type RuleOutcome = "bullish" | "bearish" | "neutral" | "volatility";
export type RuleVerificationStatus = "user-provided-unverified" | "research-only";

export type FinancialAstrologySource = {
  title: string;
  authors: string;
  verificationStatus: RuleVerificationStatus;
  pageReference: string | null;
  note: string;
};

export type FinancialAstrologyRule = {
  id: string;
  title: string;
  summary: string;
  conditions: string[];
  outcomes: RuleOutcome[];
  commodities: FinancialCommodity[];
  horizons: string[];
  enabledForResearch: boolean;
  source: FinancialAstrologySource;
};

export type CommodityProfile = {
  id: FinancialCommodity;
  label: string;
  category: "precious-metal" | "industrial-metal" | "energy" | "agriculture";
  associatedPlanets: string[];
  note: string;
  source: FinancialAstrologySource;
};

const suppliedNotesSource: FinancialAstrologySource = {
  title: "Vyapar Ratna notes supplied for KUNDLIV research",
  authors: "Pt. Gopesh Kumar Ojha / Pt. Hardev Sharma Trivedi (attribution supplied by user)",
  verificationStatus: "user-provided-unverified",
  pageReference: null,
  note: "Exact edition, page and original-language passage were not supplied; independently verify before publication.",
};

const researchOnlySource: FinancialAstrologySource = {
  ...suppliedNotesSource,
  verificationStatus: "research-only",
};

const allCommodities: FinancialCommodity[] = [
  "gold",
  "silver",
  "copper",
  "aluminium",
  "zinc",
  "nickel",
  "lead",
  "crude-oil",
  "natural-gas",
  "wheat",
  "rice",
  "cotton",
  "sugar",
];

export const COMMODITY_PROFILES: CommodityProfile[] = [
  {
    id: "gold",
    label: "Gold",
    category: "precious-metal",
    associatedPlanets: ["Sun", "Jupiter"],
    note: "Traditional association used as a research lens, not a validated price model.",
    source: suppliedNotesSource,
  },
  {
    id: "silver",
    label: "Silver",
    category: "precious-metal",
    associatedPlanets: ["Moon", "Venus"],
    note: "Traditional association used as a research lens, not a validated price model.",
    source: suppliedNotesSource,
  },
  ...(
    [
      ["copper", "Copper", "industrial-metal", ["Mars", "Sun"]],
      ["aluminium", "Aluminium", "industrial-metal", ["Saturn", "Mercury"]],
      ["zinc", "Zinc", "industrial-metal", ["Jupiter", "Mercury"]],
      ["nickel", "Nickel", "industrial-metal", ["Mars", "Saturn"]],
      ["lead", "Lead", "industrial-metal", ["Saturn"]],
      ["crude-oil", "Crude Oil", "energy", ["Mars", "Rahu"]],
      ["natural-gas", "Natural Gas", "energy", ["Rahu", "Mercury"]],
      ["wheat", "Wheat", "agriculture", ["Jupiter", "Moon"]],
      ["rice", "Rice", "agriculture", ["Moon", "Venus"]],
      ["cotton", "Cotton", "agriculture", ["Venus", "Mercury"]],
      ["sugar", "Sugar", "agriculture", ["Venus", "Jupiter"]],
    ] as const
  ).map(([id, label, category, associatedPlanets]) => ({
    id,
    label,
    category,
    associatedPlanets: [...associatedPlanets],
    note: "Placeholder commodity mapping; verify tradition and source before enabling directional rules.",
    source: researchOnlySource,
  })),
];

export const FINANCIAL_ASTROLOGY_RULES: FinancialAstrologyRule[] = [
  {
    id: "motion.speed-bands",
    title: "Planetary speed band",
    summary:
      "Compare a planet's absolute longitude speed with the supplied normal, fast and very-fast bands.",
    conditions: [
      "Planet has a Swiss Ephemeris longitude speed",
      "Planet is Saturn, Jupiter, Mars, Venus or Mercury",
    ],
    outcomes: ["volatility", "neutral"],
    commodities: allCommodities,
    horizons: ["intraday", "1-day", "3-day", "7-day"],
    enabledForResearch: true,
    source: suppliedNotesSource,
  },
  {
    id: "motion.retrograde-reversal-watch",
    title: "Retrograde / station reversal watch",
    summary:
      "A retrograde or near-stationary planet is shown as a timing and reversal-watch factor, never as an automatic direction.",
    conditions: ["Planet is retrograde or longitude speed is near zero"],
    outcomes: ["volatility", "neutral"],
    commodities: allCommodities,
    horizons: ["intraday", "1-day", "3-day", "7-day", "15-day", "30-day"],
    enabledForResearch: true,
    source: suppliedNotesSource,
  },
  {
    id: "market.planetary-cluster",
    title: "Planetary sign cluster",
    summary:
      "Three or more tracked bodies in one sign are surfaced as an activity/volatility cluster.",
    conditions: ["At least three tracked bodies occupy one sidereal sign"],
    outcomes: ["volatility", "neutral"],
    commodities: allCommodities,
    horizons: ["intraday", "1-day", "3-day"],
    enabledForResearch: true,
    source: suppliedNotesSource,
  },
  {
    id: "lens.benefic-malefic",
    title: "Benefic / malefic tradition lens",
    summary:
      "Labels the traditional planetary-nature lens for transparent review; it does not reverse direction automatically.",
    conditions: ["Planet is classified by the supplied traditional lens"],
    outcomes: ["neutral"],
    commodities: allCommodities,
    horizons: ["intraday", "1-day", "3-day", "7-day", "15-day", "30-day"],
    enabledForResearch: true,
    source: suppliedNotesSource,
  },
  {
    id: "moon.vargottama-move",
    title: "Moon Vargottama move note",
    summary:
      "The supplied note says Moon Vargottama may correspond with a stronger move; this requires D1/D9 Moon data and source verification.",
    conditions: ["Transit or reference Moon is proven Vargottama"],
    outcomes: ["volatility"],
    commodities: ["silver", "gold"],
    horizons: ["intraday", "1-day", "3-day"],
    enabledForResearch: false,
    source: researchOnlySource,
  },
  {
    id: "vedha.directional-reversal",
    title: "Vedha directional reversal rule",
    summary:
      "The supplied material references Vedha and opposite Teji/Mandi effects, but the exact condition and original wording are not sufficiently legible for safe activation.",
    conditions: ["Exact Vedha condition and source passage must be verified"],
    outcomes: ["bullish", "bearish"],
    commodities: allCommodities,
    horizons: ["intraday", "1-day", "3-day", "7-day"],
    enabledForResearch: false,
    source: researchOnlySource,
  },
];

export function getCommodityProfile(commodity: FinancialCommodity) {
  return COMMODITY_PROFILES.find((profile) => profile.id === commodity) ?? COMMODITY_PROFILES[0]!;
}

export function getFinancialRule(id: string) {
  return FINANCIAL_ASTROLOGY_RULES.find((rule) => rule.id === id) ?? null;
}
