import {
  Horoscope,
  Match,
  Profile,
  Like,
  Visitor,
  Shortlist,
  PartnerPreferences,
} from "@/infrastructure/database/models";
import { connectMongo, getMongoDb } from "@/infrastructure/database/mongodb";
import {
  compareRecommendedMatches,
  gunaMilanReason,
  preferenceFitScore,
  recommendationTier,
  selectRecommendedMatches,
  type RecommendationTier,
  PREFERENCE_FIT_FILTER_MIN,
  hasPreferenceCriteria,
} from "@/application/matchmaking/recommendation-tiers";
import { scoreMatchBlend, toPlanetsLite } from "@/application/rules/match-blend";
import { scoreNumerologyCompatibility } from "@/application/rules/numerology-compatibility";
import {
  calculateBhagyank,
  calculateMulank,
  dateToNumerologyInput,
  type NumberId,
} from "@/domain/numerology";
import { relationshipService } from "@/application/relationship/relationship.service";
import { SituationalProfile } from "@/infrastructure/database/models/situational-alignment";
import {
  compareSituationalAnswers,
  isSituationalComplete,
  type SituationalAnswers,
} from "@/domain/compatibility/situational-alignment";
import { escapeRegex } from "@/lib/security/url-safety";
import { formatPersonName } from "@/lib/utils/person-name";
import {
  normalizePagination,
  toPaginatedResult,
  type PaginatedResult,
} from "@/repositories/pagination";
import { ObjectId } from "mongodb";

function userIdQuery(userIds: string[]) {
  const objectIds = userIds
    .filter((id) => ObjectId.isValid(id) && String(new ObjectId(id)) === id)
    .map((id) => new ObjectId(id));

  return {
    $or: [
      { id: { $in: userIds } },
      { _id: { $in: userIds as never[] } },
      ...(objectIds.length ? [{ _id: { $in: objectIds } }] : []),
    ],
  };
}

function canonicalUserId(user: { id?: string; _id?: unknown }) {
  return String(user.id || user._id);
}

export type MatchFilters = {
  q?: string;
  city?: string;
  religion?: string;
  profession?: string;
  education?: string;
  language?: string;
  manglik?: "ANY" | "NON_MANGLIK" | "MANGLIK" | "PARTIAL";
  minAge?: number;
  maxAge?: number;
  minHeightCm?: number;
  maxHeightCm?: number;
  minCompatibility?: number;
  page?: number;
  limit?: number;
  applyPreferences?: boolean;
  /** Prefer / require profiles that already have a kundli (scoreable Vedic match). */
  chartedOnly?: boolean;
  /** Max profiles to score before ranking (default 400; higher for recommendations). */
  poolSize?: number;
  /** Only members who completed optional Situational Alignment Q&A. */
  requireSituational?: boolean;
};

export type RankedMatch = {
  userId: string;
  name: string;
  age: number | null;
  city: string | null;
  profession: string | null;
  education: string | null;
  religion: string | null;
  languages: string[];
  heightCm: number | null;
  community?: string | null;
  motherTongue?: string | null;
  country?: string | null;
  maritalStatus?: string | null;
  diet?: string | null;
  manglik: string;
  nakshatra: string | null;
  /** Approx core kundli blend % — ranks discovery; not deep compatibility. */
  compatibilityScore: number;
  /** Approx mind/temperament alignment from Gana, Graha Maitri, Moon. */
  mindApprox: number;
  totalGuna: number;
  maxGuna: number;
  photo: string | null;
  reasons: string[];
  about: string | null;
  headline: string | null;
  cardSummary: string;
  gunaBreakdown: Array<{ koota: string; score: number; max: number; note: string }>;
  rank: number;
  recommendationTier?: RecommendationTier;
  /** 0–100 how well this profile matches saved partner preferences (neutral 50 if unset). */
  preferenceFit?: number;
  /** True when this member completed Situational Alignment Q&A. */
  hasSituationalAlignment?: boolean;
  /** Approx situational alignment % when both completed (optional). */
  situationalScore?: number | null;
  /** Numerology compatibility score (0-100) when birth dates are available. */
  numerologyScore?: number | null;
};

export type MatchSearchResult = PaginatedResult<RankedMatch> & {
  self: {
    hasChart: boolean;
    city: string | null | undefined;
  };
};

function ageFromDob(dob?: Date | string | null): number | null {
  if (!dob) return null;
  const d = typeof dob === "string" ? new Date(dob) : dob;
  if (Number.isNaN(d.getTime())) return null;
  const now = new Date();
  let age = now.getFullYear() - d.getFullYear();
  const m = now.getMonth() - d.getMonth();
  if (m < 0 || (m === 0 && now.getDate() < d.getDate())) age -= 1;
  return age;
}

function moonMeta(horoscope: {
  moonSign?: string;
  manglikStatus?: string;
  planets?: Array<{ planet: string; nakshatra?: string; sign?: string }>;
}) {
  const moon = horoscope.planets?.find((p) => p.planet === "Moon");
  return {
    moonSign: horoscope.moonSign || moon?.sign || "Aries",
    nakshatra: moon?.nakshatra || "Ashwini",
    manglik: horoscope.manglikStatus || "UNKNOWN",
  };
}

async function resolveUserNames(userIds: string[]): Promise<Map<string, string>> {
  const map = new Map<string, string>();
  if (userIds.length === 0) return map;

  const profiles = await Profile.find({ userId: { $in: userIds } })
    .select("userId name headline")
    .lean();

  const needsBackfill: Array<{ userId: string; name: string }> = [];

  for (const p of profiles) {
    const fromProfile = formatPersonName(p.name, "");
    if (fromProfile) {
      map.set(p.userId, fromProfile);
      continue;
    }
    const fromHeadline = nameFromPlaceholderHeadline(p.headline);
    if (fromHeadline) {
      const pretty = formatPersonName(fromHeadline);
      map.set(p.userId, pretty);
      needsBackfill.push({ userId: p.userId, name: pretty });
    }
  }

  const missing = userIds.filter((id) => !map.has(id));
  if (missing.length > 0) {
    const db = getMongoDb();
    const users = await db
      .collection("user")
      .find(userIdQuery(missing))
      .project({ id: 1, name: 1, _id: 1 })
      .toArray();

    for (const u of users) {
      const raw = formatPersonName((u as { name?: string }).name, "");
      if (!raw) continue;
      const keys = new Set<string>([
        canonicalUserId(u as { id?: string; _id?: unknown }),
        String(u._id),
      ]);
      if ((u as { id?: string }).id) keys.add(String((u as { id: string }).id));
      for (const key of keys) {
        if (!key) continue;
        map.set(key, raw);
        needsBackfill.push({ userId: key, name: raw });
      }
    }
  }

  if (needsBackfill.length > 0) {
    const unique = new Map(needsBackfill.map((item) => [item.userId, item.name]));
    await Promise.all(
      [...unique.entries()].map(([userId, name]) =>
        Profile.updateOne(
          { userId, $or: [{ name: { $exists: false } }, { name: "" }, { name: null }] },
          { $set: { name } },
        ),
      ),
    );
  }

  return map;
}

function nameFromPlaceholderHeadline(headline?: string | null): string | null {
  const value = String(headline || "").trim();
  if (!value) return null;
  const match = value.match(/^(.+?)['’]s profile$/i);
  return match?.[1]?.trim() || null;
}

/** True profile tagline — ignore placeholder "${name}'s profile" seeds. */
export function sanitizeHeadline(headline?: string | null, name?: string | null): string | null {
  const value = String(headline || "").trim();
  if (!value) return null;
  const lower = value.toLowerCase();
  if (lower.endsWith("'s profile") || lower.endsWith("’s profile")) return null;
  if (name && lower === `${name.trim().toLowerCase()}'s profile`) return null;
  return value;
}

/** Prefer profile/user display name — never invent from profession. */
function displayName(names: Map<string, string>, userId: string) {
  return formatPersonName(names.get(userId), "Member");
}

/** Matrimonial default: males see females, females see males. */
export function normalizeGender(
  gender?: string | null,
): "MALE" | "FEMALE" | "OTHER" | "UNDISCLOSED" | null {
  if (!gender) return null;
  const g = String(gender).trim().toUpperCase();
  if (g === "MALE" || g === "M" || g === "MAN" || g === "BOY") return "MALE";
  if (g === "FEMALE" || g === "F" || g === "WOMAN" || g === "GIRL") return "FEMALE";
  if (g === "OTHER") return "OTHER";
  if (g === "UNDISCLOSED") return "UNDISCLOSED";
  return null;
}

export function oppositeGender(gender?: string | null): "MALE" | "FEMALE" | null {
  const g = normalizeGender(gender);
  if (g === "MALE") return "FEMALE";
  if (g === "FEMALE") return "MALE";
  return null;
}

type DiscoveryProfile = {
  userId: string;
  gender?: string | null;
  dateOfBirth?: Date | string | null;
  city?: string | null;
  country?: string | null;
  profession?: string | null;
  education?: string | null;
  religion?: string | null;
  community?: string | null;
  motherTongue?: string | null;
  maritalStatus?: string | null;
  languages?: string[];
  heightCm?: number | null;
  about?: string | null;
  headline?: string | null;
  lifestyle?: { diet?: string | null };
  photos?: Array<{ secureUrl?: string; isPrimary?: boolean }>;
};

/**
 * Load discovery candidates with charted profiles first.
 * Avoids blind Profile.find().limit(N) which can omit higher-scoring matches.
 */
async function loadDiscoveryProfiles(
  query: Record<string, unknown>,
  options: { chartedOnly: boolean; poolLimit: number },
): Promise<DiscoveryProfile[]> {
  const poolLimit = Math.max(50, Math.min(options.poolLimit, 1500));
  const rows = await Profile.aggregate<DiscoveryProfile>([
    { $match: query },
    {
      $lookup: {
        from: "horoscopes",
        let: { uid: "$userId" },
        pipeline: [
          {
            $match: {
              $expr: { $eq: ["$userId", "$$uid"] },
              $or: [{ status: "ACTIVE" }, { status: { $exists: false } }],
            },
          },
          { $project: { _id: 1 } },
          { $limit: 1 },
        ],
        as: "_chart",
      },
    },
    {
      $addFields: {
        _hasChart: { $cond: [{ $gt: [{ $size: "$_chart" }, 0] }, 1, 0] },
      },
    },
    ...(options.chartedOnly ? [{ $match: { _hasChart: 1 } }] : []),
    // Charted first so the pool is scoreable; then stable by updatedAt if present
    { $sort: { _hasChart: -1, updatedAt: -1 as const, createdAt: -1 as const } },
    { $limit: poolLimit },
    { $project: { _chart: 0, _hasChart: 0 } },
  ]);

  return rows;
}

export class MatchmakingService {
  async search(userId: string, filters: MatchFilters = {}): Promise<MatchSearchResult> {
    await connectMongo();
    const { page, limit, skip } = normalizePagination(filters);

    const prefs =
      filters.applyPreferences !== false
        ? await PartnerPreferences.findOne({ userId }).lean()
        : null;

    const selfProfile = await Profile.findOne({ userId }).lean();
    const selfGender = normalizeGender(selfProfile?.gender);
    const targetGender = oppositeGender(selfGender);

    // Without a known binary gender we must not recommend anyone (avoids same-gender leaks).
    if (!targetGender) {
      return {
        ...toPaginatedResult<RankedMatch>([], 0, page, limit),
        self: {
          hasChart: false,
          city: selfProfile?.city ?? null,
        },
      };
    }

    const query: Record<string, unknown> = {
      userId: { $ne: userId },
      status: "ACTIVE",
      visibility: { $ne: "HIDDEN" },
      // Strict opposite-gender discovery only
      gender: targetGender,
      // Profile picture is mandatory for discovery
      "photos.0": { $exists: true },
    };

    const blockedPeerIds = await relationshipService.listBlockedPeerIds(userId);
    if (blockedPeerIds.length) {
      query.userId = { $ne: userId, $nin: blockedPeerIds };
    }

    const city = filters.city;
    if (city && city !== "all") {
      query.city = city;
    }
    // Do not hard-filter by preference city/religion — that hides international / celeb demos.
    // Explicit search filters still apply; age/manglik/minGuna prefs remain as soft post-filters.
    if (filters.religion) {
      query.religion = filters.religion;
    }
    if (filters.profession) query.profession = new RegExp(escapeRegex(filters.profession), "i");
    if (filters.education) query.education = new RegExp(escapeRegex(filters.education), "i");
    if (filters.language) query.languages = filters.language;

    const minHeight =
      filters.minHeightCm ??
      (filters.applyPreferences !== false ? prefs?.heightMinCm : undefined) ??
      undefined;
    const maxHeight =
      filters.maxHeightCm ??
      (filters.applyPreferences !== false ? prefs?.heightMaxCm : undefined) ??
      undefined;
    if (minHeight || maxHeight) {
      query.heightCm = {};
      if (minHeight) (query.heightCm as Record<string, number>).$gte = minHeight;
      if (maxHeight) (query.heightCm as Record<string, number>).$lte = maxHeight;
    }

    const poolSize = filters.poolSize ?? (filters.chartedOnly ? 800 : 400);
    const [selfChart, rawCandidates] = await Promise.all([
      Horoscope.findOne({ userId }).sort({ calculatedAt: -1 }).lean(),
      loadDiscoveryProfiles(query, {
        chartedOnly: Boolean(filters.chartedOnly),
        poolLimit: poolSize,
      }),
    ]);

    // Defensive: never surface same-gender or undisclosed candidates even if data is inconsistent
    const candidates = rawCandidates.filter(
      (profile) => normalizeGender(profile.gender) === targetGender,
    );

    const selfMoon = selfChart ? moonMeta(selfChart) : null;

    // Numerology: compute self Mulank/Bhagyank from profile dateOfBirth
    let selfNumerology: { mulank: NumberId; bhagyank: NumberId } | null = null;
    if (selfProfile?.dateOfBirth) {
      const input = dateToNumerologyInput(new Date(selfProfile.dateOfBirth));
      selfNumerology = {
        mulank: calculateMulank(input.day) as NumberId,
        bhagyank: calculateBhagyank(input.day, input.month, input.year) as NumberId,
      };
    }

    const candidateIds = candidates.map((c) => c.userId);
    const [charts, names, selfSitDoc, sitDocs] = await Promise.all([
      Horoscope.find({ userId: { $in: candidateIds } })
        .sort({ calculatedAt: -1 })
        .lean(),
      resolveUserNames(candidateIds),
      SituationalProfile.findOne({ userId, status: "ACTIVE" }).lean(),
      candidateIds.length
        ? SituationalProfile.find({
            userId: { $in: candidateIds },
            status: "ACTIVE",
            completedAt: { $ne: null },
          })
            .select("userId answers completedAt")
            .lean()
        : Promise.resolve([]),
    ]);
    const chartByUser = new Map<string, (typeof charts)[number]>();
    for (const c of charts) {
      if (!chartByUser.has(c.userId)) chartByUser.set(c.userId, c);
    }
    const selfSitAnswers = (selfSitDoc?.answers || {}) as SituationalAnswers;
    const selfSitComplete = isSituationalComplete(selfSitAnswers);
    const sitByUser = new Map<string, SituationalAnswers>();
    for (const row of sitDocs) {
      sitByUser.set(String(row.userId), (row.answers || {}) as SituationalAnswers);
    }
    const requireSituational =
      filters.requireSituational === true ||
      (filters.applyPreferences !== false &&
        Boolean(
          (prefs as { requireSituationalAlignment?: boolean } | null)?.requireSituationalAlignment,
        ));

    const minAge = filters.minAge ?? prefs?.ageMin ?? undefined;
    const maxAge = filters.maxAge ?? prefs?.ageMax ?? undefined;
    const minGuna = prefs?.minCompatibilityScore ?? undefined;
    const minCompatPct = filters.minCompatibility ?? undefined;
    const manglikFilter =
      filters.manglik && filters.manglik !== "ANY"
        ? filters.manglik
        : prefs?.manglikPreference &&
            prefs.manglikPreference !== "ANY" &&
            prefs.manglikPreference !== "PARTIAL_OK"
          ? (prefs.manglikPreference as "NON_MANGLIK" | "MANGLIK")
          : "ANY";

    let ranked: Omit<RankedMatch, "rank">[] = candidates.map((profile) => {
      const age = ageFromDob(profile.dateOfBirth as Date | null);
      const chart = chartByUser.get(profile.userId);
      let compatibilityScore = 0;
      let mindApprox = 0;
      let totalGuna = 0;
      let maxGuna = 36;
      let reasons: string[] = [];
      let gunaBreakdown: RankedMatch["gunaBreakdown"] = [];

      if (selfMoon && chart && selfChart) {
        const other = moonMeta(chart);
        const blended = scoreMatchBlend({
          moonSignA: selfMoon.moonSign,
          moonSignB: other.moonSign,
          nakshatraA: selfMoon.nakshatra,
          nakshatraB: other.nakshatra,
          manglikA: selfMoon.manglik,
          manglikB: other.manglik,
          planetsA: toPlanetsLite(selfChart),
          planetsB: toPlanetsLite(chart),
        });
        compatibilityScore = blended.compatibilityScore;
        mindApprox = blended.mindApprox;
        totalGuna = blended.totalGuna;
        maxGuna = blended.maxGuna;
        reasons = blended.strengths.slice(0, 3);
        if (mindApprox >= 75) {
          reasons = [`Mind alignment ~${mindApprox}%`, ...reasons].slice(0, 3);
        }
        gunaBreakdown = blended.gunaBreakdown;
      } else {
        reasons = ["Complete both kundlis for Vedic ranking"];
      }

      // Numerology compatibility: computed from birth dates (available on Profile)
      let numerologyScore: number | null = null;
      if (selfNumerology && profile.dateOfBirth) {
        const theirInput = dateToNumerologyInput(new Date(profile.dateOfBirth));
        const theirMulank = calculateMulank(theirInput.day) as NumberId;
        const theirBhagyank = calculateBhagyank(
          theirInput.day,
          theirInput.month,
          theirInput.year,
        ) as NumberId;
        const result = scoreNumerologyCompatibility({
          mulankA: selfNumerology.mulank,
          bhagyankA: selfNumerology.bhagyank,
          mulankB: theirMulank,
          bhagyankB: theirBhagyank,
        });
        numerologyScore = result.score;
        if (result.score >= 70) {
          reasons = [`Numerology sync ~${result.score}%`, ...reasons].slice(0, 3);
        }
      }

      const photo =
        profile.photos?.find((p) => p.isPrimary)?.secureUrl ||
        profile.photos?.[0]?.secureUrl ||
        null;
      const name = displayName(names, profile.userId);
      const tagline = sanitizeHeadline(profile.headline, name);
      const theirSit = sitByUser.get(profile.userId);
      const hasSituationalAlignment = Boolean(theirSit && isSituationalComplete(theirSit));
      let situationalScore: number | null = null;
      if (selfSitComplete && theirSit) {
        const sit = compareSituationalAnswers(selfSitAnswers, theirSit);
        situationalScore = sit?.score ?? null;
        if (situationalScore != null && situationalScore >= 75) {
          reasons = [`Situational fit ~${situationalScore}%`, ...reasons].slice(0, 3);
        }
      }

      return {
        userId: profile.userId,
        name,
        age,
        city: profile.city ?? null,
        profession: profile.profession ?? null,
        education: profile.education ?? null,
        religion: profile.religion ?? null,
        languages: profile.languages || [],
        heightCm: profile.heightCm ?? null,
        community: profile.community ?? null,
        motherTongue: profile.motherTongue ?? null,
        country: profile.country ?? null,
        maritalStatus: profile.maritalStatus ?? null,
        diet: profile.lifestyle?.diet ?? null,
        manglik: chart?.manglikStatus || "UNKNOWN",
        nakshatra: chart ? moonMeta(chart).nakshatra : null,
        compatibilityScore,
        mindApprox,
        totalGuna,
        maxGuna,
        photo,
        reasons,
        about: profile.about ?? null,
        headline: tagline,
        cardSummary: reasons[0] || tagline || profile.about || "Explore this connection",
        gunaBreakdown,
        hasSituationalAlignment,
        situationalScore,
        numerologyScore,
      };
    });

    if (requireSituational) {
      ranked = ranked.filter((m) => m.hasSituationalAlignment);
    }

    if (filters.q) {
      const q = filters.q.toLowerCase();
      ranked = ranked.filter(
        (m) =>
          m.name.toLowerCase().includes(q) ||
          (m.profession || "").toLowerCase().includes(q) ||
          (m.city || "").toLowerCase().includes(q) ||
          (m.education || "").toLowerCase().includes(q),
      );
    }
    if (minAge != null) ranked = ranked.filter((m) => m.age == null || m.age >= minAge);
    if (maxAge != null) ranked = ranked.filter((m) => m.age == null || m.age <= maxAge);
    if (manglikFilter && manglikFilter !== "ANY") {
      ranked = ranked.filter((m) => m.manglik === manglikFilter);
    }
    if (minGuna != null && filters.minCompatibility == null) {
      ranked = ranked.filter((m) => m.totalGuna >= minGuna);
    }
    if (minCompatPct != null) {
      ranked = ranked.filter((m) => m.compatibilityScore >= minCompatPct);
    }

    // Kundli-first ranking: highest Vedic blend, then Guna, then name stability
    ranked.sort((a, b) => {
      if (b.compatibilityScore !== a.compatibilityScore) {
        return b.compatibilityScore - a.compatibilityScore;
      }
      if (b.totalGuna !== a.totalGuna) return b.totalGuna - a.totalGuna;
      return a.name.localeCompare(b.name);
    });
    const pageItems: RankedMatch[] = ranked.slice(skip, skip + limit).map((item, index) => ({
      ...item,
      rank: skip + index + 1,
    }));

    await Promise.all(
      pageItems.map((item) =>
        Match.findOneAndUpdate(
          { userId, candidateUserId: item.userId },
          {
            $set: {
              userId,
              candidateUserId: item.userId,
              rank: item.rank,
              compatibilityScore: item.compatibilityScore,
              numerologyScore: item.numerologyScore ?? null,
              reasons: item.reasons,
              matchStatus: "ACTIVE",
              generatedAt: new Date(),
              deletedAt: null,
              status: "ACTIVE",
            },
          },
          { upsert: true },
        ),
      ),
    );

    return {
      ...toPaginatedResult(pageItems, ranked.length, page, limit),
      self: {
        hasChart: Boolean(selfChart),
        city: selfProfile?.city,
      },
    };
  }

  async getCandidate(viewerUserId: string, candidateUserId: string) {
    await connectMongo();
    const { assertCandidateAccessible } = await import("@/lib/security/profile-access");
    await assertCandidateAccessible(viewerUserId, candidateUserId);
    const [profile, chart, names, match] = await Promise.all([
      Profile.findOne({ userId: candidateUserId, status: "ACTIVE" }).lean(),
      Horoscope.findOne({ userId: candidateUserId }).sort({ calculatedAt: -1 }).lean(),
      resolveUserNames([candidateUserId]),
      Match.findOne({ userId: viewerUserId, candidateUserId }).lean(),
    ]);
    if (!profile) return null;

    await this.recordVisit(viewerUserId, candidateUserId);

    let scored: ReturnType<typeof scoreMatchBlend> | null = null;
    const selfChart = await Horoscope.findOne({ userId: viewerUserId })
      .sort({ calculatedAt: -1 })
      .lean();
    if (selfChart && chart) {
      const a = moonMeta(selfChart);
      const b = moonMeta(chart);
      scored = scoreMatchBlend({
        moonSignA: a.moonSign,
        moonSignB: b.moonSign,
        nakshatraA: a.nakshatra,
        nakshatraB: b.nakshatra,
        manglikA: a.manglik,
        manglikB: b.manglik,
        planetsA: toPlanetsLite(selfChart),
        planetsB: toPlanetsLite(chart),
      });
    }

    const name = displayName(names, candidateUserId);
    const headline = sanitizeHeadline(profile.headline, name);
    const privacy = (profile as { privacy?: Record<string, boolean> }).privacy || {};
    const showAge = privacy.showAge !== false;
    const showMoonSign = privacy.showMoonSign !== false;
    const showLagna = privacy.showLagna !== false;
    const showManglik = privacy.showManglik !== false;
    const showNakshatra = privacy.showNakshatra !== false;
    const acceptInterests = privacy.acceptInterests !== false;

    return {
      userId: candidateUserId,
      name,
      age: showAge ? ageFromDob(profile.dateOfBirth as Date | null) : null,
      city: profile.city,
      state: profile.state ?? null,
      country: profile.country ?? null,
      profession: profile.profession,
      company: profile.company,
      education: profile.education,
      religion: profile.religion,
      community: profile.community ?? null,
      motherTongue: profile.motherTongue ?? null,
      maritalStatus: profile.maritalStatus ?? null,
      languages: profile.languages,
      heightCm: profile.heightCm,
      about: profile.about,
      headline,
      photos: profile.photos,
      isVerified: Boolean(profile.isVerified),
      manglik: showManglik ? chart?.manglikStatus || "UNKNOWN" : null,
      nakshatra: showNakshatra && chart ? moonMeta(chart).nakshatra : null,
      moonSign: showMoonSign ? chart?.moonSign || null : null,
      lagnaSign: showLagna ? chart?.lagnaSign || null : null,
      acceptInterests,
      compatibilityScore: scored?.compatibilityScore ?? match?.compatibilityScore ?? 0,
      mindApprox: scored?.mindApprox ?? 0,
      totalGuna: scored?.totalGuna ?? 0,
      maxGuna: scored?.maxGuna ?? 36,
      gunaBreakdown: scored?.gunaBreakdown ?? [],
      strengths: scored?.strengths ?? [],
      challenges: scored?.challenges ?? [],
      reasons: match?.reasons ?? scored?.strengths?.slice(0, 3) ?? [],
    };
  }

  async like(
    fromUserId: string,
    toUserId: string,
    type: "LIKE" | "SUPER_LIKE" | "INTEREST" = "LIKE",
  ) {
    await connectMongo();
    const { assertCandidateAccessible } = await import("@/lib/security/profile-access");
    await assertCandidateAccessible(fromUserId, toUserId);
    return Like.findOneAndUpdate(
      { fromUserId, toUserId, type },
      { $set: { fromUserId, toUserId, type, deletedAt: null, status: "ACTIVE" } },
      { upsert: true, new: true },
    ).lean();
  }

  async shortlist(userId: string, targetUserId: string, note = "") {
    await connectMongo();
    const { assertCandidateAccessible } = await import("@/lib/security/profile-access");
    await assertCandidateAccessible(userId, targetUserId);
    return Shortlist.findOneAndUpdate(
      { userId, targetUserId },
      { $set: { userId, targetUserId, note, deletedAt: null, status: "ACTIVE" } },
      { upsert: true, new: true },
    ).lean();
  }

  async recordVisit(visitorUserId: string, profileUserId: string) {
    await connectMongo();
    if (visitorUserId === profileUserId) return null;
    return Visitor.findOneAndUpdate(
      { visitorUserId, profileUserId },
      {
        $inc: { visitCount: 1 },
        $set: { lastVisitedAt: new Date(), deletedAt: null, status: "ACTIVE" },
      },
      { upsert: true, new: true },
    ).lean();
  }

  private async enrichPeople(
    userIds: string[],
    viewerId: string,
  ): Promise<
    Map<
      string,
      {
        name: string;
        city: string | null;
        profession: string | null;
        photo: string | null;
        compatibilityScore: number;
      }
    >
  > {
    const [profiles, names, matches] = await Promise.all([
      Profile.find({ userId: { $in: userIds } }).lean(),
      resolveUserNames(userIds),
      Match.find({ userId: viewerId, candidateUserId: { $in: userIds } }).lean(),
    ]);
    const matchBy = new Map(matches.map((m) => [m.candidateUserId, m.compatibilityScore || 0]));
    const map = new Map<
      string,
      {
        name: string;
        city: string | null;
        profession: string | null;
        photo: string | null;
        compatibilityScore: number;
      }
    >();
    for (const p of profiles) {
      map.set(p.userId, {
        name: displayName(names, p.userId),
        city: p.city ?? null,
        profession: p.profession ?? null,
        photo: p.photos?.find((ph) => ph.isPrimary)?.secureUrl || p.photos?.[0]?.secureUrl || null,
        compatibilityScore: matchBy.get(p.userId) || 0,
      });
    }
    return map;
  }

  async listLikes(userId: string) {
    await connectMongo();
    const [allSent, allReceived] = await Promise.all([
      Like.find({ fromUserId: userId, status: "ACTIVE" })
        .sort({ createdAt: -1 })
        .lean(),
      Like.find({ toUserId: userId, status: "ACTIVE" })
        .sort({ createdAt: -1 })
        .lean(),
    ]);
    const visible = await relationshipService.filterVisiblePeerIds(userId, [
      ...allSent.map((item) => item.toUserId),
      ...allReceived.map((item) => item.fromUserId),
    ]);
    const sent = allSent.filter((item) => visible.has(item.toUserId));
    const received = allReceived.filter((item) => visible.has(item.fromUserId));
    const otherIds = [
      ...new Set([...sent.map((l) => l.toUserId), ...received.map((l) => l.fromUserId)]),
    ];
    const people = await this.enrichPeople(otherIds, userId);
    const mutualSet = new Set(
      sent.filter((s) => received.some((r) => r.fromUserId === s.toUserId)).map((s) => s.toUserId),
    );

    return {
      sent: sent.map((l) => ({
        ...l,
        ...(people.get(l.toUserId) || { name: "Member", city: null, profession: null }),
        mutual: mutualSet.has(l.toUserId),
      })),
      received: received.map((l) => ({
        ...l,
        ...(people.get(l.fromUserId) || { name: "Member", city: null, profession: null }),
        mutual: mutualSet.has(l.fromUserId),
      })),
    };
  }

  async listShortlist(userId: string) {
    await connectMongo();
    const items = await Shortlist.find({ userId, status: "ACTIVE" }).sort({ createdAt: -1 }).lean();
    const visible = await relationshipService.filterVisiblePeerIds(
      userId,
      items.map((item) => item.targetUserId),
    );
    const visibleItems = items.filter((item) => visible.has(item.targetUserId));
    const people = await this.enrichPeople(
      visibleItems.map((i) => i.targetUserId),
      userId,
    );
    return visibleItems.map((item) => ({
      ...item,
      ...(people.get(item.targetUserId) || { name: "Member", city: null, profession: null }),
    }));
  }

  async listVisitors(userId: string) {
    await connectMongo();
    const visitors = await Visitor.find({ profileUserId: userId, status: "ACTIVE" })
      .sort({ lastVisitedAt: -1 })
      .lean();
    const visible = await relationshipService.filterVisiblePeerIds(
      userId,
      visitors.map((item) => item.visitorUserId),
    );
    const visibleVisitors = visitors.filter((item) => visible.has(item.visitorUserId));
    const people = await this.enrichPeople(
      visibleVisitors.map((v) => v.visitorUserId),
      userId,
    );
    return visibleVisitors.map((v) => ({
      ...v,
      ...(people.get(v.visitorUserId) || { name: "Member", city: null, profession: null }),
    }));
  }

  /**
   * Kundli-first recommendations: best compatibility first.
   * Partner-preference fit is a small probability boost among similar scores — never hides a clearly better chart.
   */
  async recommend(userId: string): Promise<MatchSearchResult & { hasSelfChart: boolean }> {
    await connectMongo();
    const selfChart = await Horoscope.findOne({ userId }).sort({ calculatedAt: -1 }).lean();
    if (!selfChart) {
      return {
        ...toPaginatedResult<RankedMatch>([], 0, 1, 60),
        self: { hasChart: false, city: null },
        hasSelfChart: false,
      };
    }

    const prefs = await PartnerPreferences.findOne({ userId }).lean();
    // Score a large charted pool, then take the highest-ranked page (not an arbitrary DB slice).
    const result = await this.search(userId, {
      limit: 400,
      page: 1,
      minCompatibility: 0,
      applyPreferences: false,
      chartedOnly: true,
      poolSize: 1000,
      // Honor optional Situational Alignment filter from saved preferences
      requireSituational: Boolean(
        (prefs as { requireSituationalAlignment?: boolean } | null)?.requireSituationalAlignment,
      ),
    });

    // Only suggest people who also have a kundli (scoreable Vedic match)
    const charted = result.data.filter(
      (m) => m.compatibilityScore > 0 && m.totalGuna > 0 && m.nakshatra,
    );

    const withPriority = charted
      .map((m) => {
        const preferenceFit = preferenceFitScore(prefs, {
          age: m.age,
          heightCm: m.heightCm,
          religion: m.religion,
          community: m.community,
          motherTongue: m.motherTongue,
          country: m.country,
          city: m.city,
          education: m.education,
          profession: m.profession,
          maritalStatus: m.maritalStatus,
          diet: m.diet,
          manglik: m.manglik,
          languages: m.languages,
          totalGuna: m.totalGuna,
        });
        return { ...m, preferenceFit };
      })
      .sort(compareRecommendedMatches);

    const eligible =
      prefs && hasPreferenceCriteria(prefs)
        ? withPriority.filter((m) => (m.preferenceFit ?? 50) >= PREFERENCE_FIT_FILTER_MIN)
        : withPriority;

    const selected = selectRecommendedMatches(eligible);
    const top = selected.map((m, index) => {
      const tier = recommendationTier(m.compatibilityScore, m.totalGuna);
      const kundliReason =
        gunaMilanReason(m.totalGuna, m.maxGuna, m.compatibilityScore) ||
        m.reasons?.[0] ||
        `Approx core match ~${m.compatibilityScore}%`;
      const mindReason = m.mindApprox > 0 ? `Mind / temperament ~${m.mindApprox}%` : null;
      const prefReason =
        m.preferenceFit != null && m.preferenceFit >= 70
          ? `Fits your preferences ~${m.preferenceFit}%`
          : null;
      return {
        ...m,
        rank: index + 1,
        recommendationTier: tier,
        preferenceFit: m.preferenceFit,
        reasons: [
          kundliReason,
          ...(mindReason ? [mindReason] : []),
          ...(prefReason ? [prefReason] : []),
          ...(m.reasons || []).filter(
            (r) => r !== kundliReason && r !== mindReason && r !== prefReason,
          ),
        ].slice(0, 3),
        cardSummary: kundliReason,
      };
    });

    return {
      ...toPaginatedResult(top, selected.length, 1, top.length || 80),
      self: { hasChart: true, city: result.self.city },
      hasSelfChart: true,
    };
  }
}

export const matchmakingService = new MatchmakingService();
