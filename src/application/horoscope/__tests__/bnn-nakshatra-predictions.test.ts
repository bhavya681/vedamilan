import { describe, expect, it } from "vitest";

import { computeNakshatraPredictions } from "@/application/horoscope/bnn/bnn-nakshatra-predictions";

describe("bnn nakshatra predictions", () => {
  it("builds birth nakshatra reading with pada and purushartha", () => {
    const result = computeNakshatraPredictions("Ashwini", 1, 10, "Bharani", 40);

    expect(result.available).toBe(true);
    expect(result.birthNakshatra?.name).toBe("Ashwini");
    expect(result.birthNakshatra?.index).toBe(0);
    expect(result.birthNakshatra?.nadi).toBe("Adi");
    expect(result.birthNakshatra?.lord).toBe("Ketu");
    expect(result.birthNakshatra?.pada).toBe(1);
    expect(result.birthNakshatra?.padaSign).toBe("Aries");
    expect(result.birthNakshatra?.padaPurushartha).toBe("Dharma");
    expect(result.method).toContain("Nakshatra predictions");
    expect(result.birthNakshatra?.personality.length).toBeGreaterThan(0);
    expect(result.birthNakshatra?.mindset).toContain("recurring life patterns");
    expect(result.birthNakshatra?.calculation.some((c) => c.includes("Vimshottari lord"))).toBe(
      true,
    );
  });

  it("maps Ashwini to healing career and Shatabhisha to medical", () => {
    const ash = computeNakshatraPredictions("Ashwini", 1, 10, "Bharani", 40);
    expect(ash.birthNakshatra?.career.some((c) => c.includes("Healing"))).toBe(true);
    expect(ash.birthNakshatra?.career.some((c) => c.includes("Ashwini Kumaras"))).toBe(true);

    const sha = computeNakshatraPredictions("Shatabhisha", 1, 300, "Bharani", 40);
    expect(sha.birthNakshatra?.career.some((c) => c.includes("Medical"))).toBe(true);
    expect(sha.birthNakshatra?.career.some((c) => c.includes("IVF"))).toBe(true);
  });

  it("maps leadership nakshatras Magha, Uttarashadha, Uttara", () => {
    const magha = computeNakshatraPredictions("Magha", 1, 120, "Bharani", 40);
    expect(magha.birthNakshatra?.career.some((c) => c.includes("Authority"))).toBe(true);

    const utt = computeNakshatraPredictions("Uttara Ashadha", 1, 280, "Bharani", 40);
    expect(utt.birthNakshatra?.career.some((c) => c.includes("Persistence"))).toBe(true);
    expect(utt.birthNakshatra?.career.some((c) => c.includes("resilience"))).toBe(true);
    expect(utt.birthNakshatra?.marriage.some((m) => m.includes("delayed"))).toBe(true);
  });

  it("maps Dhanishtha wealth and delayed marriage", () => {
    const dhan = computeNakshatraPredictions("Dhanishta", 1, 270, "Bharani", 40);
    expect(dhan.birthNakshatra?.wealth.some((w) => w.includes("wealth-giving"))).toBe(true);
    expect(dhan.birthNakshatra?.marriage.some((m) => m.includes("delayed"))).toBe(true);
  });

  it("maps Krittika/Vishakha marital discord and Anuradha harmony", () => {
    const krit = computeNakshatraPredictions("Krittika", 1, 40, "Bharani", 40);
    expect(krit.birthNakshatra?.marriage.some((m) => m.includes("marital discord"))).toBe(true);

    const vish = computeNakshatraPredictions("Vishakha", 1, 190, "Bharani", 40);
    expect(vish.birthNakshatra?.marriage.some((m) => m.includes("marital discord"))).toBe(true);

    const anu = computeNakshatraPredictions("Anuradha", 1, 170, "Bharani", 40);
    expect(anu.birthNakshatra?.marriage.some((m) => m.includes("Loyalty"))).toBe(true);
  });

  it("maps Pushya health cautions", () => {
    const push = computeNakshatraPredictions("Pushya", 1, 100, "Bharani", 40);
    expect(push.birthNakshatra?.health.some((h) => h.includes("Dairy"))).toBe(true);
  });

  it("maps spirituality for Revati, Uttara Bhadrapada, Shravana", () => {
    const rev = computeNakshatraPredictions("Revati", 1, 340, "Bharani", 40);
    expect(rev.birthNakshatra?.spirituality.some((s) => s.includes("Spiritual inclination"))).toBe(
      true,
    );

    const shr = computeNakshatraPredictions("Shravana", 1, 290, "Bharani", 40);
    expect(shr.birthNakshatra?.spirituality.some((s) => s.includes("Sound/nada"))).toBe(true);
    expect(shr.birthNakshatra?.career.some((c) => c.includes("Podcasting"))).toBe(true);
  });

  it("maps ancestors for Magha and Ashlesha", () => {
    const magha = computeNakshatraPredictions("Magha", 1, 120, "Bharani", 40);
    expect(magha.birthNakshatra?.ancestors.some((a) => a.includes("Pitru"))).toBe(true);

    const ash = computeNakshatraPredictions("Ashlesha", 1, 125, "Bharani", 40);
    expect(ash.birthNakshatra?.ancestors.some((a) => a.includes("Pitru"))).toBe(true);
  });

  it("computes Sampat and Atimitra compatibility from Moon nakshatra", () => {
    const result = computeNakshatraPredictions("Ashwini", 1, 10, "Bharani", 40);
    expect(result.compatibility.sampat?.name).toBe("Krittika");
    expect(result.compatibility.atimitra?.name).toBe("Ashwini");
    expect(result.compatibility.note).toContain("Sampat");
    expect(result.compatibility.note).toContain("Atimitra");
  });

  it("returns unavailable when no birth nakshatra", () => {
    const result = computeNakshatraPredictions(undefined, undefined, 0, "Bharani", 40);
    expect(result.available).toBe(false);
    expect(result.birthNakshatra).toBeNull();
  });

  it("includes Desh Kaal Patra guidance", () => {
    const result = computeNakshatraPredictions("Ashwini", 1, 10, "Bharani", 40);
    expect(result.birthNakshatra?.deshKaalPatra.some((d) => d.includes("Desh, Kaal, Patra"))).toBe(
      true,
    );
  });
});
