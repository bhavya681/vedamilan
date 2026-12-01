import { z } from "zod";
import { requireSession } from "@/lib/auth/session";
import { horaService } from "@/application/horoscope/hora.service";
import { profileService } from "@/application/profile/profile.service";
import { successResponse } from "@/lib/utils/api-response";
import { handleRouteError, UnauthorizedError, ValidationError } from "@/lib/utils/error-handler";
import { enforceRateLimit } from "@/lib/security/rate-limit";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const querySchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  latitude: z.coerce.number().min(-90).max(90).optional(),
  longitude: z.coerce.number().min(-180).max(180).optional(),
  timezone: z.string().optional(),
});

export async function GET(request: Request) {
  try {
    const session = await requireSession().catch(() => {
      throw new UnauthorizedError();
    });
    await enforceRateLimit({ key: `hora:planetary:${session.user.id}`, limit: 120, windowSec: 60 });

    const { searchParams } = new URL(request.url);
    const parsed = querySchema.safeParse({
      date: searchParams.get("date") ?? undefined,
      latitude: searchParams.get("latitude") ?? undefined,
      longitude: searchParams.get("longitude") ?? undefined,
      timezone: searchParams.get("timezone") ?? undefined,
    });
    if (!parsed.success) throw new ValidationError("Invalid query parameters");

    const birth = await profileService.getBirthDetails(session.user.id).catch(() => null);
    const timezone = parsed.data.timezone || birth?.timezone || "Asia/Kolkata";
    const latitude = parsed.data.latitude ?? birth?.latitude;
    const longitude = parsed.data.longitude ?? birth?.longitude;
    const placeName = parsed.data.latitude != null ? searchParams.get("placeName") : birth?.placeName ?? null;
    const source = parsed.data.latitude != null ? "query" : birth?.latitude != null ? "birth_details" : "query";

    if (latitude == null || longitude == null) throw new ValidationError("Location is required. Add birth details or provide latitude/longitude.");

    const data = await horaService.getPlanetaryHora({
      date: parsed.data.date,
      timezone,
      latitude,
      longitude,
      placeName,
      nowTs: Date.now(),
    });
    data.location.source = source;
    return successResponse(data);
  } catch (error) {
    return handleRouteError(error);
  }
}
