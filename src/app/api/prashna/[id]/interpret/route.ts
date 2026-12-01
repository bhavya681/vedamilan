import { requireSession } from "@/lib/auth/session";
import { prashnaService } from "@/application/horoscope/prashna.service";
import { aiService } from "@/application/ai/ai.service";
import { successResponse } from "@/lib/utils/api-response";
import { handleRouteError, UnauthorizedError, ValidationError } from "@/lib/utils/error-handler";
import { enforceRateLimit } from "@/lib/security/rate-limit";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

type StoredPrashna = {
  _id?: unknown;
  question?: string;
  category?: string;
  askedAt?: string | Date;
  timezone?: string;
  placeName?: string | null;
  latitude?: number;
  longitude?: number;
  chart?: {
    lagna?: { sign?: string; degreeInSign?: number; nakshatra?: string; nakshatraPada?: number };
    moon?: {
      sign?: string;
      house?: number;
      nakshatra?: string;
      nakshatraPada?: number;
      isWaxing?: boolean | null;
    } | null;
    planets?: Array<{
      planet?: string;
      sign?: string;
      house?: number;
      nakshatra?: string;
      isRetrograde?: boolean;
      dignity?: string | null;
    }>;
    houseLords?: Record<string, string>;
    yogas?: Array<{ name?: string; description?: string }>;
    doshas?: Array<{ name?: string; present?: boolean; notes?: string }>;
  };
  analysis?: {
    judgment?: string;
    questionHouse?: number;
    questionHouseLabel?: string;
    lagnaLord?: string;
    moonCondition?: string;
    favorableFactors?: string[];
    challengingFactors?: string[];
    conjunctions?: string[];
    aspects?: string[];
    keyPlanets?: Array<{ planet?: string; reason?: string; house?: number; sign?: string }>;
  };
};

function buildPrompt(record: StoredPrashna): string {
  const chart = record.chart;
  const analysis = record.analysis;
  const planets = (chart?.planets || [])
    .map(
      (p) =>
        `${p.planet} in ${p.sign} (house ${p.house}, ${p.nakshatra}${p.isRetrograde ? ", retrograde" : ""}${p.dignity ? `, ${p.dignity}` : ""})`,
    )
    .join("; ");
  const houseLords = chart?.houseLords
    ? Object.entries(chart.houseLords)
        .map(([house, lord]) => `H${house}: ${lord}`)
        .join(", ")
    : "unavailable";
  const yogas = (chart?.yogas || []).map((y) => `${y.name}`).join("; ") || "none detected";
  const doshas =
    (chart?.doshas || [])
      .filter((d) => d.present)
      .map((d) => `${d.name}: ${d.notes || ""}`)
      .join("; ") || "none detected";
  const fav = (analysis?.favorableFactors || []).join("; ") || "none listed";
  const chal = (analysis?.challengingFactors || []).join("; ") || "none listed";
  const keys =
    (analysis?.keyPlanets || [])
      .map((p) => `${p.planet} in ${p.sign} house ${p.house} (${p.reason})`)
      .join("; ") || "none";

  return [
    "You are interpreting a Prashna Kundali (horary astrology chart).",
    "Use ONLY the deterministic calculated payload below. Do not invent planetary positions, houses, Nakshatras, yogas, dashas, or timings. Do not call the natal birth-chart tools; this is a Prashna chart.",
    "Explain: what the chart indicates, why the question house and its lord matter, which planets influence the question, favorable vs challenging combinations, the traditional reasoning, and important uncertainties.",
    "Only mention timing if the payload explicitly supports it. Otherwise say a verified timing method is not applied.",
    "Tone: calm, grounded, non-fearful, reflective guidance. Include one short practical step and one simple spiritual/remedial reflection.",
    "",
    `Prashna record id: ${String(record._id ?? "")}`,
    `Question: ${record.question}`,
    `Category: ${record.category}`,
    `Asked at: ${record.askedAt} (${record.timezone})`,
    `Location: ${record.placeName || "selected location"} (${record.latitude}, ${record.longitude})`,
    `Lagna: ${chart?.lagna?.sign} ${chart?.lagna?.degreeInSign}°, ${chart?.lagna?.nakshatra} pada ${chart?.lagna?.nakshatraPada}`,
    `Moon: ${
      chart?.moon
        ? `${chart.moon.sign} house ${chart.moon.house}, ${chart.moon.nakshatra} pada ${chart.moon.nakshatraPada}, ${chart.moon.isWaxing ? "waxing" : chart.moon.isWaxing === false ? "waning" : "phase unknown"}`
        : "unavailable"
    }`,
    `Question house: ${analysis?.questionHouse} (${analysis?.questionHouseLabel})`,
    `Lagna lord: ${analysis?.lagnaLord}`,
    `Moon condition: ${analysis?.moonCondition}`,
    `Deterministic judgment: ${analysis?.judgment}`,
    `Planets: ${planets || "unavailable"}`,
    `House lords: ${houseLords}`,
    `Yogas: ${yogas}`,
    `Doshas: ${doshas}`,
    `Conjunctions: ${(analysis?.conjunctions || []).join("; ") || "none"}`,
    `Aspects: ${(analysis?.aspects || []).join("; ") || "none"}`,
    `Favorable factors: ${fav}`,
    `Challenging factors: ${chal}`,
    `Key significators: ${keys}`,
    "",
    "Answer structure: 1) direct answer tendency, 2) chart reasoning, 3) favorable vs challenging, 4) timing caveat, 5) practical next step, 6) short spiritual/remedial reflection. Keep it concise.",
  ].join("\n");
}

export async function POST(_: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await requireSession().catch(() => {
      throw new UnauthorizedError();
    });
    await enforceRateLimit({ key: `prashna:interpret:${session.user.id}`, limit: 10, windowSec: 60 });
    const { id } = await params;
    if (!id) throw new ValidationError("Missing id");
    const record = (await prashnaService.getForUser(session.user.id, id)) as unknown as StoredPrashna;

    const ai = await aiService.chat({
      userId: session.user.id,
      agent: "ASTROLOGER_GURU",
      message: buildPrompt(record),
    });

    const text = ai.answer || "Unable to generate interpretation right now.";
    await prashnaService.saveAiInterpretation(session.user.id, id, text);
    return successResponse({ interpretation: text, conversationId: ai.conversationId });
  } catch (error) {
    return handleRouteError(error);
  }
}
