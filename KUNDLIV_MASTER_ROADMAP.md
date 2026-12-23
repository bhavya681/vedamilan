# KUNDLIV — Master Product Roadmap

**Audit date:** 23 December 2026  
**Purpose:** Prioritized strategic roadmap based on current source evidence. This document does not authorize immediate implementation.

## Roadmap principles

1. Protect calculation correctness, privacy and user trust before adding breadth.
2. Prefer one reliable cross-workspace foundation over duplicated feature implementations.
3. Treat deterministic engines as the source of truth; AI explains bounded evidence.
4. Close the highest-value web/mobile journeys before adding more modules.
5. Preserve legacy routes until usage and migration evidence support a safe change.

## Priority definitions

- **P0:** Critical security, data integrity, calculation correctness or release blocker.
- **P1:** Core journey, parity or architecture gap with major user impact.
- **P2:** Product quality, usability, performance and reliability improvement.
- **P3:** Future differentiation and optimization.

## P0 — Trust and release readiness

| ID | Area | Recommendation | Dependencies | Acceptance criteria |
|---|---|---|---|---|
| P0-01 | Astrology correctness | Isolate or prove safe handling of process-global Swiss Ephemeris sidereal state | Ephemeris service, concurrency fixtures, deployment runtime | Parallel requests with different ayanamshas produce deterministic isolated results |
| P0-02 | AI trust | Enforce one evidence contract across AI Guru, Predictions, Marriage Intelligence, Marriage Guru and consultation-aware paths | `astrology-evidence-bundle.ts`, tool registry | Every astrology answer exposes source factors, method, limits and no invented chart facts |
| P0-03 | Authorization | Build a route-level ownership/RBAC test matrix | Session helpers, all API routes | Unauthenticated, wrong-user, wrong-role and valid-user tests cover all sensitive routes |
| P0-04 | Matrimony privacy | Verify block, visibility, visitor, connection, report and messaging boundaries end to end | Profile/match/connection/chat services | Blocked/private users cannot leak through search, recommendation, visitor, chat or notification paths |
| P0-05 | Billing integrity | Verify Stripe/Razorpay sandbox events, duplicate webhooks and entitlement reconciliation | Provider sandbox credentials and test data | Replayed/misordered events remain idempotent and entitlements reconcile correctly |
| P0-06 | Release verification | Run production-safe smoke tests and EAS/physical-device release checks | Deployment credentials, test account, devices | Web, Android and iOS critical journeys pass with documented evidence |

## P1 — Core product foundation

| ID | Area | Recommendation | Dependencies | Acceptance criteria |
|---|---|---|---|---|
| P1-01 | Navigation | Keep the three modes, but create a goal-led start path in each | Navigation config, analytics | New user can reach first useful result in one guided path without browsing the full catalog |
| P1-02 | Web/mobile parity | Define a single feature contract matrix and close high-value gaps | API schemas, fixture tests, mobile routes | Auth, birth profile, chart, timing, compatibility, chat, Wisdom and billing have matching states |
| P1-03 | Durable operations | Introduce or explicitly document server-side scheduling/queue strategy | Hosting/runtime decision | Scheduled notifications, consultation events and time-based workflows survive restarts |
| P1-04 | Astrology transparency | Show calculation system, input identity, convention and uncertainty near reports | Evidence metadata and UI primitives | User can tell what was calculated, what was interpreted and what remains uncertain |
| P1-05 | Matrimony state model | Centralize relationship state transitions and user-facing feedback | Match/connection/notification services | Like, interest, request, accept, block, report and message states are consistent across web/mobile |
| P1-06 | Wisdom differentiation | Define guide/council knowledge and personality contracts | Guide catalog, prompt/evidence layer | Guides have measurable differentiated behavior and bounded claims |
| P1-07 | Mobile session resilience | Decide refresh-token or reauthentication strategy and offline mutation policy | Auth API and mobile client | Long-lived sessions and transient connectivity have deterministic recovery behavior |

## P2 — Product quality, performance and accessibility

| ID | Area | Recommendation | Acceptance criteria |
|---|---|---|---|
| P2-01 | UX | Standardize result layout: summary, evidence, supporting factors, contradictory factors, limits, next action | High-value astrology and compatibility pages share the same readable pattern |
| P2-02 | Responsive UI | Add visual regression at small/medium/large breakpoints for charts, tables, dialogs and mobile detail headers | No overflow or inaccessible content in the approved route set |
| P2-03 | Accessibility | Run keyboard, screen-reader, contrast, focus and dynamic text-size checks | WCAG-oriented findings tracked and critical issues closed |
| P2-04 | Performance | Measure calendar, advanced reports and AI latency; optimize only with traces | P95 targets defined and measured for authenticated journeys |
| P2-05 | Build/deployment | Resolve or intentionally scope Swiss Ephemeris tracing warning and middleware deprecation | Build output and runtime behavior documented |
| P2-06 | Testing | Add web/mobile contract, E2E, notification deep-link and provider failure tests | Critical journeys pass in CI with explicit environment boundaries |
| P2-07 | Observability | Add structured latency, provider error, billing reconciliation and job metrics | Operators can diagnose failures without raw sensitive data |

## P3 — Differentiation and long-term value

| ID | Opportunity | Guardrail |
|---|---|---|
| P3-01 | Personalized learning path across chart, Graha Katha and Wisdom | Do not present generated authority as factual spiritual revelation |
| P3-02 | Explainable compatibility timeline | Keep compatibility interpretive and consent/privacy-first |
| P3-03 | Professional report/export workspace | Add auditability, versioned calculation metadata and secure sharing |
| P3-04 | International birth-location and timezone excellence | Validate IANA/DST/history and locale-specific expectations |
| P3-05 | Longitudinal reflection and journal insights | Keep private, exportable and clearly non-clinical |
| P3-06 | Model/provider evaluation layer | Measure groundedness, latency, cost and refusal/safety behavior before scaling |

## Suggested phases

### Phase A — Prove trust

P0-01 through P0-06. No new astrology module should outrank correctness, authorization, privacy and release evidence.

### Phase B — Make the product coherent

P1-01 through P1-07. Align mode navigation, contracts, scheduled operations, evidence, Matrimony state and Wisdom identity.

### Phase C — Make it polished and measurable

P2-01 through P2-07. Add performance budgets, accessibility, visual regression, observability and stable provider tests.

### Phase D — Differentiate internationally

P3 opportunities only after the core journeys are reliable and measurable.

## Quick wins

- Keep the visible third mode name as **Wisdom** consistently while preserving legacy URLs.
- Add a current-state architecture note explaining Mongo/Mongoose versus stale PostgreSQL/Prisma documentation.
- Publish a calculation-method summary on advanced report pages.
- Add a web/mobile parity checklist to release review.
- Add a single Matrimony connection-state language map for toast, notifications and detail pages.
- Add explicit “not verified on device/production” labels to internal release reports.

## Avoid for now

- Adding more prediction categories before confidence, evidence and calendar behavior are validated.
- Replacing working routes solely because names are legacy; use redirects and canonical labels.
- Building a generic AI chatbot that bypasses deterministic services.
- Treating every visual polish request as higher priority than privacy, authorization or calculation correctness.
- Claiming production readiness from local TypeScript, unit tests or Expo configuration alone.

