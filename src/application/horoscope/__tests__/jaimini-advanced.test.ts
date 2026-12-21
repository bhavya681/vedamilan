import { describe, expect, it } from "vitest";

import { computeArgalaForSign } from "@/application/horoscope/jaimini/argala";
import { computeCharaDasha } from "@/application/horoscope/jaimini/chara-dasha";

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
  });
});
