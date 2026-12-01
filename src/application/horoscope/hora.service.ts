import {
  angularDistance,
  dignityForPlanet,
  formatDegreeInSign,
  longitudeToSign,
} from "@/application/horoscope/vedic-constants";
import { isCombust } from "@/application/horoscope/planetary-aspects";
import {
  buildNorthChart,
  buildPlanetRows,
  buildSouthChart,
  type ChartPlanet,
} from "@/application/horoscope/chart-builder";
import { longitudeToVargaSign } from "@/application/horoscope/varga";
import { parseBirthDateTime, resolveAyanamsha } from "@/application/horoscope/horoscope.service";
import { BirthDetails } from "@/infrastructure/database/models";
import { connectMongo } from "@/infrastructure/database/mongodb";
import {
  swissEphemerisService,
  type AyanamshaMode,
  type PlanetKey,
  type PlanetPosition,
} from "@/lib/services/swiss-ephemeris";
import { NotFoundError, ValidationError } from "@/lib/utils/error-handler";

export type HoraChartPlanet = ChartPlanet & {
  hora: "Sun" | "Moon";
  horaSign: "Cancer" | "Leo";
  benefic: boolean;
  isCombust: boolean;
  combustionOrb: number | null;
  degreeFormatted: string;
};
export type HoraChartResult = {
  type: "D2_HORA";
  ayanamsha: AyanamshaMode;
  lagna: { sign: string; signId: number; degreeInSign: number; longitude: number };
  sunHora: { sign: "Leo"; planets: string[]; interpretation: string };
  moonHora: { sign: "Cancer"; planets: string[]; interpretation: string };
  planets: HoraChartPlanet[];
  chartNorth: ReturnType<typeof buildNorthChart>;
  chartSouth: ReturnType<typeof buildSouthChart>;
  analysis: {
    wealthPotential: string;
    incomePattern: string;
    savingsAndAssets: string;
    sunHoraStrength: string;
    moonHoraStrength: string;
    benefics: string[];
    challenges: string[];
    summary: string;
  };
  disclaimer: string;
};

export type HoraLord = "Sun" | "Moon" | "Mars" | "Mercury" | "Jupiter" | "Venus" | "Saturn";
export type PlanetaryHoraSlot = {
  index: number;
  lord: HoraLord;
  start: string;
  end: string;
  startTs: number;
  endTs: number;
  isDay: boolean;
  isCurrent: boolean;
  quality: "supportive" | "active" | "reflective" | "disciplined";
  traditionalUse: string;
};
export type PlanetaryHoraResult = {
  type: "PLANETARY_HORA";
  date: string;
  timezone: string;
  location: { latitude: number; longitude: number; placeName?: string | null; source: string };
  sunrise: { time: string; timestamp: number };
  sunset: { time: string; timestamp: number };
  nextSunrise: { time: string; timestamp: number };
  dayLord: HoraLord;
  currentHora: PlanetaryHoraSlot | null;
  nextHora: PlanetaryHoraSlot | null;
  dayHoras: PlanetaryHoraSlot[];
  nightHoras: PlanetaryHoraSlot[];
  sequence: HoraLord[];
  disclaimer: string;
};

const HORA_SEQUENCE: HoraLord[] = ["Sun", "Venus", "Mercury", "Moon", "Saturn", "Jupiter", "Mars"];
const DAY_LORDS: HoraLord[] = ["Sun", "Moon", "Mars", "Mercury", "Jupiter", "Venus", "Saturn"];
const HORA_QUALITIES: Record<HoraLord, { quality: PlanetaryHoraSlot["quality"]; traditionalUse: string }> = {
  Sun: { quality: "active", traditionalUse: "Authority, government work, leadership, health routines, and visibility." },
  Moon: { quality: "reflective", traditionalUse: "Care, travel planning, public dealings, nourishment, and emotional conversations." },
  Mars: { quality: "active", traditionalUse: "Exercise, courage, technical effort, and decisive action; avoid unnecessary conflict." },
  Mercury: { quality: "supportive", traditionalUse: "Study, communication, commerce, writing, calculations, and meetings." },
  Jupiter: { quality: "supportive", traditionalUse: "Learning, counsel, teaching, spiritual practice, and auspicious planning." },
  Venus: { quality: "supportive", traditionalUse: "Relationships, art, comfort, agreements, and harmony-focused activities." },
  Saturn: { quality: "disciplined", traditionalUse: "Discipline, long-term work, service, and patience; avoid rushed beginnings." },
};

function jdToDate(jd: number): Date { return new Date((jd - 2440587.5) * 86400000); }
function formatInTz(ts: number, timezone: string): string {
  try { return new Intl.DateTimeFormat("en-IN", { timeZone: timezone, hour: "2-digit", minute: "2-digit", hour12: true }).format(new Date(ts)); }
  catch { return new Date(ts).toISOString().slice(11, 16); }
}
function localDateParts(dateStr: string) {
  const [y, m, d] = dateStr.split("-").map(Number);
  if (!y || !m || !d) throw new ValidationError("Invalid date format. Use YYYY-MM-DD.");
  return { year: y, month: m, day: d };
}
function localNoonUtc(dateStr: string, timezone: string): Date {
  const { year, month, day } = localDateParts(dateStr);
  return parseBirthDateTime(new Date(Date.UTC(year, month - 1, day)), "12:00", timezone);
}
function localMidnightUtc(dateStr: string, timezone: string): Date {
  const { year, month, day } = localDateParts(dateStr);
  return parseBirthDateTime(new Date(Date.UTC(year, month - 1, day)), "00:00", timezone);
}
function weekdayInTz(dateStr: string, timezone: string): number {
  const noon = localNoonUtc(dateStr, timezone);
  const wd = new Intl.DateTimeFormat("en-US", { timeZone: timezone, weekday: "short" }).formatToParts(noon).find((p) => p.type === "weekday")?.value || "Sun";
  return ({ Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 } as Record<string, number>)[wd] ?? 0;
}
function buildSlots(startTs: number, endTs: number, startLord: HoraLord, isDay: boolean, nowTs: number, timezone: string): PlanetaryHoraSlot[] {
  const duration = (endTs - startTs) / 12;
  const startIdx = HORA_SEQUENCE.indexOf(startLord);
  return Array.from({ length: 12 }, (_, i) => {
    const lord = HORA_SEQUENCE[(startIdx + i) % 7]!;
    const s = Math.round(startTs + i * duration);
    const e = Math.round(startTs + (i + 1) * duration);
    const meta = HORA_QUALITIES[lord];
    return { index: i + 1, lord, start: formatInTz(s, timezone), end: formatInTz(e, timezone), startTs: s, endTs: e, isDay, isCurrent: nowTs >= s && nowTs < e, quality: meta.quality, traditionalUse: meta.traditionalUse };
  });
}



export class HoraService {
  async getD2ForUser(userId: string): Promise<HoraChartResult> {
    await connectMongo();
    const birth = await BirthDetails.findOne({ userId }).lean();
    if (!birth) throw new NotFoundError("Birth details are required for Hora Kundali");
    const ayanamsha = resolveAyanamsha(birth.ayanamsha);
    const birthUtc = parseBirthDateTime(new Date(birth.birthDate), birth.birthTime, birth.timezone);
    swissEphemerisService.initialize(process.env.SWISS_EPHEMERIS_PATH);
    const jd = swissEphemerisService.julDay(birthUtc);
    const positions = swissEphemerisService.calculatePlanets(jd, ayanamsha);
    const houses = swissEphemerisService.calculateHouses(jd, birth.latitude, birth.longitude, "P", ayanamsha);
    const lagnaLongitude = houses.ascmc[0] ?? 0;
    return this.buildD2(positions, longitudeToSign(lagnaLongitude), ayanamsha);
  }

  buildD2(positions: Record<PlanetKey, PlanetPosition>, lagna: { sign: string; signId: number; degreeInSign: number; longitude: number }, ayanamsha: AyanamshaMode): HoraChartResult {
    const lagnaHora = longitudeToVargaSign(lagna.longitude, 2);
    const lagnaHoraSignId = lagnaHora.signId;
    const rows = buildPlanetRows(positions, lagna.longitude).filter((p) =>
      ["Sun", "Moon", "Mars", "Mercury", "Jupiter", "Venus", "Saturn", "Rahu", "Ketu"].includes(p.planet),
    );
    const sunRow = rows.find((p) => p.planet === "Sun");
    const planets: HoraChartPlanet[] = rows.map((row) => {
      const horaSign = longitudeToVargaSign(row.longitude, 2).sign as "Cancer" | "Leo";
      const hora: "Sun" | "Moon" = horaSign === "Leo" ? "Sun" : "Moon";
      const signId = horaSign === "Cancer" ? 3 : 4;
      const benefic = ["Jupiter", "Venus", "Moon", "Mercury"].includes(row.planet);
      const degInSign = row.longitude % 30;
      return {
        planet: row.planet,
        longitude: row.longitude,
        latitude: row.latitude,
        speed: row.speed,
        sign: horaSign,
        signId,
        degreeFormatted: formatDegreeInSign(degInSign),
        house: ((signId - lagnaHoraSignId + 12) % 12) + 1,
        nakshatra: row.nakshatra,
        nakshatraPada: row.nakshatraPada,
        isRetrograde: row.isRetrograde,
        dignity:
          row.planet === "Rahu" || row.planet === "Ketu" || row.planet === "Uranus" || row.planet === "Neptune" || row.planet === "Pluto"
            ? null
            : dignityForPlanet(row.planet, horaSign),
        isCombust: isCombust(row, sunRow),
        combustionOrb: angularDistance(row.longitude, sunRow?.longitude ?? 0),
        benefic,
        hora,
        horaSign,
      };
    });

    const sunHoraPlanets = planets.filter((p) => p.hora === "Sun").map((p) => p.planet);
    const moonHoraPlanets = planets.filter((p) => p.hora === "Moon").map((p) => p.planet);
    const beneficInSun = planets.filter((p) => p.hora === "Sun" && p.benefic).map((p) => p.planet);
    const maleficInMoon = planets.filter((p) => p.hora === "Moon" && !p.benefic).map((p) => p.planet);
    const sunHoraStrength = beneficInSun.length >= 2 ? "Strong wealth/initiative indicators in Sun Hora." : beneficInSun.length === 1 ? "Moderate Sun Hora support for self-earned wealth." : "Sun Hora has limited natural benefic support; wealth may require sustained effort.";
    const moonHoraStrength = maleficInMoon.length >= 2 ? "Moon Hora has pressure; savings/flow need discipline." : maleficInMoon.length === 1 ? "Moon Hora is mixed for accumulation and cashflow." : "Moon Hora is relatively supportive for accumulation and financial flow.";

    return {
      type: "D2_HORA",
      ayanamsha,
      lagna: { sign: lagna.sign, signId: lagna.signId, degreeInSign: lagna.degreeInSign, longitude: lagna.longitude },
      sunHora: { sign: "Leo", planets: sunHoraPlanets, interpretation: "Sun Hora (Leo) is traditionally associated with self-effort, initiative, earned income, and wealth through action." },
      moonHora: { sign: "Cancer", planets: moonHoraPlanets, interpretation: "Moon Hora (Cancer) is traditionally associated with inherited/flowing wealth, savings, nourishment, and financial stability." },
      planets,
      chartNorth: buildNorthChart(planets, lagnaHoraSignId, lagna.degreeInSign % 15),
      chartSouth: buildSouthChart(planets, lagnaHoraSignId, lagna.degreeInSign % 15),
      analysis: {
        wealthPotential: sunHoraPlanets.length > moonHoraPlanets.length ? "Chart leans toward wealth through initiative, leadership, and personal effort." : moonHoraPlanets.length > sunHoraPlanets.length ? "Chart leans toward wealth through flow, support, assets, and steady accumulation." : "Sun and Moon Hora placements are balanced; wealth may come through both effort and accumulation.",
        incomePattern: beneficInSun.length ? `Benefics in Sun Hora (${beneficInSun.join(", ")}) support active earning capacity.` : "Sun Hora has limited benefic support; income may improve with structure and consistent effort.",
        savingsAndAssets: maleficInMoon.length ? `Moon Hora has challenging placements (${maleficInMoon.join(", ")}); savings benefit from discipline.` : "Moon Hora placements support retention and accumulation when managed prudently.",
        sunHoraStrength,
        moonHoraStrength,
        benefics: planets.filter((p) => p.benefic).map((p) => `${p.planet} in ${p.hora} Hora`),
        challenges: planets.filter((p) => !p.benefic).map((p) => `${p.planet} in ${p.hora} Hora`),
        summary: `D2 Hora places ${sunHoraPlanets.length} planet(s) in Sun Hora and ${moonHoraPlanets.length} in Moon Hora. ${sunHoraStrength} ${moonHoraStrength}`,
      },
      disclaimer: "Hora analysis is a traditional interpretive aid based on calculated D2 placements. Use it for reflection, not financial certainty.",
    };
  }

  async getPlanetaryHora(input: { date: string; timezone?: string; latitude?: number; longitude?: number; placeName?: string | null; nowTs?: number }): Promise<PlanetaryHoraResult> {
    swissEphemerisService.initialize(process.env.SWISS_EPHEMERIS_PATH);
    const timezone = input.timezone || "Asia/Kolkata";
    const latitude = input.latitude;
    const longitude = input.longitude;
    const placeName = input.placeName ?? null;
    let source = "query";
    if (latitude == null || longitude == null || !Number.isFinite(latitude) || !Number.isFinite(longitude)) {
      throw new ValidationError("Location (latitude/longitude) is required for Planetary Hora");
    }

    const dayStartUtc = localMidnightUtc(input.date, timezone);
    const jd = swissEphemerisService.julDay(dayStartUtc);
    let sunriseTs: number;
    let sunsetTs: number;
    let nextSunriseTs: number;
    try {
      const today = swissEphemerisService.calculateRiseSet(jd, latitude, longitude, "sun");
      if (typeof today.rise !== "number" || typeof today.set !== "number") throw new Error("Sunrise/sunset unavailable");
      sunriseTs = jdToDate(today.rise).getTime();
      sunsetTs = jdToDate(today.set).getTime();
      const next = swissEphemerisService.calculateRiseSet(today.set + 1e-6, latitude, longitude, "sun");
      nextSunriseTs = jdToDate(typeof next.rise === "number" ? next.rise : today.set + 0.5).getTime();
      if (!(sunriseTs < sunsetTs)) throw new Error("Invalid sunrise/sunset ordering");
    } catch {
      const { year, month, day } = localDateParts(input.date);
      sunriseTs = parseBirthDateTime(new Date(Date.UTC(year, month - 1, day)), "06:00", timezone).getTime();
      sunsetTs = parseBirthDateTime(new Date(Date.UTC(year, month - 1, day)), "18:00", timezone).getTime();
      nextSunriseTs = parseBirthDateTime(new Date(Date.UTC(year, month - 1, day + 1)), "06:00", timezone).getTime();
      source += "+approx";
    }
    const nowTs = input.nowTs ?? Date.now();
    const dayLord = DAY_LORDS[weekdayInTz(input.date, timezone)]!;
    const dayHoras = buildSlots(sunriseTs, sunsetTs, dayLord, true, nowTs, timezone);
    const nightStartLord = HORA_SEQUENCE[(HORA_SEQUENCE.indexOf(dayHoras[11]!.lord) + 1) % 7]!;
    const nightHoras = buildSlots(sunsetTs, nextSunriseTs, nightStartLord, false, nowTs, timezone);
    const all = [...dayHoras, ...nightHoras];
    const currentHora = all.find((s) => s.isCurrent) || null;
    const currentIdx = currentHora ? all.findIndex((s) => s.startTs === currentHora.startTs) : -1;
    const nextHora = currentIdx >= 0 ? all[currentIdx + 1] || null : all.find((s) => s.startTs > nowTs) || null;

    return {
      type: "PLANETARY_HORA",
      date: input.date,
      timezone,
      location: { latitude, longitude, placeName, source },
      sunrise: { time: formatInTz(sunriseTs, timezone), timestamp: sunriseTs },
      sunset: { time: formatInTz(sunsetTs, timezone), timestamp: sunsetTs },
      nextSunrise: { time: formatInTz(nextSunriseTs, timezone), timestamp: nextSunriseTs },
      dayLord,
      currentHora,
      nextHora,
      dayHoras,
      nightHoras,
      sequence: HORA_SEQUENCE,
      disclaimer: "Planetary Hora is a traditional time-division calculation based on sunrise/sunset. Use as guidance, not certainty.",
    };
  }
}

export const horaService = new HoraService();
