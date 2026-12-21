import { describe, expect, it } from "vitest";

import { buildBnnAdvancedAnalysis } from "@/application/horoscope/bnn/bnn-advanced";

const SIGNS = [
  "Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo",
  "Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces",
];

function planet(planetName: string, sign: string, degree: number, isRetrograde = false) {
  return {
    planet: planetName,
    sign,
    house: 1,
    longitude: SIGNS.indexOf(sign) * 30 + degree,
    isRetrograde,
  };
}

describe("advanced BNN analysis", () => {
  it("builds Jupiter-reference sign groups and degree sequence", () => {
    const result = buildBnnAdvancedAnalysis({
      planets: [
        planet("Jupiter", "Leo", 4),
        planet("Saturn", "Aries", 20),
        planet("Venus", "Sagittarius", 2),
      ],
    });

    expect(result.jupiterReference.sign).toBe("Leo");
    expect(result.signGroups[0]?.signs).toEqual(["Leo", "Sagittarius", "Aries"]);
    expect(result.degreeSequence.map((row) => row.planet)).toEqual(["Venus", "Jupiter", "Saturn"]);
    expect(result.degreeSequence.map((row) => row.order)).toEqual([1, 2, 3]);
  });

  it("keeps retrograde previous-sign interpretation explicit", () => {
    const result = buildBnnAdvancedAnalysis({
      planets: [planet("Saturn", "Aries", 8, true)],
      retrogradePreviousSign: true,
    });

    expect(result.retrogradeInfluences[0]).toMatchObject({
      actualSign: "Aries",
      previousSign: "Pisces",
      included: true,
    });
  });

  it("filters supported combinations by question and reports transit activation", () => {
    const planets = [
      planet("Jupiter", "Leo", 4),
      planet("Saturn", "Aries", 10),
      planet("Venus", "Aries", 12),
      planet("Mercury", "Cancer", 3),
      planet("Rahu", "Libra", 18),
    ];
    const result = buildBnnAdvancedAnalysis({
      planets,
      question: "business",
      transitPlanets: [{ planet: "Jupiter", sign: "Aries" }],
      currentMaha: "Saturn",
      currentAntar: "Venus",
    });

    expect(result.hits.some((hit) => hit.id.includes("saturn-venus"))).toBe(true);
    expect(result.hits.every((hit) => hit.question === "business")).toBe(true);
    expect(result.transitActivations.length).toBeGreaterThan(0);
    expect(result.hits[0]?.timingIndicators.join(" ")).toContain("Saturn");
  });

  it("uses exact longitude at sign boundaries and keeps natal/transit data separate", () => {
    const result = buildBnnAdvancedAnalysis({
      planets: [
        planet("Jupiter", "Taurus", 0),
        planet("Saturn", "Aries", 29.999),
        planet("Venus", "Taurus", 2),
        planet("Mercury", "Aries", 0),
      ].map((item) => item.planet === "Jupiter" ? { ...item, longitude: 30.5 } : item),
      question: "wealth",
      transitPlanets: [{ planet: "Jupiter", sign: "Taurus" }, { planet: "Mars", sign: "Leo" }],
      currentMaha: "Venus",
    });

    expect(result.jupiterReference.sign).toBe("Taurus");
    expect(result.degreeSequence[0]?.planet).toBe("Mercury");
    expect(result.degreeSequence[1]?.planet).toBe("Jupiter");
    expect(result.transitPlanets).toEqual([
      { planet: "Jupiter", sign: "Taurus" },
      { planet: "Mars", sign: "Leo" },
    ]);
    expect(result.hits.map((hit) => hit.id)).toEqual([...new Set(result.hits.map((hit) => hit.id))]);
    expect(result.hits.every((hit) => hit.question === "wealth")).toBe(true);
  });

  it("does not apply previous-sign interpretation when disabled", () => {
    const result = buildBnnAdvancedAnalysis({
      planets: [planet("Saturn", "Aries", 8, true)],
      retrogradePreviousSign: false,
    });

    expect(result.retrogradeInfluences[0]?.included).toBe(false);
    expect(result.retrogradeInfluences[0]?.explanation).toMatch(/actual sign only/i);
  });
});
