import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

const apiRoot = path.join(process.cwd(), "src", "app", "api");
const publicOrSignatureProtected = new Set([
  "auth/[...all]/route.ts",
  "auth/me/route.ts",
  "auth/clear-session/route.ts",
  "ai/guide/route.ts",
  "contact/route.ts",
  "health/route.ts",
  "ready/route.ts",
  "billing/webhooks/stripe/route.ts",
  "astrology/celebrities/image/route.ts",
]);

function routeFiles(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const fullPath = path.join(directory, entry.name);
    if (entry.isDirectory()) return routeFiles(fullPath);
    return entry.name === "route.ts" ? [fullPath] : [];
  });
}

function relativeRoute(file: string): string {
  return path.relative(apiRoot, file).split(path.sep).join("/");
}

describe("API authorization surface", () => {
  it("keeps every non-public API route behind a server-side guard", () => {
    const unguarded = routeFiles(apiRoot)
      .map((file) => ({ file, route: relativeRoute(file), source: readFileSync(file, "utf8") }))
      .filter(({ route }) => !publicOrSignatureProtected.has(route))
      .filter(
        ({ source }) =>
          !/requireSession|requireAdmin|requireRole|handleStripeWebhook|isPusherConfigured|getSession/.test(
            source,
          ),
      )
      .map(({ route }) => route);

    expect(unguarded).toEqual([]);
  });

  it("does not treat a broad client-provided userId as an authorization guard", () => {
    const risky = routeFiles(apiRoot)
      .map((file) => ({ route: relativeRoute(file), source: readFileSync(file, "utf8") }))
      .filter(({ route }) => !publicOrSignatureProtected.has(route))
      .filter(({ source }) => /userId\s*:\s*(?:body|payload|input)\./.test(source))
      .map(({ route }) => route);

    expect(risky).toEqual([]);
  });
});
