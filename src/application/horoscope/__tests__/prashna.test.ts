import { describe, expect, it } from "vitest";
import { prashnaService, type PrashnaCategory } from "@/application/horoscope/prashna.service";

const base = {
  question: "Will I get the job offer?",
  category: "Career and Profession" as PrashnaCategory,
  askedAt: new Date("2026-01-15T10:30:00.000Z"),
  timezone: "Asia/Kolkata",
  latitude: 28.6139,
  longitude: 77.209,
  placeName: "New Delhi",
  ayanamsha: "lahiri",
};

describe("Prashna Kundali", () => {
  it("computes a deterministic prashna chart structure", () => {
    const result = prashnaService.computeChart(base);
    expect(result.type).toBe("PRASHNA");
    expect(result.category).toBe("Career and Profession");
    expect(result.planets.length).toBeGreaterThan(0);
    expect(result.lagna.sign).toBeTruthy();
    expect(result.analysis.questionHouse).toBe(10);
    expect(["favorable", "mixed", "challenging"]).toContain(result.analysis.judgment);
    expect(result.chartNorth.houses).toBeTruthy();
    expect(result.chartSouth.signs).toHaveLength(12);
    expect(Object.keys(result.houseLords)).toHaveLength(12);
  });

  it("is deterministic for the same question time and place", () => {
    const a = prashnaService.computeChart(base);
    const b = prashnaService.computeChart(base);
    expect(a.lagna.longitude).toBe(b.lagna.longitude);
    expect(a.planets.map((p) => p.longitude)).toEqual(b.planets.map((p) => p.longitude));
  });

  it("maps each question category to its primary house", () => {
    const expected: Record<PrashnaCategory, number> = {
      "Marriage and Relationships": 7,
      "Career and Profession": 10,
      "Business and Finance": 2,
      Education: 4,
      "Health and Well-being": 1,
      "Property and Assets": 4,
      "Travel and Foreign Settlement": 3,
      "Lost Objects": 2,
      "Legal Matters": 6,
      "General Questions": 1,
    };
    for (const [category, house] of Object.entries(expected) as Array<[PrashnaCategory, number]>) {
      const result = prashnaService.computeChart({ ...base, category });
      expect(result.analysis.questionHouse, category).toBe(house);
    }
  });

  it("handles midnight question times", () => {
    const result = prashnaService.computeChart({
      ...base,
      askedAt: new Date("2026-01-15T18:30:00.000Z"), // 00:00 IST on 2026-01-16
    });
    expect(result.lagna.sign).toBeTruthy();
    expect(result.askedAt).toBe("2026-01-15T18:30:00.000Z");
  });

  it("includes conjunctions and aspects derived from calculated positions", () => {
    const result = prashnaService.computeChart(base);
    expect(Array.isArray(result.analysis.conjunctions)).toBe(true);
    expect(Array.isArray(result.analysis.aspects)).toBe(true);
    expect(result.analysis.favorableFactors.length + result.analysis.challengingFactors.length).toBeGreaterThan(0);
  });

  it("rejects invalid coordinates", () => {
    expect(() => prashnaService.computeChart({ ...base, latitude: 120 })).toThrow();
    expect(() => prashnaService.computeChart({ ...base, longitude: -200 })).toThrow();
    expect(() => prashnaService.computeChart({ ...base, latitude: Number.NaN })).toThrow();
  });

  it("rejects missing question text", () => {
    expect(() => prashnaService.computeChart({ ...base, question: "   " })).toThrow();
  });
});
