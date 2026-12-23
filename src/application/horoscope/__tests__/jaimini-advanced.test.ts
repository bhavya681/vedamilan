import { describe, expect, it } from "vitest";

import { computeArgalaForSign } from "@/application/horoscope/jaimini/argala";
import { computeCharaDasha } from "@/application/horoscope/jaimini/chara-dasha";
import { computeArudhaPada, computeArudhaPadas } from "@/application/horoscope/arudha-pada";
import { computeCharaKarakas } from "@/application/horoscope/jaimini/chara-karaka";
import { interpretAtmakaraka, interpretKaraka } from "@/application/horoscope/jaimini/jaimini-interpreter";

describe("advanced Jaimini layers", () => {
  it("reports primary Argala and obstruction for a target sign", () => {
    const rows = computeArgalaForSign(
      [
        { planet: "Moon", sign: "Taurus" },
        { planet: "Mars", sign: "Leo" },
        { planet: "Saturn", sign: "Pisces" },
      ],
      "Aries",
    );

    expect(rows.some((row) => row.type === "primary" && row.sourceSign === "Taurus")).toBe(true);
    expect(rows.some((row) => row.type === "virodhargala" && row.sourceSign === "Pisces")).toBe(true);
  });

  it("returns deterministic sign periods with an explicit convention", () => {
    const result = computeCharaDasha({
      lagnaSign: "Aries",
      planets: [
        { planet: "Mars", sign: "Gemini" },
        { planet: "Venus", sign: "Taurus" },
      ],
      birthDate: new Date("1990-01-01T00:00:00.000Z"),
      now: new Date("1995-01-01T00:00:00.000Z"),
    });

    expect(result.methodology).toMatch(/Chara Dasha/);
    expect(result.periods).toHaveLength(12);
    expect(result.periods.every((period) => Number.isFinite(period.years))).toBe(true);
    expect(result.periods[0]?.sign).toBe("Aries");
    expect(result.current).not.toBeNull();
    const atBoundary = computeCharaDasha({
      lagnaSign: "Aries",
      planets: [{ planet: "Mars", sign: "Gemini" }],
      birthDate: new Date("1990-01-01T00:00:00.000Z"),
      now: result.periods[0]!.endDate,
    });
    expect(atBoundary.current?.sign).not.toBe("Aries");
    expect(result.periods[0]!.endDate.getTime()).toBe(result.periods[1]!.startDate.getTime());
  });

  it("double-counts Arudha distance and applies explicit exceptions", () => {
    expect(computeArudhaPada("Aries", "Gemini")).toMatchObject({
      countFromHouse: 3,
      rawSign: "Leo",
      padaSign: "Leo",
      exception: "none",
    });
    expect(computeArudhaPada("Aries", "Aries")).toMatchObject({
      rawSign: "Aries",
      padaSign: "Capricorn",
      exception: "same-sign-to-10th",
    });
    expect(computeArudhaPada("Aries", "Cancer")).toMatchObject({
      rawSign: "Libra",
      padaSign: "Cancer",
      exception: "seventh-sign-to-4th",
    });
  });

  it("returns AL, A2-A11 and UL with reasoning", () => {
    const padas = computeArudhaPadas({
      lagnaSign: "Aries",
      planets: [
        { planet: "Sun", sign: "Aries" },
        { planet: "Moon", sign: "Taurus" },
        { planet: "Mars", sign: "Gemini" },
        { planet: "Mercury", sign: "Cancer" },
        { planet: "Jupiter", sign: "Leo" },
        { planet: "Venus", sign: "Virgo" },
        { planet: "Saturn", sign: "Libra" },
      ],
    });
    expect(padas.rows).toHaveLength(12);
    expect(padas.rows.map((row) => row.code)).toEqual([
      "AL", "A2", "A3", "A4", "A5", "A6", "A7", "A8", "A9", "A10", "A11", "UL",
    ]);
    expect(padas.rows.every((row) => row.calculation.length > 20)).toBe(true);
    expect(padas.arudhaLagna).toBe(padas.rows[0]?.padaSign);
  });

  it("keeps seven and eight Chara Karaka conventions separate and canonicalises boundaries", () => {
    const base = [
      { planet: "Sun", sign: "Aries", house: 1, longitude: 0 },
      { planet: "Moon", sign: "Aries", house: 2, longitude: 30 },
      { planet: "Mars", sign: "Gemini", house: 3, longitude: 61 },
      { planet: "Mercury", sign: "Cancer", house: 4, longitude: 92 },
      { planet: "Jupiter", sign: "Leo", house: 5, longitude: 123 },
      { planet: "Venus", sign: "Virgo", house: 6, longitude: 154 },
      { planet: "Saturn", sign: "Libra", house: 7, longitude: 185 },
      { planet: "Rahu", sign: "Scorpio", house: 8, longitude: 216 },
    ];
    const sapta = computeCharaKarakas(base, { convention: "sapta" });
    const ashta = computeCharaKarakas(base, { convention: "ashta" });
    expect(sapta.rows).toHaveLength(7);
    expect(ashta.rows).toHaveLength(8);
    expect(sapta.rows.some((row) => row.planet === "Rahu")).toBe(false);
    expect(ashta.rows.some((row) => row.planet === "Rahu")).toBe(true);
    expect(sapta.rows.find((row) => row.planet === "Moon")?.sign).toBe("Taurus");
  });

  it("uses the Atmakaraka's D9 sign as Karakamsha, not the D9 Lagna", () => {
    const planets = [
      { planet: "Sun", sign: "Aries", house: 1, longitude: 15 },
      { planet: "Moon", sign: "Taurus", house: 2, longitude: 52 },
      { planet: "Mars", sign: "Gemini", house: 3, longitude: 68 },
      { planet: "Mercury", sign: "Cancer", house: 4, longitude: 118 },
      { planet: "Jupiter", sign: "Leo", house: 5, longitude: 143 },
      { planet: "Venus", sign: "Virgo", house: 6, longitude: 171 },
      { planet: "Saturn", sign: "Libra", house: 7, longitude: 205 },
    ];
    const karakas = computeCharaKarakas(planets);
    const interpretation = interpretAtmakaraka(karakas, planets, {
      lagnaSign: "Aries",
      lagnaDegree: 12,
      lagnaLongitude: 12,
    });
    expect(interpretation.karakamsha.available).toBe(true);
    expect(interpretation.karakamsha.d1Sign).toBe(interpretation.profile?.row.sign);
    expect(interpretation.karakamsha.d9Sign).toBe(interpretation.karakamsha.sign);
    expect(interpretation.karakamsha.note).toMatch(/not the D9 Lagna/i);
  });

  it("keeps structured D9 context on a selected Karaka profile", () => {
    const result = computeCharaKarakas([
      { planet: "Sun", sign: "Aries", house: 1, longitude: 15 },
      { planet: "Moon", sign: "Taurus", house: 2, longitude: 52 },
      { planet: "Mars", sign: "Gemini", house: 3, longitude: 68 },
      { planet: "Mercury", sign: "Cancer", house: 4, longitude: 118 },
      { planet: "Jupiter", sign: "Leo", house: 5, longitude: 143 },
      { planet: "Venus", sign: "Virgo", house: 6, longitude: 171 },
      { planet: "Saturn", sign: "Libra", house: 7, longitude: 205 },
    ]);
    const row = result.rows[0]!;
    const profile = interpretKaraka(row, {
      d9Planets: [{ planet: row.planet, sign: "Capricorn", house: 10 }],
    });
    expect(profile.d9).toEqual({
      available: true,
      sign: "Capricorn",
      house: 10,
      note: `${row.planet} occupies Capricorn in D9, house 10.`,
    });
  });
});
