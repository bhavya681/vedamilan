"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useAppPathname, useLocaleRouter } from "@/components/i18n/locale-navigation";

import {
  DEFAULT_WORKSPACE_MODE,
  inferModeFromPath,
  readTradingModeEnabled,
  readLocalWorkspaceMode,
  writeLocalWorkspaceMode,
  writeTradingModeEnabled,
  type WorkspaceMode,
  WORKSPACE_MODE_META,
} from "@/lib/workspace/mode";

type WorkspaceModeContextValue = {
  mode: WorkspaceMode;
  hydrated: boolean;
  tradingEnabled: boolean;
  setTradingEnabled: (enabled: boolean) => void;
  setMode: (mode: WorkspaceMode, options?: { navigate?: boolean }) => void;
  homeHref: string;
};

const WorkspaceModeContext = createContext<WorkspaceModeContextValue | null>(null);

export function WorkspaceModeProvider({ children }: { children: ReactNode }) {
  const pathname = useAppPathname();
  const router = useLocaleRouter();
  const [mode, setModeState] = useState<WorkspaceMode>(() => {
    const inferred = inferModeFromPath(pathname) || DEFAULT_WORKSPACE_MODE;
    return inferred === "trading" && !readTradingModeEnabled() ? DEFAULT_WORKSPACE_MODE : inferred;
  });
  const [tradingEnabled, setTradingEnabledState] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const stored = readLocalWorkspaceMode();
    const inferred = inferModeFromPath(pathname);
    const enabled = readTradingModeEnabled();
    setTradingEnabledState(enabled);
    const preferred = inferred || stored;
    setModeState(preferred === "trading" && !enabled ? DEFAULT_WORKSPACE_MODE : preferred);
    setHydrated(true);
    // Only on mount — path-driven soft sync below
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    const controller = new AbortController();
    void fetch("/api/profile", { signal: controller.signal, cache: "no-store" })
      .then((response) => (response.ok ? response.json() : null))
      .then((json) => {
        const enabled = json?.success && json.data?.profile?.tradingPreferences?.enabled;
        if (typeof enabled !== "boolean") return;
        setTradingEnabledState(enabled);
        writeTradingModeEnabled(enabled);
        if (!enabled && mode === "trading") {
          setModeState(DEFAULT_WORKSPACE_MODE);
          writeLocalWorkspaceMode(DEFAULT_WORKSPACE_MODE);
        }
      })
      .catch(() => {
        // Local storage remains the offline fallback for an unavailable profile API.
      });
    return () => controller.abort();
  }, [hydrated, mode]);

  useEffect(() => {
    if (!hydrated) return;
    const inferred = inferModeFromPath(pathname);
    if (inferred && inferred !== mode && (inferred !== "trading" || tradingEnabled)) {
      setModeState(inferred);
      writeLocalWorkspaceMode(inferred);
    }
  }, [pathname, hydrated, mode, tradingEnabled]);

  const setTradingEnabled = useCallback(
    (enabled: boolean) => {
      setTradingEnabledState(enabled);
      writeTradingModeEnabled(enabled);
      void fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tradingPreferences: { enabled } }),
      }).catch(() => {
        // Keep the local preference if the profile API is temporarily unavailable.
      });
      if (!enabled && mode === "trading") {
        setModeState(DEFAULT_WORKSPACE_MODE);
        writeLocalWorkspaceMode(DEFAULT_WORKSPACE_MODE);
        router.push(WORKSPACE_MODE_META[DEFAULT_WORKSPACE_MODE].homePath);
      }
    },
    [mode, router],
  );

  const setMode = useCallback(
    (next: WorkspaceMode, options?: { navigate?: boolean }) => {
      if (next === "trading" && !tradingEnabled) return;
      setModeState(next);
      writeLocalWorkspaceMode(next);
      if (options?.navigate !== false) {
        router.push(WORKSPACE_MODE_META[next].homePath);
      }
    },
    [router, tradingEnabled],
  );

  const value = useMemo<WorkspaceModeContextValue>(
    () => ({
      mode,
      hydrated,
      tradingEnabled,
      setTradingEnabled,
      setMode,
      homeHref: WORKSPACE_MODE_META[mode].homePath,
    }),
    [mode, hydrated, tradingEnabled, setTradingEnabled, setMode],
  );

  return <WorkspaceModeContext.Provider value={value}>{children}</WorkspaceModeContext.Provider>;
}

export function useWorkspaceMode() {
  const ctx = useContext(WorkspaceModeContext);
  if (!ctx) {
    throw new Error("useWorkspaceMode must be used within WorkspaceModeProvider");
  }
  return ctx;
}

/** Safe for shared chrome that may render outside provider (landing). */
export function useWorkspaceModeOptional() {
  return useContext(WorkspaceModeContext);
}
