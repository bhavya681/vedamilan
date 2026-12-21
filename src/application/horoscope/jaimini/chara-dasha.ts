import { HOUSE_LORDS, SIGNS } from "@/application/horoscope/vedic-constants";

export type CharaDashaDirection = "odd-forward-even-reverse" | "forward" | "reverse";
export type CharaDashaPeriod = { sign: string; lord: string; years: number; startDate: Date; endDate: Date; current: boolean };

const MS_PER_YEAR = 365.2425 * 24 * 60 * 60 * 1000;
function signId(sign: string) { return SIGNS.indexOf(sign as (typeof SIGNS)[number]); }
function isOdd(sign: string) { const index = signId(sign); return index >= 0 && index % 2 === 0; }
function step(start: number, offset: number, direction: 1 | -1) { return SIGNS[(start + offset * direction + 120) % 12] ?? "Aries"; }
function countFromTo(start: number, target: number, direction: 1 | -1) {
  const diff = direction === 1 ? (target - start + 12) % 12 : (start - target + 12) % 12;
  return diff === 0 ? 12 : diff;
}

/**
 * Configurable Chara Dasha implementation. The default is the commonly used
 * odd-sign-forward/even-sign-reverse sign-duration convention. The selected
 * convention is returned so a reader can distinguish it from Vimshottari.
 */
export function computeCharaDasha(input: {
  lagnaSign: string;
  planets: Array<{ planet: string; sign: string }>;
  birthDate: Date;
  now?: Date;
  direction?: CharaDashaDirection;
  yearsPerSign?: number;
  count?: number;
}): { methodology: string; direction: CharaDashaDirection; periods: CharaDashaPeriod[]; current: CharaDashaPeriod | null } {
  const direction = input.direction ?? "odd-forward-even-reverse";
  const yearsPerSign = input.yearsPerSign ?? 1;
  const start = signId(input.lagnaSign) >= 0 ? signId(input.lagnaSign) : 0;
  const sequenceDirection: 1 | -1 = direction === "forward" ? 1 : direction === "reverse" ? -1 : isOdd(input.lagnaSign) ? 1 : -1;
  const byName = new Map(input.planets.map((planet) => [planet.planet, planet.sign]));
  const periods: CharaDashaPeriod[] = [];
  let cursor = input.birthDate.getTime();
  const count = Math.min(12, Math.max(1, input.count ?? 12));
  const durationScale = Number.isFinite(yearsPerSign) && yearsPerSign > 0 ? yearsPerSign : 1;
  for (let index = 0; index < count; index += 1) {
    const sign = step(start, index, sequenceDirection);
    const lord = HOUSE_LORDS[sign as keyof typeof HOUSE_LORDS] ?? "Mars";
    const lordSign = signId(byName.get(lord) ?? sign);
    const signDirection: 1 | -1 = direction === "forward" ? 1 : direction === "reverse" ? -1 : isOdd(sign) ? 1 : -1;
    // Duration is derived from the sign-to-lord count; yearsPerSign is only a
    // documented scale, never a fixed period for every sign.
    const years = countFromTo(signId(sign), lordSign >= 0 ? lordSign : signId(sign), signDirection) * durationScale;
    const startDate = new Date(cursor);
    const endDate = new Date(cursor + years * MS_PER_YEAR);
    periods.push({ sign, lord, years, startDate, endDate, current: false });
    cursor = endDate.getTime();
  }
  const now = input.now ?? new Date();
  const current = periods.find((period) => period.startDate <= now && now < period.endDate) ?? null;
  for (const period of periods) period.current = current?.sign === period.sign;
  return { methodology: "Jaimini Chara Dasha, sign-based periods with explicit direction and duration = count from each sign to its sign lord in that direction. Default sequence is odd-sign forward/even-sign reverse; duration scale is 1 year per counted sign. This is not Vimshottari; other practitioner conventions can produce different periods.", direction, periods, current };
}
