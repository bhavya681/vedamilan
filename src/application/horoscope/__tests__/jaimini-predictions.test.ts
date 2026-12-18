import { describe, expect, it } from "vitest";

import { computeCharaKarakas } from "@/application/horoscope/jaimini/chara-karaka";
import { computeJaiminiPredictions } from "@/application/horoscope/jaimini/jaimini-predictions";

function planet(
  name: string,
  sign: string,
  house: number,
  degreeInSign: number,
  extra?: { isRetrograde?: boolean; signId?: number },
) {
  const signId =
    extra?.signId ??
    [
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
  return {
    planet: name,
    sign,
    house,
    longitude: signId * 30 + degreeInSign,
    isRetrograde: extra?.isRetrograde ?? false,
  };
}

const SAMPLE = [
  planet("Sun", "Aries", 1, 15),
  planet("Moon", "Taurus", 2, 22),
  planet("Mars", "Gemini", 3, 8),
  planet("Mercury", "Cancer", 4, 28),
  planet("Jupiter", "Leo", 5, 3),
  planet("Venus", "Virgo", 6, 11),
  planet("Saturn", "Libra", 7, 25),
];

const LAGNA = { lagnaSign: "Aries", lagnaLongitude: 10 };

describe("jaimini predictions sapta", () => {
  it("builds a prediction for every karaka code", () => {
    const result = computeCharaKarakas(SAMPLE, { convention: "sapta" });
    const predictions = computeJaiminiPredictions(result, SAMPLE, LAGNA);

    expect(predictions.karakas).toHaveLength(7);
    expect(predictions.byCode.AK?.code).toBe("AK");
    expect(predictions.byCode.AmK?.code).toBe("AmK");
    expect(predictions.byCode.BK?.code).toBe("BK");
    expect(predictions.byCode.MK?.code).toBe("MK");
    expect(predictions.byCode.PK?.code).toBe("PK");
    expect(predictions.byCode.GK).toBeUndefined();
    expect(predictions.byCode.DK?.code).toBe("DK");
  });

  it("ranks AK as highest degree and DK as lowest degree", () => {
    const result = computeCharaKarakas(SAMPLE, { convention: "sapta" });
    const predictions = computeJaiminiPredictions(result, SAMPLE, LAGNA);

    expect(predictions.byCode.AK?.planet).toBe("Mercury");
    expect(predictions.byCode.DK?.planet).toBe("Jupiter");
    expect(predictions.byCode.AK?.rankingDegree).toBeGreaterThan(
      predictions.byCode.DK?.rankingDegree ?? -1,
    );
  });

  it("includes AK core framing and static vs dynamic notes", () => {
    const result = computeCharaKarakas(SAMPLE, { convention: "sapta" });
    const predictions = computeJaiminiPredictions(result, SAMPLE, LAGNA);

    const ak = predictions.byCode.AK!;
    expect(ak.core).toContain("soul significator");
    expect(ak.core).toContain("traits you carry in abundance");
    expect(ak.houseTheme).toContain("1st house");
    expect(ak.staticPromise).toContain("static promise");
    expect(ak.dynamicTiming).toContain("Chara Dasha");
    expect(predictions.notes.some((n) => n.includes("Static vs dynamic"))).toBe(true);
  });

  it("includes planet-specific AK notes for known archetypes", () => {
    const moonAk = [
      planet("Moon", "Cancer", 1, 25),
      planet("Sun", "Aries", 2, 10),
      planet("Mars", "Gemini", 3, 5),
      planet("Mercury", "Cancer", 4, 2),
      planet("Jupiter", "Leo", 5, 3),
      planet("Venus", "Virgo", 6, 4),
      planet("Saturn", "Libra", 7, 5),
    ];
    const result = computeCharaKarakas(moonAk, { convention: "sapta" });
    const predictions = computeJaiminiPredictions(result, moonAk, LAGNA);
    expect(predictions.byCode.AK?.planet).toBe("Moon");
    expect(predictions.byCode.AK?.planetNote).toContain("Lord Krishna");
    expect(predictions.byCode.AK?.planetNote).toContain("Emotional, nurturing");

    const sunAk = [
      planet("Sun", "Leo", 1, 20),
      planet("Moon", "Cancer", 2, 5),
      planet("Mars", "Aries", 3, 2),
      planet("Mercury", "Gemini", 4, 3),
      planet("Jupiter", "Sagittarius", 5, 4),
      planet("Venus", "Taurus", 6, 6),
      planet("Saturn", "Capricorn", 7, 7),
    ];
    const resultSun = computeCharaKarakas(sunAk, { convention: "sapta" });
    const predictionsSun = computeJaiminiPredictions(resultSun, sunAk, LAGNA);
    expect(predictionsSun.byCode.AK?.planetNote).toContain("Lord Rama");
    expect(predictionsSun.byCode.AK?.planetNote).toContain("Moral strength");

    const marsAk = [
      planet("Mars", "Aries", 1, 25),
      planet("Sun", "Leo", 2, 3),
      planet("Moon", "Cancer", 3, 2),
      planet("Mercury", "Gemini", 4, 1),
      planet("Jupiter", "Sagittarius", 5, 5),
      planet("Venus", "Taurus", 6, 7),
      planet("Saturn", "Capricorn", 7, 8),
    ];
    const resultMars = computeCharaKarakas(marsAk, { convention: "sapta" });
    const predictionsMars = computeJaiminiPredictions(resultMars, marsAk, LAGNA);
    expect(predictionsMars.byCode.AK?.planetNote).toContain("Lord Kartikeya");
    expect(predictionsMars.byCode.AK?.planetNote).toContain("peacock");

    const jupAk = [
      planet("Jupiter", "Sagittarius", 1, 22),
      planet("Sun", "Leo", 2, 4),
      planet("Moon", "Cancer", 3, 3),
      planet("Mars", "Aries", 4, 2),
      planet("Mercury", "Gemini", 5, 1),
      planet("Venus", "Taurus", 6, 6),
      planet("Saturn", "Capricorn", 7, 7),
    ];
    const resultJup = computeCharaKarakas(jupAk, { convention: "sapta" });
    const predictionsJup = computeJaiminiPredictions(resultJup, jupAk, LAGNA);
    expect(predictionsJup.byCode.AK?.planetNote).toContain("Vamana");
    expect(predictionsJup.byCode.AK?.planetNote).toContain("liver");

    const venAk = [
      planet("Venus", "Taurus", 1, 24),
      planet("Sun", "Leo", 2, 3),
      planet("Moon", "Cancer", 3, 2),
      planet("Mars", "Aries", 4, 1),
      planet("Jupiter", "Sagittarius", 5, 5),
      planet("Mercury", "Gemini", 6, 7),
      planet("Saturn", "Capricorn", 7, 8),
    ];
    const resultVen = computeCharaKarakas(venAk, { convention: "sapta" });
    const predictionsVen = computeJaiminiPredictions(resultVen, venAk, LAGNA);
    expect(predictionsVen.byCode.AK?.planetNote).toContain("Shukracharya");
    expect(predictionsVen.byCode.AK?.planetNote?.toLowerCase()).toContain("luxury-loving");

    const satAk = [
      planet("Saturn", "Capricorn", 1, 26),
      planet("Sun", "Leo", 2, 4),
      planet("Moon", "Cancer", 3, 3),
      planet("Mars", "Aries", 4, 2),
      planet("Jupiter", "Sagittarius", 5, 5),
      planet("Mercury", "Gemini", 6, 6),
      planet("Venus", "Taurus", 7, 7),
    ];
    const resultSat = computeCharaKarakas(satAk, { convention: "sapta" });
    const predictionsSat = computeJaiminiPredictions(resultSat, satAk, LAGNA);
    expect(predictionsSat.byCode.AK?.planetNote).toContain("Kurma");
    expect(predictionsSat.byCode.AK?.planetNote).toContain("delayed recognition");
  });

  it("predicts AmK linked to 2nd and 10th houses", () => {
    const result = computeCharaKarakas(SAMPLE, { convention: "sapta" });
    const predictions = computeJaiminiPredictions(result, SAMPLE, LAGNA);
    const amk = predictions.byCode.AmK!;
    expect(amk.houseTheme).toContain("2nd and 10th");
    expect(amk.planetCore).toContain("royal minister");
    expect(amk.prediction).toContain("career direction");
    expect(amk.prediction).toContain("finances");
  });

  it("predicts BK tied to 3rd house and opposite 9th", () => {
    const result = computeCharaKarakas(SAMPLE, { convention: "sapta" });
    const predictions = computeJaiminiPredictions(result, SAMPLE, LAGNA);
    const bk = predictions.byCode.BK!;
    expect(bk.houseTheme).toContain("3rd house");
    expect(bk.houseTheme).toContain("9th");
    expect(bk.planetCore).toContain("siblings");
    expect(bk.planetCore).toContain("father");
  });

  it("predicts MK tied to 4th house", () => {
    const result = computeCharaKarakas(SAMPLE, { convention: "sapta" });
    const predictions = computeJaiminiPredictions(result, SAMPLE, LAGNA);
    const mk = predictions.byCode.MK!;
    expect(mk.houseTheme).toContain("4th house");
    expect(mk.planetCore).toContain("mother");
    expect(mk.planetCore).toContain("vehicles");
  });

  it("predicts PK tied to 5th house and opposite 11th", () => {
    const result = computeCharaKarakas(SAMPLE, { convention: "sapta" });
    const predictions = computeJaiminiPredictions(result, SAMPLE, LAGNA);
    const pk = predictions.byCode.PK!;
    expect(pk.houseTheme).toContain("5th house");
    expect(pk.houseTheme).toContain("11th");
    expect(pk.planetCore).toContain("children");
    expect(pk.planetCore).toContain("speculative");
  });

  it("predicts GK tied to dusthana houses (ashta only)", () => {
    const withRahu = [
      ...SAMPLE,
      planet("Rahu", "Scorpio", 8, 2),
    ];
    const result = computeCharaKarakas(withRahu, { convention: "ashta" });
    const predictions = computeJaiminiPredictions(result, withRahu, LAGNA);
    const gk = predictions.byCode.GK!;
    expect(gk.houseTheme).toContain("6th");
    expect(gk.houseTheme).toContain("8th");
    expect(gk.houseTheme).toContain("12th");
    expect(gk.planetCore).toContain("dusthana");
    expect(gk.planetCore).toContain("obstacles");
  });

  it("predicts DK tied to 7th house and partner mirror logic", () => {
    const result = computeCharaKarakas(SAMPLE, { convention: "sapta" });
    const predictions = computeJaiminiPredictions(result, SAMPLE, LAGNA);
    const dk = predictions.byCode.DK!;
    expect(dk.houseTheme).toContain("7th house");
    expect(dk.planetCore).toContain("spouse traits");
    expect(dk.planetCore).toContain("inner scarcity");
    expect(dk.planetCore).toContain("AK matches the other's DK");
  });

  it("builds karaka links including AK-DK", () => {
    const result = computeCharaKarakas(SAMPLE, { convention: "sapta" });
    const predictions = computeJaiminiPredictions(result, SAMPLE, LAGNA);
    const akDk = predictions.links.find((l) => l.fromCode === "AK" && l.toCode === "DK");
    expect(akDk).toBeDefined();
    expect(akDk!.note).toBeDefined();
  });

  it("includes convention and methodology", () => {
    const result = computeCharaKarakas(SAMPLE, { convention: "sapta" });
    const predictions = computeJaiminiPredictions(result, SAMPLE, LAGNA);
    expect(predictions.convention).toBe("sapta");
    expect(predictions.conventionLabel).toMatch(/7 Chara Karakas/);
    expect(predictions.methodology).toContain("Saptakaraka");
    expect(predictions.lagnaSign).toBe("Aries");
  });
});

describe("jaimini predictions ashta", () => {
  it("builds 8 predictions including GK and excludes Ketu", () => {
    const withRahu = [
      ...SAMPLE,
      planet("Rahu", "Scorpio", 8, 2),
      planet("Ketu", "Taurus", 2, 29),
    ];
    const result = computeCharaKarakas(withRahu, { convention: "ashta" });
    const predictions = computeJaiminiPredictions(result, withRahu, LAGNA);

    expect(predictions.karakas).toHaveLength(8);
    expect(predictions.byCode.GK?.code).toBe("GK");
    expect(predictions.byCode.DK?.code).toBe("DK");
    expect(predictions.karakas.some((k) => k.planet === "Ketu")).toBe(false);
    expect(predictions.karakas.some((k) => k.planet === "Rahu")).toBe(true);
  });
});
