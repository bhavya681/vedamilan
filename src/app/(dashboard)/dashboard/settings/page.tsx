"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { useT } from "@/components/i18n/i18n-provider";
import { routes } from "@/lib/constants/routes";
import { authClient } from "@/lib/auth/client";
import { useWorkspaceMode } from "@/components/providers/workspace-mode-provider";

type Bundle = {
  profile: {
    about?: string;
    headline?: string;
    visibility?: string;
    tradingPreferences?: {
      enabled?: boolean;
      style?: "INTRADAY" | "SWING" | "POSITIONAL" | "LONG_TERM";
      marketScope?: "INDIA" | "INTERNATIONAL" | "BOTH";
      preferredInstruments?: string[];
      timezone?: string;
      astrology?: { ayanamsha?: string; useNatalContext?: boolean };
      notifications?: { transitAlerts?: boolean; calendarReminders?: boolean };
    };
  };
  user?: { name?: string; email?: string };
};

export default function SettingsPage() {
  const t = useT();
  const [bundle, setBundle] = useState<Bundle | null>(null);
  const [name, setName] = useState("");
  const [about, setAbout] = useState("");
  const [visibility, setVisibility] = useState("MEMBERS");
  const [aiMatching, setAiMatching] = useState(true);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const { tradingEnabled, setTradingEnabled } = useWorkspaceMode();
  const [tradingStyle, setTradingStyle] = useState("INTRADAY");
  const [marketScope, setMarketScope] = useState("INDIA");
  const [preferredInstruments, setPreferredInstruments] = useState("NIFTY 50, GOLD");
  const [tradingTimezone, setTradingTimezone] = useState("Asia/Kolkata");
  const [transitAlerts, setTransitAlerts] = useState(false);

  useEffect(() => {
    void fetch("/api/profile")
      .then((r) => r.json())
      .then((json) => {
        if (!json.success) {
          setError(json.error?.message || "Failed to load settings");
          return;
        }
        setBundle(json.data);
        setName(json.data.user?.name || "");
        setAbout(json.data.profile?.about || "");
        setVisibility(json.data.profile?.visibility || "MEMBERS");
        const trading = json.data.profile?.tradingPreferences;
        setTradingStyle(trading?.style || "INTRADAY");
        setMarketScope(trading?.marketScope || "INDIA");
        setPreferredInstruments((trading?.preferredInstruments || ["NIFTY 50", "GOLD"]).join(", "));
        setTradingTimezone(trading?.timezone || "Asia/Kolkata");
        setTransitAlerts(Boolean(trading?.notifications?.transitAlerts));
      })
      .catch(() => setError("Failed to load settings"));
  }, []);

  async function save() {
    setLoading(true);
    setError(null);
    setMessage(null);

    if (name.trim() && name !== bundle?.user?.name) {
      const updated = await authClient.updateUser({ name: name.trim() });
      if (updated.error) {
        setLoading(false);
        setError(updated.error.message || "Could not update display name");
        return;
      }
    }

    const res = await fetch("/api/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        about,
        visibility,
        headline: bundle?.profile?.headline,
        tradingPreferences: {
          enabled: tradingEnabled,
          style: tradingStyle,
          marketScope,
          preferredInstruments: preferredInstruments
            .split(",")
            .map((instrument) => instrument.trim())
            .filter(Boolean),
          timezone: tradingTimezone,
          notifications: { transitAlerts },
        },
      }),
    });
    const json = await res.json();
    setLoading(false);
    if (!json.success) {
      setError(json.error?.message || "Save failed");
      return;
    }
    setBundle((prev) =>
      prev
        ? {
            ...prev,
            profile: { ...prev.profile, ...json.data },
            user: { ...prev.user, name: name.trim() },
          }
        : prev,
    );
    setMessage("Settings saved");
  }

  return (
    <div className="w-full max-w-none space-y-6">
      <div>
        <h1 className="font-display text-3xl">{t("pages.settingsTitle")}</h1>
        <p className="text-muted-foreground mt-2">Profile and privacy preferences.</p>
      </div>
      {error ? <p className="text-destructive text-sm">{error}</p> : null}
      {message ? <p className="text-sm text-emerald-700 dark:text-emerald-400">{message}</p> : null}
      <Card>
        <CardHeader>
          <CardTitle>Profile</CardTitle>
          <CardDescription>{bundle?.user?.email || "Loading account…"}</CardDescription>
        </CardHeader>
        <CardContent>
          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              void save();
            }}
          >
            <div className="space-y-2">
              <Label htmlFor="displayName">Display name</Label>
              <Input
                id="displayName"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="bio">Bio</Label>
              <Textarea
                id="bio"
                value={about}
                onChange={(e) => setAbout(e.target.value)}
                rows={4}
              />
            </div>
            <div className="flex flex-wrap gap-2">
              <Button type="submit" disabled={loading || !bundle}>
                {loading ? "Saving…" : "Save changes"}
              </Button>
              <Button asChild type="button" variant="outline">
                <Link href={routes.editProfile}>Full profile editor</Link>
              </Button>
              <Button asChild type="button" variant="ghost">
                <Link href={routes.languageRegion}>{t("navigation.languageRegion")}</Link>
              </Button>
              <Button asChild type="button" variant="ghost">
                <Link href={routes.appearance}>{t("settings.appearance")}</Link>
              </Button>
              <Button asChild type="button" variant="ghost">
                <Link href={routes.privacySettings}>{t("settings.privacy")}</Link>
              </Button>
              <Button asChild type="button" variant="ghost">
                <Link href={routes.blocked}>{t("pages.blockedTitle")}</Link>
              </Button>
              <Button asChild type="button" variant="ghost">
                <Link href={routes.security}>{t("settings.security")}</Link>
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Trading workspace</CardTitle>
          <CardDescription>
            Calculation-only transit tools for exploring planetary motion over time. Trading mode is
            enabled by default for new users and can be turned off here.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between gap-4">
            <div className="min-w-0">
              <Label htmlFor="trading-mode">Enable Trading mode</Label>
              <p className="text-muted-foreground mt-1 text-xs leading-relaxed">
                Adds a dedicated transit desk with a time scrubber, planetary speed, direction,
                nakshatra and pada. It does not provide financial signals or investment advice.
              </p>
            </div>
            <Switch
              id="trading-mode"
              checked={tradingEnabled}
              onCheckedChange={setTradingEnabled}
              aria-label="Enable Trading mode"
            />
          </div>
          {tradingEnabled ? (
            <p className="text-xs text-emerald-700 dark:text-emerald-400">
              Trading mode is enabled in the workspace switcher.
            </p>
          ) : null}
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="trading-style">Trading style</Label>
              <select
                id="trading-style"
                value={tradingStyle}
                onChange={(event) => setTradingStyle(event.target.value)}
                className="border-input bg-background h-10 w-full rounded-md border px-3 text-sm"
              >
                <option value="INTRADAY">Intraday</option>
                <option value="SWING">Swing</option>
                <option value="POSITIONAL">Positional</option>
                <option value="LONG_TERM">Long-term investing</option>
              </select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="market-scope">Market scope</Label>
              <select
                id="market-scope"
                value={marketScope}
                onChange={(event) => setMarketScope(event.target.value)}
                className="border-input bg-background h-10 w-full rounded-md border px-3 text-sm"
              >
                <option value="INDIA">India markets</option>
                <option value="INTERNATIONAL">International markets</option>
                <option value="BOTH">India + international</option>
              </select>
            </div>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="preferred-instruments">Preferred instruments</Label>
              <Input
                id="preferred-instruments"
                value={preferredInstruments}
                onChange={(event) => setPreferredInstruments(event.target.value)}
                placeholder="NIFTY 50, GOLD, USDINR"
              />
              <p className="text-muted-foreground text-[11px]">Separate instruments with commas.</p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="trading-timezone">Trading timezone</Label>
              <Input
                id="trading-timezone"
                value={tradingTimezone}
                onChange={(event) => setTradingTimezone(event.target.value)}
                placeholder="Asia/Kolkata"
              />
            </div>
          </div>
          <div className="flex items-center justify-between gap-4">
            <Label htmlFor="transit-alerts">Transit calendar alerts</Label>
            <Switch
              id="transit-alerts"
              checked={transitAlerts}
              onCheckedChange={setTransitAlerts}
            />
          </div>
          <Button
            type="button"
            variant="outline"
            onClick={() => void save()}
            disabled={loading || !bundle}
          >
            Save Trading preferences
          </Button>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Privacy</CardTitle>
          <CardDescription>Control what others can see</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <Label htmlFor="visible">Show profile to members</Label>
            <Switch
              id="visible"
              checked={visibility !== "HIDDEN"}
              onCheckedChange={(on) => setVisibility(on ? "MEMBERS" : "HIDDEN")}
            />
          </div>
          <div className="flex items-center justify-between gap-3">
            <Label htmlFor="public">Public profile (searchable outside)</Label>
            <Switch
              id="public"
              checked={visibility === "PUBLIC"}
              onCheckedChange={(on) => setVisibility(on ? "PUBLIC" : "MEMBERS")}
            />
          </div>
          <div className="flex items-center justify-between gap-3">
            <Label htmlFor="ai">Allow AI matching insights</Label>
            <Switch id="ai" checked={aiMatching} onCheckedChange={setAiMatching} />
          </div>
          <p className="text-muted-foreground text-xs">
            Visibility is saved with your profile. AI insights only explain engine scores — they
            never invent guna or dasha values.
          </p>
          <Button type="button" onClick={() => void save()} disabled={loading || !bundle}>
            Save privacy
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
