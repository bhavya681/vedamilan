# KUNDLIV Phase 3 — Independent Verification Report

**Audit date:** 23 December 2026  
**Project:** `E:\vedamilan`  
**Audit mode:** Read-only source, test and configuration review  
**Auditor conclusion:** Phase 3 is **partially verified**, not fully complete for the stated acceptance criteria.

## 1. Executive assessment

The reported Phase 3 implementation exists and several important controls are real:

- Swiss Ephemeris sidereal operations are scoped and restored through `withAyanamsha`.
- AI tools bind identity through `AsyncLocalStorage` rather than trusting model-supplied user IDs.
- A shared evidence bundle exists and is returned by several AI/report services.
- Most API routes require a session and user-owned service methods use the session identity.
- Discovery, candidate access, relationship journey, chat and Pusher paths contain meaningful block/connection checks.
- Payment signature and server-side catalog checks exist.
- Local web and mobile regression results match the Phase 3 reports.

However, the original Phase 3 acceptance criteria are stricter than the added source-surface tests and local unit tests. The following are unresolved:

1. `AiService.chat` and `AiService.uiChat` prepare `evidenceBundle` but do not place that bundle in the model prompt. They instruct the model to call tools instead. This is tool-dependent grounding, not universal pre-bound evidence.
2. The API authorization test checks for guard-like strings, not actual unauthenticated, wrong-user, wrong-role and invalid-resource behavior. No route-level HTTP authorization matrix was executed.
3. Matrimony notifications are returned by recipient only and are not filtered or archived after a block. Chat media upload checks authentication and file type but does not require an active authorized conversation before issuing a Cloudinary URL.
4. Relationship/matchmaking enrichment can return profile fields without checking current profile status or visibility on several historical list surfaces.
5. Payment activation marks a payment successful before subscription reconciliation. If the subscription write fails afterward, a replay sees `SUCCEEDED` and can return no active subscription. Refunds, disputes, expiry, cancellation and reconciliation workers are not implemented or verified.
6. Swiss isolation has no exception-path test and the “parallel” test executes synchronous calculations through Promise microtasks; it does not create true overlapping native execution.

The appropriate release status is **web staging-ready locally, production release conditional**. Phase 4 should first close the unresolved P0 trust/privacy/payment test and behavior gaps rather than add product scope.

## 2. Report claims versus actual implementation

| Report claim | Independent result | Classification |
|---|---|---|
| Swiss operations are isolated | `getAyanamsa`, `calculateBody`, `calculatePlanets` and `calculateHouses` use `withAyanamsha`; synchronous native calls are scoped/restored | PARTIALLY VERIFIED |
| Universal evidence reaches AI consumers | Bundle is prepared/returned in several paths; chat/UI prompts do not include the prepared bundle | PARTIALLY VERIFIED |
| API authorization coverage exists | 80 route files are inventoried and a static guard test passes; behavior-level tests are absent | PARTIALLY VERIFIED |
| Matrimony privacy is consistent across affected surfaces | Core discovery/chat gates are improved; notifications, media upload and enrichment have gaps | PARTIALLY VERIFIED |
| Payment replay-safe activation | Payment status claim is atomic and provider IDs are unique; entitlement failure recovery and provider event taxonomy are incomplete | PARTIALLY VERIFIED |
| Release readiness | Local web/mobile checks pass; production, device, EAS and provider checks remain unavailable | PARTIALLY VERIFIED / BLOCKED BY ENVIRONMENT |

## 3. Swiss Ephemeris verification

### Source evidence

`src/lib/services/swiss-ephemeris.ts` contains a cached native module and mutable service property `ayanamsha`. The following sidereal-dependent entry points call `withAyanamsha`:

- `getAyanamsa` — approximately line 174;
- `calculateBody` — approximately line 209;
- `calculatePlanets` — approximately line 234;
- `calculateHouses` — approximately line 256.

`withAyanamsha` stores the previous mode, applies the requested mode, executes the complete synchronous callback and restores the previous mode in `finally`. This preserves the existing Lahiri default and the public synchronous API. No calculation convention change was observed in the reviewed diff.

`julDay`, rise/set and eclipse-search methods do not use sidereal mode. That is acceptable only because their current native operations are not sidereal-coordinate calculations; this distinction is not enforced by a type or lock boundary.

### Test evidence

`src/application/horoscope/__tests__/swiss-ephemeris-isolation.test.ts`:

- computes Lahiri and Raman sequential references;
- invokes eight alternating calculations through Promise microtasks;
- compares each result with its corresponding sequential reference;
- checks restoration after a successful Raman-scoped `getAyanamsa` call.

### Gaps

- The calculations are synchronous. `Promise.all` does not create simultaneous native execution; each callback runs to completion on the Node.js event loop before the next microtask. This demonstrates deterministic sequencing, not worker-thread or multi-process safety.
- There is no test that forces an exception inside the scoped operation and then verifies restoration.
- There are no direct isolation assertions for `calculateBody` and `calculateHouses`.
- The required different-date, different-location and invalid-configuration fixtures are not all present in the new isolation test.
- `setAyanamsha` remains a public persistent mutator. The source documents this compatibility behavior, but worker/thread/process assumptions are not tested.
- If the native module were ever called concurrently from worker threads or multiple process contexts, this wrapper-level guarantee would not prove isolation.

### Classification

| Requirement | Classification | User impact / next action |
|---|---|---|
| No cross-request ayanamsha contamination in the current synchronous runtime | PARTIALLY VERIFIED | Strong source evidence, but add exception and entry-point tests and document the deployment single-thread assumption. |
| Sequential and concurrent results agree | PARTIALLY VERIFIED | Current test agrees for synchronous Promise sequencing; add worker/process or explicit serialized concurrency evidence if deployment can use it. |
| Restoration after success | VERIFIED | `finally` plus successful restoration assertion. |
| Restoration after exception | PARTIALLY VERIFIED | `finally` is structurally correct, but no behavioral exception fixture exists. |
| Existing chart regressions pass | VERIFIED | Full web suite passed; this does not prove every numerical convention against an external reference chart. |
| No silent convention change | PARTIALLY VERIFIED | Reviewed source preserves Lahiri/default, sidereal flags and house behavior; no complete numerical compatibility fixture was added for all entry points. |

## 4. Universal AI evidence verification

### Actual execution path

`/api/ai/chat` authenticates with `requireSession`, then calls `aiService.chat` or `aiService.uiChat` using `session.user.id`. Both services call `prepareUniversalEvidence`, which loads the user’s stored horoscope, dasha and birth details and optionally computes BNN, Jaimini and Gochar. The response includes `evidenceBundle`.

`getAdvancedAstrologyTool` independently calls `prepareAstrologyEvidence` under `requireSessionToolUserId` and returns BNN, Jaimini, Gochar and the shared evidence bundle.

`VirtualAstrologerService.chat` calls the preparation service and includes `formatAstrologyEvidenceForPrompt(evidenceBundle)` in its model prompt.

Insights and Marriage Guru return deterministic summaries plus an evidence bundle. The Prashna interpretation route constructs a separate deterministic Prashna prompt and calls `aiService.chat`; it does not return or inject the shared evidence bundle as a Prashna evidence contract.

### Identity and prompt controls

`src/application/ai/ai-tool-context.ts` uses `AsyncLocalStorage`. `requireSessionToolUserId` ignores requested tool user IDs and requires the server-bound session context. Candidate IDs are checked with `assertCandidateAccessible` before being allowlisted. These are meaningful controls.

Agent instructions say not to invent chart facts and to name systems and limitations. These are model instructions, not deterministic enforcement.

### Evidence contract strengths

`astrology-evidence-bundle.ts` provides:

- deterministic `evidenceId` hashing;
- stored horoscope/dasha/birth-details IDs;
- timezone and calculation timestamp;
- Swiss Ephemeris, zodiac, ayanamsha, house convention and engine metadata when available;
- chart placements, dasha context, Gochar factors, supporting/contradictory factors;
- confidence, missing information and limitations;
- item IDs and basic validation.

### Evidence contract gaps

- `prepareUniversalEvidence` is called in `chat` and `uiChat`, but the resulting bundle is not inserted into either prompt array. The model is told to call relevant tools, so the actual answer depends on tool selection and model compliance.
- `uiChat` has no guarantee that its generated text or OpenUI blocks cite the returned evidence bundle. Parsing OpenUI syntax is not evidence validation.
- The contract stores IDs and timezone, but not a complete birth-data provenance snapshot such as birth date, latitude, longitude and place in the bundle itself.
- The bundle does not universally include relevant divisional-chart evidence, house-lord reasoning or full chart calculation inputs. Some deterministic tools expose richer data separately.
- `Marriage Intelligence` is a deterministic API/service path; no shared evidence bundle is attached to that route’s response based on the reviewed source.
- There is no distinct Predictions API consumer proven to use the shared bundle; the available coverage appears to be through Insights/AI chat rather than a separately traced prediction response.
- Prashna has a strong separate prompt prohibition against natal-tool use, but does not use the universal evidence contract for its question-chart response.
- `prepareUniversalEvidence` catches preparation errors and returns `null`. The model prompt does not receive a structured “evidence unavailable” block in `chat`/`uiChat`; it only receives generic tool instructions.
- No test invokes every AI consumer with isolated users, contradictory evidence, missing birth data, prompt injection, spoofed tool IDs, provider failure and fallback behavior.

### Classification

| Requirement | Classification | User impact / next action |
|---|---|---|
| AI Guru uses authenticated deterministic evidence | PARTIALLY VERIFIED | Tool identity is server-bound, but prebuilt evidence is not injected into chat prompts; bind the bundle or enforce a deterministic tool call before model text. |
| Advanced astrology returns traceable BNN/Jaimini evidence | VERIFIED locally | Source and bundle tests pass; add consumer-level invocation tests. |
| Virtual astrologer receives bounded evidence in prompt | VERIFIED at source level | Provider behavior and response grounding remain unverified. |
| Marriage Guru receives marriage evidence | PARTIALLY VERIFIED | Bundle is prepared for the response, but this path is a deterministic summary rather than a model prompt test. |
| Marriage Intelligence and Predictions have the appropriate shared contract | NOT VERIFIED | Trace and contract tests are missing for these distinct experiences. |
| Prashna uses question-chart-only facts | PARTIALLY VERIFIED | Dedicated prompt is strong; universal response evidence and adversarial model behavior are not tested. |
| Evidence identity/provenance/limitations are present | PARTIALLY VERIFIED | Bundle fields and tests exist, but birth provenance is incomplete and not universal across responses. |
| Model cannot invent or override facts | PARTIALLY VERIFIED | Tool identity is protected and instructions are explicit; no behavioral/adversarial provider test proves compliance. |
| Prompt injection cannot override identity or tools | NOT VERIFIED | No prompt-injection regression fixture was found. |
| Structured AI output is evidence-validated | PARTIALLY VERIFIED | OpenUI syntax is parsed; evidence citations/facts are not validated against the bundle. |

## 5. API authorization verification

### Inventory

The source contains 80 `src/app/api/**/route.ts` files. The explicit public/signature exceptions in the matrix are:

- Better Auth protocol and session utility routes;
- `/api/ai/guide`;
- `/api/contact`;
- `/api/health` and `/api/ready`;
- Stripe webhook;
- celebrity image lookup.

The remaining routes generally call `requireSession` and pass `session.user.id` to services. The AI tools use `requireSessionToolUserId`. Billing verification uses session ownership plus provider signature. Chat service methods re-check participant and current relationship state.

### Test limitations

`api-authorization-surface.test.ts` recursively scans routes and requires a matching guard string. It passes, but it does not call route handlers. It can therefore establish only a source-surface invariant, not behavior-level authorization.

The second test rejects one narrow source pattern, `userId: body|payload|input`, but it is not a general taint or ownership analysis. Parsed request IDs can still require service-level review.

No route-level tests were found covering the complete matrix of unauthenticated, valid owner, non-owner, wrong role, admin and malformed resource cases. `requireAdmin` and `requireRole` exist in `src/lib/auth/session.ts`, but no API route under `src/app/api` was found using them. The current API inventory also does not contain a distinct `/api/admin/**` family; therefore the report’s generic admin matrix is not an executed route inventory.

### Classification

| Requirement | Classification | User impact / next action |
|---|---|---|
| Actual route inventory | VERIFIED | 80 route files independently enumerated. |
| Non-public routes have a recognizable guard | VERIFIED as source-surface check | Keep the test, but add handler/service behavior tests. |
| Unauthenticated requests are rejected | PARTIALLY VERIFIED | Source guards are present; no HTTP integration matrix was run. |
| Owner/non-owner isolation | PARTIALLY VERIFIED | Many routes pass session IDs and services scope queries; no complete cross-user fixtures. |
| Wrong-role/admin behavior | NOT VERIFIED | Role helpers exist, but no API route-level role matrix or admin API coverage was demonstrated. |
| Invalid resource IDs and non-disclosing errors | PARTIALLY VERIFIED | Several routes validate IDs or return not-found; no complete endpoint matrix. |
| AI identity spoofing | VERIFIED at source level | `AsyncLocalStorage` binding and tool tests exist; no adversarial endpoint test. |
| Complete sensitive-route automated coverage | FAILED against the brief | The available test is a static guard scan, not the required behavior-level coverage. |

## 6. Matrimony privacy verification

### Verified protections

- Search excludes active blocked peers and hidden profiles.
- Recommendations use the matchmaking discovery path and blocked-peer filtering.
- Candidate details use `assertCandidateAccessible`, which rejects bilateral blocks and non-connected hidden profiles.
- Likes, shortlist, visitors and interests now filter active blocked-peer IDs before enrichment.
- Chat list filters by current `canMessage`.
- Chat creation, message listing, sending, read and typing operations call current participant/connection/block checks.
- Pusher checks active chat membership and `canMessage` before authorization.
- Relationship journey requires an active connection and archives shared journey artifacts when a connection is removed.
- Block transitions withdraw pending requests, remove active connections and archive the shared journey.

### Confirmed gaps

1. **Notifications:** `NotificationService.list` and `unreadCount` filter only by recipient, active status and deletion. Block/unblock does not archive or suppress prior connection/journey notifications. A notification can continue to reveal a blocked member’s name, relationship event or deep-link target after the block.
2. **Media upload:** `/api/chats/media` requires a session, rate limit and valid file, but has no `chatId`, participant or `canMessage` check. It issues a Cloudinary URL to any authenticated user. Sending the URL through a chat is later gated, but upload itself is not tied to an authorized conversation.
3. **Historical list enrichment:** `RelationshipService.enrichMembers` and `MatchmakingService.enrichPeople` query profiles without consistently requiring `status: "ACTIVE"` or applying visibility rules. Blocked IDs are filtered in several lists, but hidden/deactivated profiles can still be represented in likes, shortlist, visitor, interest or connection responses where a historical relationship row remains.
4. **Connection hub:** `listConnectionsHub` filters active connection rows but does not independently call `listBlockedPeerIds`; it relies on block transitions having already changed the connection status. This is weaker than a current-state privacy gate and is not covered by an integration test.
5. **Notification/realtime tests:** no isolated multi-user tests cover block-after-notification, block during pagination, media upload authorization, notification deep links or stale realtime events.
6. **Reporting/deactivation:** the audit brief requires report and deactivation/restricted-profile behavior to be discovered and verified. No complete end-to-end policy test was found for those states.

### Classification

| Requirement | Classification | User impact / next action |
|---|---|---|
| Search/recommendations block filtering | VERIFIED at source level | Add multi-user integration tests. |
| Hidden/private candidate detail | VERIFIED at source level | Existing `assertCandidateAccessible` behavior is meaningful. |
| Likes/shortlist/visitors/interests block filtering | PARTIALLY VERIFIED | Block filtering exists; enrichment still needs status/visibility policy and fixtures. |
| Connections and relationship transitions | PARTIALLY VERIFIED | Block transition updates rows; hub lacks independent current-state filtering. |
| Chat access after block/disconnect | VERIFIED at source level | Tests are narrow; add block/disconnect integration cases. |
| Shared media privacy | PARTIALLY VERIFIED | Message send is gated, but upload URL issuance is not conversation-authorized. |
| Notifications after block | FAILED against the stated privacy criterion | Existing notifications are not filtered/archived; add a policy for historical notifications and deep links. |
| Pusher/realtime authorization | VERIFIED at source level | No live Pusher or stale-event test. |
| Deactivated/restricted profile behavior | NOT VERIFIED | Complete state policy and tests are missing. |
| Consistency across web/mobile | NOT VERIFIED | No API contract/E2E privacy run across both clients. |

## 7. Payment verification

### Source-level protections

- Stripe raw-body signature construction is used in `handleStripeWebhook`.
- Razorpay HMAC is calculated with `orderId|paymentId` and compared with `timingSafeEqual`.
- Razorpay order ownership, server-stored plan binding and catalog amount are checked before activation.
- Stripe requires `payment_status === "paid"`, checks metadata/payment ownership and compares the event amount to the active catalog.
- `Payment.providerPaymentId` is unique.
- `activatePaid` conditionally changes a non-success payment to `SUCCEEDED`, so duplicate calls normally lose the claim and do not create another success notification.

### Gaps and failure modes

- The only payment-specific test asserts `planCodeFromPaymentRaw`; it does not test webhook signatures, duplicate deliveries, races, amount tampering or entitlements.
- Stripe event IDs are stored in raw payload but are not a unique event ledger. Idempotency is based on payment status/provider payment ID, not event identity.
- `activatePaid` marks the payment `SUCCEEDED` before the subscription upsert. If subscription upsert fails, a later replay sees a successful payment and returns an active/trialing subscription lookup that may be `null`; there is no repair/reconciliation path in this service.
- Only `checkout.session.completed` is handled. Refunds, disputes, failed payment events, subscription cancellation and expiration reconciliation are absent from the reviewed billing service.
- Out-of-order behavior is only partially protected for the one handled checkout event. There is no event-state machine or provider-event reconciliation job.
- No sandbox credentials, provider dashboard evidence, webhook replay, refund or production test was available.

### Classification

| Requirement | Classification | User impact / next action |
|---|---|---|
| Stripe signature verification | VERIFIED at source level | Add signed-fixture route/service tests. |
| Razorpay signature verification | VERIFIED at source level | Add valid/invalid signature tests with isolated payment fixtures. |
| Server-side plan/amount ownership | VERIFIED at source level | Add mutation and wrong-user integration tests. |
| Duplicate delivery idempotency | PARTIALLY VERIFIED | Payment claim is atomic; no provider replay test or event ledger. |
| Concurrent activation | PARTIALLY VERIFIED | Conditional update is strong; subscription/payment failure race is untested. |
| Out-of-order events | NOT VERIFIED | Only one Stripe event type is handled. |
| Failed/refunded/disputed payments | FAILED / NOT IMPLEMENTED in reviewed path | Add explicit lifecycle handling before paid production launch. |
| Entitlement reconciliation | FAILED against the acceptance requirement | Add repair/reconciliation logic and test payment-success/subscription-failure recovery. |
| Sandbox/production verification | BLOCKED BY ENVIRONMENT | Requires provider credentials, webhook endpoints and controlled test accounts. |

## 8. Production and release readiness

### Independently run checks

| Check | Actual result |
|---|---|
| Web `npm.cmd test` | Passed: 69 files, 385 tests. Live Mongo test skipped because `MONGODB_URI` is absent. |
| Web `npm.cmd run typecheck` | Passed. |
| Web `npm.cmd run lint` | Passed with `--max-warnings=0`. |
| Web `npm.cmd run build` | Passed. |
| Mobile `npm.cmd test` | Passed: 6 files, 30 tests. |
| Mobile `npm.cmd run typecheck` | Passed. |
| Mobile `npm.cmd run lint` | Exit 0 with 3 existing import-order warnings in two test files. |
| Mobile `npm.cmd run doctor` | Failed to run: `expo-doctor` is not recognized in the environment. |

### Configuration review

`E:\vedamilanmobileapp\app.json` declares Expo Router, SecureStore, notifications, camera/photo/audio permissions and Android notification permission. `eas.json` contains development, preview and production profiles and an EAS project ID. These are configuration facts, not proof of a successful native build or device behavior.

The web build reports:

- deprecated Next.js `middleware` convention; and
- dynamic Swiss Ephemeris filesystem tracing from `path.resolve(process.cwd(), configured)`.

The tracing warning may cause broad deployment inclusion and requires target-host verification that `sweph.node` and the `ephe` data are available in the deployed runtime. A local Next.js build does not prove Vercel runtime compatibility.

No physical Android/iOS device, EAS build, signed APK, push-delivery test, deep-link test, production API account, live database, Redis, Pusher, Cloudinary or payment provider sandbox was available.

### Classification

| Requirement | Classification | User impact / next action |
|---|---|---|
| Web local build | VERIFIED | Staging compilation is reproducible locally. |
| Swiss native packaging/Vercel runtime | PARTIALLY VERIFIED | Resolve or explicitly scope tracing and verify native binary/data in the target deployment. |
| EAS configuration | VERIFIED at config level | Run an actual EAS preview/production build. |
| Android/iOS native capability behavior | BLOCKED BY ENVIRONMENT | Requires device/build artifacts. |
| Notifications/deep links | PARTIALLY VERIFIED at source/config level | Run device smoke tests and validate production payload targets. |
| Production integrations | BLOCKED BY ENVIRONMENT | Requires authorized staging/production credentials and test data. |
| Release readiness | PARTIALLY VERIFIED | Suitable for controlled staging, not proven production-ready. |

## 9. Regression results versus Phase 3 reports

The reported local results were reproduced. There was no observed regression in the available automated suites.

The only environmental difference is that the mobile lint command was run again and still exits successfully with three warnings; it is not a zero-warning lint run. Expo Doctor still cannot execute because the binary is unavailable. The web Mongo connectivity test remains skipped because no `MONGODB_URI` is present.

The successful unit/build gates do not cover provider behavior, HTTP authorization permutations, multi-user privacy transitions, model compliance, or native device behavior.

## 10. Critical unresolved issues

Priority order:

1. Pass the prepared evidence bundle into `AiService.chat` and `uiChat` model context, or make deterministic tool execution mandatory before allowing chart claims.
2. Add behavior-level authorization integration fixtures for all sensitive API families, including wrong user, wrong role, malformed ID and non-disclosing errors. Clarify whether admin APIs are intentionally absent or missing from the inventory.
3. Define and enforce notification privacy after block/disconnect, including stale deep links and unread counts.
4. Require an authorized chat/connection context for media upload, not only message send.
5. Apply profile status/visibility policy to all historical relationship enrichment surfaces.
6. Add payment lifecycle reconciliation, refund/dispute/cancellation/expiry handling and failure recovery after payment claim before production billing.
7. Add Swiss exception-path and all-entry-point fixtures; document the actual deployment concurrency model.
8. Add adversarial AI tests for prompt injection, tool identity spoofing, missing/contradictory evidence and provider fallback.

## 11. Phase 4 readiness recommendation

**Recommendation: do not advance to feature expansion as if Phase 3 were complete.** Phase 4 should be a closure sprint for the unresolved P0 items above.

The project can proceed to a controlled staging environment because the web build, TypeScript, lint and automated regression suites pass. It should not be labeled production-ready until:

- evidence is actually model-bound across all relevant AI paths;
- authorization and privacy integration tests exist;
- notification/media/privacy lifecycle gaps are resolved;
- payment reconciliation and lifecycle handling are implemented or explicitly accepted as out of scope with operational controls;
- EAS/device/provider/deployment smoke tests produce evidence.

No application source, configuration, database, dependency or existing report was modified during this audit. This report is the only new deliverable created by the audit.
