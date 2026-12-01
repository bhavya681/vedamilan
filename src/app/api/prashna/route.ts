import { z } from "zod";
import { requireSession } from "@/lib/auth/session";
import { parseBirthDateTime } from "@/application/horoscope/horoscope.service";
import { prashnaService, PRASHNA_CATEGORIES } from "@/application/horoscope/prashna.service";
import { successResponse } from "@/lib/utils/api-response";
import { handleRouteError, UnauthorizedError, ValidationError } from "@/lib/utils/error-handler";
import { enforceRateLimit } from "@/lib/security/rate-limit";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

function parsePrashnaLocalTime(localDateTime: string, timezone: string): Date {
  const [datePart, timePart] = localDateTime.split("T");
  if (!datePart || !timePart) throw new ValidationError("Invalid local question time");
  const [y, m, d] = datePart.split("-").map(Number);
  if (!y || !m || !d) throw new ValidationError("Invalid local question date");
  return parseBirthDateTime(new Date(Date.UTC(y, m - 1, d)), timePart, timezone);
}

const postSchema = z.object({
  question: z.string().trim().min(5).max(1000),
  category: z.enum(PRASHNA_CATEGORIES),
  askedAt: z.string().datetime({ offset: true }).optional(),
  localDateTime: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/)
    .optional(),
  timezone: z.string().min(1).default("Asia/Kolkata"),
  latitude: z.coerce.number().min(-90).max(90),
  longitude: z.coerce.number().min(-180).max(180),
  placeName: z.string().max(200).optional().nullable(),
  ayanamsha: z.string().optional(),
});

export async function GET(request: Request) {
  try {
    const session = await requireSession().catch(() => {
      throw new UnauthorizedError();
    });
    await enforceRateLimit({ key: `prashna:list:${session.user.id}`, limit: 60, windowSec: 60 });
    const { searchParams } = new URL(request.url);
    const limit = Math.min(50, Math.max(1, Number(searchParams.get("limit") || 20)));
    const data = await prashnaService.listForUser(session.user.id, limit);
    return successResponse({ items: data });
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function POST(request: Request) {
  try {
    const session = await requireSession().catch(() => {
      throw new UnauthorizedError();
    });
    await enforceRateLimit({ key: `prashna:create:${session.user.id}`, limit: 20, windowSec: 60 });
    const body = await request.json().catch(() => null);
    const parsed = postSchema.safeParse(body);
    if (!parsed.success)
      throw new ValidationError(parsed.error.issues[0]?.message || "Invalid Prashna request");
    const askedAt = parsed.data.localDateTime
      ? parsePrashnaLocalTime(parsed.data.localDateTime, parsed.data.timezone)
      : parsed.data.askedAt
        ? new Date(parsed.data.askedAt)
        : new Date();
    if (Number.isNaN(askedAt.getTime())) throw new ValidationError("Invalid askedAt");
    const data = await prashnaService.createAndSave({
      userId: session.user.id,
      question: parsed.data.question,
      category: parsed.data.category,
      askedAt,
      timezone: parsed.data.timezone,
      latitude: parsed.data.latitude,
      longitude: parsed.data.longitude,
      placeName: parsed.data.placeName ?? null,
      ayanamsha: parsed.data.ayanamsha,
    });
    return successResponse(data);
  } catch (error) {
    return handleRouteError(error);
  }
}
