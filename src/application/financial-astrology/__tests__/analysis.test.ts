import { describe, expect, it } from "vitest";

import {
  classifyPlanetSpeed,
  evaluateFinancialResearch,
} from "@/application/financial-astrology/analysis";

describe("financial astrology research factors", () => {
  it("classifies supplied planet speed bands without creating a direction", () => {
    expect(classifyPlanetSpeed("Saturn", 0.05)).toBe("normal");
    expect(classifyPlanetSpeed("Saturn", 0.1)).toBe("fast");
    expect(classifyPlanetSpeed("Saturn", -0.13)).toBe("very-fast");
    expect(classifyPlanetSpeed("Moon", 13)).toBeNull();
  });

  it("surfaces retrograde and cluster factors while keeping direction unavailable", () => {
    const analysis = evaluateFinancialResearch({
      commodity: "gold",
      asOf: new Date("2026-12-27T00:00:00.000Z"),
      planets: [
        {
          planet: "Jupiter",
          sign: "Gemini",
          speedLongitude: 0.3,
          isRetrograde: false,
          nakshatra: "Punarvasu",
          nakshatraPada: 2,
        },
        {
          planet: "Sun",
          sign: "Gemini",
          speedLongitude: 1,
          isRetrograde: false,
          nakshatra: "Ardra",
          nakshatraPada: 1,
        },
        {
          planet: "Moon",
          sign: "Gemini",
          speedLongitude: 13,
          isRetrograde: false,
          nakshatra: "Mrigashira",
          nakshatraPada: 4,
        },
        {
          planet: "Saturn",
          sign: "Capricorn",
          speedLongitude: -0.00001,
          isRetrograde: true,
          nakshatra: "Shravana",
          nakshatraPada: 1,
        },
      ],
    });

    expect(analysis.outlook).toBe("volatility-watch");
    expect(analysis.directionalSignal).toBe("not-available");
    expect(analysis.confidence).toBeNull();
    expect(analysis.factors.some((factor) => factor.ruleId === "market.planetary-cluster")).toBe(
      true,
    );
    expect(
      analysis.factors.some((factor) => factor.ruleId === "motion.retrograde-reversal-watch"),
    ).toBe(true);
    expect(analysis.inactiveDirectionalRules).toContain("vedha.directional-reversal");
  });
});
