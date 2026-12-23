# KUNDLIV Phase 3.1 — Critical Gap Remediation Report

Date: 2026-12-23  
Scope: `E:\vedamilan`  
Status: remediation completed for verified source-level gaps; external release gates remain explicit.

## Executive result

Phase 3.1 corrected the highest-confidence gaps found in the Phase 3 implementation:

- deterministic astrology evidence is now assembled into the actual model prompt for AI Guru, UI Guru and Virtual Astrologer;
- missing evidence is an explicit bounded limitation block, not an invitation to infer chart facts;
- matrimony relationship lists and notification reads now apply current block, profile status and hidden-profile rules consistently;
- chat media authorization occurs before upload and requires an active participant conversation;
- Swiss Ephemeris rejects unsupported ayanamsha configuration and restores the previous native mode after calculation failures;
- successful-payment replays can repair a missing subscription entitlement while preserving an existing active period;
- route behavior tests now cover unauthenticated access, authenticated identity scoping and pre-upload chat authorization.

No new astrology convention, payment provider, database schema or product workflow was invented.

## Files changed for Phase 3.1

- `src/application/ai/ai.service.ts`
- `src/application/consultation/virtual-astrologer.service.ts`
- `src/application/horoscope/astrology-evidence-bundle.ts`
- `src/lib/services/swiss-ephemeris.ts`
- `src/application/horoscope/__tests__/astrology-evidence-bundle.test.ts`
- `src/application/horoscope/__tests__/swiss-ephemeris-isolation.test.ts`
- `src/application/relationship/relationship.service.ts`
- `src/application/matchmaking/matchmaking.service.ts`
- `src/application/notifications/notification.service.ts`
- `src/app/api/chats/media/route.ts`
- `src/application/billing/billing.service.ts`
- `src/lib/security/__tests__/api-authorization-behavior.test.ts`
- `src/application/matchmaking/__tests__/privacy-behavior.test.ts`
- `src/application/billing/__tests__/payment-reconciliation.test.ts`
- `src/application/ai/__tests__/ai.disclaimer.test.ts`

## Acceptance classification

| Requirement | Status | Evidence / remaining gap |
|---|---|---|
| Evidence reaches actual AI model input | VERIFIED | `buildAstrologyModelPrompt` is used immediately before `generate`; test inspects the assembled prompt. |
| Missing/contradictory evidence is preserved and bounded | VERIFIED | Trusted context includes missing, supporting, contradictory and limitation sections with bounded items. |
| AI identity and prompt injection boundary | PARTIALLY VERIFIED | Server-bound tool context and labelled trusted block are covered; provider-model behavior still needs staging evaluation. |
| Matrimony block/privacy across alternate lists | VERIFIED LOCALLY | Shared visible-peer filtering covers interests, connection hub, likes, shortlist and visitors; notification filters cover old and new blocked-peer notifications. Mongo multi-user integration remains required. |
| Chat media access | VERIFIED LOCALLY | Route requires `chatId` and calls `assertParticipant` before reading/uploading bytes. |
| API authorization behavior | PARTIALLY VERIFIED | Handler tests cover auth and identity scoping; complete role/resource matrix still needs deployed HTTP tests with fixtures. |
| Swiss exception restoration | VERIFIED LOCALLY | Body and house failure tests restore the previous mode; invalid mode is rejected. |
| Swiss concurrent worker isolation | NOT VERIFIED | Native calls are synchronous in this process; no worker-thread deployment test was available. |
| Payment duplicate and entitlement repair | VERIFIED LOCALLY | Replay with missing subscription repairs entitlement; active period is preserved. |
| Refund/dispute/expiry/renewal lifecycle | NOT VERIFIED | Existing product has no complete provider reconciliation workflow exercised here. |
| Production web build | BLOCKED BY ENVIRONMENT | Windows access denied on `.next\trace`, `.next\trace-build` and `.next\lock`; no source compilation error was emitted. |
| Physical Android/background behavior | NOT VERIFIED | No physical device or EAS credentialed build was available in this environment. |

## Test results

- Web tests: **72 files / 396 tests passed**.
- Web TypeScript: **passed with `npx tsc --noEmit --incremental false`**.
- Normal `npm.cmd run typecheck`: blocked by `EPERM` writing the existing `tsconfig.tsbuildinfo`; no TypeScript diagnostics were reported.
- ESLint: **passed with zero warnings**.
- Focused Phase 3.1 tests: passed, including AI prompt, authorization behavior, privacy, payment reconciliation and Swiss exception tests.
- Web production build: **blocked** by Windows `.next` file/lock access.
- Existing mobile baseline: 6 files / 30 tests passed; typecheck passed; lint exited 0 with 3 existing import-order warnings; Expo Doctor was unavailable (`expo-doctor` not recognized).
- Mongo live test: skipped because `MONGODB_URI` is not configured.

## External release blockers

1. Stop the process holding `.next\trace` and `.next\lock`, then rerun `npm.cmd run build`. Do not delete `.next` while another process may be using it.
2. Run deployed HTTP authorization and privacy tests against isolated Mongo fixtures.
3. Run Stripe/Razorpay sandbox lifecycle tests, including duplicate, out-of-order, refund, dispute, expiry and cancellation events.
4. Verify push/realtime redaction after a block using staging accounts.
5. Build and test the mobile app on a physical Android device, especially background GPS/location service and notification deep links.

## Preservation statement

Pre-existing Phase 2/3 astrology, navigation and UI worktree changes were preserved and are not re-attributed to this remediation.
