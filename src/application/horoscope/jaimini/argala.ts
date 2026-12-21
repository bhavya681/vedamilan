import { SIGNS } from "@/application/horoscope/vedic-constants";

export type ArgalaRow = {
  targetSign: string;
  sourceSign: string;
  relativeHouse: 2 | 4 | 5 | 11 | 12 | 10 | 9 | 3;
  type: "primary" | "secondary" | "virodhargala";
  planets: string[];
  obstructed: boolean;
  explanation: string;
};

function at(base: number, relative: number) { return SIGNS[(base + relative - 1 + 12) % 12] ?? "Aries"; }

/** Jaimini sign-based Argala. Occupants are reported; interpretation remains separate. */
export function computeArgala(planets: Array<{ planet: string; sign: string }>): ArgalaRow[] {
  const bySign = new Map<string, string[]>();
  for (const planet of planets) bySign.set(planet.sign, [...(bySign.get(planet.sign) ?? []), planet.planet]);
  const rows: ArgalaRow[] = [];
  const rules: Array<{ source: 2 | 4 | 5 | 11; obstruction: 12 | 10 | 9 | 3; type: ArgalaRow["type"] }> = [
    { source: 2, obstruction: 12, type: "primary" },
    { source: 4, obstruction: 10, type: "primary" },
    { source: 11, obstruction: 3, type: "primary" },
    { source: 5, obstruction: 9, type: "secondary" },
  ];
  for (let base = 0; base < 12; base += 1) {
    const targetSign = SIGNS[base] ?? "Aries";
    for (const rule of rules) {
      const sourceSign = at(base, rule.source);
      const obstructionSign = at(base, rule.obstruction);
      const occupants = bySign.get(sourceSign) ?? [];
      if (!occupants.length) continue;
      const blockers = bySign.get(obstructionSign) ?? [];
      rows.push({ targetSign, sourceSign, relativeHouse: rule.source, type: rule.type, planets: occupants, obstructed: blockers.length > 0, explanation: `${occupants.join(", ")} create ${rule.type} Argala from ${sourceSign} (${rule.source}th from ${targetSign})${blockers.length ? `; ${blockers.join(", ")} occupy the ${rule.obstruction}th obstruction sign.` : "."}` });
      if (blockers.length) rows.push({ targetSign, sourceSign: obstructionSign, relativeHouse: rule.obstruction, type: "virodhargala", planets: blockers, obstructed: false, explanation: `${blockers.join(", ")} create Virodhargala against the ${rule.type} Argala from ${sourceSign}.` });
    }
  }
  return rows;
}

export function computeArgalaForSign(planets: Array<{ planet: string; sign: string }>, targetSign: string) {
  return computeArgala(planets).filter((row) => row.targetSign === targetSign);
}
