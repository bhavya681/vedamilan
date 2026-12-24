import {
  expandAntardashas,
  isDashaCurrent,
} from "@/application/horoscope/dasha-engine";
import { VIMSHOTTARI_LORDS, VIMSHOTTARI_YEARS } from "@/application/horoscope/vedic-constants";

export type DashaPeriodInput = {
  lord: string;
  level: string;
  startDate: string;
  endDate: string;
  parentLord?: string | null;
};

export function dashaLevelLabel(level: string) {
  const normalized = level.toUpperCase();
  if (normalized === "MAHA") return "Mahadasha";
  if (normalized === "ANTAR") return "Antardasha";
  if (normalized === "PRATYANTAR") return "Pratyantardasha";
  if (normalized === "SUKSHMA") return "Sookshma dasha";
  if (normalized === "PRANA") return "Prana dasha";
  return level.charAt(0).toUpperCase() + level.slice(1).toLowerCase();
}

export function dashaPeriodText(maha?: string | null, antar?: string | null) {
  return [maha ? `Mahadasha ${maha}` : null, antar ? `Antardasha ${antar}` : null]
    .filter(Boolean)
    .join(" · ");
}

export function formatDashaDay(value: string | Date) {
  const d = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

export function dashaYearsBetween(start: string | Date, end: string | Date) {
  const a = new Date(start).getTime();
  const b = new Date(end).getTime();
  if (!Number.isFinite(a) || !Number.isFinite(b) || b <= a) return null;
  return (b - a) / (365.2425 * 24 * 60 * 60 * 1000);
}

export function dashaProgress(start: string | Date, end: string | Date, now = Date.now()) {
  const a = new Date(start).getTime();
  const b = new Date(end).getTime();
  if (!Number.isFinite(a) || !Number.isFinite(b) || b <= a) return 0;
  return Math.min(1, Math.max(0, (now - a) / (b - a)));
}

export type DashaTreeLevel = "MAHA" | "ANTAR" | "PRATYANTAR" | "SUKSHMA";

export type DashaTreePeriod = {
  key: string;
  lord: string;
  level: DashaTreeLevel;
  startDate: Date;
  endDate: Date;
  parentLord: string | null;
  children: DashaTreePeriod[];
};

const NESTED_LEVELS: DashaTreeLevel[] = ["PRATYANTAR", "SUKSHMA"];

function dashaNodeKey(parentKey: string, lord: string, startDate: Date, level: DashaTreeLevel) {
  return `${parentKey}/${level}/${lord}/${startDate.toISOString()}`;
}

function expandNestedPeriods(parent: DashaTreePeriod, level: DashaTreeLevel): DashaTreePeriod[] {
  const startIdx = VIMSHOTTARI_LORDS.indexOf(parent.lord as (typeof VIMSHOTTARI_LORDS)[number]);
  if (startIdx < 0) return [];

  const parentStart = parent.startDate.getTime();
  const parentEnd = parent.endDate.getTime();
  const parentMs = parentEnd - parentStart;
  if (!Number.isFinite(parentStart) || !Number.isFinite(parentEnd) || parentMs <= 0) return [];

  const periods: DashaTreePeriod[] = [];
  let cursor = parentStart;
  for (let i = 0; i < 9; i += 1) {
    const lord = VIMSHOTTARI_LORDS[(startIdx + i) % 9] ?? "Ketu";
    const rawEnd = i === 8
      ? parentEnd
      : cursor + parentMs * (VIMSHOTTARI_YEARS[lord] / 120);
    const startDate = new Date(cursor);
    const endDate = new Date(Math.min(parentEnd, rawEnd));
    if (endDate.getTime() > startDate.getTime()) {
      periods.push({
        key: dashaNodeKey(parent.key, lord, startDate, level),
        lord,
        level,
        startDate,
        endDate,
        parentLord: parent.lord,
        children: [],
      });
    }
    cursor = rawEnd;
  }
  return periods;
}

function addNestedPeriods(period: DashaTreePeriod, depth: number): DashaTreePeriod {
  const level = NESTED_LEVELS[depth];
  if (!level) return period;
  const children = expandNestedPeriods(period, level).map((child) =>
    addNestedPeriods(child, depth + 1),
  );
  return { ...period, children };
}

export function buildDashaView(periods: DashaPeriodInput[], now = Date.now()) {
  const maha = periods
    .filter((p) => p.level === "MAHA")
    .slice()
    .sort((a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime());

  const antarsByMaha = new Map<string, DashaTreePeriod[]>();
  for (const m of maha) {
    const key = `${m.lord}::${m.startDate}`;
    const expandedAntars = expandAntardashas({
        lord: m.lord,
        startDate: new Date(m.startDate),
        endDate: new Date(m.endDate),
      }).map((antar) => ({
        key: dashaNodeKey(key, antar.lord, antar.startDate, "ANTAR"),
        lord: antar.lord,
        level: "ANTAR" as const,
        startDate: antar.startDate,
        endDate: antar.endDate,
        parentLord: antar.parentLord,
        children: [],
      }));
    antarsByMaha.set(key, expandedAntars.map((antar) => addNestedPeriods(antar, 0)));
  }

  const currentMaha = maha.find((p) => isDashaCurrent(p.startDate, p.endDate, now)) ?? null;
  const currentAntars = currentMaha
    ? (antarsByMaha.get(`${currentMaha.lord}::${currentMaha.startDate}`) ?? [])
    : [];
  const currentAntar =
    currentAntars.find((p) => isDashaCurrent(p.startDate, p.endDate, now)) ?? null;

  return { maha, antarsByMaha, currentMaha, currentAntar };
}
