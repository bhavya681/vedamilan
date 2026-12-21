import { requireSession } from "@/lib/auth/session";
import { bnnAnalysisService } from "@/application/horoscope/bnn/bnn.service";
import { successResponse } from "@/lib/utils/api-response";
import { handleRouteError, UnauthorizedError, ValidationError } from "@/lib/utils/error-handler";
import { z } from "zod";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const querySchema = z.object({
  question: z
    .enum([
      "career",
      "business",
      "wealth",
      "marriage",
      "relationships",
      "property",
      "education",
      "spirituality",
      "family",
      "general",
    ])
    .optional(),
  retrogradePreviousSign: z.enum(["true", "false"]).optional(),
});

export async function GET(request: Request) {
  try {
    const session = await requireSession().catch(() => {
      throw new UnauthorizedError();
    });
    const { searchParams } = new URL(request.url);
    const parsed = querySchema.safeParse({
      question: searchParams.get("question") ?? undefined,
      retrogradePreviousSign: searchParams.get("retrogradePreviousSign") ?? undefined,
    });
    if (!parsed.success) {
      throw new ValidationError("Invalid BNN analysis options");
    }
    const data = await bnnAnalysisService.forUser(session.user.id, {
      question: parsed.data.question,
      retrogradePreviousSign: parsed.data.retrogradePreviousSign !== "false",
    });
    return successResponse(data);
  } catch (error) {
    return handleRouteError(error);
  }
}
