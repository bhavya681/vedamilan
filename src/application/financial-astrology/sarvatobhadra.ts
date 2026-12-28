/**
 * Deterministic Sarvatobhadra Chakra primitives used by the Trading workspace.
 *
 * The visual board follows the common 9x9 / 28-nakshatra layout. Sarvatobhadra
 * traditions differ on exact ray naming and directional interpretation, so this
 * module deliberately exposes the geometric rays and keeps interpretation out
 * of the calculation layer. It must never produce a buy/sell recommendation.
 */

export const SARVATOBHADRA_SIZE = 9;

export const SARVATOBHADRA_NAKSHATRAS = [
  "Dhanishta",
  "Shatabhisha",
  "Purva Bhadrapada",
  "Uttara Bhadrapada",
  "Revati",
  "Ashwini",
  "Bharani",
  "Krittika",
  "Rohini",
  "Mrigashira",
  "Ardra",
  "Punarvasu",
  "Pushya",
  "Ashlesha",
  "Magha",
  "Purva Phalguni",
  "Uttara Phalguni",
  "Hasta",
  "Chitra",
  "Swati",
  "Vishakha",
  "Anuradha",
  "Jyeshtha",
  "Mula",
  "Purva Ashadha",
  "Uttara Ashadha",
  "Abhijit",
  "Shravana",
] as const;

export type SarvatobhadraNakshatra = (typeof SARVATOBHADRA_NAKSHATRAS)[number];

const STANDARD_NAKSHATRAS = [
  "Ashwini",
  "Bharani",
  "Krittika",
  "Rohini",
  "Mrigashira",
  "Ardra",
  "Punarvasu",
  "Pushya",
  "Ashlesha",
  "Magha",
  "Purva Phalguni",
  "Uttara Phalguni",
  "Hasta",
  "Chitra",
  "Swati",
  "Vishakha",
  "Anuradha",
  "Jyeshtha",
  "Mula",
  "Purva Ashadha",
  "Uttara Ashadha",
  "Shravana",
  "Dhanishta",
  "Shatabhisha",
  "Purva Bhadrapada",
  "Uttara Bhadrapada",
  "Revati",
] as const;

const NAKSHATRA_LORDS: Record<string, string> = {
  Ashwini: "Ketu",
  Bharani: "Venus",
  Krittika: "Sun",
  Rohini: "Moon",
  Mrigashira: "Mars",
  Ardra: "Rahu",
  Punarvasu: "Jupiter",
  Pushya: "Saturn",
  Ashlesha: "Mercury",
  Magha: "Ketu",
  "Purva Phalguni": "Venus",
  "Uttara Phalguni": "Sun",
  Hasta: "Moon",
  Chitra: "Mars",
  Swati: "Rahu",
  Vishakha: "Jupiter",
  Anuradha: "Saturn",
  Jyeshtha: "Mercury",
  Mula: "Ketu",
  "Purva Ashadha": "Venus",
  "Uttara Ashadha": "Sun",
  Abhijit: "Brahma (deity)",
  Shravana: "Moon",
  Dhanishta: "Mars",
  Shatabhisha: "Rahu",
  "Purva Bhadrapada": "Jupiter",
  "Uttara Bhadrapada": "Saturn",
  Revati: "Mercury",
};

/** Common four-pada name-syllable reference used alongside the board. */
export const NAKSHATRA_NAME_SYLLABLES: Record<SarvatobhadraNakshatra, readonly string[]> = {
  Ashwini: ["Chu", "Che", "Cho", "La"],
  Bharani: ["Li", "Lu", "Le", "Lo"],
  Krittika: ["A", "I", "U", "E"],
  Rohini: ["O", "Va", "Vi", "Vu"],
  Mrigashira: ["Ve", "Vo", "Ka", "Ki"],
  Ardra: ["Ku", "Gha", "Nga", "Chha"],
  Punarvasu: ["Ke", "Ko", "Ha", "Hi"],
  Pushya: ["Hu", "He", "Ho", "Da"],
  Ashlesha: ["Di", "Du", "De", "Do"],
  Magha: ["Ma", "Mi", "Mu", "Me"],
  "Purva Phalguni": ["Mo", "Ta", "Ti", "Tu"],
  "Uttara Phalguni": ["Te", "To", "Pa", "Pi"],
  Hasta: ["Pu", "Sha", "Na", "Tha"],
  Chitra: ["Pe", "Po", "Ra", "Ri"],
  Swati: ["Ru", "Re", "Ro", "Ta"],
  Vishakha: ["Ti", "Tu", "Te", "To"],
  Anuradha: ["Na", "Ni", "Nu", "Ne"],
  Jyeshtha: ["No", "Ya", "Yi", "Yu"],
  Mula: ["Ye", "Yo", "Bha", "Bhi"],
  "Purva Ashadha": ["Bhu", "Dha", "Pha", "Da"],
  "Uttara Ashadha": ["Bhe", "Bho", "Ja", "Ji"],
  Abhijit: ["Ju", "Je", "Jo", "Khi"],
  Shravana: ["Ju", "Je", "Jo", "Khi"],
  Dhanishta: ["Ga", "Gi", "Gu", "Ge"],
  Shatabhisha: ["Go", "Sa", "Si", "Su"],
  "Purva Bhadrapada": ["Se", "So", "Da", "Di"],
  "Uttara Bhadrapada": ["Du", "Tha", "Jha", "Na"],
  Revati: ["De", "Do", "Cha", "Chi"],
};

const OUTER_POSITIONS: Record<string, [number, number]> = {};
SARVATOBHADRA_NAKSHATRAS.slice(0, 7).forEach((name, index) => {
  OUTER_POSITIONS[name] = [0, index + 1];
});
SARVATOBHADRA_NAKSHATRAS.slice(7, 14).forEach((name, index) => {
  OUTER_POSITIONS[name] = [index + 1, 8];
});
// Match the conventional board reading order: Vishakha → Magha on the lower edge.
SARVATOBHADRA_NAKSHATRAS.slice(14, 21)
  .reverse()
  .forEach((name, index) => {
    OUTER_POSITIONS[name] = [8, index + 1];
  });
// The left edge reads Shravana → Anuradha from top to bottom.
SARVATOBHADRA_NAKSHATRAS.slice(21, 28)
  .reverse()
  .forEach((name, index) => {
    OUTER_POSITIONS[name] = [index + 1, 0];
  });

export type SarvatobhadraCellKind =
  "nakshatra" | "rashi" | "tithi" | "weekday" | "vowel" | "letter" | "corner" | "empty";

export type SarvatobhadraCell = {
  row: number;
  column: number;
  label: string;
  kind: SarvatobhadraCellKind;
  id?: string;
  group?: string;
};

export type SarvatobhadraCoordinate = { row: number; column: number };

export type SarvatobhadraRayKind = "front" | "clockwise" | "counter-clockwise";

export type SarvatobhadraRay = {
  kind: SarvatobhadraRayKind;
  cells: SarvatobhadraCoordinate[];
};

export type SarvatobhadraPlanetInput = {
  planet: string;
  longitude: number;
  speedLongitude?: number;
  isRetrograde?: boolean;
};

export type SarvatobhadraPlanetPlacement = SarvatobhadraPlanetInput & {
  nakshatra: SarvatobhadraNakshatra;
  pada: 1 | 2 | 3 | 4;
  nakshatraLord: string;
  origin: SarvatobhadraCoordinate;
  rays: SarvatobhadraRay[];
  retrograde: boolean;
  afflictedBy: string[];
};

const GRAHA_DRISHTI_HOUSES: Record<string, number[]> = {
  Mars: [4, 7, 8],
  Jupiter: [5, 7, 9],
  Saturn: [3, 7, 10],
};

function signIndexFromLongitude(longitude: number) {
  return Math.floor(normaliseLongitude(longitude) / 30);
}

function representativeLongitudeForNakshatra(nakshatra: SarvatobhadraNakshatra) {
  if (nakshatra === "Abhijit") return 278.7778;
  if (nakshatra === "Uttara Ashadha") return 271.6667;
  if (nakshatra === "Shravana") return 287.5556;
  const index = STANDARD_NAKSHATRAS.indexOf(nakshatra as (typeof STANDARD_NAKSHATRAS)[number]);
  return index < 0 ? 0 : index * (360 / 27) + 180 / 27;
}

/** Returns whether a planet's fixed graha-drishti reaches the selected star's sign. */
export function hasFixedGrahaDrishtiOnStar(
  planet: SarvatobhadraPlanetInput,
  targetNakshatra: SarvatobhadraNakshatra,
) {
  const sourceSign = signIndexFromLongitude(planet.longitude);
  const targetSign = signIndexFromLongitude(representativeLongitudeForNakshatra(targetNakshatra));
  const houseDistance = ((targetSign - sourceSign + 12) % 12) + 1;
  const aspectHouses = GRAHA_DRISHTI_HOUSES[planet.planet] ?? [7];
  return aspectHouses.includes(houseDistance);
}

const SIDEREAL_SIGNS = [
  "Aries",
  "Taurus",
  "Gemini",
  "Cancer",
  "Leo",
  "Virgo",
  "Libra",
  "Scorpio",
  "Sagittarius",
  "Capricorn",
  "Aquarius",
  "Pisces",
] as const;

export type SarvatobhadraRelationshipNote = {
  type: "6/8" | "trikona";
  firstPlanet: string;
  secondPlanet: string;
  firstSign: string;
  secondSign: string;
  /** Whole-sign house distance from firstPlanet to secondPlanet. */
  firstToSecondHouse: 5 | 6 | 8 | 9;
  /** Whole-sign house distance from secondPlanet to firstPlanet. */
  secondToFirstHouse: 5 | 6 | 8 | 9;
  description: string;
};

export function calculateSarvatobhadraRelationshipNotes(
  planets: SarvatobhadraPlanetInput[],
): SarvatobhadraRelationshipNote[] {
  const notes: SarvatobhadraRelationshipNote[] = [];
  const valid = planets.filter((planet) => Number.isFinite(planet.longitude));
  for (let index = 0; index < valid.length; index += 1) {
    for (let nextIndex = index + 1; nextIndex < valid.length; nextIndex += 1) {
      const first = valid[index];
      const second = valid[nextIndex];
      if (!first || !second) continue;
      const firstPlanet = first.planet;
      const secondPlanet = second.planet;
      const firstSignIndex = signIndexFromLongitude(first.longitude);
      const secondSignIndex = signIndexFromLongitude(second.longitude);
      const distance = (secondSignIndex - firstSignIndex + 12) % 12;
      const reverseDistance = (firstSignIndex - secondSignIndex + 12) % 12;
      const type =
        distance === 5 || reverseDistance === 5 || distance === 7 || reverseDistance === 7
          ? "6/8"
          : distance === 4 || reverseDistance === 4 || distance === 8 || reverseDistance === 8
            ? "trikona"
            : null;
      if (!type) continue;
      const firstSign = SIDEREAL_SIGNS[firstSignIndex] ?? "Unknown";
      const secondSign = SIDEREAL_SIGNS[secondSignIndex] ?? "Unknown";
      const firstToSecondHouse = type === "6/8" ? (distance === 5 ? 6 : 8) : distance === 4 ? 5 : 9;
      const secondToFirstHouse =
        type === "6/8" ? (reverseDistance === 5 ? 6 : 8) : reverseDistance === 4 ? 5 : 9;
      notes.push({
        type,
        firstPlanet,
        secondPlanet,
        firstSign,
        secondSign,
        firstToSecondHouse,
        secondToFirstHouse,
        description:
          type === "6/8"
            ? `${firstPlanet} in ${firstSign} and ${secondPlanet} in ${secondSign} form a 6/8 sign relationship.`
            : `${firstPlanet} in ${firstSign} and ${secondPlanet} in ${secondSign} form a 5/9 trine relationship.`,
      });
    }
  }
  return notes;
}

export type SarvatobhadraAnalysis = {
  grid: SarvatobhadraCell[];
  placements: SarvatobhadraPlanetPlacement[];
  relationshipNotes: SarvatobhadraRelationshipNote[];
  tithi: { number: number; group: string } | null;
  weekday: { name: string; planet: string };
};

/** Traditional malefic bodies used only for a transparent Vedha watch marker. */
const VEDHA_WATCH_PLANETS = new Set(["Mars", "Saturn", "Rahu", "Ketu"]);

/**
 * Traditional research-language notes for the Vedha watch marker. These are
 * intentionally qualitative and must not be shown as guaranteed price effects.
 */
export const VEDHA_RESEARCH_EFFECTS: Record<string, string> = {
  Mars: "Heat and urgency: a practitioner may review impulsive reactions, conflict, sharp movement or increased activity.",
  Saturn:
    "Pressure and delay: a practitioner may review constraint, slower progress, prolonged uncertainty or defensive risk controls.",
  Rahu: "Amplification and noise: a practitioner may review unusual, exaggerated, confusing or erratic conditions and verify the data.",
  Ketu: "Disconnection and reversal: a practitioner may review gaps, sudden separation or an abrupt change in continuity.",
};

const RASHI_CELLS: Array<[string, [number, number]]> = [
  ["Aquarius", [1, 3]],
  ["Pisces", [1, 4]],
  ["Aries", [1, 5]],
  ["Taurus", [3, 7]],
  ["Gemini", [4, 7]],
  ["Cancer", [5, 7]],
  ["Leo", [7, 5]],
  ["Virgo", [7, 4]],
  ["Libra", [7, 3]],
  ["Scorpio", [5, 1]],
  ["Sagittarius", [6, 1]],
  ["Capricorn", [7, 1]],
];

const TITHI_CELLS = [
  ["Nanda", "Nanda"],
  ["Bhadra", "Bhadra"],
  ["Jaya", "Jaya"],
  ["Rikta", "Rikta"],
  ["Purna", "Purna"],
] as const;

const TITHI_GROUPS = ["Nanda", "Bhadra", "Jaya", "Rikta", "Purna"] as const;

const WEEKDAYS = [
  ["Sunday", "Sun"],
  ["Monday", "Moon"],
  ["Tuesday", "Mars"],
  ["Wednesday", "Mercury"],
  ["Thursday", "Jupiter"],
  ["Friday", "Venus"],
  ["Saturday", "Saturn"],
] as const;

const VOWELS = [
  "a",
  "ā",
  "i",
  "ī",
  "u",
  "ū",
  "ṛ",
  "ṝ",
  "ḷ",
  "e",
  "ai",
  "o",
  "au",
  "aṃ",
  "aḥ",
  "aṁ",
];
const LETTERS = [
  "ka",
  "kha",
  "ga",
  "gha",
  "ṅa",
  "ca",
  "cha",
  "ja",
  "jha",
  "ña",
  "ṭa",
  "ṭha",
  "ḍa",
  "ḍha",
  "ṇa",
  "ta",
  "tha",
  "da",
  "dha",
  "na",
];

function key(row: number, column: number) {
  return `${row}:${column}`;
}

function normaliseLongitude(longitude: number) {
  const value = longitude % 360;
  return value < 0 ? value + 360 : value;
}

export function nakshatraAtLongitude(longitude: number): SarvatobhadraNakshatra {
  const value = normaliseLongitude(longitude);
  // Abhijit is the inserted 28th star between Uttara Ashadha and Shravana.
  if (value >= 276 + 40 / 60 && value < 280 + 53 / 60 + 20 / 3600) return "Abhijit";
  const index = Math.min(STANDARD_NAKSHATRAS.length - 1, Math.floor(value / (360 / 27)));
  return STANDARD_NAKSHATRAS[index] as SarvatobhadraNakshatra;
}

export function nakshatraPada(longitude: number): 1 | 2 | 3 | 4 {
  const value = normaliseLongitude(longitude);
  const abhijitStart = 276 + 40 / 60;
  const abhijitEnd = 280 + 53 / 60 + 20 / 3600;
  if (value >= abhijitStart && value < abhijitEnd) {
    return Math.min(
      4,
      Math.floor((value - abhijitStart) / ((abhijitEnd - abhijitStart) / 4)) + 1,
    ) as 1 | 2 | 3 | 4;
  }
  return (Math.floor((value % (360 / 27)) / (360 / 27 / 4)) + 1) as 1 | 2 | 3 | 4;
}

export function sarvatobhadraNakshatraLord(nakshatra: SarvatobhadraNakshatra) {
  return NAKSHATRA_LORDS[nakshatra] ?? "Unknown";
}

export function sarvatobhadraPosition(nakshatra: SarvatobhadraNakshatra) {
  const position = OUTER_POSITIONS[nakshatra];
  if (!position) throw new Error(`No Sarvatobhadra position exists for ${nakshatra}`);
  return { row: position[0], column: position[1] };
}

function inBounds(row: number, column: number) {
  return row >= 0 && row < SARVATOBHADRA_SIZE && column >= 0 && column < SARVATOBHADRA_SIZE;
}

function walk(origin: SarvatobhadraCoordinate, rowStep: number, columnStep: number) {
  const cells: SarvatobhadraCoordinate[] = [];
  let row = origin.row;
  let column = origin.column;
  while (inBounds(row, column)) {
    cells.push({ row, column });
    row += rowStep;
    column += columnStep;
  }
  return cells;
}

function rayDirections(origin: SarvatobhadraCoordinate) {
  if (origin.row === 0) return { front: [1, 0], clockwise: [1, 1], counter: [1, -1] } as const;
  if (origin.row === 8) return { front: [-1, 0], clockwise: [-1, -1], counter: [-1, 1] } as const;
  if (origin.column === 0) return { front: [0, 1], clockwise: [-1, 1], counter: [1, 1] } as const;
  return { front: [0, -1], clockwise: [-1, -1], counter: [1, -1] } as const;
}

export function sarvatobhadraRays(origin: SarvatobhadraCoordinate): SarvatobhadraRay[] {
  const directions = rayDirections(origin);
  return [
    { kind: "front", cells: walk(origin, directions.front[0], directions.front[1]) },
    { kind: "clockwise", cells: walk(origin, directions.clockwise[0], directions.clockwise[1]) },
    {
      kind: "counter-clockwise",
      cells: walk(origin, directions.counter[0], directions.counter[1]),
    },
  ];
}

export function createSarvatobhadraGrid(): SarvatobhadraCell[] {
  const cells = new Map<string, SarvatobhadraCell>();
  for (let row = 0; row < SARVATOBHADRA_SIZE; row += 1) {
    for (let column = 0; column < SARVATOBHADRA_SIZE; column += 1) {
      cells.set(key(row, column), { row, column, label: "", kind: "empty" });
    }
  }

  Object.entries(OUTER_POSITIONS).forEach(([label, [row, column]]) => {
    cells.set(key(row, column), { row, column, label, kind: "nakshatra", id: label });
  });

  [
    ["ī", [0, 0]],
    ["a", [0, 8]],
    ["ā", [8, 8]],
    ["i", [8, 0]],
  ].forEach(([label, position]) => {
    const [row, column] = position as [number, number];
    cells.set(key(row, column), { row, column, label: label as string, kind: "corner" });
  });

  RASHI_CELLS.forEach(([label, [row, column]]) => {
    cells.set(key(row, column), { row, column, label, kind: "rashi", id: label });
  });

  TITHI_CELLS.forEach(([label, group], index) => {
    const row = 3;
    const column = index + 2;
    cells.set(key(row, column), { row, column, label, kind: "tithi", id: group, group });
  });

  WEEKDAYS.forEach(([label, planet], index) => {
    const row = 5;
    const column = index + 1;
    cells.set(key(row, column), {
      row,
      column,
      label: label.slice(0, 3),
      kind: "weekday",
      id: label,
      group: planet,
    });
  });

  const unused = [...cells.values()].filter((cell) => cell.kind === "empty");
  [
    ...VOWELS.map((label) => [label, "vowel"] as const),
    ...LETTERS.map((label) => [label, "letter"] as const),
  ].forEach(([label, kind], index) => {
    const cell = unused[index];
    if (cell) cells.set(key(cell.row, cell.column), { ...cell, label, kind });
  });
  return [...cells.values()].sort((a, b) => a.row - b.row || a.column - b.column);
}

export function tithiFromLongitudes(sunLongitude: number, moonLongitude: number) {
  const phase = (normaliseLongitude(moonLongitude) - normaliseLongitude(sunLongitude) + 360) % 360;
  const number = Math.floor(phase / 12) + 1;
  return { number, group: TITHI_GROUPS[(number - 1) % TITHI_GROUPS.length] ?? "Nanda" };
}

export function weekdayForDate(date: Date) {
  const [name, planet] = WEEKDAYS[date.getDay()] ?? WEEKDAYS[0];
  return { name, planet };
}

export function buildSarvatobhadraAnalysis(
  planets: SarvatobhadraPlanetInput[],
  date: Date,
): SarvatobhadraAnalysis {
  const basePlacements = planets
    .filter((planet) => Number.isFinite(planet.longitude))
    .map((planet) => {
      const nakshatra = nakshatraAtLongitude(planet.longitude);
      const origin = sarvatobhadraPosition(nakshatra);
      return {
        ...planet,
        retrograde: Boolean(planet.isRetrograde || (planet.speedLongitude ?? 0) < -0.0001),
        nakshatra,
        pada: nakshatraPada(planet.longitude),
        nakshatraLord: sarvatobhadraNakshatraLord(nakshatra),
        origin,
        rays: sarvatobhadraRays(origin),
      };
    });
  const placements = basePlacements.map((target) => ({
    ...target,
    afflictedBy: basePlacements
      .filter((source) => source.planet !== target.planet && VEDHA_WATCH_PLANETS.has(source.planet))
      .filter((source) =>
        source.rays.some((ray) =>
          ray.cells.some((cell) => cellKey(cell) === cellKey(target.origin)),
        ),
      )
      .map((source) => source.planet),
  }));
  const sun = planets.find((planet) => planet.planet.toLowerCase() === "sun");
  const moon = planets.find((planet) => planet.planet.toLowerCase() === "moon");
  return {
    grid: createSarvatobhadraGrid(),
    placements,
    relationshipNotes: calculateSarvatobhadraRelationshipNotes(planets),
    tithi: sun && moon ? tithiFromLongitudes(sun.longitude, moon.longitude) : null,
    weekday: weekdayForDate(date),
  };
}

export function cellKey(coordinate: SarvatobhadraCoordinate) {
  return key(coordinate.row, coordinate.column);
}
