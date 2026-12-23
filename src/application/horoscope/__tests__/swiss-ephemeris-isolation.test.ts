import { afterEach, describe, expect, it } from "vitest";

import { swissEphemerisService } from "@/lib/services/swiss-ephemeris";

describe("Swiss Ephemeris sidereal configuration isolation", () => {
  afterEach(() => {
    // Keep the singleton in the documented default for other tests.
    swissEphemerisService.setAyanamsha("LAHIRI");
  });

  it("keeps explicit ayanamsha calculations stable across interleaved requests", async () => {
    swissEphemerisService.initialize(process.env.SWISS_EPHEMERIS_PATH);
    const jd = swissEphemerisService.julDay(new Date(Date.UTC(1990, 4, 17, 8, 30)));

    const lahiriReference = swissEphemerisService.calculatePlanets(jd, "LAHIRI");
    const ramanReference = swissEphemerisService.calculatePlanets(jd, "RAMAN");

    const results = await Promise.all(
      Array.from({ length: 8 }, (_, index) =>
        Promise.resolve().then(() =>
          index % 2 === 0
            ? swissEphemerisService.calculatePlanets(jd, "LAHIRI")
            : swissEphemerisService.calculatePlanets(jd, "RAMAN"),
        ),
      ),
    );

    results.forEach((result, index) => {
      expect(result).toEqual(index % 2 === 0 ? lahiriReference : ramanReference);
    });
  });

  it("restores the previous native mode after a scoped calculation", () => {
    swissEphemerisService.initialize(process.env.SWISS_EPHEMERIS_PATH);
    swissEphemerisService.setAyanamsha("LAHIRI");
    const jd = swissEphemerisService.julDay(new Date(Date.UTC(2001, 0, 1, 0, 0)));

    const lahiriReference = swissEphemerisService.getAyanamsa(jd, "LAHIRI");
    swissEphemerisService.getAyanamsa(jd, "RAMAN");
    const restoredResult = swissEphemerisService.getAyanamsa(jd);

    expect(restoredResult).toBeCloseTo(lahiriReference, 12);
  });

  it("restores the previous mode when a body or house calculation throws", () => {
    swissEphemerisService.initialize(process.env.SWISS_EPHEMERIS_PATH);
    swissEphemerisService.setAyanamsha("LAHIRI");
    const jd = swissEphemerisService.julDay(new Date(Date.UTC(2001, 0, 1, 0, 0)));
    const lahiriReference = swissEphemerisService.getAyanamsa(jd, "LAHIRI");

    expect(() => swissEphemerisService.calculateBody(Infinity, "sun", "RAMAN")).toThrow();
    expect(swissEphemerisService.getAyanamsa(jd)).toBeCloseTo(lahiriReference, 12);

    expect(() => swissEphemerisService.calculateHouses(jd, Number.NaN, Number.NaN, "P", "RAMAN"))
      .toThrow();
    expect(swissEphemerisService.getAyanamsa(jd)).toBeCloseTo(lahiriReference, 12);
  });

  it("rejects an unsupported mode without changing the active mode", () => {
    swissEphemerisService.initialize(process.env.SWISS_EPHEMERIS_PATH);
    swissEphemerisService.setAyanamsha("LAHIRI");
    const jd = swissEphemerisService.julDay(new Date(Date.UTC(2001, 0, 1, 0, 0)));
    const lahiriReference = swissEphemerisService.getAyanamsa(jd, "LAHIRI");

    expect(() =>
      swissEphemerisService.setAyanamsha("NOT_A_REAL_MODE" as never),
    ).toThrow("Unsupported ayanamsha");
    expect(swissEphemerisService.getAyanamsa(jd)).toBeCloseTo(lahiriReference, 12);
  });

  it("isolates direct body and house entry points across modes", () => {
    swissEphemerisService.initialize(process.env.SWISS_EPHEMERIS_PATH);
    const jd = swissEphemerisService.julDay(new Date(Date.UTC(1990, 4, 17, 8, 30)));
    const lahiriBody = swissEphemerisService.calculateBody(jd, "sun", "LAHIRI");
    const ramanBody = swissEphemerisService.calculateBody(jd, "sun", "RAMAN");
    const lahiriHouses = swissEphemerisService.calculateHouses(jd, 19.076, 72.8777, "P", "LAHIRI");
    const ramanHouses = swissEphemerisService.calculateHouses(jd, 19.076, 72.8777, "P", "RAMAN");

    expect(lahiriBody).not.toEqual(ramanBody);
    expect(lahiriHouses).not.toEqual(ramanHouses);
    expect(swissEphemerisService.calculateBody(jd, "sun", "LAHIRI")).toEqual(lahiriBody);
    expect(swissEphemerisService.calculateHouses(jd, 19.076, 72.8777, "P", "RAMAN"))
      .toEqual(ramanHouses);
  });
});
