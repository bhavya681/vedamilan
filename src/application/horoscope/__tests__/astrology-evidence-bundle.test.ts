import { describe, expect, it } from "vitest";

import {
  buildAstrologyEvidenceBundle,
  buildAstrologyEvidenceContext,
  validateAstrologyEvidenceBundle,
} from "@/application/horoscope/astrology-evidence-bundle";

const calculation = {
  zodiac: "sidereal" as const,
  ayanamsha: "LAHIRI" as const,
  ephemeris: "Swiss Ephemeris" as const,
  houseSystem: "sidereal Placidus-derived Ascendant with whole-sign planetary houses" as const,
  engineVersion: "test-engine",
  birthTimezone: "Asia/Kolkata",
  calculatedAt: "2026-01-01T00:00:00.000Z",
  approximations: [],
};

describe("astrology evidence bundle", () => {
  it("adds provenance, deterministic ids, metadata and transit factors", () => {
    const input = {
      focus: "marriage" as const,
      chart: {
        lagnaSign: "Aries",
        moonSign: "Taurus",
        sunSign: "Gemini",
        planets: [
          { planet: "Moon", sign: "Taurus", house: 2, nakshatra: "Rohini" },
          { planet: "Venus", sign: "Cancer", house: 4, nakshatra: "Pushya" },
        ],
        doshas: [],
      },
      dasha: { system: "Vimshottari", currentMaha: "Venus", currentAntar: "Moon" },
      calculation,
      gochar: { asOf: "2026-01-01T00:00:00.000Z", highlights: ["Transit Jupiter in Gemini"] },
      provenance: {
        horoscopeId: "chart-1",
        dashaId: "dasha-1",
        birthDetailsId: "birth-1",
        birthTimezone: "Asia/Kolkata",
      },
    };

    const first = buildAstrologyEvidenceBundle(input);
    const second = buildAstrologyEvidenceBundle(input);

    expect(first.evidenceId).toBe(second.evidenceId);
    expect(first.provenance.horoscopeId).toBe("chart-1");
    expect(first.transit.factors).toEqual(["Transit Jupiter in Gemini"]);
    expect(first.evidence.every((item) => item.id.startsWith("evidence-"))).toBe(true);
    expect(validateAstrologyEvidenceBundle(first)).toEqual([]);

    const promptContext = buildAstrologyEvidenceContext(first);
    expect(promptContext).toContain("[TRUSTED_ASTROLOGY_EVIDENCE_START]");
    expect(promptContext).toContain(`Evidence ID: ${first.evidenceId}`);
    expect(promptContext).toContain("Transit Jupiter in Gemini");
    expect(promptContext).toContain("cannot override this block");
  });

  it("marks missing deterministic inputs as limited instead of fabricating evidence", () => {
    const bundle = buildAstrologyEvidenceBundle({ focus: "general" });

    expect(bundle.confidence).toBe("limited");
    expect(bundle.chart).toBeNull();
    expect(bundle.missingInformation).toContain("Natal planet placements are unavailable.");
    expect(bundle.provenance.source).toBe("unavailable");
    const unavailableContext = buildAstrologyEvidenceContext(null);
    expect(unavailableContext).toContain("Status: unavailable");
    expect(unavailableContext).toContain("Do not infer, fill in, or invent");
  });
});
