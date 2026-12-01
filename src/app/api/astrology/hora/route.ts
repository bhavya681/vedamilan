import { requireSession } from "@/lib/auth/session";
import { horaService } from "@/application/horoscope/hora.service";
import { successResponse } from "@/lib/utils/api-response";
import { handleRouteError, UnauthorizedError } from "@/lib/utils/error-handler";
import { enforceRateLimit } from "@/lib/security/rate-limit";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET() {
  try {
    const session = await requireSession().catch(() => { throw new UnauthorizedError(); });
    await enforceRateLimit({ key: `hora:d2:${session.user.id}`, limit: 60, windowSec: 60 });
    const data = await horaService.getD2ForUser(session.user.id);
    return successResponse(data);
  } catch (error) {
    return handleRouteError(error);
  }
}
