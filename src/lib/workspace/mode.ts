import { stripLocaleFromPathname } from "@/lib/i18n/path";

export type WorkspaceMode = "astrology" | "matrimony" | "wisdom" | "trading";

export const WORKSPACE_MODE_STORAGE_KEY = "vedamilan.workspace-mode.v1";
export const TRADING_MODE_STORAGE_KEY = "vedamilan.trading-mode-enabled.v1";
export const DEFAULT_WORKSPACE_MODE: WorkspaceMode = "astrology";

export const WORKSPACE_MODE_META: Record<
  WorkspaceMode,
  { label: string; subtitle: string; homePath: string }
> = {
  astrology: {
    label: "Astrology",
    subtitle: "Explore your life through Vedic astrology",
    homePath: "/dashboard/astrology",
  },
  matrimony: {
    label: "Matrimony",
    subtitle: "Discover meaningful compatibility",
    homePath: "/dashboard/matrimony",
  },
  wisdom: {
    label: "Wisdom",
    subtitle: "Reflect with guided Vedic wisdom",
    homePath: "/dashboard/vedic-wisdom",
  },
  trading: {
    label: "Trading",
    subtitle: "Track planetary motion with a time-aware transit desk",
    homePath: "/dashboard/trading",
  },
};

export function isWorkspaceMode(value: unknown): value is WorkspaceMode {
  return (
    value === "astrology" || value === "matrimony" || value === "wisdom" || value === "trading"
  );
}

export function readTradingModeEnabled(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const stored = window.localStorage.getItem(TRADING_MODE_STORAGE_KEY);
    // Trading is available by default for new users. A saved "0" remains an
    // explicit opt-out and must not be overwritten.
    return stored === null ? true : stored === "1";
  } catch {
    return true;
  }
}

export function writeTradingModeEnabled(enabled: boolean) {
  try {
    window.localStorage.setItem(TRADING_MODE_STORAGE_KEY, enabled ? "1" : "0");
  } catch {
    /* ignore */
  }
}

export function readLocalWorkspaceMode(): WorkspaceMode {
  if (typeof window === "undefined") return DEFAULT_WORKSPACE_MODE;
  try {
    const raw = window.localStorage.getItem(WORKSPACE_MODE_STORAGE_KEY);
    if (isWorkspaceMode(raw)) return raw;
  } catch {
    /* ignore */
  }
  return DEFAULT_WORKSPACE_MODE;
}

export function writeLocalWorkspaceMode(mode: WorkspaceMode) {
  try {
    window.localStorage.setItem(WORKSPACE_MODE_STORAGE_KEY, mode);
  } catch {
    /* ignore */
  }
}

/** Infer preferred mode from the current path when no explicit preference applies. */
export function inferModeFromPath(pathname: string): WorkspaceMode | null {
  // Browser URLs may be `/en/dashboard/...` — compare against bare app paths.
  const bare = stripLocaleFromPathname(pathname).pathname;
  if (!bare.startsWith("/dashboard")) return null;
  if (bare.startsWith("/dashboard/astrology")) return "astrology";
  if (bare.startsWith("/dashboard/matrimony")) return "matrimony";
  if (bare.startsWith("/dashboard/vedic-wisdom")) return "wisdom";
  if (bare.startsWith("/dashboard/trading")) return "trading";

  const astrologyPrefixes = [
    "/dashboard/kundli",
    "/dashboard/horoscope",
    "/dashboard/calendar",
    "/dashboard/birth-details",
    "/dashboard/consultation",
    "/dashboard/ai-insights",
    "/dashboard/predictions",
    "/dashboard/remedies",
    "/dashboard/astrology/numerology",
  ];
  if (astrologyPrefixes.some((p) => bare === p || bare.startsWith(`${p}/`))) {
    return "astrology";
  }

  const matrimonyPrefixes = [
    "/dashboard/matches",
    "/dashboard/connections",
    "/dashboard/chat",
    "/dashboard/messages",
    "/dashboard/search",
    "/dashboard/shortlisted",
    "/dashboard/likes",
    "/dashboard/visitors",
    "/dashboard/recommendations",
    "/dashboard/compatibility",
    "/dashboard/preferences",
    "/dashboard/your-connection",
  ];
  if (matrimonyPrefixes.some((p) => bare === p || bare.startsWith(`${p}/`))) {
    return "matrimony";
  }

  return null;
}
