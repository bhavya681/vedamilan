# KUNDLIV Phase 3 — API Authorization Matrix

## Scope and policy

The API surface contains 80 route handlers. The default policy is authenticated access, with ownership and role checks at the route/service boundary. Public or signature-authenticated exceptions are explicitly allowlisted rather than inferred from route names.

## Public or signature-protected routes

| Route family | Expected access |
|---|---|
| `/api/auth/[...all]` | Better Auth public/authenticated protocol handler |
| `/api/auth/me` | Session lookup; returns only the current session |
| `/api/auth/clear-session` | Session cleanup for the current request |
| `/api/ai/guide` | Public guide/catalog content |
| `/api/contact` | Public contact submission with validation/rate limits |
| `/api/health`, `/api/ready` | Operational probes |
| `/api/billing/webhooks/stripe` | Stripe signature is mandatory; no user session is expected |
| `/api/astrology/celebrities/image` | Public celebrity image lookup policy |

All other route handlers are expected to contain a session, role, ownership or provider-signature guard. The new `api-authorization-surface.test.ts` scans every `src/app/api/**/route.ts`, applies the explicit allowlist above and fails when a non-public route has no recognizable authorization boundary.

## Functional matrix

| Area | No session | Owner/current user | Other user | Wrong role/admin | Malformed or forged identity |
|---|---|---|---|---|---|
| Profile, birth details, preferences, settings | 401 | Read/write own records | 403 / no access | 403 unless explicitly admin | Ignore client identity; use session ID |
| Horoscope, dasha, charts, AI, Prashna | 401 | Own chart/evidence | 403 / no access | 403 unless route explicitly supports admin | Tool context binds user ID server-side |
| Photos, blocks, interests, likes, shortlist, visitors | 401 | Own relationship actions | Filter/deny by privacy state | 403 | Target IDs are validated and relationship-gated |
| Connections | 401 | Own requests and state | 403 or filtered | 403 | Request ownership is checked by service |
| Chat and Pusher auth | 401 | Participant + current connection | 403 when not participant, blocked or disconnected | 403 | Participant IDs are derived from chat/session, not trusted body identity |
| Consultation and wisdom | 401 | Own session/history | 403 | 403 | Session user is authoritative |
| Billing checkout/invoices/subscription | 401 | Own checkout/payment history | 403 | Admin routes require admin guard | Plan/amount come from server catalog/payment row |
| Razorpay verification | 401 | Own pending order + valid HMAC | 403 | N/A | Signature, order ownership and server amount are checked |
| Stripe webhook | Signature failure rejected | N/A | N/A | N/A | Raw-body signature verification required |
| Admin analytics/reports/users/payments | 401 | N/A | N/A | Admin/role guard | Client role/user IDs do not grant access |

## Service-level privacy protections

- `RelationshipService` now exposes `canMessage` / `assertCanMessage` and filters blocked peers from interests.
- `MatchmakingService` filters blocked peers from likes, shortlist and visitors in addition to existing discovery/candidate gates.
- `ChatService` checks current participant, connection and block state when listing, creating, reading, sending and typing.
- Pusher private-channel authorization repeats the current message-access check.
- AI tools continue to use server-bound tool context rather than accepting a caller-supplied user ID.

## Status

**Implemented and locally verified:** route-guard source surface, security suite, RBAC tests, AI tool context tests, chat pair test and full web test suite.

**Not claimed:** this static guard test is not a substitute for a complete HTTP integration matrix. Production role permutations, Mongo data isolation, Redis behavior and deployed proxy/auth configuration require environment-backed integration tests.

## Phase 3.1 behavior coverage

`api-authorization-behavior.test.ts` now executes protected route handlers for unauthenticated access, authenticated identity scoping, notification reads and chat media pre-upload authorization. This improves the evidence beyond static scanning but does not replace the complete deployed owner/wrong-user/wrong-role/malformed-ID matrix.
