import { describe, expect, it } from "vitest";

import { horoscopeService, parseBirthDateTime } from "@/application/horoscope/horoscope.service";
import { birthDetailsSchema } from "@/lib/validators/profile";
import { longitudeToSign } from "@/application/horoscope/vedic-constants";

const REFERENCE = {
  birthDate: new Date("1990-01-01T00:00:00.000Z"),
  birthTime: "12:00",
  timezone: "Asia/Kolkata",
  latitude: 28.6139,
  longitude: 77.209,
  ayanamsha: "LAHIRI" as const,
};

describe("real-world astrology calculation validation", () => {
  it("resolves DST-aware local civil time to UTC without silent timezone fallback", () => {
    const summer = parseBirthDateTime(
      new Date("2024-07-01T00:00:00.000Z"),
      "12:00",
      "America/New_York",
    );
    const winter = parseBirthDateTime(
      new Date("2024-01-01T00:00:00.000Z"),
      "12:00",
      "America/New_York",
    );
    expect(summer.toISOString()).toBe("2024-07-01T16:00:00.000Z");
    expect(winter.toISOString()).toBe("2024-01-01T17:00:00.000Z");
    expect(() => parseBirthDateTime(REFERENCE.birthDate, "12:00", "Mars/Phobos")).toThrow(
      /invalid IANA timezone/i,
    );
  });

  it("rejects a nonexistent wall-clock time during a DST spring-forward gap", () => {
    expect(() =>
      parseBirthDateTime(
        new Date("2024-03-10T00:00:00.000Z"),
        "02:30",
        "America/New_York",
      ),
    ).toThrow(/does not exist/i);
  });

  it("rejects impossible birth dates and clock values at the API validation boundary", () => {
    expect(() =>
      birthDetailsSchema.parse({
        ...REFERENCE,
        birthDate: "1990-02-30",
      }),
    ).toThrow(/calendar date/i);
    expect(() =>
      birthDetailsSchema.parse({
        ...REFERENCE,
        birthDate: "1990-01-01",
        birthTime: "25:61",
      }),
    ).toThrow(/clock time/i);
  });

  it("reproduces the locked Lahiri reference fixture within accepted tolerance", () => {
    const chart = horoscopeService.computeNatal(REFERENCE);
    expect(chart.ayanamsha).toBe("LAHIRI");
    expect(chart.julianDay).toBeCloseTo(2447892.7708333335, 8);
    expect(chart.ayanamsaDeg).toBeCloseTo(23.7174169853, 6);
    expect(chart.lagnaLongitude).toBeCloseTo(343.9226400242, 6);
    expect(chart.lagnaSign).toBe("Pisces");
    expect(chart.lagnaDegree).toBeCloseTo(13.9226400242, 6);
    expect(chart.calculation).toMatchObject({
      zodiac: "sidereal",
      ayanamsha: "LAHIRI",
      ephemeris: "Swiss Ephemeris",
      houseSystem: "sidereal Placidus-derived Ascendant with whole-sign planetary houses",
    });

    const expected = {
      Sun: { longitude: 256.8599231906, sign: "Sagittarius", house: 10, retrograde: false },
      Moon: { longitude: 306.4652583681, sign: "Aquarius", house: 12, retrograde: false },
      Mercury: { longitude: 272.0144359648, sign: "Capricorn", house: 11, retrograde: true },
      Jupiter: { longitude: 71.4589203856, sign: "Gemini", house: 4, retrograde: true },
      Saturn: { longitude: 261.9096907137, sign: "Sagittarius", house: 10, retrograde: false },
      Rahu: { longitude: 293.1446693476, sign: "Capricorn", house: 11, retrograde: false },
      Ketu: { longitude: 113.1446693476, sign: "Cancer", house: 5, retrograde: false },
    } as const;

    for (const [planet, expectedPlanet] of Object.entries(expected)) {
      const actual = chart.planets.find((row) => row.planet === planet);
      expect(actual, `${planet} should be present`).toBeDefined();
      expect(actual!.longitude).toBeCloseTo(expectedPlanet.longitude, 6);
      expect(actual!.sign).toBe(expectedPlanet.sign);
      expect(actual!.house).toBe(expectedPlanet.house);
      expect(actual!.isRetrograde).toBe(expectedPlanet.retrograde);
      expect(longitudeToSign(actual!.longitude).sign).toBe(actual!.sign);
    }

    const rahu = chart.planets.find((row) => row.planet === "Rahu")!;
    const ketu = chart.planets.find((row) => row.planet === "Ketu")!;
    expect(((ketu.longitude - rahu.longitude + 360) % 360)).toBeCloseTo(180, 6);
  });

  it("keeps synchronous ephemeris calculations isolated across ayanamsha requests", async () => {
    const [lahiriA, raman, lahiriB] = await Promise.all([
      Promise.resolve().then(() => horoscopeService.computeNatal({ ...REFERENCE, ayanamsha: "LAHIRI" })),
      Promise.resolve().then(() => horoscopeService.computeNatal({ ...REFERENCE, ayanamsha: "RAMAN" })),
      Promise.resolve().then(() => horoscopeService.computeNatal({ ...REFERENCE, ayanamsha: "LAHIRI" })),
    ]);
    expect(lahiriA.calculation.ayanamsha).toBe("LAHIRI");
    expect(raman.calculation.ayanamsha).toBe("RAMAN");
    expect(lahiriB.lagnaLongitude).toBeCloseTo(lahiriA.lagnaLongitude, 8);
    expect(lahiriB.planets.map((p) => p.longitude)).toEqual(
      lahiriA.planets.map((p) => p.longitude),
    );
  });
});
