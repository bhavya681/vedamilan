import { HOUSE_LORDS } from "@/application/horoscope/vedic-constants";

export type SaturnCareer = {
  house: number;
  sign: string;
  signLord: string;
  degree: string;
  longitude: number;
  houseTheme: string;
  signEnvironment: string;
  signLordTraits: string;
  careers: string[];
  workEnvironment: string;
  planetModifier: string | null;
  nextSteps: string[];
  calculation: string[];
};

export type SaturnCareerPrediction = {
  available: boolean;
  saturn: SaturnCareer | null;
  method: string;
  notes: string[];
};

const SIGN_ENV: Record<string, { environment: string; lordTraits: string }> = {
  Aries: {
    environment: "Pioneering, action-oriented, metal/fire-linked, technical settings.",
    lordTraits: "Mars — drive, courage, engineering, surgical precision, initiative.",
  },
  Taurus: {
    environment: "Stable, comfort-oriented, wealth-linked, food and material settings.",
    lordTraits: "Venus — speech, beauty, finance, luxury, steady accumulation.",
  },
  Gemini: {
    environment: "Communicative, fast-moving, dual-role, media/transport settings.",
    lordTraits: "Mercury — writing, speech, commerce, analysis, adaptability.",
  },
  Cancer: {
    environment: "Home-based, nurturing, property-linked, care and food settings.",
    lordTraits: "Moon — changeable nature, emotions, real estate, public contact.",
  },
  Leo: {
    environment: "High-visibility, authority-linked, government and creative settings.",
    lordTraits: "Sun — leadership, visibility, administration, self-expression.",
  },
  Virgo: {
    environment: "Detail-oriented, service-linked, analytical and error-checking settings.",
    lordTraits: "Mercury — accounting, auditing, data analysis, precision work.",
  },
  Libra: {
    environment: "Public-facing, balanced, advisory and client-facing settings.",
    lordTraits: "Venus — mediation, law, justice, partnerships, public relations.",
  },
  Scorpio: {
    environment: "Hidden, investigative, research-linked, deep and transformative settings.",
    lordTraits: "Mars/Ketu — research, occult, surgery, insurance, commission work.",
  },
  Sagittarius: {
    environment: "Teaching-linked, long-distance, mountain/forest, faith and foreign settings.",
    lordTraits: "Jupiter — higher education, dharma, long journeys, instruction.",
  },
  Capricorn: {
    environment: "Structured, authority-linked, management and administrative settings.",
    lordTraits: "Saturn — discipline, leadership, MBA, civil services, hierarchy.",
  },
  Aquarius: {
    environment: "Innovation-linked, tech, group and mass-initiative settings.",
    lordTraits: "Saturn — AI, software, NGOs, new discoveries, occult interests.",
  },
  Pisces: {
    environment: "Spiritual, foreign, intuitive, healing and overseas-linked settings.",
    lordTraits: "Jupiter — spirituality, religion, counseling, intuition, MNC/NRI work.",
  },
};

const HOUSE_THEME: Record<number, { theme: string; careers: string[] }> = {
  1: {
    theme: "Self, body, identity — self-employment and pioneering roles",
    careers: [
      "Self-employment, pioneering or founding roles.",
      "Body-related fields: fitness, gyms, health advice.",
      "Medical/surgical work when medical planets align.",
      "Technical, engineering, or research work.",
    ],
  },
  2: {
    theme: "Speech, family wealth, values — finance and food",
    careers: [
      "Speech and communication-based careers.",
      "Finance, banking, and stock/share markets (Taurus's bull symbol).",
      "Food-related businesses.",
    ],
  },
  3: {
    theme: "Effort, siblings, short journeys — communication and travel",
    careers: [
      "Communication, writing, journalism.",
      "Sales, marketing, travel, transport, railways.",
      "Relocating away from home.",
      "Juggling dual roles (Gemini's dual nature).",
    ],
  },
  4: {
    theme: "Home, mother, property — home-based and real estate",
    careers: [
      "Frequent career changes (Moon's changeable nature).",
      "Working from home or property/real estate.",
      "Academics.",
      "Food or travel sectors.",
    ],
  },
  5: {
    theme: "Intelligence, creativity, children — leadership and visibility",
    careers: [
      "High-visibility or leadership positions.",
      "Government/administration and politics.",
      "Creative/artistic fields: acting, singing.",
      "Education/teaching.",
      "Healing/medical roles.",
    ],
  },
  6: {
    theme: "Service, health, obstacles — service and analysis",
    careers: [
      "Service or salaried jobs.",
      "Accounting and auditing.",
      "Data or financial analysis.",
      "Error-finding and detail-heavy analytical roles.",
    ],
  },
  7: {
    theme: "Partnership, public, contracts — public-facing and legal",
    careers: [
      "Public-facing roles.",
      "Mediation and advising.",
      "Legal/judicial work (Libra's balance scale symbol).",
      "Client/PR handling.",
      "Strong finances.",
    ],
  },
  8: {
    theme: "Transformation, hidden, research — investigation and surgery",
    careers: [
      "Research, occult, astrology.",
      "Hidden/investigative matters.",
      "Insurance and commission-based work.",
      "Biotechnology or surgery.",
    ],
  },
  9: {
    theme: "Dharma, mentors, long journeys — teaching and foreign work",
    careers: [
      "Higher education, teaching, lecturing.",
      "Following a father's profession or field of study.",
      "Forestry, mountains, army/closed campuses.",
      "Long-distance or foreign work.",
    ],
  },
  10: {
    theme: "Profession, status, duty — authority and management",
    careers: [
      "Leadership, management/MBA.",
      "Authority/instruction roles.",
      "High-status/competitive paths: civil services, administration.",
    ],
  },
  11: {
    theme: "Gains, networks, aims — innovation and groups",
    careers: [
      "Innovation, AI, software.",
      "New research/discoveries.",
      "NGOs or mass/public initiatives.",
      "Hidden/occult interests.",
      "Partnerships or group ventures.",
    ],
  },
  12: {
    theme: "Retreat, foreign, expenditure — overseas and spirituality",
    careers: [
      "Foreign/overseas work, MNCs or NRI-linked roles.",
      "Spirituality/religious fields.",
      "Teaching/counseling.",
      "Intuition-driven work.",
    ],
  },
};

function degreeText(longitude: number): string {
  const d = ((longitude % 30) + 30) % 30;
  const deg = Math.floor(d);
  const min = Math.floor((d - deg) * 60);
  return `${deg}°${String(min).padStart(2, "0")}'`;
}

export function computeSaturnCareer(
  saturn: { planet: string; sign: string; house: number; longitude: number } | null,
  lagnaSign: string,
  connectedPlanets: string[] = [],
): SaturnCareerPrediction {
  const notes: string[] = [];
  const method =
    "BNN career method: combine the house Saturn occupies (work department) with the sign Saturn occupies (work environment and sign lord's traits), then factor in connected/adjoining planets.";

  if (!saturn) {
    notes.push("Saturn not found in chart — regenerate kundli.");
    return { available: false, saturn: null, method, notes };
  }

  const signLord = HOUSE_LORDS[saturn.sign as keyof typeof HOUSE_LORDS] ?? "—";
  const houseData = HOUSE_THEME[saturn.house];
  const signData = SIGN_ENV[saturn.sign];

  const houseTheme = houseData?.theme ?? `House ${saturn.house} — work department`;
  const careers = houseData ? [...houseData.careers] : [];
  const signEnvironment = signData?.environment ?? `Work environment coloured by ${saturn.sign}.`;
  const signLordTraits = signData?.lordTraits ?? `Sign lord ${signLord} modifies the expression.`;

  // Connected planet modifiers
  let planetModifier: string | null = null;
  if (connectedPlanets.length) {
    const med = connectedPlanets.filter(
      (p) => ["Sun", "Moon", "Mars", "Jupiter", "Venus", "Mercury"].includes(p),
    );
    if (med.length) {
      planetModifier = `Connected planets ${med.join(", ")} refine the reading — e.g. medical planets with Saturn in Aries/5th/8th/12th can point to healing/surgical roles.`;
      notes.push(`Connected planets factored: ${connectedPlanets.join(", ")}.`);
    }
  }

  const nextSteps: string[] = [
    "Check your chart: house and sign of Saturn.",
    "Note how these traits show in your current work.",
    "Factor connected/adjoining planets to Saturn for refinement.",
    "Test your reading — the next episode covers planets in the 10th house and the 10th lord.",
  ];

  return {
    available: true,
    method,
    saturn: {
      house: saturn.house,
      sign: saturn.sign,
      signLord,
      degree: degreeText(saturn.longitude),
      longitude: saturn.longitude,
      houseTheme,
      signEnvironment,
      signLordTraits,
      careers,
      workEnvironment: `Saturn in ${saturn.sign} (${signLord}): ${signEnvironment} Sign lord ${signLord}: ${signLordTraits}`,
      planetModifier,
      nextSteps,
      calculation: [
        `Planet = Saturn`,
        `Longitude = ${saturn.longitude.toFixed(6)}° sidereal`,
        `Degree in sign = ${degreeText(saturn.longitude)}`,
        `Sign = ${saturn.sign}`,
        `House = ${saturn.house}`,
        `Sign lord = ${signLord}`,
        `Lagna = ${lagnaSign}`,
        `Connected planets = ${connectedPlanets.length ? connectedPlanets.join(", ") : "none"}`,
        "Method = House + Sign + Connected planets (BNN career method)",
      ],
    },
    notes,
  };
}
