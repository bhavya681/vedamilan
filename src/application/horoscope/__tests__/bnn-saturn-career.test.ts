import { describe, expect, it } from "vitest";

import { computeSaturnCareer } from "@/application/horoscope/bnn/bnn-saturn-career";

function saturn(sign: string, house: number, degreeInSign: number) {
  const signId = [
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
  ].indexOf(sign);
  return { planet: "Saturn", sign, house, longitude: signId * 30 + degreeInSign };
}

describe("bnn saturn career", () => {
  it("returns unavailable when no saturn", () => {
    const result = computeSaturnCareer(null, "Aries");
    expect(result.available).toBe(false);
    expect(result.saturn).toBeNull();
    expect(result.method).toContain("BNN career method");
  });

  it("predicts 10th house Capricorn leadership career", () => {
    const result = computeSaturnCareer(saturn("Capricorn", 10, 15), "Aries");
    expect(result.available).toBe(true);
    const s = result.saturn!;
    expect(s.house).toBe(10);
    expect(s.sign).toBe("Capricorn");
    expect(s.signLord).toBe("Saturn");
    expect(s.houseTheme).toContain("Profession, status, duty");
    expect(s.careers.some((c) => c.includes("Leadership"))).toBe(true);
    expect(s.careers.some((c) => c.includes("civil services"))).toBe(true);
    expect(s.workEnvironment).toContain("Capricorn");
    expect(s.calculation.some((c) => c.includes("Method = House + Sign"))).toBe(true);
  });

  it("predicts 2nd house Taurus finance career", () => {
    const result = computeSaturnCareer(saturn("Taurus", 2, 20), "Aries");
    const s = result.saturn!;
    expect(s.signLord).toBe("Venus");
    expect(s.houseTheme).toContain("Speech, family wealth");
    expect(s.careers.some((c) => c.includes("stock/share"))).toBe(true);
    expect(s.careers.some((c) => c.includes("Food-related"))).toBe(true);
  });

  it("predicts 4th house Cancer home-based career", () => {
    const result = computeSaturnCareer(saturn("Cancer", 4, 5), "Aries");
    const s = result.saturn!;
    expect(s.signLord).toBe("Moon");
    expect(s.careers.some((c) => c.includes("Working from home"))).toBe(true);
    expect(s.careers.some((c) => c.includes("Frequent career changes"))).toBe(true);
  });

  it("predicts 8th house Scorpio research career", () => {
    const result = computeSaturnCareer(saturn("Scorpio", 8, 10), "Aries");
    const s = result.saturn!;
    expect(s.signLord).toBe("Mars");
    expect(s.careers.some((c) => c.includes("Research"))).toBe(true);
    expect(s.careers.some((c) => c.includes("surgery"))).toBe(true);
  });

  it("predicts 11th house Aquarius innovation career", () => {
    const result = computeSaturnCareer(saturn("Aquarius", 11, 25), "Aries");
    const s = result.saturn!;
    expect(s.signLord).toBe("Saturn");
    expect(s.careers.some((c) => c.includes("AI"))).toBe(true);
    expect(s.careers.some((c) => c.includes("software"))).toBe(true);
    expect(s.careers.some((c) => c.includes("NGOs"))).toBe(true);
  });

  it("predicts 12th house Pisces foreign/spiritual career", () => {
    const result = computeSaturnCareer(saturn("Pisces", 12, 8), "Aries");
    const s = result.saturn!;
    expect(s.signLord).toBe("Jupiter");
    expect(s.careers.some((c) => c.includes("Foreign/overseas"))).toBe(true);
    expect(s.careers.some((c) => c.includes("Spirituality"))).toBe(true);
  });

  it("includes next steps referencing 10th house and 10th lord", () => {
    const result = computeSaturnCareer(saturn("Capricorn", 10, 15), "Aries");
    expect(result.saturn!.nextSteps.some((n) => n.includes("10th house"))).toBe(true);
    expect(result.saturn!.nextSteps.some((n) => n.includes("10th lord"))).toBe(true);
  });
});
