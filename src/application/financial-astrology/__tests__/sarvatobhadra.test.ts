import { describe, expect, it } from "vitest";

import {
  buildSarvatobhadraAnalysis,
  createSarvatobhadraGrid,
  nakshatraAtLongitude,
  nakshatraPada,
  sarvatobhadraPosition,
  sarvatobhadraRays,
  tithiFromLongitudes,
} from "@/application/financial-astrology/sarvatobhadra";

describe("Sarvatobhadra calculation primitives", () => {
  it("builds a 9x9 board with 28 unique outer Nakshatras including Abhijit", () => {
    const grid = createSarvatobhadraGrid();
    const nakshatras = grid.filter((cell) => cell.kind === "nakshatra");

    expect(grid).toHaveLength(81);
    expect(nakshatras).toHaveLength(28);
    expect(new Set(nakshatras.map((cell) => cell.label)).size).toBe(28);
    expect(nakshatras.some((cell) => cell.label === "Abhijit")).toBe(true);
  });

  it("handles the Abhijit longitude window without changing the standard boundary before it", () => {
    expect(nakshatraAtLongitude(276.6667)).toBe("Abhijit");
    expect(nakshatraAtLongitude(280.9)).toBe("Shravana");
    expect(nakshatraAtLongitude(-0.1)).toBe("Revati");
    expect(nakshatraPada(276.6667)).toBe(1);
  });

  it("returns three non-empty geometric rays from a Nakshatra origin", () => {
    const origin = sarvatobhadraPosition("Ashwini");
    const rays = sarvatobhadraRays(origin);

    expect(rays.map((ray) => ray.kind)).toEqual(["front", "clockwise", "counter-clockwise"]);
    expect(rays.every((ray) => ray.cells.length > 0)).toBe(true);
    expect(rays.every((ray) => ray.cells[0]).valueOf()).toBe(true);
  });

  it("derives the Tithi group from Sun-Moon elongation and keeps planet layers separate", () => {
    expect(tithiFromLongitudes(0, 12)).toEqual({ number: 2, group: "Bhadra" });

    const result = buildSarvatobhadraAnalysis(
      [
        { planet: "Sun", longitude: 0, speedLongitude: 1 },
        { planet: "Moon", longitude: 12, speedLongitude: 13 },
        { planet: "Saturn", longitude: 276.7, speedLongitude: -0.01, isRetrograde: true },
      ],
      new Date("2026-12-27T00:00:00.000Z"),
    );

    expect(result.placements).toHaveLength(3);
    expect(result.placements.find((planet) => planet.planet === "Saturn")?.nakshatra).toBe(
      "Abhijit",
    );
    expect(result.tithi).toEqual({ number: 2, group: "Bhadra" });
    expect(result.weekday).toEqual({ name: "Sunday", planet: "Sun" });
  });
});
