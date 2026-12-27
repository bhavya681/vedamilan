export const TRADING_TIME_STORAGE_KEY = "kundliv.trading.analysisTime";

export function readTradingTime(fallback = new Date()) {
  if (typeof window === "undefined") return fallback;
  const stored = window.localStorage.getItem(TRADING_TIME_STORAGE_KEY);
  if (!stored) return fallback;
  const parsed = new Date(stored);
  return Number.isNaN(parsed.getTime()) ? fallback : parsed;
}

export function writeTradingTime(date: Date) {
  if (typeof window === "undefined" || Number.isNaN(date.getTime())) return;
  window.localStorage.setItem(TRADING_TIME_STORAGE_KEY, date.toISOString());
}
