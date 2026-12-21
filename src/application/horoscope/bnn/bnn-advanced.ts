import { longitudeToSign, SIGNS } from "@/application/horoscope/vedic-constants";
import type { BnnPlanet } from "./bnn-patterns";

export type BnnQuestion =
  | "career"
  | "business"
  | "wealth"
  | "marriage"
  | "relationships"
  | "property"
  | "education"
  | "spirituality"
  | "family"
  | "general";

export type BnnSignGroup = {
  label: "1-5-9" | "3-7-11" | "2-6-10" | "4-8-12";
  signs: string[];
  planets: string[];
};

export type BnnDegreeSequenceRow = {
  planet: string;
  sign: string;
  degreeInSign: number;
  longitude: number | null;
  isRetrograde: boolean;
  order: number;
};

export type BnnRetrogradeInfluence = {
  planet: string;
  actualSign: string;
  previousSign: string;
  isRetrograde: boolean;
  included: boolean;
  explanation: string;
};

export type BnnAdvancedHit = {
  id: string;
  question: BnnQuestion;
  planets: string[];
  relationship: "same_sign" | "trinal" | "degree_sequence";
  title: string;
  technicalExplanation: string;
  supportiveExpression: string;
  challengingExpression: string;
  timingIndicators: string[];
  confidence: "low" | "moderate";
  limitation: string;
};

export type BnnAdvancedAnalysis = {
  question: BnnQuestion;
  methodology: string;
  jupiterReference: { sign: string | null; signId: number | null };
  signGroups: BnnSignGroup[];
  degreeSequence: BnnDegreeSequenceRow[];
  transitPlanets: Array<{ planet: string; sign: string }>;
  retrogradeInfluences: BnnRetrogradeInfluence[];
  hits: BnnAdvancedHit[];
  transitActivations: Array<{
    hitId: string;
    transitPlanet: string;
    natalPlanet: string;
    transitSign: string;
    status: "activated";
    explanation: string;
  }>;
  limitations: string[];
};

const QUESTION_PLANETS: Record<BnnQuestion, string[]> = {
  career: ["Saturn", "Sun", "Mercury", "Jupiter"],
  business: ["Saturn", "Venus", "Mercury", "Rahu"],
  wealth: ["Jupiter", "Venus", "Saturn", "Mercury"],
  marriage: ["Venus", "Jupiter", "Mars", "Moon"],
  relationships: ["Venus", "Jupiter", "Mars", "Moon"],
  property: ["Mars", "Moon", "Saturn", "Venus"],
  education: ["Mercury", "Jupiter", "Moon", "Venus"],
  spirituality: ["Jupiter", "Ketu", "Saturn", "Moon"],
  family: ["Jupiter", "Venus", "Moon", "Mars"],
  general: ["Sun", "Moon", "Mars", "Mercury", "Jupiter", "Venus", "Saturn", "Rahu", "Ketu"],
};

const RULES: Array<{
  id: string;
  planets: string[];
  questions: BnnQuestion[];
  title: string;
  supportive: string;
  challenging: string;
}> = [
  { id: "saturn-venus", planets: ["Saturn", "Venus"], questions: ["career", "wealth", "business"], title: "Saturn–Venus material effort link", supportive: "Self-earned wealth, disciplined creative work, and sustained professional activity can become important themes.", challenging: "Results may feel delayed or tied to duty, pressure, or overwork; comfort should not replace practical planning." },
  { id: "saturn-venus-mercury", planets: ["Saturn", "Venus", "Mercury"], questions: ["career", "business", "wealth"], title: "Saturn–Venus–Mercury enterprise link", supportive: "Commerce, systems, analysis, design, or structured business activity may receive support when timing agrees.", challenging: "Complex decisions, commercial pressure, or a tendency to over-optimise can require balance." },
  { id: "saturn-venus-mercury-rahu", planets: ["Saturn", "Venus", "Mercury", "Rahu"], questions: ["business", "career", "wealth"], title: "Unconventional enterprise expansion link", supportive: "Digital, foreign, unusual, or scaling opportunities may become visible through business effort.", challenging: "Growth can amplify volatility, unclear incentives, or speculative risk; verify contracts and cash flow." },
  { id: "jupiter-venus", planets: ["Jupiter", "Venus"], questions: ["wealth", "family", "marriage", "relationships"], title: "Jupiter–Venus resource and relationship link", supportive: "Family resources, comfort, generosity, and relationship support may be easier to cultivate.", challenging: "Indulgence, blurred financial boundaries, or over-promising may need conscious limits." },
  { id: "jupiter-venus-rahu", planets: ["Jupiter", "Venus", "Rahu"], questions: ["wealth", "business", "relationships"], title: "Expanded material opportunity link", supportive: "Large networks, international contexts, or ambitious material goals may receive momentum.", challenging: "The same expansion can magnify excess, misleading advice, or unrealistic expectations." },
  { id: "mars-moon-saturn", planets: ["Mars", "Moon", "Saturn"], questions: ["property", "family", "wealth"], title: "Property and family responsibility link", supportive: "Property, inherited assets, construction, or practical family responsibilities may demand focused action.", challenging: "Family stress, repairs, conflict, or slow-moving obligations should be handled with documentation and patience." },
  { id: "saturn-sun-mercury", planets: ["Saturn", "Sun", "Mercury"], questions: ["career", "business"], title: "Administration and management link", supportive: "Governance, management, technical administration, and organisational responsibility can be emphasised.", challenging: "Authority friction, bureaucracy, or communication under pressure may require clear escalation paths." },
  { id: "saturn-ketu", planets: ["Saturn", "Ketu"], questions: ["career", "spirituality", "education"], title: "Research and technical investigation link", supportive: "Research, coding, law, occult study, debugging, and deep investigation can become meaningful directions.", challenging: "Isolation, detachment, or tunnel vision may reduce collaboration unless deliberately balanced." },
  { id: "saturn-moon", planets: ["Saturn", "Moon"], questions: ["family", "career", "relationships"], title: "Emotional responsibility link", supportive: "Serious thinking, counselling, empathy, and dependable care can become strengths.", challenging: "Emotional heaviness or duty fatigue may need rest, boundaries, and human support." },
  { id: "jupiter-ketu", planets: ["Jupiter", "Ketu"], questions: ["spirituality", "education"], title: "Spiritual inquiry link", supportive: "Introspection, philosophical study, and a search for meaning may receive emphasis.", challenging: "Conflicting teachers or premature certainty should be met with verification and humility." },
];

function signId(sign: string): number {
  return SIGNS.indexOf(sign as (typeof SIGNS)[number]);
}

function signAt(base: number, offset: number): string {
  return SIGNS[(base + offset + 120) % 12] ?? "Aries";
}

function allSameOrTrinal(signs: string[]): "same_sign" | "trinal" | null {
  if (!signs.length) return null;
  if (signs.every((sign) => sign === signs[0])) return "same_sign";
  const base = signId(signs[0]!);
  if (base < 0) return null;
  return signs.every((sign) => {
    const current = signId(sign);
    const diff = (current - base + 12) % 12;
    return diff === 0 || diff === 4 || diff === 8;
  }) ? "trinal" : null;
}

function degreeInSign(planet: BnnPlanet): number | null {
  return typeof planet.longitude === "number" && Number.isFinite(planet.longitude)
    ? longitudeToSign(planet.longitude).degreeInSign
    : null;
}

function canonicalisePlanet(planet: BnnPlanet): BnnPlanet {
  if (typeof planet.longitude !== "number" || !Number.isFinite(planet.longitude)) return planet;
  return { ...planet, sign: longitudeToSign(planet.longitude).sign };
}

function relevant(planets: string[], question: BnnQuestion): boolean {
  const allowed = new Set(QUESTION_PLANETS[question]);
  return planets.some((planet) => allowed.has(planet));
}

export function buildBnnAdvancedAnalysis(input: {
  planets: BnnPlanet[];
  question?: BnnQuestion;
  transitPlanets?: Array<{ planet: string; sign: string }>;
  retrogradePreviousSign?: boolean;
  currentMaha?: string | null;
  currentAntar?: string | null;
}): BnnAdvancedAnalysis {
  const question = input.question ?? "general";
  // Exact longitude is authoritative at 0°/30°/360° sign boundaries. The stored sign is
  // retained by the chart engine, but this layer canonicalises it before grouping so a stale
  // display sign cannot move a planet into the wrong Jupiter group.
  const planets = input.planets
    .map(canonicalisePlanet)
    .filter((planet) => signId(planet.sign) >= 0);
  const jupiter = planets.find((planet) => planet.planet === "Jupiter");
  const jupiterId = jupiter ? signId(jupiter.sign) : -1;
  const groupDefs = [
    ["1-5-9", [0, 4, 8]],
    ["3-7-11", [2, 6, 10]],
    ["2-6-10", [1, 5, 9]],
    ["4-8-12", [3, 7, 11]],
  ] as const;
  const signGroups: BnnSignGroup[] = groupDefs.map(([label, offsets]) => {
    const signs = jupiterId >= 0 ? offsets.map((offset) => signAt(jupiterId, offset)) : [];
    return { label, signs, planets: planets.filter((planet) => signs.includes(planet.sign)).map((planet) => planet.planet) };
  });
  const degreeSequence = planets
    .map((planet) => ({ planet: planet.planet, sign: planet.sign, degreeInSign: degreeInSign(planet), longitude: planet.longitude ?? null, isRetrograde: Boolean(planet.isRetrograde) }))
    .filter((row): row is Omit<BnnDegreeSequenceRow, "order"> & { degreeInSign: number } => row.degreeInSign !== null)
    .sort((a, b) => a.degreeInSign - b.degreeInSign)
    .map((row, index) => ({ ...row, order: index + 1 }));
  const retrogradeInfluences = planets.filter((planet) => planet.isRetrograde).map((planet) => {
    const id = signId(planet.sign);
    const previousSign = id >= 0 ? signAt(id, -1) : planet.sign;
    return {
      planet: planet.planet,
      actualSign: planet.sign,
      previousSign,
      isRetrograde: true,
      included: input.retrogradePreviousSign !== false,
      explanation: input.retrogradePreviousSign === false
        ? "Actual sign only; the configurable previous-sign BNN interpretation is disabled."
        : `Actual position remains ${planet.sign}; this BNN interpretation also reviews ${previousSign} as a previous-sign influence.`
    };
  });
  const byName = new Map(planets.map((planet) => [planet.planet, planet]));
  const hits: BnnAdvancedHit[] = [];
  const seenCombinations = new Set<string>();
  for (const rule of RULES) {
    if (!rule.questions.includes(question) && question !== "general") continue;
    const matched = rule.planets.filter((planet) => byName.has(planet));
    if (matched.length < rule.planets.length || !relevant(rule.planets, question)) continue;
    const relationship = allSameOrTrinal(
      rule.planets.map((planet) => byName.get(planet)!.sign),
    ) ?? (() => {
      const orderedRows = degreeSequence.filter((row) => rule.planets.includes(row.planet));
      const orderSpan = orderedRows.length
        ? Math.max(...orderedRows.map((row) => row.order)) - Math.min(...orderedRows.map((row) => row.order))
        : Number.POSITIVE_INFINITY;
      return orderedRows.length === rule.planets.length && orderSpan < rule.planets.length
        ? "degree_sequence" as const
        : null;
    })();
    if (!relationship) continue;
    const combinationKey = `${question}:${rule.id}:${rule.planets.slice().sort().join("+")}`;
    if (seenCombinations.has(combinationKey)) continue;
    seenCombinations.add(combinationKey);
    hits.push({
      id: `advanced:${rule.id}:${question}`,
      question,
      planets: rule.planets,
      relationship,
      title: rule.title,
      technicalExplanation: `${rule.planets.join(" + ")} are linked by ${relationship === "same_sign" ? "same-sign" : relationship === "trinal" ? "1-5-9 sign trinal" : "degree-order"} analysis. Jupiter reference: ${jupiter?.sign ?? "unavailable"}.`,
      supportiveExpression: rule.supportive,
      challengingExpression: rule.challenging,
      timingIndicators: [
        input.currentMaha ? `Current Vimshottari Mahadasha: ${input.currentMaha}.` : "Vimshottari Mahadasha unavailable.",
        input.currentAntar ? `Current Antardasha: ${input.currentAntar}.` : "Antardasha unavailable.",
        "Review Jupiter, Saturn, Rahu and Ketu transits before treating this as active timing.",
      ],
      confidence: relationship === "same_sign" ? "moderate" : "low",
      limitation: "A practitioner-derived BNN combination is an interpretive indicator, not a guaranteed event or profession.",
    });
  }
  const transitActivations = (input.transitPlanets ?? []).flatMap((transit) => {
    const natal = planets.filter((planet) => planet.sign === transit.sign || (transit.planet === "Jupiter" && jupiterId >= 0 && [0, 4, 8].includes((signId(transit.sign) - jupiterId + 12) % 12)));
    return hits.flatMap((hit) => natal.filter((planet) => hit.planets.includes(planet.planet)).map((planet) => ({ hitId: hit.id, transitPlanet: transit.planet, natalPlanet: planet.planet, transitSign: transit.sign, status: "activated" as const, explanation: `${transit.planet} is transiting ${transit.sign}, connecting with natal ${planet.planet}. This activates a review window; it does not guarantee an event.` })));
  });
  return {
    question,
    methodology: "BNN advanced layer: Jupiter-reference sign groups, same-sign/trinal relationships, degree ordering, and an explicitly configurable retrograde previous-sign interpretation. It is kept separate from Parashari aspects and is not presented as proven prediction.",
    jupiterReference: { sign: jupiter?.sign ?? null, signId: jupiterId >= 0 ? jupiterId : null },
    signGroups,
    degreeSequence,
    transitPlanets: (input.transitPlanets ?? [])
      .filter((transit) => signId(transit.sign) >= 0)
      .map((transit) => ({ planet: transit.planet, sign: transit.sign })),
    retrogradeInfluences,
    hits,
    transitActivations,
    limitations: ["BNN traditions vary by practitioner; this implementation exposes its chosen method.", "No single combination is sufficient for a prediction.", "Timing requires dasha and transit support and remains probabilistic."]
  };
}
