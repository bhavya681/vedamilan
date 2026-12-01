import { describe, expect, it } from "vitest";
import { longitudeToVargaSign } from "@/application/horoscope/varga";
import { horaService } from "@/application/horoscope/hora.service";
import type { PlanetKey, PlanetPosition } from "@/lib/services/swiss-ephemeris";

function pos(longitude: number, speedLongitude = 1): PlanetPosition {
  return { longitude, latitude: 0, distance: 1, speedLongitude };
}

describe("Hora Kundali (D2)", () => {
  it("maps odd sign first half to Sun Hora (Leo) and second to Moon Hora (Cancer)", () => {
    expect(longitudeToVargaSign(5, 2).sign).toBe("Leo");
    expect(longitudeToVargaSign(20, 2).sign).toBe("Cancer");
  });

  it("maps even sign first half to Moon Hora (Cancer) and second to Sun Hora (Leo)", () => {
    // Taurus starts at 30°
    expect(longitudeToVargaSign(35, 2).sign).toBe("Cancer");
    expect(longitudeToVargaSign(50, 2).sign).toBe("Leo");
  });

  it("builds D2 chart with Sun/Moon hora buckets", () => {
    const positions: Record<PlanetKey, PlanetPosition> = {
      sun: pos(10),
      moon: pos(40),
      mars: pos(80),
      mercury: pos(100),
      jupiter: pos(140),
      venus: pos(200),
      saturn: pos(260),
      uranus: pos(30),
      neptune: pos(330),
      pluto: pos(280),
      rahu: pos(300),
      ketu: pos(120),
    };
    const lagna = { sign: "Aries", signId: 0, degreeInSign: 10, longitude: 10 };
    const result = horaService.buildD2(positions, lagna, "LAHIRI");
    expect(result.type).toBe("D2_HORA");
    expect(result.sunHora.sign).toBe("Leo");
    expect(result.moonHora.sign).toBe("Cancer");
    expect(result.sunHora.planets.length + result.moonHora.planets.length).toBe(9);
    expect(result.planets.every((p) => p.hora === "Sun" || p.hora === "Moon")).toBe(true);
    expect(result.planets.every((p) => (p.hora === "Sun" ? p.sign === "Leo" : p.sign === "Cancer"))).toBe(true);
    expect(result.analysis.summary).toContain("D2 Hora");
  });
});

describe("Planetary Hora timing", () => {
  it("calculates sunrise/sunset ordering and 12+12 hora slots for Delhi", async () => {
    const result = await horaService.getPlanetaryHora({
      date: "2026-01-15",
      timezone: "Asia/Kolkata",
      latitude: 28.6139,
      longitude: 77.209,
      nowTs: Date.parse("2026-01-15T04:00:00Z"),
    });
    expect(result.sunrise.timestamp).toBeLessThan(result.sunset.timestamp);
    expect(result.sunset.timestamp).toBeLessThan(result.nextSunrise.timestamp);
    expect(result.dayHoras).toHaveLength(12);
    expect(result.nightHoras).toHaveLength(12);
    const sunriseDate = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Kolkata",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(new Date(result.sunrise.timestamp));
    expect(sunriseDate).toBe("2026-01-15");
  });

  it("starts the day with the weekday lord and continues the Chaldean cycle into the night", async () => {
    const result = await horaService.getPlanetaryHora({
      date: "2026-01-15",
      timezone: "Asia/Kolkata",
      latitude: 28.6139,
      longitude: 77.209,
      nowTs: Date.parse("2026-01-15T04:00:00Z"),
    });
    // 2026-01-15 is a Thursday, ruled by Jupiter.
    expect(result.dayLord).toBe("Jupiter");
    expect(result.dayHoras[0]!.lord).toBe("Jupiter");
    const sequence = ["Jupiter", "Mars", "Sun", "Venus", "Mercury", "Moon", "Saturn"];
    result.dayHoras.forEach((slot, i) => {
      expect(slot.lord).toBe(sequence[i % 7]);
    });
    expect(result.nightHoras[0]!.lord).toBe(sequence[12 % 7]);
  });

  it("rejects missing or invalid coordinates", async () => {
    await expect(
      horaService.getPlanetaryHora({
        date: "2026-01-15",
        timezone: "Asia/Kolkata",
        latitude: Number.NaN,
        longitude: 77.209,
      }),
    ).rejects.toThrow();
  });

  it("returns local wall-clock times that reflect the requested timezone", async () => {
    const delhi = await horaService.getPlanetaryHora({
      date: "2026-06-21",
      timezone: "Asia/Kolkata",
      latitude: 28.6139,
      longitude: 77.209,
      nowTs: Date.parse("2026-06-21T06:00:00Z"),
    });
    const london = await horaService.getPlanetaryHora({
      date: "2026-06-21",
      timezone: "Europe/London",
      latitude: 51.5074,
      longitude: -0.1278,
      nowTs: Date.parse("2026-06-21T06:00:00Z"),
    });
    expect(delhi.sunrise.time).not.toBe(london.sunrise.time);
    expect(delhi.timezone).toBe("Asia/Kolkata");
    expect(london.timezone).toBe("Europe/London");
  });
});
