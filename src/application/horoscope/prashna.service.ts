import { Types } from "mongoose";
import { buildHouseLords, buildNorthChart, buildPlanetRows, buildSouthChart, detectDoshas, detectManglik, detectYogas, type ChartPlanet } from "@/application/horoscope/chart-builder";
import { resolveAyanamsha } from "@/application/horoscope/horoscope.service";
import { doesPlanetAspectHouse } from "@/application/horoscope/planetary-aspects";
import { longitudeToNakshatra, longitudeToSign, SIGNS } from "@/application/horoscope/vedic-constants";
import { PrashnaQuery } from "@/infrastructure/database/models";
import { connectMongo } from "@/infrastructure/database/mongodb";
import { swissEphemerisService, type AyanamshaMode } from "@/lib/services/swiss-ephemeris";
import { NotFoundError, ValidationError } from "@/lib/utils/error-handler";

export const PRASHNA_CATEGORIES = [
  "Marriage and Relationships","Career and Profession","Business and Finance","Education","Health and Well-being","Property and Assets","Travel and Foreign Settlement","Lost Objects","Legal Matters","General Questions",
] as const;
export type PrashnaCategory = (typeof PRASHNA_CATEGORIES)[number];
export type PrashnaAnalysis = {
  questionHouse: number; questionHouseLabel: string; lagnaLord: string; lagnaLordPlacement: ChartPlanet | null;
  moonCondition: string; keyPlanets: Array<{ planet: string; reason: string; house: number; sign: string; dignity: string | null }>;
  conjunctions: string[]; aspects: string[];
  favorableFactors: string[]; challengingFactors: string[]; judgment: "favorable" | "mixed" | "challenging";
  summary: string; timingNote: string; confidenceNote: string;
};
export type PrashnaChartResult = {
  type: "PRASHNA"; question: string; category: PrashnaCategory; askedAt: string; timezone: string;
  location: { latitude: number; longitude: number; placeName?: string | null }; ayanamsha: AyanamshaMode;
  lagna: { sign: string; signId: number; degreeInSign: number; longitude: number; nakshatra: string; nakshatraPada: number };
  moon: { sign: string; house: number; nakshatra: string; nakshatraPada: number; longitude: number; isWaxing: boolean | null } | null;
  planets: ChartPlanet[]; houseLords: Record<string, string>; yogas: ReturnType<typeof detectYogas>; doshas: ReturnType<typeof detectDoshas>;
  manglikStatus: ReturnType<typeof detectManglik>["status"]; chartNorth: ReturnType<typeof buildNorthChart>; chartSouth: ReturnType<typeof buildSouthChart>; analysis: PrashnaAnalysis;
};

const CATEGORY_HOUSES: Record<PrashnaCategory, { houses: number[]; significators: string[]; label: string }> = {
  "Marriage and Relationships": { houses: [7, 5, 2, 11], significators: ["Venus", "Jupiter", "Moon"], label: "7th house (partnership)" },
  "Career and Profession": { houses: [10, 6, 2, 11], significators: ["Sun", "Saturn", "Mercury", "Jupiter"], label: "10th house (career)" },
  "Business and Finance": { houses: [2, 11, 10, 7], significators: ["Jupiter", "Mercury", "Venus"], label: "2nd/11th houses (wealth/gains)" },
  "Education": { houses: [4, 5, 9, 2], significators: ["Mercury", "Jupiter", "Moon"], label: "4th/5th houses (learning)" },
  "Health and Well-being": { houses: [1, 6, 8, 12], significators: ["Sun", "Moon", "Mars", "Saturn"], label: "1st/6th houses (health)" },
  "Property and Assets": { houses: [4, 2, 11], significators: ["Mars", "Venus", "Saturn"], label: "4th house (property)" },
  "Travel and Foreign Settlement": { houses: [3, 9, 12, 7], significators: ["Moon", "Rahu", "Saturn", "Jupiter"], label: "9th/12th houses (travel/foreign)" },
  "Lost Objects": { houses: [2, 4, 11, 7], significators: ["Mercury", "Moon", "Venus"], label: "2nd/4th houses (possessions)" },
  "Legal Matters": { houses: [6, 7, 10, 9], significators: ["Saturn", "Mars", "Jupiter", "Sun"], label: "6th house (disputes)" },
  "General Questions": { houses: [1, 11, 9, 10], significators: ["Moon", "Jupiter", "Sun"], label: "1st house (querent)" },
};
const isBenefic = (p: string) => ["Jupiter", "Venus", "Moon", "Mercury"].includes(p);
const signLord = (sign: string) => (({ Aries: "Mars", Taurus: "Venus", Gemini: "Mercury", Cancer: "Moon", Leo: "Sun", Virgo: "Mercury", Libra: "Venus", Scorpio: "Mars", Sagittarius: "Jupiter", Capricorn: "Saturn", Aquarius: "Saturn", Pisces: "Jupiter" } as Record<string, string>)[sign] || "Sun");
const houseSign = (lagnaSignId: number, house: number) => SIGNS[(lagnaSignId + house - 1) % 12] || "Aries";

export class PrashnaService {
  computeChart(input: { question: string; category: PrashnaCategory; askedAt: Date; timezone: string; latitude: number; longitude: number; placeName?: string | null; ayanamsha?: string | null; }): PrashnaChartResult {
    const { question, category, askedAt, timezone, latitude, longitude, placeName } = input;
    if (!question?.trim()) throw new ValidationError("Question is required");
    if (!PRASHNA_CATEGORIES.includes(category)) throw new ValidationError("Invalid Prashna category");
    if (!Number.isFinite(latitude) || latitude < -90 || latitude > 90) throw new ValidationError("Invalid latitude");
    if (!Number.isFinite(longitude) || longitude < -180 || longitude > 180) throw new ValidationError("Invalid longitude");
    if (Number.isNaN(askedAt.getTime())) throw new ValidationError("Invalid question time");
    swissEphemerisService.initialize(process.env.SWISS_EPHEMERIS_PATH);
    const ayanamsha = resolveAyanamsha(input.ayanamsha);
    const jd = swissEphemerisService.julDay(askedAt);
    const houses = swissEphemerisService.calculateHouses(jd, latitude, longitude, "P", ayanamsha);
    const lagnaLongitude = houses.ascmc[0] ?? 0;
    const lagna = longitudeToSign(lagnaLongitude);
    const lagnaNak = longitudeToNakshatra(lagnaLongitude);
    const planets = buildPlanetRows(swissEphemerisService.calculatePlanets(jd, ayanamsha), lagnaLongitude);
    const houseLords = buildHouseLords(lagna.signId);
    const manglik = detectManglik(planets);
    const doshas = detectDoshas(planets, manglik.status);
    const yogas = detectYogas(planets, lagna.sign);
    const moon = planets.find((p) => p.planet === "Moon") || null;
    const sun = planets.find((p) => p.planet === "Sun") || null;
    const moonSunDiff = moon && sun ? (((moon.longitude - sun.longitude) % 360) + 360) % 360 : null;
    const isWaxing = moonSunDiff == null ? null : moonSunDiff < 180;
    const analysis = this.analyze({ category, planets, lagnaSign: lagna.sign, lagnaSignId: lagna.signId, moon, isWaxing });
    return {
      type: "PRASHNA", question: question.trim(), category, askedAt: askedAt.toISOString(), timezone,
      location: { latitude, longitude, placeName: placeName || null }, ayanamsha,
      lagna: { sign: lagna.sign, signId: lagna.signId, degreeInSign: lagna.degreeInSign, longitude: lagnaLongitude, nakshatra: lagnaNak.nakshatra, nakshatraPada: lagnaNak.nakshatraPada },
      moon: moon ? { sign: moon.sign, house: moon.house, nakshatra: moon.nakshatra, nakshatraPada: moon.nakshatraPada, longitude: moon.longitude, isWaxing } : null,
      planets, houseLords, yogas, doshas, manglikStatus: manglik.status,
      chartNorth: buildNorthChart(planets, lagna.signId, lagna.degreeInSign),
      chartSouth: buildSouthChart(planets, lagna.signId, lagna.degreeInSign),
      analysis,
    };
  }

  private analyze(input: { category: PrashnaCategory; planets: ChartPlanet[]; lagnaSign: string; lagnaSignId: number; moon: ChartPlanet | null; isWaxing: boolean | null; }): PrashnaAnalysis {
    const cfg = CATEGORY_HOUSES[input.category];
    const questionHouse = cfg.houses[0]!;
    const lagnaLord = signLord(input.lagnaSign);
    const lagnaLordPlacement = input.planets.find((p) => p.planet === lagnaLord) || null;
    const questionLord = signLord(houseSign(input.lagnaSignId, questionHouse));
    const questionLordPlacement = input.planets.find((p) => p.planet === questionLord) || null;
    const favorableFactors: string[] = [];
    const challengingFactors: string[] = [];
    const placeNote = (label: string, p: ChartPlanet | null) => {
      if (!p) return;
      ([1, 4, 5, 7, 9, 10, 11].includes(p.house) ? favorableFactors : challengingFactors).push(`${label} ${p.planet} is in house ${p.house} (${p.sign}).`);
    };
    placeNote("Lagna lord", lagnaLordPlacement);
    placeNote(`${questionHouse}th lord`, questionLordPlacement);
    if (input.moon) {
      ([1, 4, 5, 7, 9, 10, 11].includes(input.moon.house) ? favorableFactors : challengingFactors).push(`Moon is in house ${input.moon.house} (${input.moon.sign}, ${input.moon.nakshatra}).`);
      if (input.isWaxing === true) favorableFactors.push("Moon is waxing, traditionally supportive for growth-related questions.");
      if (input.isWaxing === false) challengingFactors.push("Moon is waning; timing or patience may be required.");
    }
    for (const p of input.planets) if (p.house === questionHouse) (isBenefic(p.planet) ? favorableFactors : challengingFactors).push(`${p.planet} occupies the ${questionHouse}th house (${p.sign}).`);
    const keyPlanets = [lagnaLord, questionLord, ...cfg.significators].filter((v, i, a) => a.indexOf(v) === i).map((planet) => {
      const p = input.planets.find((x) => x.planet === planet);
      if (!p) return null;
      return { planet, reason: planet === lagnaLord ? "Lagna lord (querent)" : planet === questionLord ? `${questionHouse}th lord (question focus)` : "Category significator", house: p.house, sign: p.sign, dignity: p.dignity };
    }).filter(Boolean) as PrashnaAnalysis["keyPlanets"];
    const score = favorableFactors.length - challengingFactors.length;
    const judgment: PrashnaAnalysis["judgment"] = score >= 2 ? "favorable" : score <= -2 ? "challenging" : "mixed";
    const classical = input.planets.filter((p) =>
      ["Sun", "Moon", "Mars", "Mercury", "Jupiter", "Venus", "Saturn", "Rahu", "Ketu"].includes(p.planet),
    );
    const conjunctions: string[] = [];
    for (let i = 0; i < classical.length; i += 1) {
      for (let j = i + 1; j < classical.length; j += 1) {
        const a = classical[i]!;
        const b = classical[j]!;
        if (a.house === b.house) {
          conjunctions.push(`${a.planet} conjunct ${b.planet} in house ${a.house} (${a.sign})`);
        }
      }
    }
    const targetHouses = Array.from(
      new Set([questionHouse, input.moon?.house ?? questionHouse, lagnaLordPlacement?.house ?? 1]),
    );
    const aspects: string[] = [];
    for (const target of targetHouses) {
      for (const p of classical) {
        if (p.house === target) continue;
        if (doesPlanetAspectHouse(p.planet, p.house, target)) {
          aspects.push(`${p.planet} (house ${p.house}) aspects house ${target}`);
        }
      }
    }
    return {
      questionHouse, questionHouseLabel: cfg.label, lagnaLord, lagnaLordPlacement,
      moonCondition: input.moon ? `Moon in ${input.moon.sign} (house ${input.moon.house}, ${input.moon.nakshatra} Pada ${input.moon.nakshatraPada})${input.isWaxing == null ? "" : input.isWaxing ? ", waxing" : ", waning"}.` : "Moon position unavailable.",
      keyPlanets,
      conjunctions: conjunctions.slice(0, 10),
      aspects: aspects.slice(0, 10),
      favorableFactors: favorableFactors.slice(0, 8), challengingFactors: challengingFactors.slice(0, 8), judgment,
      summary: `Prashna for "${input.category}" is read primarily through ${cfg.label}, Lagna lord ${lagnaLord}, and Moon condition. Overall indication is ${judgment}.`,
      timingNote: "Timing indications are directional only unless a specific traditional timing method is explicitly applied and verified.",
      confidenceNote: "This is a structured traditional Prashna reading based on calculated chart data. Use it for reflection, not certainty.",
    };
  }

  async createAndSave(input: { userId: string; question: string; category: PrashnaCategory; askedAt: Date; timezone: string; latitude: number; longitude: number; placeName?: string | null; ayanamsha?: string | null; }) {
    await connectMongo();
    const chart = this.computeChart(input);
    const doc = await PrashnaQuery.create({
      userId: input.userId, question: chart.question, category: chart.category, askedAt: chart.askedAt, timezone: chart.timezone,
      latitude: chart.location.latitude, longitude: chart.location.longitude, placeName: chart.location.placeName, ayanamsha: chart.ayanamsha,
      chart, analysis: chart.analysis, aiInterpretation: null,
    });
    return doc.toObject();
  }
  async listForUser(userId: string, limit = 20) { await connectMongo(); return PrashnaQuery.find({ userId, status: "ACTIVE" }).sort({ askedAt: -1 }).limit(limit).lean(); }
  async getForUser(userId: string, id: string) {
    await connectMongo();
    const filter: Record<string, unknown> = { userId, status: "ACTIVE" };
    filter._id = this.toObjectId(id);
    const doc = await PrashnaQuery.findOne(filter).lean();
    if (!doc) throw new NotFoundError("Prashna record not found");
    return doc;
  }
  async deleteForUser(userId: string, id: string) {
    await connectMongo();
    const filter: Record<string, unknown> = { userId, status: "ACTIVE" };
    filter._id = this.toObjectId(id);
    const res = await PrashnaQuery.updateOne(filter, { $set: { status: "DELETED", deletedAt: new Date() } });
    if (!res.matchedCount) throw new NotFoundError("Prashna record not found");
    return { ok: true };
  }
  async saveAiInterpretation(userId: string, id: string, aiInterpretation: string) {
    await connectMongo();
    const filter: Record<string, unknown> = { userId, status: "ACTIVE" };
    filter._id = this.toObjectId(id);
    const doc = await PrashnaQuery.findOneAndUpdate(filter, { $set: { aiInterpretation } }, { new: true }).lean();
    if (!doc) throw new NotFoundError("Prashna record not found");
    return doc;
  }
  private toObjectId(id: string): Types.ObjectId {
    if (!Types.ObjectId.isValid(id)) throw new NotFoundError("Prashna record not found");
    return new Types.ObjectId(id);
  }
}

export const prashnaService = new PrashnaService();
