import {
  FINANCIAL_ASTROLOGY_RULES,
  getCommodityProfile,
  type FinancialCommodity,
  type RuleOutcome,
} from "./rule-library";

export type FinancialTransitPlanet = {
  planet: string;
  sign: string;
  speedLongitude: number;
  isRetrograde: boolean;
  nakshatra: string;
  nakshatraPada: number;
};

export type SpeedBand = "normal" | "fast" | "very-fast";
export type FinancialResearchOutlook = "neutral" | "volatility-watch" | "mixed";

export type FinancialResearchFactor = {
  ruleId: string;
  title: string;
  outcome: RuleOutcome;
  evidence: string[];
  interpretation: string;
  sourceStatus: string;
};

export type FinancialResearchAnalysis = {
  commodity: FinancialCommodity;
  asOf: string;
  outlook: FinancialResearchOutlook;
  directionalSignal: "not-available";
  confidence: null;
  associatedPlanets: string[];
  factors: FinancialResearchFactor[];
  inactiveDirectionalRules: string[];
  limitations: string[];
};

/**
 * Speed bands transcribed from the supplied research sheet in degrees/day.
 * The sheet's exact edition/page was not supplied, so these are configurable
 * research thresholds, not universal astronomical classifications.
 */
export const PLANET_SPEED_BANDS: Record<string, { fastFrom: number; veryFastFrom: number }> = {
  Saturn: { fastFrom: 0.0908, veryFastFrom: 0.12917 },
  Jupiter: { fastFrom: 0.20611, veryFastFrom: 0.2344 },
  Mars: { fastFrom: 0.6503, veryFastFrom: 0.7697 },
  Venus: { fastFrom: 1.2286, veryFastFrom: 1.26167 },
  Mercury: { fastFrom: 1.7461, veryFastFrom: 1.8922 },
};

/**
 * Display-ready transcription of the supplied Vyapar Ratna speed table.
 * Values are degrees/day used by the calculation engine; arc-minute strings
 * preserve the form shown in the reference image for practitioner review.
 */
export const PLANET_SPEED_REFERENCE = [
  {
    planet: "Saturn",
    normal: "2′00″",
    normalDegrees: 0.033,
    fastFrom: "7′27″",
    veryFastFrom: "7′45″",
  },
  {
    planet: "Jupiter",
    normal: "5′00″",
    normalDegrees: 0.0833,
    fastFrom: "12′22″",
    veryFastFrom: "14′04″",
  },
  {
    planet: "Mars",
    normal: "31′26″",
    normalDegrees: 0.5239,
    fastFrom: "39′01″",
    veryFastFrom: "46′11″",
  },
  {
    planet: "Venus",
    normal: "59′08″",
    normalDegrees: 0.9856,
    fastFrom: "73′43″",
    veryFastFrom: "75′42″",
  },
  {
    planet: "Mercury",
    normal: "59′08″",
    normalDegrees: 0.9856,
    fastFrom: "104′46″",
    veryFastFrom: "113′32″",
  },
] as const;

const BENEFIC_PLANETS = new Set(["Moon", "Jupiter", "Venus", "Mercury"]);
const MALEFIC_PLANETS = new Set(["Sun", "Mars", "Saturn", "Rahu", "Ketu"]);

export function classifyPlanetSpeed(planet: string, speed: number): SpeedBand | null {
  const band = PLANET_SPEED_BANDS[planet];
  if (!band) return null;
  const absoluteSpeed = Math.abs(speed);
  if (absoluteSpeed >= band.veryFastFrom) return "very-fast";
  if (absoluteSpeed >= band.fastFrom) return "fast";
  return "normal";
}

function speedEvidence(planet: FinancialTransitPlanet, speedBand: SpeedBand) {
  const direction = planet.speedLongitude < 0 ? "retrograde" : "direct";
  return [
    `${planet.planet} is ${speedBand} at ${Math.abs(planet.speedLongitude).toFixed(4)}°/day (${direction}).`,
    `${planet.sign} · ${planet.nakshatra} pada ${planet.nakshatraPada}.`,
  ];
}

function natureOf(planet: string) {
  if (BENEFIC_PLANETS.has(planet)) return "traditional benefic lens";
  if (MALEFIC_PLANETS.has(planet)) return "traditional malefic lens";
  return "neutral/unclassified lens";
}

export function evaluateFinancialResearch(input: {
  commodity: FinancialCommodity;
  asOf: Date;
  planets: FinancialTransitPlanet[];
}): FinancialResearchAnalysis {
  const profile = getCommodityProfile(input.commodity);
  const factors: FinancialResearchFactor[] = [];
  const activeRuleIds = new Set<string>();

  for (const planet of input.planets) {
    const speedBand = classifyPlanetSpeed(planet.planet, planet.speedLongitude);
    if (speedBand && speedBand !== "normal" && profile.associatedPlanets.includes(planet.planet)) {
      activeRuleIds.add("motion.speed-bands");
      factors.push({
        ruleId: "motion.speed-bands",
        title: "Planetary speed band",
        outcome: "volatility",
        evidence: speedEvidence(planet, speedBand),
        interpretation: `${planet.planet} is moving in the ${speedBand} band for the selected research profile. Treat this as timing/volatility context, not a directional call.`,
        sourceStatus: "user-provided-unverified",
      });
    }

    if (planet.isRetrograde || Math.abs(planet.speedLongitude) < 0.0001) {
      activeRuleIds.add("motion.retrograde-reversal-watch");
      factors.push({
        ruleId: "motion.retrograde-reversal-watch",
        title: "Retrograde / station reversal watch",
        outcome: "volatility",
        evidence: [
          `${planet.planet} is ${planet.isRetrograde ? "retrograde" : "near-stationary"}.`,
          `${planet.sign} · ${planet.nakshatra} pada ${planet.nakshatraPada}.`,
        ],
        interpretation:
          "The engine flags a review window around changing motion. It does not infer bullish or bearish direction from retrograde status alone.",
        sourceStatus: "user-provided-unverified",
      });
    }

    if (profile.associatedPlanets.includes(planet.planet)) {
      activeRuleIds.add("lens.benefic-malefic");
      factors.push({
        ruleId: "lens.benefic-malefic",
        title: "Planetary nature lens",
        outcome: "neutral",
        evidence: [
          `${planet.planet} is treated as a ${natureOf(planet.planet)} in the supplied tradition lens.`,
        ],
        interpretation:
          "This label is shown for transparent research context. Directional reversal claims remain disabled until their exact source condition is verified.",
        sourceStatus: "user-provided-unverified",
      });
    }
  }

  const bySign = new Map<string, string[]>();
  for (const planet of input.planets) {
    const occupants = bySign.get(planet.sign) ?? [];
    occupants.push(planet.planet);
    bySign.set(planet.sign, occupants);
  }
  for (const [sign, occupants] of bySign) {
    if (occupants.length < 3) continue;
    activeRuleIds.add("market.planetary-cluster");
    factors.push({
      ruleId: "market.planetary-cluster",
      title: "Planetary sign cluster",
      outcome: "volatility",
      evidence: [`${occupants.length} bodies share ${sign}: ${occupants.join(", ")}.`],
      interpretation:
        "A concentrated sign cluster is surfaced as an activity/volatility watch. No directional outcome is forced.",
      sourceStatus: "user-provided-unverified",
    });
  }

  const enabledRules = FINANCIAL_ASTROLOGY_RULES.filter((rule) => rule.enabledForResearch);
  const inactiveDirectionalRules = FINANCIAL_ASTROLOGY_RULES.filter(
    (rule) =>
      !rule.enabledForResearch &&
      rule.outcomes.some((outcome) => outcome === "bullish" || outcome === "bearish"),
  ).map((rule) => rule.id);
  const volatilityFactors = factors.filter((factor) => factor.outcome === "volatility").length;
  const hasConflictingDirectionalRules = factors.some(
    (factor) => factor.outcome === "bullish" || factor.outcome === "bearish",
  );

  return {
    commodity: input.commodity,
    asOf: input.asOf.toISOString(),
    outlook: hasConflictingDirectionalRules
      ? "mixed"
      : volatilityFactors > 0
        ? "volatility-watch"
        : "neutral",
    directionalSignal: "not-available",
    confidence: null,
    associatedPlanets: profile.associatedPlanets,
    factors,
    inactiveDirectionalRules: inactiveDirectionalRules.filter(
      (id) => enabledRules.every((rule) => rule.id !== id) || !activeRuleIds.has(id),
    ),
    limitations: [
      "No market price, OHLCV, volume, news or macroeconomic data is connected to this calculation.",
      "Directional Teji/Mandi rules from the supplied notes remain disabled until exact source conditions are verified.",
      "This is experimental astrological research, not financial advice or a prediction of returns.",
    ],
  };
}
