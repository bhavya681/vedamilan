import { describe, expect, it } from "vitest";

import { dashboardNavIcons, isDashboardNavActive } from "@/config/dashboard-nav";
import { dashboardNav, navForMode, navGroupsForMode } from "@/config/navigation";
import { northHorizonHref, panchangaHref, routes } from "@/lib/constants/routes";

describe("isDashboardNavActive", () => {
  it("highlights only My Kundli on the kundli hub", () => {
    expect(isDashboardNavActive(routes.kundli, routes.kundli)).toBe(true);
    expect(isDashboardNavActive(routes.kundli, routes.dasha)).toBe(false);
  });

  it("does not keep My Kundli selected on other astrology tabs", () => {
    expect(isDashboardNavActive(routes.grahaKatha, routes.kundli)).toBe(false);
    expect(isDashboardNavActive(routes.grahaKatha, routes.grahaKatha)).toBe(true);
    expect(isDashboardNavActive(`${routes.grahaKatha}/shani`, routes.grahaKatha)).toBe(true);

    expect(isDashboardNavActive(routes.dasha, routes.kundli)).toBe(false);
    expect(isDashboardNavActive(routes.dasha, routes.dasha)).toBe(true);

    expect(isDashboardNavActive(routes.astrologyYogas, routes.kundli)).toBe(false);
    expect(isDashboardNavActive(routes.astrologyYogas, routes.astrologyYogas)).toBe(true);

    expect(isDashboardNavActive(routes.divisionalCharts, routes.kundli)).toBe(false);
    expect(isDashboardNavActive(routes.divisionalCharts, routes.divisionalCharts)).toBe(true);

    expect(isDashboardNavActive(routes.astrologyAshtakavarga, routes.kundli)).toBe(false);
    expect(isDashboardNavActive(routes.natalProfile, routes.kundli)).toBe(false);
    expect(isDashboardNavActive(routes.astrologyNakshatra, routes.kundli)).toBe(false);
    expect(isDashboardNavActive(routes.gochar, routes.kundli)).toBe(false);
    expect(isDashboardNavActive(routes.gochar, routes.gochar)).toBe(true);
  });

  it("highlights Horizon without selecting Kundli or Gochar", () => {
    expect(isDashboardNavActive(routes.astrologyNorthHorizon, routes.astrologyNorthHorizon)).toBe(
      true,
    );
    expect(isDashboardNavActive(routes.astrologyNorthHorizon, routes.kundli)).toBe(false);
    expect(isDashboardNavActive(routes.astrologyNorthHorizon, routes.gochar)).toBe(false);
    expect(isDashboardNavActive(routes.astrologyNorthHorizon, routes.astrologyGochar)).toBe(false);
  });

  it("keeps the Trading desk parent inactive on its transit child route", () => {
    expect(isDashboardNavActive(routes.trading, routes.trading)).toBe(true);
    expect(isDashboardNavActive(routes.trading, routes.tradingTransits)).toBe(false);
    expect(isDashboardNavActive(routes.tradingTransits, routes.tradingTransits)).toBe(true);
  });

  it("keeps My Kundli selected for chart views without their own nav tab", () => {
    expect(isDashboardNavActive(routes.chartNorth, routes.kundli)).toBe(true);
    expect(isDashboardNavActive(routes.planets, routes.kundli)).toBe(false);
    expect(isDashboardNavActive(routes.planets, routes.planets)).toBe(true);
    expect(isDashboardNavActive(routes.nakshatra, routes.kundli)).toBe(true);
  });

  it("uses exact match for mode homes", () => {
    expect(isDashboardNavActive(routes.astrology, routes.astrology)).toBe(true);
    expect(isDashboardNavActive(routes.dasha, routes.astrology)).toBe(false);
  });

  it("keeps Partner preferences and Situational quiz tabs exclusive", () => {
    expect(isDashboardNavActive(routes.preferences, routes.preferences)).toBe(true);
    expect(isDashboardNavActive(routes.preferences, routes.situationalAlignment)).toBe(false);

    expect(isDashboardNavActive(routes.situationalAlignment, routes.situationalAlignment)).toBe(
      true,
    );
    expect(isDashboardNavActive(routes.situationalAlignment, routes.preferences)).toBe(false);
  });
});

describe("dashboard nav icons", () => {
  it("gives every dashboard destination an icon", () => {
    const missing = dashboardNav
      .filter((item) => !dashboardNavIcons[item.href])
      .map((item) => item.href);
    expect(missing).toEqual([]);
  });
});

describe("astrology sidebar groups", () => {
  it("puts the astrology home first, then intent-led workspaces", () => {
    const groups = navGroupsForMode("astrology");
    expect(groups.slice(0, 6)).toEqual([
      "Main",
      "My Chart",
      "Today & Timing",
      "Advanced Analysis",
      "Guidance & Learning",
      "Account",
    ]);
  });

  it("exposes every astrology destination through grouped sidebar sections", () => {
    const items = navForMode("astrology");
    const groups = navGroupsForMode("astrology");
    const listed = groups.flatMap((group) =>
      items.filter((item) => (item.group ?? "Menu") === group),
    );
    const duplicateHrefs = items
      .map((item) => item.href)
      .filter((href, index, all) => all.indexOf(href) !== index);
    expect(listed.map((item) => item.href).sort()).toEqual(items.map((item) => item.href).sort());
    expect(duplicateHrefs).toEqual([]);
    expect(listed.some((item) => item.title === "Celestial Horizon")).toBe(true);
    expect(listed.some((item) => item.title === "Marriage Intelligence")).toBe(true);
    expect(listed.some((item) => item.title === "Vedic Calendar")).toBe(true);
    expect(listed.some((item) => item.title === "Muhurta")).toBe(false);
    expect(items.filter((item) => item.group === "Today & Timing").map((item) => item.title)).toEqual([
      "Horoscope & Predictions",
      "Gochar",
      "Hora Kundali",
      "Prashna Kundali",
      "Life Timeline",
      "Vedic Calendar",
    ]);
    expect(items.filter((item) => item.group === "My Chart").map((item) => item.title)).toEqual([
      "My Kundli",
      "Planets & Nakshatra",
      "Varna & Gana",
      "Dashas",
      "Yogas & Doshas",
      "Divisional Charts",
      "Birth Details",
    ]);
  });

  it("keeps Panchanga selected on the former Muhurta route", () => {
    expect(isDashboardNavActive(routes.astrologyPanchanga, routes.astrologyPanchanga)).toBe(true);
    expect(isDashboardNavActive(routes.astrologyMuhurta, routes.astrologyPanchanga)).toBe(true);
  });

  it("keeps the shared calendar views mutually exclusive", () => {
    expect(isDashboardNavActive(routes.calendar, routes.lifeTimeline)).toBe(true);
    expect(isDashboardNavActive(routes.calendar, routes.vedicCalendar)).toBe(false);
    expect(isDashboardNavActive(routes.calendar, routes.vedicCalendar, "view=vedic")).toBe(true);
    expect(isDashboardNavActive(routes.calendar, routes.lifeTimeline, "view=vedic")).toBe(false);
  });
});

describe("panchangaHref", () => {
  it("opens muhurta inside the unified studio", () => {
    expect(panchangaHref({ tab: "muhurta" })).toBe(`${routes.astrologyPanchanga}?tab=muhurta`);
    expect(panchangaHref({ tab: "almanac" })).toBe(routes.astrologyPanchanga);
  });
});

describe("northHorizonHref", () => {
  it("encodes a calculated instant for the live sky", () => {
    const href = northHorizonHref({ at: "2026-08-17T12:00:00.000Z", intent: "muhurta" });
    expect(href).toContain("/dashboard/astrology/north-horizon?");
    expect(href).toContain("intent=muhurta");
    expect(href).toContain("at=2026-08-17T12");
    expect(northHorizonHref({ mode: "birth" })).toBe(`${routes.astrologyNorthHorizon}?mode=birth`);
  });
});
