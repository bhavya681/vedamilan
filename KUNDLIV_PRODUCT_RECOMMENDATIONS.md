# KUNDLIV Product Recommendations

Audit date: 2026-12-23  
Scope: read-only product, UX, architecture, security, performance, and web/mobile parity review.

## 1. What is already good?

- KUNDLIV has three meaningful product identities: Astrology, Matrimony, and Wisdom.
- The Astrology backend is deterministic and persisted. Swiss Ephemeris, stored Horoscope/Dasha documents, Jaimini, BNN, compatibility, Panchanga, Gochar, and calendar services are real source-backed implementations.
- AI tools bind identity from the authenticated session and are instructed not to invent chart facts, scores, dates, or Dasha values.
- Matrimony has real relationship state, connection requests, participant-protected chat, media validation, Pusher authorization, blocking paths, compatibility, and relationship-journey foundations.
- Wisdom has Sage guides, text/council chat, voice quota/session paths, conversation persistence, and a Wisdom Journal.
- Web local verification is strong: 66 test files and 379 tests passed; Phase 2 lint, TypeScript, and production build passed.
- Mobile has a reusable native design system, React Query, SecureStore, timeout/error handling, broad astrology coverage, chat/realtime fallback, Wisdom screens, and 30 passing tests.

## 2. Biggest problems

1. The application is feature-rich but still asks users to understand too many technical destinations before their goal is clear.
2. Web and mobile do not share a formal feature-capability or API contract, so parity can drift.
3. Astrology evidence is deterministic in many places, but reports and AI do not yet expose one uniform provenance/confidence contract.
4. Matrimony needs stronger trust, verification, privacy, safety, and connection-state UX.
5. The Calendar/Gochar path can be computationally expensive without a clear cache/progress contract.
6. Mobile native behavior is not release-verified; its `doctor` script currently fails because `expo-doctor` is unavailable.
7. Architecture documentation is stale: it describes a PostgreSQL/future-schema state while source uses Mongo/Mongoose and has a working mobile application.
8. Production provider configuration, authenticated workflows, push notifications, realtime, payments, and native builds are not verified.

## 3. Unnecessary or duplicated features

Do not remove the underlying calculations yet. Consolidate presentation and navigation instead:

- My Kundli and separate chart-style destinations should become one chart workspace with a style selector.
- Planet Strength and Shadbala should become one summary/detail workspace.
- Calendar should clearly separate Life Timeline from Vedic Calendar/Panchanga concepts.
- Nakshatra and Varna/Gana should be related in one birth-profile context.
- AI Guru and Marriage Guru should share evidence/infrastructure but retain different user intent.
- Matches, Search, Shortlist, Visitors, Interests, Requests, and Connections should be connected through one clear relationship-state hub.
- Generic Remedies and Lal Kitab must either have visibly different rulesets or share one clearly named experience.

## 4. Existing features needing improvement

- First-time onboarding and intent selection.
- Astrology home and chart setup status.
- Evidence links, calculation metadata, limitations, and confidence language.
- Compatibility report readability and non-guarantee framing.
- Matrimony trust/verification and safety actions.
- Mobile feature discoverability and parity.
- Long tables/reports on small screens.
- Calendar performance, caching, and progress feedback.
- AI response streaming, fallback, cost, latency, and conversation continuity.
- Production smoke tests and device QA.

## 5. Important missing capabilities

Essential gaps are not more astrology modules. They are:

- shared web/mobile capability and entitlement manifest;
- one versioned API contract for advanced reports;
- stable evidence IDs for AI/report citations;
- profile trust/verification levels;
- a clearer Connections Hub;
- privacy/retention/export/deletion workflow for sensitive chart, chat, and relationship data;
- a durable alert/job system before introducing Dasha/Gochar notifications;
- mobile offline mutation/idempotency policy;
- production and physical-device verification.

## 6. Ideal navigation

```text
Astrology
├── Home
├── My Chart
│   ├── Overview and chart style
│   ├── Planets & Nakshatra
│   ├── Dashas
│   ├── Yogas & Doshas
│   ├── Divisional Charts
│   └── Birth Details
├── Today & Timing
├── Advanced Analysis
├── Explore & Compare
├── Guidance & Learning
└── Account

Matrimony
├── Home
├── Discover
├── Understand compatibility
├── Connections Hub
├── Chat
└── Safety and Account

Wisdom
├── Home
├── Guides
├── Ask the Sages
├── Voice
└── Wisdom Journal
```

Keep advanced functionality accessible, but enter it through plain-language goals first.

## 7. Ten most important improvements

1. Run authenticated production smoke tests for every critical flow.
2. Build and test the mobile app on real Android/iOS devices.
3. Fix the mobile Expo Doctor command and make native checks part of CI.
4. Create a shared web/mobile capability and entitlement manifest.
5. Establish one deterministic Astrology Evidence Bundle with evidence IDs.
6. Make Astrology home goal-led and simplify technical navigation.
7. Create a trustworthy Matrimony profile verification, privacy, block/report, and connection-state flow.
8. Cache and instrument Calendar/Gochar calculations.
9. Add typed/versioned mobile API contracts for every advanced report.
10. Publish current architecture, privacy, operational, and release documentation.

## 8. What to implement first?

### P0

- Production test matrix and provider validation.
- Mobile native build/device verification.
- Expo Doctor script correction.
- Swiss Ephemeris concurrency/deployment verification.
- Privacy and data-retention decisions.

### P1

- Shared capability manifest.
- Evidence IDs and confidence policy.
- Astrology navigation/presentation consolidation.
- Matrimony trust and Connections Hub.
- Mobile typed API contracts and responsive/accessibility regression checks.

## 9. What to avoid building now?

- More overlapping AI personas.
- More astrology systems without reference validation.
- A single universal compatibility percentage.
- Scheduled alerts before durable jobs and notification observability exist.
- A full backend merge based only on similar labels.
- Feature expansion before web/mobile parity and production QA are measurable.

## 10. What would make KUNDLIV genuinely premium?

KUNDLIV will feel premium when its existing breadth becomes calm and trustworthy:

- users understand what each mode is for immediately;
- the next action is obvious;
- every chart claim can be traced to a calculation or selected method;
- AI explains rather than invents;
- Matrimony prioritizes trust and safety over score volume;
- Wisdom feels continuous and reflective rather than like another generic chatbot;
- mobile and web offer the same capabilities through native-appropriate layouts;
- loading, errors, empty states, notifications, payments, and deep links work consistently;
- production and physical-device behavior are verified, monitored, and documented.

## Bottom line

Keep the existing core. Consolidate the experience, verify the runtime, strengthen trust, and make evidence visible. The next product milestone should be **reliable clarity**, not more feature count.

See [KUNDLIV_COMPLETE_PRODUCT_AUDIT.md](E:/vedamilan/KUNDLIV_COMPLETE_PRODUCT_AUDIT.md) for the full inventory, parity matrix, security findings, architecture review, and roadmap.
