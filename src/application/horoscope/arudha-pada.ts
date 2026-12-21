import { HOUSE_LORDS, SIGNS } from "@/application/horoscope/vedic-constants";

/**
 * Classical Arudha Pada: count as many signs from the house as the lord is from the house.
 * Special: if lord is in the house or 7th from it, Arudha is 10th from the house (Jaimini convention used here).
 */
export function arudhaPadaSign(houseSign: string, lordSign: string): string {
  const h = SIGNS.indexOf(houseSign as (typeof SIGNS)[number]);
  const l = SIGNS.indexOf(lordSign as (typeof SIGNS)[number]);
  if (h < 0 || l < 0) return houseSign;
  const offset = (l - h + 12) % 12;
  // Lord in same or 7th → Arudha in 10th from house
  if (offset === 0 || offset === 6) {
    return computeArudhaPada(houseSign, lordSign).padaSign;
  }
  return computeArudhaPada(houseSign, lordSign).padaSign;
}

export type ArudhaException = "none" | "same-sign-to-10th" | "seventh-sign-to-4th";

export type ArudhaPadaRow = {
  code: "AL" | "A2" | "A3" | "A4" | "A5" | "A6" | "A7" | "A8" | "A9" | "A10" | "A11" | "UL";
  house: number;
  houseSign: string;
  lord: string;
  lordSign: string | null;
  countFromHouse: number | null;
  rawSign: string | null;
  padaSign: string;
  exception: ArudhaException;
  available: boolean;
  calculation: string;
};

export type ArudhaPadas = {
  convention: string;
  rows: ArudhaPadaRow[];
  arudhaLagna: string;
  upapadaLagna: string;
};

/** Count from a house to its lord, then count the same distance from the lord. */
export function computeArudhaPada(houseSign: string, lordSign: string): {
  padaSign: string;
  rawSign: string;
  countFromHouse: number;
  exception: ArudhaException;
  calculation: string;
} {
  const source = SIGNS.indexOf(houseSign as (typeof SIGNS)[number]);
  const lord = SIGNS.indexOf(lordSign as (typeof SIGNS)[number]);
  if (source < 0 || lord < 0) {
    return { padaSign: houseSign, rawSign: houseSign, countFromHouse: 1, exception: "none", calculation: "Invalid source or lord sign; source sign returned as a safe fallback." };
  }
  const countFromHouse = ((lord - source + 12) % 12) + 1;
  const rawIndex = (lord + countFromHouse - 1) % 12;
  const rawSign = SIGNS[rawIndex] ?? houseSign;
  const rawRelative = ((rawIndex - source + 12) % 12) + 1;
  let exception: ArudhaException = "none";
  let finalIndex = rawIndex;
  if (rawRelative === 1) {
    exception = "same-sign-to-10th";
    finalIndex = (source + 9) % 12;
  } else if (rawRelative === 7) {
    exception = "seventh-sign-to-4th";
    finalIndex = (source + 3) % 12;
  }
  const padaSign = SIGNS[finalIndex] ?? houseSign;
  const exceptionText = exception === "same-sign-to-10th"
    ? `Raw pada ${rawSign} is the source sign; apply the 10th-from-source exception to ${padaSign}.`
    : exception === "seventh-sign-to-4th"
      ? `Raw pada ${rawSign} is 7th from the source; apply the 4th-from-source exception to ${padaSign}.`
      : `No exception; the raw pada remains ${padaSign}.`;
  return {
    padaSign,
    rawSign,
    countFromHouse,
    exception,
    calculation: `Count ${countFromHouse} signs from ${houseSign} to lord ${lordSign}; count ${countFromHouse} again from ${lordSign} to raw ${rawSign}. ${exceptionText}`,
  };
}

export function signOfHouseFromLagna(lagnaSign: string, house: number): string {
  const i = SIGNS.indexOf(lagnaSign as (typeof SIGNS)[number]);
  const base = i >= 0 ? i : 0;
  return SIGNS[(base + house - 1) % 12] ?? "Aries";
}

export function lordOfSign(sign: string): string {
  return HOUSE_LORDS[sign as (typeof SIGNS)[number]] ?? "Mars";
}

export type ArudhaMap = {
  arudhaLagna: string;
  arudhaSeventh: string;
  lagnaSign: string;
  seventhSign: string;
  lagnaLordSign: string | null;
  seventhLordSign: string | null;
  padas: ArudhaPadaRow[];
  upapadaLagna: string;
};

const PADA_CODES: ArudhaPadaRow["code"][] = [
  "AL", "A2", "A3", "A4", "A5", "A6", "A7", "A8", "A9", "A10", "A11", "UL",
];

export function computeArudhaPadas(input: {
  lagnaSign: string;
  planets: Array<{ planet: string; sign: string }>;
}): ArudhaPadas {
  const rows: ArudhaPadaRow[] = [];
  for (let house = 1; house <= 12; house += 1) {
    const houseSign = signOfHouseFromLagna(input.lagnaSign, house);
    const lord = lordOfSign(houseSign);
    const lordSign = input.planets.find((planet) => planet.planet === lord)?.sign ?? null;
    if (!lordSign) {
      rows.push({
        code: PADA_CODES[house - 1]!,
        house,
        houseSign,
        lord,
        lordSign: null,
        countFromHouse: null,
        rawSign: null,
        padaSign: houseSign,
        exception: "none",
        available: false,
        calculation: `Lord ${lord} for house ${house} (${houseSign}) is not present in the stored chart.`,
      });
      continue;
    }
    const result = computeArudhaPada(houseSign, lordSign);
    rows.push({
      code: PADA_CODES[house - 1]!,
      house,
      houseSign,
      lord,
      lordSign,
      countFromHouse: result.countFromHouse,
      rawSign: result.rawSign,
      padaSign: result.padaSign,
      exception: result.exception,
      available: true,
      calculation: result.calculation,
    });
  }
  return {
    convention: "Jaimini/BPHS double-count with raw 1st-to-10th and raw 7th-to-4th exceptions",
    rows,
    arudhaLagna: rows[0]?.padaSign ?? input.lagnaSign,
    upapadaLagna: rows[11]?.padaSign ?? signOfHouseFromLagna(input.lagnaSign, 12),
  };
}

export function computeArudhaMap(input: {
  lagnaSign: string;
  planets: Array<{ planet: string; sign: string }>;
}): ArudhaMap {
  const padas = computeArudhaPadas(input).rows;
  const lagnaSign = input.lagnaSign;
  const seventhSign = signOfHouseFromLagna(lagnaSign, 7);
  const lagnaLord = lordOfSign(lagnaSign);
  const seventhLord = lordOfSign(seventhSign);
  const lagnaLordSign = input.planets.find((p) => p.planet === lagnaLord)?.sign || null;
  const seventhLordSign = input.planets.find((p) => p.planet === seventhLord)?.sign || null;

  return {
    lagnaSign,
    seventhSign,
    lagnaLordSign,
    seventhLordSign,
    arudhaLagna: padas[0]?.padaSign ?? lagnaSign,
    arudhaSeventh: padas[6]?.padaSign ?? seventhSign,
    padas,
    upapadaLagna: padas[11]?.padaSign ?? signOfHouseFromLagna(lagnaSign, 12),
  };
}

/** Relative house of B from A (1 = conjunction). */
export function relativeHouseBetween(fromSign: string, toSign: string): number {
  const a = SIGNS.indexOf(fromSign as (typeof SIGNS)[number]);
  const b = SIGNS.indexOf(toSign as (typeof SIGNS)[number]);
  if (a < 0 || b < 0) return 1;
  return ((b - a + 12) % 12) + 1;
}

export type ArudhaAxisClass = "supportive" | "challenging" | "neutral";

export function classifyArudhaAxis(
  fromAl: string,
  toA7: string,
): {
  relativeHouse: number;
  classification: ArudhaAxisClass;
  label: string;
} {
  const h = relativeHouseBetween(fromAl, toA7);
  // 1/7, 4/10, 3/11, 5/9 supportive; 2/12, 6/8 challenging
  if ([1, 7, 4, 10, 3, 11, 5, 9].includes(h)) {
    return {
      relativeHouse: h,
      classification: "supportive",
      label: `${h}th from Arudha Lagna — potentially supportive perception dynamic`,
    };
  }
  if ([2, 12, 6, 8].includes(h)) {
    return {
      relativeHouse: h,
      classification: "challenging",
      label: `${h}th from Arudha Lagna — potentially challenging perception dynamic`,
    };
  }
  return {
    relativeHouse: h,
    classification: "neutral",
    label: `${h}th from Arudha Lagna — mixed perception dynamic`,
  };
}
