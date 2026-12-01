import { requireSession } from "@/lib/auth/session";
import { prashnaService } from "@/application/horoscope/prashna.service";
import { successResponse } from "@/lib/utils/api-response";
import { handleRouteError, UnauthorizedError, ValidationError } from "@/lib/utils/error-handler";
import { enforceRateLimit } from "@/lib/security/rate-limit";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await requireSession().catch(() => {
      throw new UnauthorizedError();
    });
    await enforceRateLimit({ key: `prashna:get:${session.user.id}`, limit: 120, windowSec: 60 });
    const { id } = await params;
    if (!id) throw new ValidationError("Missing id");
    const data = await prashnaService.getForUser(session.user.id, id);
    return successResponse(data);
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function DELETE(_: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await requireSession().catch(() => {
      throw new UnauthorizedError();
    });
    await enforceRateLimit({ key: `prashna:delete:${session.user.id}`, limit: 30, windowSec: 60 });
    const { id } = await params;
    if (!id) throw new ValidationError("Missing id");
    const data = await prashnaService.deleteForUser(session.user.id, id);
    return successResponse(data);
  } catch (error) {
    return handleRouteError(error);
  }
}
