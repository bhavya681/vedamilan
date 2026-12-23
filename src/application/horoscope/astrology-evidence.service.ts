import { BirthDetails } from "@/infrastructure/database/models";
import { connectMongo } from "@/infrastructure/database/mongodb";
import { buildAstrologyEvidenceBundle, type AstrologyEvidenceBundle, type AstrologyEvidenceFocus } from "./astrology-evidence-bundle";
import { bnnAnalysisService } from "./bnn/bnn.service";
import type { BnnQuestion } from "./bnn/bnn-advanced";
import { computeGocharForUser } from "./gochar.service";
import { jaiminiKarakaService } from "./jaimini/jaimini.service";
import { horoscopeService } from "./horoscope.service";

export type PreparedAstrologyEvidence = {
  bundle: AstrologyEvidenceBundle;
  advanced: {
    bnn: Awaited<ReturnType<typeof bnnAnalysisService.forUser>> | null;
    jaimini: Awaited<ReturnType<typeof jaiminiKarakaService.forUser>> | null;
  };
};

/**
 * Server-owned evidence preparation for all chart-aware AI/report entry points.
 * It reads deterministic outputs and never asks a model to calculate or identify
 * a user. Optional engines fail closed into an explicit limitation in the bundle.
 */
export async function prepareAstrologyEvidence(input: {
  userId: string;
  focus: AstrologyEvidenceFocus;
  includeAdvanced?: boolean;
  includeGochar?: boolean;
}): Promise<PreparedAstrologyEvidence> {
  await connectMongo();
  const [stored, birth] = await Promise.all([
    horoscopeService.getLatest(input.userId),
    BirthDetails.findOne({ userId: input.userId }).lean(),
  ]);

  const advanced = { bnn: null, jaimini: null } as PreparedAstrologyEvidence["advanced"];
  const limitations: string[] = [];

  if (input.includeAdvanced && stored?.horoscope) {
    const [bnn, jaimini] = await Promise.allSettled([
      bnnAnalysisService.forUser(input.userId, { question: input.focus as BnnQuestion }),
      jaiminiKarakaService.forUser(input.userId),
    ]);
    if (bnn.status === "fulfilled") advanced.bnn = bnn.value;
    else limitations.push("BNN evidence was unavailable for this response.");
    if (jaimini.status === "fulfilled") advanced.jaimini = jaimini.value;
    else limitations.push("Jaimini evidence was unavailable for this response.");
  }

  let gochar: Awaited<ReturnType<typeof computeGocharForUser>> | null = null;
  if (input.includeGochar && stored?.horoscope && birth) {
    try {
      gochar = await computeGocharForUser(input.userId);
    } catch {
      limitations.push("Current Gochar evidence was unavailable for this response.");
    }
  }

  const bundle = buildAstrologyEvidenceBundle({
    focus: input.focus,
    chart: stored?.horoscope
      ? {
          lagnaSign: stored.horoscope.lagnaSign,
          moonSign: stored.horoscope.moonSign,
          sunSign: stored.horoscope.sunSign,
          planets: stored.horoscope.planets,
          doshas: stored.horoscope.doshas,
        }
      : null,
    dasha: stored?.dasha
      ? {
          system: stored.dasha.system,
          currentMaha: stored.dasha.currentMaha,
          currentAntar: stored.dasha.currentAntar,
        }
      : null,
    bnn: advanced.bnn,
    jaimini: advanced.jaimini,
    calculation: stored?.calculation ?? null,
    gochar,
    provenance: {
      horoscopeId: stored?.horoscope ? String(stored.horoscope._id) : null,
      dashaId: stored?.dasha ? String((stored.dasha as { _id?: unknown })._id || "") : null,
      birthDetailsId: stored?.horoscope?.birthDetailsId || (birth ? String(birth._id) : null),
      birthTimezone: birth?.timezone || null,
      calculatedAt: stored?.horoscope?.calculatedAt || null,
    },
  });

  bundle.limitations.push(...limitations);
  return { bundle, advanced };
}
