import { NAKSHATRAS } from "@/application/horoscope/vedic-constants";
import {
  getNakshatraDetails,
  nakshatraIndexOf,
  nakshatraNadi,
  padaNavamsa,
  padaPurushartha,
  resolveNakshatraName,
  vimshottariLordOf,
  vimshottariYearsOf,
} from "@/application/horoscope/nakshatra-catalog";

export type NakshatraPrediction = {
  name: string;
  index: number;
  nadi: "Adi" | "Madhya" | "Antya";
  lord: string;
  lordYears: number;
  pada: number;
  padaSign: string;
  padaPurushartha: string;
  degree: string;
  longitude: number;
  detail: ReturnType<typeof getNakshatraDetails>;
  personality: string[];
  mindset: string;
  career: string[];
  workEnvironment: string;
  relationship: string[];
  marriage: string[];
  wealth: string[];
  spirituality: string[];
  health: string[];
  ancestors: string[];
  compatibility: string[];
  deshKaalPatra: string[];
  calculation: string[];
};

export type NakshatraPredictions = {
  available: boolean;
  method: string;
  birthNakshatra: NakshatraPrediction | null;
  moonNakshatra: NakshatraPrediction | null;
  compatibility: {
    sampat: NakshatraPrediction | null;
    atimitra: NakshatraPrediction | null;
    note: string;
  };
  notes: string[];
};

const NAKSHATRA_CAREER: Record<string, string[]> = {
  Ashwini: [
    "Healing and medical professions (Ashwini Kumaras celestial healers).",
    "Medical work especially when Venus is linked to medicine.",
    "Pioneering, swift action, new beginnings.",
  ],
  Bharani: [
    "Creative nurture and transformative work.",
    "After-struggle success and wealth building.",
    "Disciplined, responsibility-heavy roles.",
  ],
  Krittika: [
    "Authority and leadership (Aries nakshatra).",
    "Sharp intellect, purification, critical analysis.",
    "Fiery, action-oriented professions.",
  ],
  Rohini: [
    "Material prosperity, beauty, creative expression.",
    "Fertile, growth-oriented fields.",
    "Grounded, stable work.",
  ],
  Mrigashira: [
    "Discovery, research, communication.",
    "Travel, subtle intuition, seeking.",
  ],
  Ardra: [
    "Intense, transformative work after upheaval.",
    "Service to marginalized or stray beings.",
    "Focused discipline and endurance.",
  ],
  Punarvasu: [
    "Return and repetition themes (return after gaps).",
    "Renewed energy, adaptable wisdom.",
    "Restoration-oriented roles.",
  ],
  Pushya: [
    "Nourishment, care, learning.",
    "Nurturing, protective, wise roles.",
    "Dairy, nutrition, breast/health care (adverse: lactose issues).",
  ],
  Ashlesha: [
    "Strategy, chess, research.",
    "Flexibility, kundalini, mystery.",
    "Ancestral (Pitru) themes.",
  ],
  Magha: [
    "Authority and leadership (royal throne symbol).",
    "Lineage, legacy, dignified power.",
    "Ancestral (Pitru) themes, Shraddha/Tarpan.",
  ],
  "Purva Phalguni": [
    "Marriage, creativity, social bonds.",
    "Artistic expression, enjoyment.",
  ],
  "Uttara Phalguni": [
    "Steady growth, loyalty, lasting unions.",
    "Supportive, firm partnership roles.",
  ],
  Hasta: [
    "Craftsmanship, skill of hands and mind.",
    "Healing touch, practical service.",
  ],
  Chitra: [
    "Art, design, charisma, architecture of beauty.",
    "Warning against vanity.",
  ],
  Swati: [
    "Independence, adaptability, diplomacy.",
    "Wind of change, flexible roles.",
  ],
  Vishakha: [
    "Goal-oriented achievement, tested drive.",
    "Marital discord caution.",
    "Political/public trajectories, lotus-from-mud symbolism.",
  ],
  Anuradha: [
    "Agreements, partnerships, contracts.",
    "Loyalty, relationship harmony, devotion.",
    "Following one's path, spiritual devotion.",
    "Compatibility: devotion and balance.",
  ],
  Jyeshtha: [
    "Senior, protective, responsible roles.",
    "Elder duty, leadership burdens.",
    "Wealth with fear of losing status.",
  ],
  Mula: [
    "Deep research, occult knowledge.",
    "Radical transformation, destroy-to-rebuild.",
  ],
  "Purva Ashadha": [
    "Early vigor, invincible resolve.",
    "Purification through effort.",
  ],
  "Uttara Ashadha": [
    "Persistence, material drive, business resilience.",
    "Delayed/no marriage caution.",
    "Patience, integrity, lasting achievement, hard to defeat.",
    "Sports captaincy, resilience.",
  ],
  Shravana: [
    "Listening, learning, teaching.",
    "Podcasting, sound therapy, nada/spiritual sound.",
    "Birth-time verification, travel for wisdom.",
    "Travel for wisdom, dharma.",
  ],
  Dhanishta: [
    "Sudden or windfall money.",
    "Music, wealth, rhythmical skill.",
    "Delayed/no marriage caution.",
    "NGOs, mass/public initiatives (Saturn co-lord of Aquarius).",
  ],
  Shatabhisha: [
    "Healing, mysticism, independent healing paths.",
    "Diseases, hospitals, treatments like IVF.",
    "Medical professions.",
  ],
  "Purva Bhadrapada": [
    "Intense spirituality, transformation through fire.",
    "Endurance, focused discipline.",
    "Spiritual inclination.",
  ],
  "Uttara Bhadrapada": [
    "Deep compassion, wisdom, service.",
    "Moksha, secret spiritual knowledge.",
    "Spiritual inclination.",
  ],
  Revati: [
    "Safe travels, nourishment, abundance at transitions.",
    "Nurturing, protective roles.",
    "Moksha, spiritual inclination.",
  ],
};

const NAKSHATRA_HEALTH: Record<string, string[]> = {
  Pushya: ["Dairy/lactose issues", "Breast/nutrition concerns"],
};

function signLord(sign: string): string {
  const lords: Record<string, string> = {
    Aries: "Mars",
    Taurus: "Venus",
    Gemini: "Mercury",
    Cancer: "Moon",
    Leo: "Sun",
    Virgo: "Mercury",
    Libra: "Venus",
    Scorpio: "Mars",
    Sagittarius: "Jupiter",
    Capricorn: "Saturn",
    Aquarius: "Saturn",
    Pisces: "Jupiter",
  };
  return lords[sign] ?? "—";
}

function degreeText(longitude: number): string {
  const d = ((longitude % 30) + 30) % 30;
  const deg = Math.floor(d);
  const min = Math.floor((d - deg) * 60);
  return `${deg}°${String(min).padStart(2, "0")}'`;
}

export function computeNakshatraPrediction(
  name: string | undefined | null,
  pada: number | undefined | null,
  longitude: number,
  options: { padaOverride?: number } = {},
): NakshatraPrediction {
  const resolved = resolveNakshatraName(name);
  const index = nakshatraIndexOf(resolved);
  const nadi = nakshatraNadi(resolved);
  const lord = vimshottariLordOf(resolved);
  const lordYears = vimshottariYearsOf(resolved);
  const effectivePada = Math.min(4, Math.max(1, options.padaOverride ?? pada ?? 1));
  const padaSign = padaNavamsa(resolved, effectivePada);
  const padaPur = padaPurushartha(effectivePada);
  const detail = getNakshatraDetails(resolved);
  const sign = signLord(padaSign);

  const personality: string[] = [
    `${resolved} (${detail.deity}) — ${detail.effect}`,
    `Nadi: ${nadi}. Motivation: ${detail.motivation}. Gana: ${detail.gana}.`,
    `Qualities: ${detail.qualities.join(", ")}.`,
  ];

  const mindset = `Nakshatra explains recurring life patterns and personal mindset — why individuals with the same zodiac sign experience different outcomes. ${resolved} sets the tonal backdrop through ${detail.deity} (${detail.symbol}).`;

  const career = [...(NAKSHATRA_CAREER[resolved] ?? [])];
  if (sign) {
    career.push(`Sign lord of pada sign ${padaSign} is ${sign}: ${signLordTraits(sign)}.`);
  }
  if (career.length === 0) {
    career.push(`General expression through ${detail.effect}.`);
  }

  const relationship: string[] = [
    `${detail.effect} colours how ${resolved} relates to others.`,
  ];

  const marriage: string[] = [];
  if (["Uttara Ashadha", "Dhanishta"].includes(resolved)) {
    marriage.push("Linked to delayed or no marriage (often past age 30).");
  }
  if (resolved === "Anuradha") {
    marriage.push("Loyalty and relationship harmony; devotion in partnership.");
  }
  if (["Krittika", "Vishakha"].includes(resolved)) {
    marriage.push("Mentioned around marital discord — read with 7th house, Venus, Mars, Rahu, and D9.");
  }
  if (marriage.length === 0) {
    marriage.push("Read marriage from 7th house, Venus, and D9 alongside this nakshatra.");
  }

  const wealth: string[] = [];
  if (resolved === "Dhanishta") {
    wealth.push("Top wealth-giving nakshatra — sudden or windfall money.");
  }
  if (["Uttara", "Rohini", "Magha", "Bharani", "Jyeshtha"].some((w) => resolved.includes(w))) {
    wealth.push("Wealth/status themes — Bharani after struggle, Jyeshtha with fear of losing status.");
  }

  const spirituality: string[] = [];
  if (resolved === "Shravana") {
    spirituality.push("Sound/nada spirituality — listening, learning, podcasting, birth-time verification.");
  } else if (resolved === "Anuradha") {
    spirituality.push("Devotion and spiritual inclination.");
  } else if (["Purva Bhadrapada", "Uttara Bhadrapada", "Revati"].includes(resolved)) {
    spirituality.push("Spiritual inclination — moksha trine signs (4, 8, 12) reinforce this.");
  }
  if (spirituality.length === 0) {
    spirituality.push("Read spirituality from moksha trine houses (4, 8, 12) and Jupiter/Ketu.");
  }

  const health: string[] = [
    ...(NAKSHATRA_HEALTH[resolved] ?? []),
    "Adverse influences can show as health cautions — verify with 6th/8th houses and dasha.",
  ];

  const ancestors: string[] = [];
  if (["Magha", "Ashlesha"].includes(resolved)) {
    ancestors.push("Ancestral (Pitru) themes — Shraddha, Tarpan, or Amavasya offerings.");
  }

  const compatibility: string[] = [
    `Check the nakshatra immediately before (27th, Atimitra) and after (2nd, Sampat) your birth nakshatra for compatibility and friendship.`,
  ];

  const deshKaalPatra: string[] = [
    "Desh, Kaal, Patra: read alongside place (desh), era (kaal), and your real-life profile (patra) — not generic generalisations.",
    "Combine BNN planetary linkages with nakshatra symbolism and birth-time checks to refine.",
    "Intuition develops through study, observation, and practice.",
  ];

  const calculation: string[] = [
    `Nakshatra = ${resolved} (index ${index})`,
    `Longitude = ${longitude.toFixed(6)}° sidereal`,
    `Degree in nakshatra = ${degreeText(longitude)}`,
    `Nadi = ${nadi}`,
    `Vimshottari lord = ${lord} (${lordYears} years)`,
    `Pada = ${effectivePada}`,
    `Pada sign (D9) = ${padaSign}`,
    `Pada purushartha = ${padaPur}`,
    `Deity = ${detail.deity}`,
    `Symbol = ${detail.symbol}`,
    `Motivation = ${detail.motivation}`,
  ];

  return {
    name: resolved,
    index,
    nadi,
    lord,
    lordYears,
    pada: effectivePada,
    padaSign,
    padaPurushartha: padaPur,
    degree: degreeText(longitude),
    longitude,
    detail,
    personality,
    mindset,
    career,
    workEnvironment: `Work environment coloured by ${padaSign} (${sign} lord) and ${detail.element} element.`,
    relationship,
    marriage,
    wealth,
    spirituality,
    health,
    ancestors,
    compatibility,
    deshKaalPatra,
    calculation,
  };
}

function signLordTraits(sign: string): string {
  const traits: Record<string, string> = {
    Aries: "Mars — drive, courage, engineering, initiative.",
    Taurus: "Venus — speech, finance, beauty, steady accumulation.",
    Gemini: "Mercury — writing, speech, commerce, adaptability.",
    Cancer: "Moon — changeable, nurturing, real estate, public contact.",
    Leo: "Sun — leadership, visibility, administration.",
    Virgo: "Mercury — accounting, auditing, data analysis, precision.",
    Libra: "Venus — mediation, law, justice, partnerships, PR.",
    Scorpio: "Mars/Ketu — research, occult, surgery, investigation.",
    Sagittarius: "Jupiter — higher education, dharma, long journeys.",
    Capricorn: "Saturn — discipline, management, civil services, hierarchy.",
    Aquarius: "Saturn — AI, software, NGOs, new discoveries, occult.",
    Pisces: "Jupiter — spirituality, religion, counseling, intuition.",
  };
  return traits[sign] ?? "modifies the expression.";
}

export function computeNakshatraPredictions(
  birthNakshatra: string | undefined | null,
  birthPada: number | undefined | null,
  birthLongitude: number,
  moonNakshatra: string | undefined | null,
  moonLongitude: number,
  options: { birthPadaOverride?: number; moonPadaOverride?: number } = {},
): NakshatraPredictions {
  const notes: string[] = [];
  const method =
    "Nakshatra predictions: read the birth nakshatra (personality, mindset, career inclinations), its pada (D9 sign + purushartha), then relationship, marriage, wealth, spirituality, health, ancestors, and compatibility (Sampat/Atimitra). Always combine with Desh, Kaal, Patra and BNN planetary linkages.";

  let birth: NakshatraPrediction | null = null;
  if (birthNakshatra) {
    birth = computeNakshatraPrediction(
      birthNakshatra,
      birthPada,
      birthLongitude,
      options.birthPadaOverride ? { padaOverride: options.birthPadaOverride } : {},
    );
    notes.push(`Birth nakshatra ${birth.name} sets the tonal backdrop through ${birth.detail.deity}.`);
  }

  let moon: NakshatraPrediction | null = null;
  if (moonNakshatra) {
    moon = computeNakshatraPrediction(
      moonNakshatra,
      undefined,
      moonLongitude,
      options.moonPadaOverride ? { padaOverride: options.moonPadaOverride } : {},
    );
    notes.push(`Moon nakshatra ${moon.name} anchors the Vimshottari dasha sequence (lord ${moon.lord}).`);
  }

  let sampat: NakshatraPrediction | null = null;
  let atimitra: NakshatraPrediction | null = null;
  const compatibilityNote: string[] = [];
  if (moon) {
    const moonIdx = nakshatraIndexOf(moon.name);
    const sampatIdx = (moonIdx + 1) % 27;
    const atimitraIdx = (moonIdx + 26) % 27;
    const sampatName = NAKSHATRAS[sampatIdx];
    const atimitraName = NAKSHATRAS[atimitraIdx];
    if (sampatName) {
      sampat = computeNakshatraPrediction(sampatName, 1, moonIdx * 30 + 10);
      compatibilityNote.push(`2nd Sampat nakshatra (friendship): ${sampat.name}.`);
    }
    if (atimitraName) {
      atimitra = computeNakshatraPrediction(atimitraName, 1, atimitraIdx * 30 + 10);
      compatibilityNote.push(`27th Atimitra nakshatra (compatibility): ${atimitra.name}.`);
    }
  }

  return {
    available: Boolean(birth),
    method,
    birthNakshatra: birth,
    moonNakshatra: moon,
    compatibility: {
      sampat,
      atimitra,
      note: compatibilityNote.join(" ") || "Provide Moon nakshatra to compute Sampat/Atimitra compatibility.",
    },
    notes: [...new Set(notes)],
  };
}
