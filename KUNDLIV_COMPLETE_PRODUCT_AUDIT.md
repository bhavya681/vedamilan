# KUNDLIV Complete Product, UX and Architecture Audit

Audit date: 2026-12-23  
Web project: `E:\vedamilan`  
Mobile project: `E:\vedamilanmobileapp`  
Production URL supplied: `https://vedamilan-lihn.vercel.app`  
Scope: read-only source, test, configuration, and safe production-endpoint audit.

## Audit boundary

This audit did not modify source code, routes, configuration, schemas, database data, or existing functionality. The existing Phase 2 implementation, Jaimini/BNN changes, and previous audit documents were preserved.

Evidence labels used below:

- **Source verified** — supported by actual source flow, not only a page name.
- **Test verified** — covered by a local automated test that passed.
- **Production verified** — observed against the deployed environment. No authenticated production session was available in this audit.
- **Not verified** — requires credentials, a physical device, provider configuration, or production access.

## Executive summary

KUNDLIV is a broad personal guidance product with three workspaces:

1. **Astrology** — chart calculation, timing, Vedic methods, guidance, learning, and consultation.
2. **Matrimony** — profile discovery, compatibility, connection requests, chat, and relationship guidance.
3. **Wisdom** — Rishi Sage conversations, council guidance, voice, and journaling.

The product is materially implemented. It is not a static mock: the web application has authenticated route handlers, Mongo/Mongoose persistence, Swiss Ephemeris chart calculation, deterministic compatibility and timing services, Pusher chat authorization, Cloudinary upload validation, billing verification, AI tool identity binding, and a separate Expo mobile client with React Query, SecureStore, notifications, chat, astrology, matrimony, and wisdom routes.

The central strength is the deterministic backend boundary. `HoroscopeService` stores a chart snapshot and Dasha data, and most advanced astrology services consume that stored chart. Matrimony services also enforce participant/relationship checks in the service layer, and AI tool identity is bound from the authenticated session rather than trusted from model input.

The central weakness is product breadth without one obvious first-time journey. Astrology exposes many expert tools before user goals. Matrimony has many distinct destinations that are individually useful but need a clearer trust-to-connection funnel. Wisdom has good building blocks but its relationship to AI Guru and conversation history is not fully unified. Mobile has a useful feature-rich shell, but it is a curated subset of web and has no explicit parity contract or role-aware capability matrix.

The most important risks are:

- production behavior, provider configuration, and mobile native behavior remain unverified;
- web documentation describes an older PostgreSQL/future-mobile architecture while source uses MongoDB/Mongoose and an existing Expo app;
- Swiss Ephemeris uses mutable process-global ayanamsha configuration and needs a deliberate concurrency guarantee;
- calendar/life timing can perform expensive dated Gochar sampling without a visible progress or cache contract;
- AI experiences overlap and need one evidence bundle, one confidence policy, and explicit source citations;
- mobile's `doctor` script is broken (`expo-doctor` is not recognized), and mobile lint reports three import-order warnings;
- several product claims require a clearer distinction between deterministic calculation, traditional interpretation, AI synthesis, human consultation, and educational/reflection content.

Overall assessment: **strong foundation, feature-rich, not yet a fully verified premium production product**. The next phase should prioritize trust, parity, information architecture, and operational verification rather than adding more astrology modules.

## Verification record

| Check | Result | Evidence / limitation |
|---|---|---|
| Web source inspection | Completed | Routes, pages, API handlers, application services, Mongoose models, navigation, AI tools, security helpers, docs, and tests inspected. |
| Web full test suite | Passed | `npm.cmd test`: 66 files, 379 tests passed. One live Mongo test was skipped because `MONGODB_URI` was not set. |
| Web horoscope suite | Passed previously and included in full suite | 30 files, 175 tests passed in the latest Phase 2 verification. |
| Web ESLint | Passed in Phase 2 verification | `npm.cmd run lint` exited 0. |
| Web TypeScript | Passed in Phase 2 verification | `npm.cmd run typecheck` exited 0. |
| Web production build | Passed in Phase 2 verification | Next.js 16.5.3 build completed; dynamic Swiss Ephemeris filesystem tracing warning remains. |
| Mobile source inspection | Completed | Expo Router screens, API endpoints, hooks, theme, auth, chat, Wisdom, and configuration inspected. |
| Mobile tests | Passed | `npm.cmd test`: 6 files, 30 tests passed. |
| Mobile TypeScript | Passed | `npm.cmd run typecheck` exited 0. |
| Mobile ESLint | Passed with warnings | 0 errors, 3 warnings: import-order warnings in `tests/aiConversations.test.ts` and `tests/wisdomAndAiGuidance.test.ts`. |
| Mobile Expo Doctor | Blocked | `npm.cmd run doctor` failed because `expo-doctor` is not recognized as an installed command. |
| Mobile native build | Not verified | No Android/iOS physical-device build or EAS build was run in this audit. |
| Production health/home GET | Not verified | Safe PowerShell requests could not produce a usable HTTP response in this environment; no status was treated as a production result. |
| Authenticated production workflow | Not verified | Requires production test accounts and provider configuration. |
| Physical-device behavior | Not verified | Required for notifications, camera/media, voice, deep links, SecureStore, keyboard, and realtime behavior. |

## 1. Complete application overview

### What KUNDLIV is

KUNDLIV combines three related but distinct products inside one account:

- a personal Vedic astrology workspace;
- a consent-based matrimony and relationship workflow;
- an educational/reflection-oriented Wisdom workspace.

The shared platform provides authentication, profile data, birth details, billing, notifications, AI conversation persistence, appearance/settings, and support. Birth details are calculation-critical for Astrology and can be reused by compatibility and marriage-related flows with appropriate privacy controls.

### Main user journeys

#### Astrology

```text
Register/sign in
  -> Complete birth details
  -> Generate Kundli
  -> Review chart, planets, Dasha and current sky
  -> Choose a goal: today, career, wealth, marriage, learning or advanced analysis
  -> Read deterministic factors
  -> Ask AI Guru to explain the evidence
```

#### Matrimony

```text
Register/sign in
  -> Complete profile and preferences
  -> Browse recommendations or search
  -> Review a profile and compatibility
  -> Like, shortlist or request a connection
  -> Accept/decline
  -> Start protected chat
  -> Use relationship journey and safety guidance after connection
```

#### Wisdom

```text
Open Wisdom
  -> Browse a Sage or ask the council
  -> Have a text or voice conversation
  -> Save a useful insight to Wisdom Journal
  -> Return to conversation/history and continue reflection
```

### How the modes connect

```text
Shared account/profile/birth details/notifications/billing
              |
    +---------+----------+
    |                    |
Astrology          Matrimony              Wisdom
chart source       connection flow        learning/reflection
```

The modes should share identity and platform infrastructure, but not collapse into one generic AI or navigation experience. Astrology is the source of chart facts; Matrimony may use permitted chart data for compatibility; Wisdom should remain educational and reflective rather than silently becoming another prediction surface.

## 2. Architecture audit

### Actual architecture found

- Web: Next.js App Router, React server/client components, route handlers, feature/application services, Mongoose/MongoDB models, Redis-aware rate limiting, external providers, and Swiss Ephemeris.
- Mobile: Expo 58 / Expo Router, React Native, React Query, SecureStore, AsyncStorage for non-secret preferences, Expo notifications/image/location/speech modules, and a bearer/cookie-compatible HTTP client.
- Persistence: actual web source exports Mongoose models from `src/infrastructure/database/models`; the current docs describe PostgreSQL/Prisma as a future or alternate architecture. This is a documentation and operational clarity problem.
- AI: Mastra agents/tools plus application services and API routes. Deterministic application services are available, but AI synthesis responsibilities are distributed across several agents and page-level reports.
- Realtime: Pusher client/server authorization for chat, with a safe non-Pusher polling path in mobile hooks.
- Payments: Razorpay and Stripe service paths with server-side verification/webhook handling.

### Architecture strengths

- Feature/application services keep much of the business logic out of page components.
- API responses use a common success/error envelope.
- Most protected routes call `requireSession()`.
- Resource ownership is usually passed explicitly as the authenticated `userId` into services.
- Chat services assert participant membership before reading or mutating messages.
- AI tool context binds the authenticated identity server-side.
- File uploads validate size, declared MIME, and image magic bytes before Cloudinary upload.
- Payment verification loads plan/amount/ownership from server-side payment state rather than trusting client price input.
- Mobile has a centralized request client, timeout handling, safe GET retry, 401 clearing, and React Query invalidation patterns.

### Architecture weaknesses

- `docs/ARCHITECTURE.md` is stale: it describes PostgreSQL and future domain-schema work while source currently uses Mongo/Mongoose and has many domain models. Documentation should be treated as a release artifact, not an aspirational architecture.
- The chart calculation source of truth is strong, but not every user-facing report exposes chart-engine metadata and exact evidence uniformly.
- There is no single cross-mode product contract for entitlement, conversation history, notification targets, and feature availability.
- There is no visible background-job/queue system for scheduled alerts, heavy calendar generation, report generation, or retryable notifications. `setInterval` usage is primarily client refresh behavior, not durable scheduling.
- The mobile app has no generated API client or shared schema package with the web backend. It uses broad `Record<string, unknown>` types for many astrology reports, increasing drift risk.
- Mobile and web each have navigation structures rather than consuming a shared capability manifest.

## 3. Astrology mode audit

### Feature inventory

| Feature | Web route / source path | Actual implementation | Status | Main issue |
|---|---|---|---|---|
| Astrology Home | `/dashboard/astrology` | Profile/chart state, chart summary, Dasha/Gochar/AI links | Fully implemented in source | Too many summary surfaces can duplicate My Kundli. |
| My Kundli / D1 | `/dashboard/kundli` and chart views | Stored horoscope, chart styles, key facts and links | Fully implemented in source | Needs one canonical chart workspace and clearer first action. |
| Planets and Nakshatra | `/dashboard/kundli/planets`, astrology Nakshatra | Planet rows, degrees, dignity, Nakshatra, links to learning | Fully implemented in source | Related views are still separated more than necessary. |
| Vargas | `/dashboard/astrology/divisional-charts` | D1 through D60 catalogue, D2/D9/D10 and other variants | Implemented; needs expert labeling | Precision and interpretation scope should be shown per chart. |
| Dashas | `/dashboard/astrology/dasha` | Vimshottari Maha/Antar timeline | Implemented and tested | Pratyantar is not visibly calculated despite schema capability. |
| Yogas/Doshas | `/dashboard/astrology/yogas` | Deterministic detection, filtering and insights | Implemented | Present/absent/uncertain language needs stronger non-fatal framing. |
| Horoscope / Predictions | `/dashboard/horoscope`, `/dashboard/predictions` | Short reading and broader timing/rule layers | Implemented; overlapping | Need an explicit daily versus life-timing contract. |
| Panchanga/Muhurta | `/dashboard/astrology/panchanga` | Tithi, Nakshatra, Yoga, Karana, sunrise/sunset and windows | Implemented | Muhurta is correctly a tab/alias but user intent should be clearer. |
| Gochar | `/dashboard/astrology/gochar` | Current/date transit positions and natal-house context | Implemented | Timestamp, location and evidence should be more prominent. |
| Hora | `/dashboard/astrology/hora` | D2 chart and planetary-hour support | Implemented | D2 wealth chart and daily planetary hours need separate explanations. |
| Prashna | `/dashboard/astrology/prashna` | Ask, save, view, delete and AI interpretation | Implemented | Need strong question time/location and interpretation-limit copy. |
| Life Timeline / Calendar | `/dashboard/calendar` | Dasha/life events plus Vedic events and Gochar sampling | Implemented; combined payload | Expensive path and mixed concepts need distinct view/API contracts. |
| Planet Strength/Shadbala | `/dashboard/astrology/planet-strength`, `/shadbala` | Summary and detailed components/Bhava Bala | Implemented; overlapping presentation | Combine as one workspace with summary/detail tabs. |
| Ashtakavarga | `/dashboard/astrology/ashtakavarga` | BAV/SAV and transit-oriented display | Implemented | Explain difference from planetary strength. |
| Jaimini | `/dashboard/astrology/jaimini` | Karakas, Karakamsha, Arudhas, Argala, Chara Dasha | Implemented; convention-dependent | Keep selected tradition visible and avoid universal claims. |
| BNN | `/dashboard/astrology/bnn` | Jupiter groups, degree sequence, retrograde option, patterns and timing | Implemented; practitioner-derived | Must remain labeled as a selected interpretive method. |
| Marriage Intelligence | `/dashboard/astrology/marriage-intelligence` | D1/D9, Parashari/Jaimini/BNN, timing and cautions | Implemented | Overlaps Marriage Guru/compatibility and needs one evidence contract. |
| Numerology | `/dashboard/astrology/numerology` | Number calculations and chart connection | Implemented separate engine | Do not imply Swiss Ephemeris derivation. |
| Horizon | `/dashboard/astrology/north-horizon` | Live/birth sky exploration | Implemented | Better as Explore/visual learning, not a primary timing destination. |
| AI Guru | `/dashboard/ai-insights` | Tool-grounded chat, history and structured OpenUI | Implemented | Needs central evidence IDs and consistent confidence language. |
| Lal Kitab | `/dashboard/remedies` | Deterministic Lal Kitab-style house/combination/upaya layer | Implemented but incomplete classical system | Label honestly as Lal Kitab-inspired unless a source tradition is formalized. |
| Remedies/Sadhana | `/dashboard/astrology/remedies` | Remedy/practice report path | Implemented but overlaps Lal Kitab | Clarify the independent ruleset or merge presentation. |
| Graha Katha | `/dashboard/kundli/graha-katha` | Nine-graha learning path and progress | Implemented | Strong retention opportunity; link from planet evidence. |
| Spiritual Journey | `/dashboard/astrology/spiritual-journey` | Dasha-linked spiritual themes | Implemented | Should be clearly reflective, not deterministic. |
| Consultation | `/dashboard/consultation` | Astrologer listing, chat and voice routes | Implemented in source | Human/AI provider, SLA, pricing and data handling need clear labels. |
| Celebrity astrology | `/dashboard/astrology/celebrities` | Similarity, filters and comparison | Implemented | Good Explore feature; not a core chart setup step. |

### Astrology product judgment

Keep the engines and advanced pages. The problem is not feature scarcity. The problem is that a beginner sees calculation names before they understand the question each feature answers. The primary Astrology home should show:

1. chart readiness;
2. current Dasha;
3. today/current Gochar context;
4. one recommended next action;
5. goal entry points: career, marriage, wealth, learning, or general guidance;
6. an expandable evidence panel.

Advanced systems should be accessible but not equally prominent. Every prediction should distinguish:

- calculated fact;
- selected interpretive tradition;
- supporting factor;
- contradictory factor;
- timing context;
- limitation/confidence language.

## 4. Matrimony mode audit

### Source-backed capabilities

The web route inventory and mobile route inventory show support for:

- profile editing, photos, preferences and situational alignment;
- search, matches/recommendations, match profile, likes/interests, shortlist, visitors;
- compatibility reports, Ashta Koota and deeper compatibility modules;
- connection requests, accept/decline/withdraw, connection hub, remove connection;
- chat list, messages, media upload, typing, translation, icebreakers and Pusher realtime;
- blocking/reporting-related paths and safety/precautions pages;
- Marriage Guru, marriage timing and relationship journey pages;
- notifications and billing/entitlements.

### Complete journey assessment

| Journey stage | Web | Mobile | Assessment |
|---|---|---|---|
| Registration/login | Present | Present | Strong base; production email/OAuth delivery not verified. |
| Profile completion | Present | Present | Needs a progress-oriented first-run checklist and trust signals. |
| Photo management | Present | Present | Native image permission/upload path exists; physical-device verification required. |
| Partner preferences | Present | Present | Good foundation; explain which filters are hard constraints versus ranking inputs. |
| Discovery/recommendations | Present | Present | Mobile has `discover`, `search`, matches and recommendation hooks. |
| Profile review | Present | Present | Needs consistent privacy/visibility labeling and report/block affordance. |
| Compatibility | Present | Present | Report is rich, but scores can appear more certain than the underlying interpretation warrants. |
| Like/shortlist/interest | Present | Present | API ownership and unique indexes exist; end-to-end production notification delivery unverified. |
| Connection request | Present | Present | Service models and request routes exist; UX should explain pending/accepted/declined state. |
| Protected conversation | Present | Present | Chat service asserts participant membership; mobile includes realtime fallback. |
| Relationship journey | Present | Route availability not fully equivalent | Web has richer journey pages; mobile should be checked against each journey action. |
| Safety/reporting | Present in source paths | Partial mobile surface | Make block/report available from every profile/chat entry point. |

### Matrimony issues

- **Trust is under-specified.** The source has profile status and visibility-related logic, but a complete verification product (identity, photo, phone/email trust level, verification badge, fraud reporting SLA) is not clearly represented as a first-class workflow.
- **Matches/Search/Shortlist/Visitors/Connections are understandable to experienced users but fragmented for newcomers.** A Connections Hub should explain relationship state and the next action instead of forcing users to understand five lists.
- **Compatibility is rich but dense.** Ashta Koota, deeper modules, chart factors, situational alignment, and timing can overwhelm a non-technical user. Put a plain-language summary first and make technical detail expandable.
- **Astrology must not be presented as a guarantee.** The compatibility report needs an always-visible statement that chart compatibility is one input and does not override consent, behavior, safety, values, or communication.
- **Chat is technically strong but needs trust UX.** Show privacy controls, block/report, message status, media limits, and a clear reason when chat is unavailable.
- **Practical relationship features are promising.** The relationship journey, shared questions, milestones and what-if flows can differentiate KUNDLIV, but they should appear only after mutual connection and with explicit consent.

### Matrimony recommendation

Make the core flow a guided funnel:

```text
Profile readiness -> Discover -> Understand -> Express interest -> Connect -> Chat safely -> Build trust
```

Do not add more match scoring before improving profile trust, explainability, privacy, and connection-state clarity.

## 5. Wisdom mode audit

### Source-backed capabilities

Web and mobile source include:

- Wisdom home and guide directory;
- individual guide profiles and guide conversations;
- Ask the Sages / council mode;
- text chat, voice session/quota and TTS paths;
- Wisdom Journal persistence;
- conversation persistence through `AiConversation` and user-scoped journal entries;
- disclaimers/sources in response structures;
- mobile guide screens, SageChat, journal, and tests for Wisdom/AI guidance.

### Wisdom judgment

The strongest product distinction is educational reflection rather than personal chart prediction. The selected guide should have:

- a clear tradition/role description;
- a bounded voice and style;
- cited or labeled source context when historical claims are made;
- continuity through saved journal entries and conversation history;
- an explicit statement that the Sage is an AI guide inspired by a tradition, not a living historical person.

Current opportunity: unify `AI Guru`, `Marriage Guru`, and Sage infrastructure at the platform level without merging their user-facing identities. Shared infrastructure should include conversation storage, provider fallback, safety filters, latency metrics, evidence/context logging, and quota handling. Each experience should retain its own system contract and UI.

## 6. UI/UX audit

### What is good

- Web has shared `PageHeader`, card, table, skeleton, empty state, and responsive primitives.
- Web sidebar now has grouped intent-led navigation, active-item visibility, mobile drawer behavior, and route compatibility redirects.
- Mobile has a coherent tokenized theme, reusable `Screen`, `Card`, `Button`, `Skeleton`, `ScreenState`, `ReportView`, `TabBar`, toast, and input primitives.
- Mobile includes safe areas, touch target constants, haptics, dark/light/system themes, reduced-motion support, pull-to-refresh patterns, and native permission prompts.
- Chat and reports use loading/error/empty states rather than only blank screens.

### Specific remaining UX problems

| Area | Evidence | Problem | Recommendation |
|---|---|---|---|
| Astrology information architecture | Many web routes and mobile Explore entries | Beginner sees technical methods before user goals | Use goal-led Astrology home and keep methods under Advanced. |
| Mobile Explore | `app/(app)/explore.tsx` has many feature cards | Long grid becomes a catalogue rather than a guided experience | Add search/filter by goal and a “recommended next” section; preserve all cards. |
| Mobile tab model | Five tabs: Home, Matches, Kundli, Chat, Profile | Wisdom and advanced tools are reached through overflow/deep links | Keep tabs, but make Explore and mode context explicit and consistent. |
| Web chart variants | North/South/East pages/routes | Same chart data appears as multiple destinations | Make chart style a selector inside one chart workspace. |
| Long reports | Astrology and compatibility report views | Large vertical density and technical terms | Add summary, evidence accordion, glossary, and “why shown” links. |
| Tables on small screens | Planet/strength/compatibility data | Potential horizontal density and scanning burden | Use responsive cards or pinned first column with an explicit horizontal-scroll affordance. |
| Header/action density | Shared PageHeader and mobile Screen variants | Multiple actions can compete with title on narrow widths | One primary action, icon-only secondary action, and bottom-sheet overflow. |
| Loading | Many screens use generic `Screen loading` or `LoadingState` | Some skeletons are not page-shaped | Align skeleton with final layout for chart, report, match, chat, and form screens. |
| Empty states | Shared `ScreenState` exists | Empty states can be generic and not always next-step oriented | Each empty state should have one actionable next step and explain why data is absent. |
| Notifications | Web/mobile target mapping exists | Deep-link correctness is not production-verified | Test every notification type on cold and warm app states. |
| Accessibility | Mobile uses accessibility labels in many components | Full screen-reader/focus audit not performed | Add automated accessibility checks and manual TalkBack/VoiceOver pass. |

### First-time experience

The current first-run path can ask the user to understand account, mode, birth data, chart generation, matrimony profile, and Wisdom separately. The product should instead ask for intent early:

```text
What brings you here?
  Understand my chart | Meet someone meaningful | Learn and reflect
```

Then show only the minimum setup for that intent, while allowing the other modes later. Birth details should be requested for Astrology/chart-dependent Matrimony only when needed, with a clear privacy explanation.

## 7. Duplication and consolidation matrix

| Existing feature | Related feature | Decision | Reason |
|---|---|---|---|
| My Kundli | North/South/East routes | Merge presentation | Same natal data; style is a selector. |
| My Kundli | Divisional Charts | Nest under chart workspace | Preserve advanced charts without separate competing entry points. |
| Horoscope | Predictions | Clarify and cross-link | Short daily reading versus multi-period/life timing. |
| Calendar | Vedic Calendar/Panchanga | Split concepts, share API boundary | Life events and local almanac answer different questions. |
| Planet Strength | Shadbala | Merge presentation | Summary/detail views of related strength data. |
| Nakshatra | Varna & Gana | Move compact data into Nakshatra/Birth Profile | Avoid two separate birth-star destinations. |
| AI Guru | Marriage Guru | Share evidence and infrastructure, retain identities | Specialist marriage conversation should explain the same deterministic report. |
| AI Guru | Wisdom Sages | Share platform infrastructure, retain products | Different user intent and safety/identity contract. |
| Lal Kitab | Remedies & Sadhana | Separate only if rulesets differ | Current code requires clearer distinction. |
| Matches/Search/Shortlist/Visitors | Connections | Keep data states but add one hub | Lists are distinct; user needs one relationship-state view. |
| Compatibility | Marriage Intelligence | Cross-link, not backend merge yet | Compatibility compares two users; Marriage Intelligence is a personal synthesis/timing report. |
| `/dashboard/kundli/*` aliases | `/dashboard/astrology/*` | Canonicalize with redirects | This Phase 2 work has already started this consolidation. |

## 8. What to add

### Essential improvements

| Priority | Feature | Mode | Value | Complexity |
|---|---|---|---|---|
| P0 | Production smoke-test matrix with real test accounts and provider checks | All | Converts source confidence into release confidence | Medium |
| P0 | Capability/entitlement manifest shared by web and mobile | All | Prevents parity drift and hidden/incorrect feature access | Medium |
| P0 | Evidence IDs and calculation metadata in every prediction/report | Astrology/AI | Makes explanations auditable and safer | Large |
| P0 | Mobile native release checklist and fixed Expo Doctor script | Mobile | Prevents shipping an unvalidated native build | Small/Medium |
| P1 | Profile trust/verification levels and safety controls | Matrimony | Improves trust more than another score | Large |
| P1 | One Connections Hub with state and next action | Matrimony | Reduces fragmented relationship workflow | Medium |
| P1 | Unified AI conversation/history contract | All AI | Reduces duplicated agents, storage, and context logic | Large |
| P1 | Cache/progress model for long Calendar/Gochar jobs | Astrology | Prevents slow opaque calendar loads | Medium/Large |
| P1 | Responsive visual regression matrix | Web/mobile web | Catches overflow and compact-screen regressions | Medium |
| P2 | Prediction journal and outcome tracking | Astrology | Lets users evaluate usefulness instead of endlessly generating readings | Medium |
| P2 | Dasha/Gochar/Panchanga alerts with consent and quiet hours | Astrology | Turns static tools into useful retention | Medium/Large |
| P2 | Guided Wisdom learning paths and journal prompts | Wisdom | Gives Wisdom continuity beyond chat | Medium |
| P2 | Saved report/bookmark/share system with privacy controls | All | Makes valuable insights reusable | Medium |

### Avoid building now

- More astrology systems without independent validation and a clear user question.
- More AI personas that repeat existing Guru, Marriage Guru, or Sage responsibilities.
- A universal compatibility percentage that hides contradictory factors and uncertainty.
- Classical-tradition claims without a selected source lineage and reference cases.
- Background alerts before a durable job/notification delivery system exists.
- Full backend merges solely because two pages have similar names.
- A broad feature-count expansion before web/mobile capability parity is measurable.

## 9. AI product and architecture audit

### Current strengths

- `requireSessionToolUserId` is used to bind AI tool identity server-side.
- Agent instructions explicitly prohibit invented chart facts, scores, dates, and Dasha values.
- Tools call deterministic services for horoscope, Gochar, advanced astrology, marriage timing, Prashna, compatibility, profile, and recommendations.
- Chat routes enforce session, subscription entitlement for premium paths, and rate limits.
- Wisdom services persist user-scoped conversations and journal entries.

### Current weaknesses

- AI Guru, Marriage Guru, Wisdom, consultation, deterministic reports, and page-level text each have partially overlapping synthesis responsibilities.
- Evidence is returned as structured data, but the UI does not consistently expose stable evidence IDs or map each sentence to a chart factor.
- Confidence terminology is not standardized across score, strength, activation, favorable window, and probability language.
- Tool calls can repeat expensive chart/report lookups in one conversation path.
- Provider fallback and latency behavior require production verification; no production provider response test was available.
- Streaming/fallback behavior is not uniform across all AI experiences.

### Recommended AI architecture

```text
Authenticated request
  -> Intent classifier
  -> Deterministic evidence bundle
       chart + Dasha + Gochar + selected systems + safety limits
  -> Agent-specific explanation prompt
  -> Structured response with evidence IDs and limitations
  -> Persist conversation + tool/evidence audit metadata
```

Agents should differ by purpose and voice, not by independent calculation logic. A Marriage Guru response should cite the compatibility/marriage evidence bundle. A Sage response should not silently claim chart facts unless the user explicitly asks and the product contract permits it.

## 10. Backend, database and API audit

### Good foundations

- User-owned models are generally indexed by `userId`.
- Important uniqueness constraints exist for profile, chat pair, client message ID, likes, shortlist, connections, blocks, subscriptions, payments, and journal/progress records.
- Chat pagination and message ordering are present.
- Rate limits use Redis when configured and fail closed in production if Redis is unavailable.
- File size/MIME/magic-byte checks exist.
- Razorpay verification uses server-side payment state and signature validation.
- Stripe webhook processing is isolated in a dedicated handler/service.
- Pusher channel authorization checks active chat and participant membership.

### Issues and recommendations

| Finding | Severity | Evidence | Recommendation |
|---|---|---|---|
| Architecture documentation conflicts with actual Mongo/Mongoose implementation | Medium | `docs/ARCHITECTURE.md` versus `src/infrastructure/database/models` | Publish one canonical architecture and deployment document. |
| No durable job/queue evidence for scheduled alerts/heavy reports | Medium | Source scan found no queue/worker/cron implementation | Add only when alerts/reports require it; use idempotent jobs. |
| Calendar can sample many dated Gochar points in one request | Medium | `src/application/calendar/life-calendar.service.ts` | Cache by chart/engine/location/date and return progress or async job status for large ranges. |
| Mobile API types use broad `Record<string, unknown>` for many reports | Medium | `src/api/endpoints/astrology.ts` | Share generated or manually versioned API contracts. |
| API envelope is standardized, but response versions are not visibly versioned | Low/Medium | `src/lib/utils/api-response.ts` and mobile envelope parser | Add contract versioning for high-risk reports and payment/chat payloads. |
| Production indexes are ensured by a script, but deployment enforcement is not verified | Medium | `ensure-indexes.ts` | Make index drift observable in deployment/health checks. |
| Live Mongo integration test is skipped without `MONGODB_URI` | Low for local, high for release confidence | Full test output | Add CI environment with isolated Mongo test database. |

## 11. Security, privacy and trust audit

### Positive controls verified in source

- Protected web pages are cookie-gated by middleware, while API handlers independently call `requireSession()`.
- `requireRole` and `requireOwnership` helpers exist.
- Chat reads/mutations assert participant membership.
- AI tools ignore model-supplied identity and use session context.
- Pusher auth validates chat membership and active status.
- Profile/match access uses active profile and relationship checks in service paths.
- Rate limiting is present for auth, AI, astrology-heavy routes, chat, media, Prashna, voice, and payments.
- Mutation routes use origin checks in sensitive cookie-auth flows such as billing, blocks, and photo operations.
- Uploads enforce size/MIME checks and image content sniffing.
- Payment signatures/webhooks are server-verified.
- Security event logging is used for selected channel/payment events.

### Findings

| Severity | Finding | Status |
|---|---|---|
| High if misconfigured | Production safety depends on `BETTER_AUTH_SECRET`, trusted origins, Redis, provider secrets, and webhook secrets. | Not production verified; configuration checklist required. |
| Medium | `assertSameOriginMutation` intentionally permits requests without Origin for React Native/server clients. This is compatible with bearer auth, but cookie-authenticated mutation behavior must be verified against deployed CORS/trusted-origin configuration. | Design risk, not proven exploit. |
| Medium | Mobile bearer/cookie session persistence is secure on native through SecureStore, but web mobile uses `sessionStorage`; there is no explicit refresh-token rotation in the mobile client. | Inspect Better Auth bearer plugin/deployment and test expiry/revocation. |
| Medium | Birth details, chart data, relationship information, chat media, and AI conversations are sensitive but a complete retention/deletion/export policy was not verified from source. | Product/privacy gap. |
| Medium | Profile verification, consent, and safety escalation are not a complete first-class Matrimony workflow. | Trust gap. |
| Medium | AI prompt injection controls exist through server identity binding, but the complete tool allowlist, user-supplied candidate scoping, and provider logging need a production threat test. | Source foundation good; operational test missing. |
| Low/Medium | Notification deep links and cold-start routing are implemented in mobile helpers but not physically verified. | Device test required. |

No confirmed critical IDOR was found in the inspected ownership-sensitive paths. This is not a security certification: full API fuzzing, authenticated cross-user tests, dependency audit, production configuration review, and file/media abuse testing remain necessary.

## 12. Performance and reliability audit

### Web

- Server-first architecture and cached/global infrastructure initialization are positive.
- React Query/client hooks are used where interaction demands it, but some pages still fetch several related endpoints independently.
- Calendar is the primary known expensive path because it combines life events, Dasha, profile/birth data and dated Gochar sampling.
- Swiss Ephemeris native access is deployment-sensitive and dynamic filesystem tracing causes the whole project to be included in the Turbopack trace warning.
- Client hero/visual components use intervals and animation; reduced-motion exists but a performance budget and low-power-device test are not documented.
- Skeleton, empty, and error components exist, but consistency across every report page is not verified by automated visual tests.

### Mobile

- React Query gives caching and stale-data reuse; discovery uses `placeholderData` and chat has polling/realtime fallback patterns.
- HTTP client uses timeout, one safe GET retry, abort signals, and 401 session clearing.
- Mobile has no durable offline mutation queue. Network errors show offline state, but chat sends, likes, requests, journal writes, and profile changes are not shown as idempotent queued operations.
- Pusher is inert without `EXPO_PUBLIC_PUSHER_KEY`, with polling fallback; production realtime behavior is not verified.
- Mobile route/screen count is substantial and Explore is a large feature catalogue; bundle/runtime performance on low-end Android is not verified.
- No mobile native build, startup profile, memory profile, or physical-device test was performed.

## 13. Mobile application audit

### Mobile strengths

- Expo Router structure separates auth, onboarding, tabs, and app detail screens.
- Main tabs are Home, Matches, Kundli, Chat, Profile.
- Shared UI primitives cover loading, empty/error states, cards, reports, buttons, input, toast, theme, safe area, and touch targets.
- SecureStore is used for native session credentials; AsyncStorage is used for non-secret settings/preferences.
- Astrology endpoint coverage is broad: horoscope, Vedic extras, Panchanga, Muhurta, Gochar, Numerology, Lal Kitab, Marriage Timing, Shadbala, Planet Strength, Jaimini, BNN, Marriage Intelligence, Past Life, Spiritual Journey, Chart Comparison, Celebrities, Hora, Planetary Hora, Calendar, and Horizon.
- Matrimony/chat endpoint coverage includes search, recommendations, profile, likes, shortlist, visitors, interests, connections, requests, blocks, chats, messages, typing, translation, icebreakers, Pusher, and media.
- Wisdom endpoint coverage includes library, chat, council, journal, voice quota/session/TTS, and Graha Katha progress.

### Feature parity matrix

| Feature | Web | Mobile | Difference | Recommendation |
|---|---|---|---|---|
| Auth/login/register/reset/verification | Yes | Yes | Mobile uses a separate client/session adapter | Add shared contract tests and test expiry/revocation. |
| Workspace mode switching | Yes | Curated single tab shell; no equivalent explicit three-mode switcher verified | Mobile exposes Wisdom/astrology through routes and Explore, not the same workspace navigation model | Add a clear mode context/capability model before calling parity complete. |
| Astrology Home | Yes | Home/Kundli combination | Mobile has summary but not identical information architecture | Use shared product contract, adapt layout natively. |
| D1 chart styles | North/South/East | Charts screen advertises all styles; separate route parity not verified | Need verify actual rendered East/South data on device | Add screen-level contract test and device pass. |
| Divisional charts | Yes | Charts and advanced routes | Mobile does not expose every web route as an obvious destination | Keep under Charts with search/filter. |
| Dashas/Yogas/Nakshatra | Yes | Dasha, Yogas, Chart Insights | Mobile combines some details rather than copying web pages | Good adaptation; ensure evidence and empty states match. |
| Predictions | Yes | No obvious dedicated `predictions.tsx` route | Mobile has Horoscope/Calendar/Marriage Timing but no exact parity screen | Add only after defining daily versus life-timing contract. |
| Panchanga/Muhurta/Gochar/Hora | Yes | Yes, including Planetary Hora | Mobile has broad coverage | Production API/date/timezone tests needed. |
| Prashna | Yes | Yes: list/ask/detail | Close parity | Verify delete/AI interpretation and deep links. |
| Life Timeline/Vedic Calendar | Yes | `calendar.tsx` and `vedic-calendar.tsx` | Shared concepts may differ in grouping | Use explicit view naming and shared response contract. |
| Strength/Shadbala/Ashtakavarga/Jaimini/BNN | Yes | Yes via screens/advanced modules | Mobile report types are broad and modules are catalogue-based | Add typed module contracts and report methodology UI. |
| Marriage Intelligence | Yes | Yes | Mobile advanced module and Marriage Timing are separate | Link personal report, compatibility, and AI explanation clearly. |
| Numerology/Lal Kitab/Spiritual Journey | Yes | Yes | Mobile exposes them through Explore | Good parity; clarify systems and disclaimers. |
| Remedies & Sadhana | Web has a distinct route | No clearly named mobile equivalent; Lal Kitab exists | Mobile may collapse the concepts | Decide and label the distinction. |
| Graha Katha | Yes | Yes | Mobile has path/progress | Strong parity opportunity. |
| Celebrity astrology/chart comparison | Yes | Yes | Mobile has celebrity list/detail/compare | Verify filters and all comparison data. |
| AI Guru | Yes | Yes | Mobile uses agent chat | Need unified conversation/evidence contract. |
| Marriage Guru | Yes | Yes | Mobile route exists | Verify same deterministic evidence and entitlement. |
| Wisdom/Sages/Journal | Yes | Yes | Mobile has dedicated screens/components | Voice/deep-link/device behavior not verified. |
| Consultation | Yes | Yes listing/detail | Mobile voice/text parity not fully established | Test provider state, quota, and booking transitions. |
| Matrimony discovery | Yes | Yes | Different navigation shape | Use one capability manifest and preserve native UX. |
| Compatibility | Yes | Yes | Mobile report is rich but dense | Add simplified summary and expand technical detail. |
| Chat/realtime/media/translation | Yes | Yes | Mobile has fallback polling; native media needs device test | Verify background/resume, duplicate send, upload failure, and privacy. |
| Notifications | Yes | Yes | Native notification registration/deep linking not fully verified | Run cold/warm physical-device matrix. |
| Billing/subscription | Yes | Yes billing screen | Native checkout handoff/provider behavior not verified | Test Razorpay/Stripe handoff and server verification on device. |
| Profile/privacy/settings | Yes | Yes | Web has more settings routes; mobile has compact settings/privacy | Add missing security/blocked/export/deletion parity if product requires it. |
| Reports/downloads | Web route exists | No obvious equivalent | Mobile cannot be called full parity | Define mobile share/download strategy. |

### Mobile-specific blockers

1. `npm run doctor` is broken because the script calls `expo-doctor`, but the executable is unavailable.
2. No EAS/native build or physical-device verification was performed.
3. Mobile API types are permissive for advanced reports, making backend drift easy to miss.
4. There is no explicit mobile feature-capability manifest synchronized with web.
5. There is no verified offline mutation queue or idempotency strategy for mutations.
6. Pusher, notifications, media, voice, deep links, SecureStore, and checkout require device testing.

## 14. Production and operations readiness

### Present configuration evidence

- Web build, typecheck, lint, and full tests pass locally.
- Expo app has package/bundle identifiers, notification plugin, image-picker permissions, SecureStore plugin, deep-link scheme, Android notification permission, and EAS project ID.
- Web has `/api/health` and `/api/ready` routes in source.
- Swiss Ephemeris native dependency and ephemeris files are present in the web repository.
- Stripe/Razorpay, Cloudinary, OpenAI/Gemini, Pusher, Redis, Mongo, and Better Auth are represented in code/config helpers.

### Not production verified

- Mongo connectivity and production indexes.
- Ephemeris native module/data availability in Vercel runtime.
- Redis availability and fail-closed rate-limit behavior.
- AI provider keys/model routing/fallback.
- Razorpay/Stripe live verification and webhook delivery.
- Cloudinary upload and media policy.
- Pusher channel authorization and event delivery.
- Email verification/reset delivery.
- Mobile push token registration and notification deep links.
- EAS credentials and Android/iOS native build.
- Deployed authenticated workflows.

The production URL could not be safely verified from the available environment, so no production health claim is made.

## 15. What to keep, improve, merge, move, add and deprecate

### KEEP

- Deterministic Swiss Ephemeris chart pipeline.
- Stored Horoscope/Dasha source of truth.
- Astrology advanced engines with visible methodology/limitations.
- Matrimony connection and chat safety checks.
- Pusher authorization and participant checks.
- Server-side billing verification.
- Mobile shared UI primitives and React Query data layer.
- Wisdom Journal and Sage learning/reflection direction.

### IMPROVE

- First-run intent selection and setup guidance.
- Evidence presentation and confidence language.
- Matrimony trust, verification, privacy, block/report, and connection state.
- Calendar performance and life-versus-Vedic separation.
- Mobile native QA and API contract typing.
- Responsive long reports/tables and accessibility.
- AI provider/latency/error/streaming observability.

### MERGE PRESENTATION

- Planet Strength + Shadbala.
- My Kundli + chart style selector + divisional chart entry.
- Nakshatra + Varna/Gana context.
- Matches/Search/Shortlist/Visitors into a clearer Discover and Connections Hub while preserving data states.
- AI infrastructure and evidence services, while keeping AI Guru, Marriage Guru, and Sage identities separate.

### MOVE

- Celebrity/chart comparison to Explore & Compare.
- Technical BNN/Jaimini/Ashtakavarga to Advanced Analysis.
- Spiritual Journey and Graha Katha to Guidance & Learning.
- Numerology to Explore/Systems with explicit non-astrology labeling.

### ADD

- Shared capability/entitlement manifest.
- Evidence IDs and report provenance.
- Production smoke-test suite.
- Mobile offline mutation/idempotency policy.
- Trust verification levels and safety operations.
- Prediction journal/outcome tracking.
- Consent-based alerts after durable job infrastructure exists.

### DEPRECATE OR REMOVE

Do not delete calculation engines now. Deprecate only duplicate navigation entries after redirects and analytics validation. Potential future deprecations are:

- duplicate chart route presentations;
- ambiguous generic Remedies naming if it has no independent ruleset;
- unbounded duplicate AI personas that do not have distinct user value;
- stale architecture documentation after replacement documentation is published.

## 16. Proposed KUNDLIV structure

```text
Workspace switcher
├── Astrology — understand my chart, timing and guidance
├── Matrimony — discover compatible connections and build relationships
└── Wisdom — learn, reflect and explore traditional knowledge

Shared account
├── Profile and photos
├── Notifications
├── Billing / Premium
├── Privacy, security and blocked users
├── Language / appearance
└── Help and support
```

Astrology:

```text
Home
├── Today at a glance
├── Current Dasha and Gochar
├── Recommended next action
└── Goal reports
My Chart
├── Chart overview and style selector
├── Planets & Nakshatra
├── Dashas
├── Yogas & Doshas
├── Divisional Charts
└── Birth Details
Today & Timing
├── Today's Reading
├── Panchanga / Muhurta
├── Gochar
├── Hora
├── Prashna
└── Life Timeline / Vedic Calendar
Advanced
├── Planetary Strength / Shadbala
├── Ashtakavarga
├── Jaimini
├── BNN
└── Marriage Intelligence
Explore & Compare
├── Celebrity Charts
├── Chart Comparison
├── Numerology
└── Celestial Horizon
Guidance & Learning
├── AI Guru
├── Remedies & Practice
├── Lal Kitab
├── Graha Katha
├── Spiritual Journey
└── Consultation
```

Matrimony:

```text
Home
├── Profile readiness
├── Recommended next action
└── Pending connection state
Discover
├── Matches
├── Search and filters
├── Saved/shortlisted
└── Visitors
Understand
├── Profile details
├── Compatibility summary
├── Technical compatibility details
└── Marriage timing / precautions
Connect
├── Interests
├── Requests
├── Connections Hub
├── Chat
└── Relationship Journey
Safety
├── Privacy/visibility
├── Block/report
└── Support
```

Wisdom:

```text
Home
├── Continue conversation
├── Recommended learning theme
└── Journal prompt
Guides
├── Sage directory
├── Guide profile
├── Ask the Sages
└── Voice
Journal
├── Saved insights
├── Reflection prompts
└── Learning progress
```

## 17. Prioritized roadmap

### P0 — Critical trust and release readiness

| Item | Workspace | Files/modules | Dependency | Complexity | Impact |
|---|---|---|---|---|---|
| Run authenticated production smoke tests | All | Deployment/env, API routes | Test accounts and provider access | Medium | Very high |
| Validate native EAS build and physical-device matrix | Mobile | `app.json`, `eas.json`, notifications/auth/media | EAS credentials/devices | Medium | Very high |
| Fix/replace mobile Expo Doctor script | Mobile | `package.json`, Expo tooling | Correct CLI dependency | Small | High |
| Confirm Swiss Ephemeris concurrency and deployment safety | Astrology | `swiss-ephemeris.ts`, health checks | Reference fixtures | Medium/Large | Very high |
| Establish privacy/retention/deletion contract | All | profile/chart/chat/AI models and APIs | Product/legal decision | Large | Very high |

### P1 — Product foundation

| Item | Workspace | Files/modules | Dependency | Complexity | Impact |
|---|---|---|---|---|---|
| Publish one current architecture/API contract document | All | docs and API types | Confirm Mongo source of truth | Small | High |
| Shared capability/entitlement manifest for web/mobile | All | navigation, endpoints, subscription gates | API version contract | Medium | High |
| Consolidate chart/strength/calendar presentation | Astrology | navigation, chart, calendar, strength pages | Analytics/deep-link plan | Medium | High |
| Central evidence bundle with IDs and confidence policy | Astrology/AI | horoscope, reports, agents, tools | Stable response schema | Large | Very high |
| Connections Hub and trust/safety workflow | Matrimony | relationship services/pages/mobile routes | Verification policy | Large | Very high |
| Typed mobile API contracts for report modules | Mobile | `src/api/types`, endpoints, hooks | Backend response inventory | Medium | High |
| Add responsive/accessibility regression matrix | Web/mobile | shared UI and test harness | Browser/device targets | Medium | High |

### P2 — Product enhancement

| Item | Workspace | Dependency | Complexity | Impact |
|---|---|---|---|---|
| Prediction journal/outcomes | Astrology | Evidence bundle and journal model | Medium | High |
| Consent-based Dasha/Gochar alerts | Astrology | Durable jobs/notifications | Large | High |
| Guided Wisdom learning paths | Wisdom | Guide content taxonomy and progress | Medium | Medium/High |
| Saved/shareable reports with privacy controls | All | Report serialization and access policy | Medium | High |
| Simplified compatibility summary with expandable technical detail | Matrimony | Report contract | Medium | High |
| Mobile offline mutation/idempotency policy | Mobile/All | API idempotency keys and conflict rules | Large | High |

### P3 — Future opportunities

| Item | Workspace | Dependency | Complexity | Impact |
|---|---|---|---|---|
| Pratyantar Dasha with selected tradition and fixtures | Astrology | Methodology decision | Large | Specialist |
| Practitioner/research mode | Astrology | Evidence IDs and calculation metadata | Medium | Specialist |
| Formal Lal Kitab tradition registry | Astrology | Source corpus and reference cases | Large | Specialist |
| Cross-mode personalized home | All | Consent, capability, recommendation policy | Large | High but optional |
| Advanced report exports and sharing | All | Privacy and rendering pipeline | Medium | Medium/High |

## Final conclusion

KUNDLIV already has the difficult foundations: deterministic astrology services, real persistence, protected APIs, relationship state, chat authorization, billing verification, and a substantial mobile client. It should not respond to its current complexity by adding more disconnected features.

The premium product is the same feature set made legible and trustworthy:

- one clear reason to enter each mode;
- one source of truth for chart facts;
- one evidence contract for AI and reports;
- one understandable Matrimony trust and connection journey;
- one reflective Wisdom identity;
- one capability contract shared by web and mobile;
- verified production and physical-device behavior.

Until those are complete, classify the product as **feature-rich and locally healthy, but not fully production-verified or parity-complete**.
