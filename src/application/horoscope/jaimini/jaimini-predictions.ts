import type { CharaKarakaResult, CharaKarakaRow, KarakaCode } from "./chara-karaka";
import { karakaLink, describeLink, type JaiminiLink } from "./jaimini-aspects";

export type KarakaPrediction = {
  code: KarakaCode;
  sanskrit: string;
  abbreviation: string;
  planet: string;
  symbol: string;
  sign: string;
  house: number;
  dignity: string | null;
  degree: string;
  rankingDegree: number;
  isRetrograde: boolean;
  nakshatra: string | null;
  signLord: string;
  domain: string;
  houseTheme: string;
  core: string;
  planetCore: string;
  prediction: string;
  planetNote: string | null;
  strengths: string[];
  challenges: string[];
  staticPromise: string;
  dynamicTiming: string;
  calculation: string[];
};

export type KarakaLinkPrediction = {
  fromCode: string;
  toCode: string;
  fromPlanet: string;
  toPlanet: string;
  link: JaiminiLink;
  note: string;
};

export type JaiminiPredictions = {
  convention: string;
  conventionLabel: string;
  retrogradeMode: string;
  methodology: string;
  lagnaSign: string;
  karakas: KarakaPrediction[];
  byCode: Partial<Record<KarakaCode, KarakaPrediction>>;
  links: KarakaLinkPrediction[];
  notes: string[];
};

const HOUSE_DOMAIN: Record<number, { domain: string; theme: string }> = {
  1: { domain: "self, identity, vitality, body", theme: "identity and physical vitality" },
  2: { domain: "speech, family resources, values", theme: "speech, family, and accumulated resources" },
  3: { domain: "effort, siblings, short journeys", theme: "courage, siblings, and initiative" },
  4: { domain: "home, mother, emotional roots", theme: "mother, home, property, and vehicles" },
  5: { domain: "intelligence, children, creative output", theme: "children, education, and creativity" },
  6: { domain: "service, health discipline, obstacles", theme: "service, health, and daily obstacles" },
  7: { domain: "partnership, the public, contracts", theme: "spouse, partnership, and public dealing" },
  8: { domain: "shared resources, research, transformation", theme: "sudden events, research, and transformation" },
  9: { domain: "dharma, mentors, longer journeys", theme: "dharma, mentors, faith, and long journeys" },
  10: { domain: "profession, status, duty", theme: "profession, status, and public duty" },
  11: { domain: "gains, networks, fulfilled aims", theme: "gains, networks, and elder siblings" },
  12: { domain: "retreat, foreign links, expenditure", theme: "retreat, foreign connections, and expenditure" },
};

const AK_PLANET_NOTES: Record<string, string> = {
  Moon: "Emotional, nurturing disposition; inclined to counsel others or influence masses. Lord Krishna archetype. Early-life or maternal struggles may shape the self; emotional security is a core theme.",
  Sun: "Moral strength, authority, leadership, and ego. Lord Rama archetype. High spiritual maturity; self-worth tied to integrity and dharma.",
  Mars: "Aggressive, logical, sporty; drawn to spicy food and peacock imagery. Lord Kartikeya archetype. Early drive, initiative, and a tendency to move away from home; courage and decisive action mark the personality.",
  Jupiter: "Religious, clear-spoken (Vachaspati), and faith-driven. Vamana Avatar archetype. Initial underestimation by others; potential leg or liver concerns; wisdom and expansion are soul themes.",
  Venus: "Luxury-loving, artistic, focused on comfort, aesthetics, and equality. Parashurama and Shukracharya archetypes. Relationships, beauty, and refined tastes shape the self.",
  Saturn: "Hard-working, career-focused, persistent with delayed recognition and heavy responsibility. Kurma Avatar archetype. Potential maternal or leg concerns; endurance and structure define the life path.",
  Mercury: "Analytical, communicative, and curious; the self expresses through speech, learning, and commerce.",
};

function dignityNote(dignity: string | null): string {
  if (dignity === "Exalted") return "exaltation supports easier expression of this karaka's themes";
  if (dignity === "Debilitated") return "debilitation can make this karaka's themes require more conscious effort";
  if (dignity === "Own") return "own-sign placement supports a native, self-directed expression";
  return "neutral dignity — expression depends more on house and aspects";
}

function retrogradeNote(isRetrograde: boolean, planet: string): string {
  if (isRetrograde) {
    return `Retrograde ${planet} may internalise this karaka — results often come through review rather than first attempts.`;
  }
  return `Direct motion — this karaka tends to express outwardly along its natural grain.`;
}

function planetNature(planet: string): string {
  const nature: Record<string, string> = {
    Sun: "authority, vitality, and self-expression",
    Moon: "mind, nourishment, and adaptability",
    Mars: "drive, courage, and decisive action",
    Mercury: "analysis, speech, and commerce",
    Jupiter: "wisdom, expansion, and counsel",
    Venus: "harmony, affection, and aesthetic sense",
    Saturn: "structure, endurance, and responsibility",
    Rahu: "unconventional aims, foreign or amplifying influence",
  };
  return nature[planet] ?? "this graha's natural significations";
}

function akPrediction(row: CharaKarakaRow): KarakaPrediction {
  const mapped = HOUSE_DOMAIN[1] ?? { domain: "self, identity, vitality, body", theme: "identity and physical vitality" };
  const domain = mapped.domain;
  const houseTheme = `1st house — ${mapped.theme}`;
  const core = `${row.sanskrit} (${row.abbreviation}) is the soul significator — ${row.planet} holds the highest in-sign degree (${row.degree.formatted}) and represents the self, core personality, and the traits you carry in abundance.`;
  const planetNote = AK_PLANET_NOTES[row.planet] ?? null;
  const base = `${row.planet} as Atmakaraka colours identity through ${planetNature(row.planet)} in the field of self and vitality. ${dignityNote(row.dignity)}. ${retrogradeNote(row.isRetrograde, row.planet)} Sign lord ${row.signLord} supports how the soul's hunger is worked out.`;
  const prediction = planetNote ? `${base} ${planetNote}` : base;
  return {
    code: "AK",
    sanskrit: row.sanskrit,
    abbreviation: row.abbreviation,
    planet: row.planet,
    symbol: row.symbol,
    sign: row.sign,
    house: row.house,
    dignity: row.dignity,
    degree: row.degree.formatted,
    rankingDegree: row.degree.rankingDegree,
    isRetrograde: row.isRetrograde,
    nakshatra: row.nakshatra,
    signLord: row.signLord,
    domain,
    houseTheme,
    core,
    planetCore: `${row.planet} as Atmakaraka signifies ${planetNature(row.planet)} in the field of self and vitality.`,
    prediction,
    planetNote,
    strengths: [
      `When well-supported, ${row.planet} as AK emphasises ${planetNature(row.planet)} in self-expression and life direction.`,
    ],
    challenges: [
      dignityNote(row.dignity),
      row.isRetrograde ? `Retrograde AK can delay clarity about the self — identity solidifies through reflection.` : "Direct AK expresses the soul's nature outwardly.",
    ],
    staticPromise: "The sign, house, and dignity of AK show the static promise of who you are and the traits you are born with in abundance.",
    dynamicTiming: "Chara Dasha, transits, and Arudha Padas show when the self-themes of AK activate, for how long, and whether activation falls in peak life years.",
    calculation: [
      `Planet = ${row.planet}`,
      `Longitude = ${row.longitude.toFixed(6)}° sidereal`,
      `Degree in sign = ${row.degree.formatted}`,
      `Ranking degree = ${row.degree.rankingDegree.toFixed(6)}°`,
      `Sign = ${row.sign}`,
      `House = ${row.house}`,
      `Dignity = ${row.dignity ?? "—"}`,
      "Convention = Saptakaraka (7 grahas, Sun–Saturn; Rahu/Ketu excluded)",
      row.tiedWith.length ? `Tied with = ${row.tiedWith.join(", ")}` : "No ranking tie",
    ],
  };
}

type KarakaContext = {
  houseTheme: string;
  planetCore: string;
  core: string;
  staticPromise: string;
  dynamicTiming: string;
};

function genericPrediction(row: CharaKarakaRow, ctx: KarakaContext): KarakaPrediction {
  const house = row.house;
  const mapped = HOUSE_DOMAIN[house] ?? { domain: "this life area", theme: "this life area" };
  const domain = mapped.domain;
  const dignity = dignityNote(row.dignity);
  const retro = retrogradeNote(row.isRetrograde, row.planet);
  const core = ctx.core;
  const prediction = `${row.planet} as ${row.abbreviation} (${row.sanskrit}) — ${ctx.planetCore} In this chart it sits in ${row.sign} at ${row.degree.formatted} (house ${house}, ${mapped.theme}). ${dignity}. ${retro} Sign lord ${row.signLord} is a supporting actor for how this karaka manifests.`;
  return {
    code: row.code,
    sanskrit: row.sanskrit,
    abbreviation: row.abbreviation,
    planet: row.planet,
    symbol: row.symbol,
    sign: row.sign,
    house,
    dignity: row.dignity,
    degree: row.degree.formatted,
    rankingDegree: row.degree.rankingDegree,
    isRetrograde: row.isRetrograde,
    nakshatra: row.nakshatra,
    signLord: row.signLord,
    domain,
    houseTheme: ctx.houseTheme,
    core,
    planetCore: ctx.planetCore,
    prediction,
    planetNote: null,
    strengths: [
      `When well-supported, ${row.planet} can emphasise ${planetNature(row.planet)} in the field of ${core.toLowerCase()}.`,
    ],
    challenges: [
      dignity,
      row.isRetrograde ? `Retrograde ${row.planet} internalises this karaka — results come through review.` : `Direct ${row.planet} expresses this karaka outwardly.`,
    ],
    staticPromise: ctx.staticPromise,
    dynamicTiming: ctx.dynamicTiming,
    calculation: [
      `Planet = ${row.planet}`,
      `Longitude = ${row.longitude.toFixed(6)}° sidereal`,
      `Degree in sign = ${row.degree.formatted}`,
      `Ranking degree = ${row.degree.rankingDegree.toFixed(6)}°`,
      `Sign = ${row.sign}`,
      `House = ${house}`,
      `Dignity = ${row.dignity ?? "—"}`,
      row.tiedWith.length ? `Tied with = ${row.tiedWith.join(", ")}` : "No ranking tie",
    ],
  };
}

export function computeJaiminiPredictions(
  result: CharaKarakaResult,
  planets: Array<{ planet: string; sign: string; house: number; longitude: number }>,
  lagna: { lagnaSign: string; lagnaLongitude?: number | null },
): JaiminiPredictions {
  const rows = result.rows;
  const byCode = result.byCode;
  const ak = byCode.AK;
  const dk = byCode.DK;

  const predictions: KarakaPrediction[] = rows.map((row) => {
    if (row.code === "AK") return akPrediction(row);

    const contexts: Record<string, KarakaContext> = {
      AmK: {
        houseTheme: "2nd and 10th houses — career, decision-making, and finances",
        planetCore: "The Amatyakaraka acts like a royal minister, linked to the 2nd and 10th houses; it indicates career direction, decision-making, and finances.",
        core: "career direction, decision-making, and finances (royal minister)",
        staticPromise: "AmK and its house placement show the static promise of vocation and how you contribute through counsel and action.",
        dynamicTiming: "Chara Dasha and transits show when career moves and financial decisions activate through AmK.",
      },
      BK: {
        houseTheme: "3rd house (and opposite 9th) — siblings, courage, father traits",
        planetCore: "The Bhratrukaraka is tied to the 3rd house (and opposite 9th house); it reflects siblings, courage, and father traits.",
        core: "siblings, courage, and father traits",
        staticPromise: "BK shows the static promise of sibling relationships, courage, initiative, and paternal influence.",
        dynamicTiming: "Transits and Chara Dasha show when sibling matters, short journeys, and paternal themes become active.",
      },
      MK: {
        houseTheme: "4th house — mother, property, home, vehicles",
        planetCore: "The Matrukaraka is tied to the 4th house; it indicates mother, property, home, and vehicles.",
        core: "mother, property, home, and vehicles",
        staticPromise: "MK shows the static promise of the emotional foundation — mother, home, property, and conveyances.",
        dynamicTiming: "Chara Dasha and transits show when home, property, and maternal themes activate.",
      },
      PK: {
        houseTheme: "5th house (and opposite 11th) — children, education, creativity, speculation",
        planetCore: "The Putrakaraka is tied to the 5th house (and opposite 11th); it points to children, education, creativity, and stock/speculative interests.",
        core: "children, education, creativity, and speculative interests",
        staticPromise: "PK shows the static promise of progeny, learning, creative output, and risk-taking capacity.",
        dynamicTiming: "Transits and dasha show when children, education, and creative themes become prominent.",
      },
      GK: {
        houseTheme: "6th, 8th, and 12th dusthana houses — obstacles, health, challenges",
        planetCore: "The Gnyatikaraka is associated with the 6th, 8th, and 12th dusthana houses; it highlights obstacles, health issues, or challenges tied to the house or planet it accompanies.",
        core: "obstacles, health issues, and challenges (dusthana karaka)",
        staticPromise: "GK shows where friction, health tests, dusthana challenges, and kin-related friction shape growth.",
        dynamicTiming: "Transits through dusthana houses and dusthana dasha periods activate GK themes.",
      },
      DK: {
        houseTheme: "7th house (and 10th from 10th) — spouse traits, partnership, status influence",
        planetCore: "The Darakaraka is tied to the 7th house (and 10th from 10th); it represents spouse traits, what you seek externally due to inner scarcity, partner dynamics where one person's AK matches the other's DK, and higher status/career influence.",
        core: "spouse traits, partnership, and external status influence",
        staticPromise: "DK shows the static promise of partnership — the spouse archetype you seek and the relational balance you need.",
        dynamicTiming: "Chara Dasha, transits, and Arudha Padas (A7) show when partnership activates and for how long.",
      },
    };

    const ctx = contexts[row.code] ?? {
      houseTheme: `${row.house} house — ${HOUSE_DOMAIN[row.house]?.theme ?? "this life area"}`,
      planetCore: `${row.planet} signifies ${planetNature(row.planet)}.`,
      core: `house ${row.house} significations`,
      staticPromise: `${row.code} shows a static promise tied to house ${row.house}.`,
      dynamicTiming: "Dasha and transits determine when this karaka's themes activate.",
    };

    return genericPrediction(row, {
      houseTheme: ctx.houseTheme,
      core: ctx.core,
      planetCore: ctx.planetCore,
      staticPromise: ctx.staticPromise,
      dynamicTiming: ctx.dynamicTiming,
    });
  });

  const byCodeMap: Partial<Record<KarakaCode, KarakaPrediction>> = {};
  for (const p of predictions) byCodeMap[p.code] = p;

  const links: KarakaLinkPrediction[] = [];
  const pairs: Array<[string, string]> = [
    ["AK", "AmK"],
    ["AK", "DK"],
    ["AmK", "DK"],
    ["AK", "PK"],
    ["MK", "DK"],
  ];
  for (const [from, to] of pairs) {
    const a = byCode[from as KarakaCode];
    const b = byCode[to as KarakaCode];
    if (!a || !b) continue;
    const link = karakaLink(a.planet, a.sign, b.planet, b.sign);
    links.push({
      fromCode: from,
      toCode: to,
      fromPlanet: a.planet,
      toPlanet: b.planet,
      link,
      note: describeLink(link),
    });
  }

  const notes: string[] = [];
  notes.push("Static vs dynamic: yogas and combinations show static promises (what can happen), while Chara Dasha, transits, and Arudha Padas show dynamic timing — when events activate, for how long, and whether activation happens during peak life years.");
  if (ak && dk) {
    notes.push(`Partner mirror: if another person's Atmakaraka is ${dk.planet} (your DK) or your Atmakaraka is ${ak.planet} matches their Darakaraka, Jaimini reads a strong partnership echo — verify with 7th house, Navamsa, dasha, and compatibility.`);
  }

  return {
    convention: result.convention,
    conventionLabel: result.conventionLabel,
    retrogradeMode: result.retrogradeMode,
    methodology: result.methodology,
    lagnaSign: lagna.lagnaSign,
    karakas: predictions,
    byCode: byCodeMap,
    links,
    notes: [...new Set([...result.notes, ...notes])],
  };
}
