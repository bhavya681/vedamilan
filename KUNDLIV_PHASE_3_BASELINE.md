# KUNDLIV Phase 3 — Baseline

**Baseline date:** 23 December 2026  
**Branch:** `main`  
**HEAD:** `7f04c42`  
**Project:** `E:\vedamilan`

## Operating boundary

This baseline was captured before Phase 3 implementation changes. Existing uncommitted work was preserved. No reset, checkout, migration, database cleanup, dependency update or automated source fix was performed.

The working tree already contains Phase 2 Astrology/Jaimini/BNN/navigation/evidence work, the Wisdom visible-label update, and the seven audit documents from the preceding audit. These changes are user work and remain in scope.

## Existing working-tree changes

The pre-existing worktree includes modified files in:

- `src/application/horoscope/*`
- `src/application/horoscope/__tests__/*`
- `src/application/horoscope/astrology-evidence-bundle.ts`
- `src/app/(dashboard)/dashboard/astrology/*`
- `src/app/(dashboard)/dashboard/kundli/*`
- `src/components/layout/*`
- `src/config/*`
- `src/lib/workspace/mode.ts`
- `src/locales/en/navigation.json`
- `src/mastra/tools/veda-tools.ts`
- Wisdom detail/cross-mode UI files
- `AGENTS.md`

Untracked audit and implementation reports were also present. They were read as context and will not be overwritten.

## Baseline quality results

These results were captured immediately before Phase 3 source changes:

| Check | Result |
|---|---|
| Web `npm.cmd test` | Passed: 66 files, 379 tests; live Mongo test skipped because `MONGODB_URI` was not set |
| Web `npm.cmd run typecheck` | Passed |
| Web `npm.cmd run lint` | Passed with `--max-warnings=0` |
| Web `npm.cmd run build` | Passed; warnings for Swiss Ephemeris dynamic filesystem tracing and deprecated middleware convention |
| Mobile `npm.cmd test` | Passed: 6 files, 30 tests |
| Mobile `npm.cmd run typecheck` | Passed |
| Mobile `npm.cmd run lint` | Passed with 3 import-order warnings and 0 errors |
| Mobile `npm.cmd run doctor` | Blocked because `expo-doctor` is not recognized in the environment |

## Current architecture baseline

- Web: Next.js 16.5.3 App Router, React 19, TypeScript, Mongoose/MongoDB, Swiss Ephemeris, Mastra/AI providers, Redis/ioredis, Stripe, Razorpay, Pusher and Cloudinary.
- Mobile: Expo 58, Expo Router, centralized API endpoint modules, SecureStore/token persistence, notification/deep-link helpers and shared loading/error UI primitives.
- Auth: session, role and ownership helpers in `src/lib/auth/session.ts`; CSRF/origin and rate-limit helpers under `src/lib/security`.
- Astrology: `HoroscopeService`, Swiss Ephemeris singleton, persisted horoscope/dasha models and deterministic BNN/Jaimini/Gochar/strength/timing services.
- AI: Mastra agents/tools plus `AiService`; server-bound tool user identity already exists in `ai-tool-context.ts`.
- Matrimony: discovery in `MatchmakingService`, relationship state in `RelationshipService`, profile access gate in `profile-access.ts`, chat in `ChatService`, Pusher private-channel authorization.
- Billing: Stripe/Razorpay routes and `BillingService`, subscription/payment models and entitlement checks.

## Confirmed Phase 3 risks

### P0-01 — Ephemeris state

`src/lib/services/swiss-ephemeris.ts` calls native `set_sid_mode()` on a process-wide cached module. Most high-level services pass an explicit ayanamsha, but the wrapper does not currently scope/restore configuration around dependent native operations. The implementation must preserve synchronous public interfaces while ensuring each calculation operation configures the requested mode for the complete native call and restores prior state.

### P0-02 — AI evidence coverage

`src/application/horoscope/astrology-evidence-bundle.ts` exists and is consumed by `get-advanced-astrology`. `AiService` also builds a separate `AstrologyEvidenceTrace` for chat responses. `insightsBundle`, `marriageGuruBundle` and consultation’s virtual astrologer path require coverage verification. The contract has calculation metadata and supporting/contradictory text, but lacks a universal evidence identifier/provenance/validation layer.

### P0-03 — API authorization

Sensitive routes generally call `requireSession`, and key services enforce ownership. A complete route-level matrix and automated source/behavior guard were not present. The audit will add a documented matrix and reusable tests, then fix confirmed defects without changing public contracts.

### P0-04 — Matrimony privacy lifecycle

Discovery search excludes active blocked peers and hidden profiles. Candidate detail/like/shortlist use `assertCandidateAccessible`. However, list surfaces such as likes, shortlists and visitors enrich records without consistently filtering block state; existing chats check participant membership but do not re-check current connection/block state on every message/list operation. These are confirmed lifecycle gaps to address.

### P0-05 — Payment integrity

Razorpay signature checks, server-authoritative plan binding and Stripe signature verification exist. Provider sandbox verification, replay/duplicate event behavior, refunds, out-of-order events and reconciliation were not externally verified. Safe local tests and a report will classify the remaining status.

### P0-06 — Release verification

Local web build succeeds. EAS configuration exists but no EAS build or physical-device test was run. Expo Doctor is unavailable. No production API, push, live billing or native background behavior is claimed as verified.

## Unverified assumptions

- Node.js request handlers and native Swiss Ephemeris calls remain synchronous in the deployed runtime; worker-thread behavior was not verified.
- Redis is configured correctly in production; only source fallback/fail-closed logic was inspected.
- Every AI route uses the same provider/runtime settings in production.
- Mongoose indexes are applied and monitored in the deployed database.
- Notification delivery, Pusher delivery, Cloudinary storage and payment webhooks work with production credentials.
- Web/mobile response fixtures are fully compatible for every endpoint.

## Implementation boundaries

Phase 3 will:

1. Add scoped ephemeris configuration and deterministic concurrency regression tests.
2. Extend and centralize astrology evidence preparation/validation, then add it to relevant AI response envelopes and tool output without removing existing fields.
3. Add an API authorization inventory/matrix and reusable route-guard tests; fix only confirmed sensitive-access gaps.
4. Enforce block/connection privacy consistently across Matrimony list, profile, chat and realtime paths.
5. Add safe local payment integrity tests and release assessment documentation; do not perform live payments or claim device/production verification.
6. Run quality gates after changes and report any blocker separately from regressions.

Phase 3 will not add new product modules, change astrology conventions, remove legacy routes, expose secrets, or perform destructive data operations.

