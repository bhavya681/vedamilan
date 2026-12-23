# KUNDLIV — Complete Feature Inventory

**Audit date:** 23 December 2026  
**Evidence rule:** A route, component or API is not treated as proof of a complete user journey. Status reflects source inspection plus safe local checks, not production or physical-device verification.

## Status legend

- **Implemented and locally evidenced:** source, route/API wiring and relevant tests or concrete persistence are present.
- **Implemented, broader verification required:** substantial source exists, but production/provider/device/end-to-end behavior was not proven.
- **Partial:** some screens or services exist, but important parts of the expected journey are absent, duplicated, or not demonstrably connected.
- **UI/route present, integration uncertain:** navigation or presentation exists, while backend/real-data behavior was not sufficiently proven.
- **Not evidenced:** no reliable implementation evidence found during this audit.

## Repository inventory

| Repository | Current inventory |
|---|---|
| Web | 123 page route files under `src/app`; 80 API route handlers under `src/app/api` |
| Mobile | 80 Expo route files under `app`; centralized endpoint modules under `src/api/endpoints` |
| Web quality baseline | 66 test files / 379 tests passed; typecheck, lint and production build passed locally |
| Mobile quality baseline | 6 test files / 30 tests passed; typecheck passed; lint has 3 warnings; Expo Doctor unavailable |

## Astrology feature inventory — web

| Feature | Main web routes/components | Data/calculation source | Status | Notes |
|---|---|---|---|---|
| Astrology home | `/dashboard/astrology` | Dashboard services, profile/chart context | Implemented and locally evidenced | Primary mode landing surface |
| Birth details | `/dashboard/birth-details` | Profile/birth-details API and Mongoose model | Implemented and locally evidenced | Birth date/time/place/timezone are foundational inputs |
| Kundli overview | `/dashboard/kundli` | Horoscope service and persisted horoscope | Implemented and locally evidenced | Chart summary and entry point |
| North/South/East chart views | `/dashboard/kundli/north`, `/south`, `/east`, chart routes | Deterministic chart output + SVG/chart components | Implemented and locally evidenced | Convention and display differences need clear explanation |
| Planetary placements | `/dashboard/kundli/planets` | Swiss Ephemeris/horo service | Implemented and locally evidenced | Table-oriented chart facts |
| Nakshatra/profile | `/dashboard/kundli/nakshatra`, `/natal-profile` | Horoscope/nakshatra catalog | Implemented and locally evidenced | Includes Nakshatra/Varna/Gana-style insights |
| Dashas | `/dashboard/kundli/dasha`, `/dashboard/astrology/dasha` | Dasha engine/persisted dasha | Implemented and locally evidenced | Maha/antar context is present; pratyantar completeness needs convention-level verification |
| Divisional charts/Vargas | `/dashboard/kundli/charts`, `/dashboard/astrology/divisional-charts` | Varga engine | Implemented and locally evidenced | Broad chart support; approximate/fallback concerns need continued validation |
| Yogas and Doshas | `/dashboard/kundli/yogas`, `/raja-yogas`, `/yogas/raja`, `/dashboard/astrology/yogas` | Rule engines and deterministic chart data | Implemented and locally evidenced | Presentation has overlapping legacy/canonical paths |
| Horoscope / today reading | `/dashboard/horoscope` | Horoscope service and rules | Implemented and locally evidenced | Interpretive output; not a guarantee |
| Predictions | `/dashboard/predictions` | Rule engines, dasha/gochar context and AI paths | Implemented, broader verification required | Evidence-bundle consistency across all prediction paths is not fully proven |
| Gochar/transits | `/dashboard/kundli/gochar`, `/dashboard/astrology/gochar` | Gochar service/Swiss Ephemeris | Implemented and locally evidenced | Multiple legacy/canonical paths |
| Panchanga | `/dashboard/astrology/panchanga` | Panchanga service/Swiss Ephemeris | Implemented and locally evidenced | Local-day and transition tests exist |
| Muhurta | `/dashboard/astrology/muhurta` | Muhurta service/ephemeris | Implemented and locally evidenced | Date/activity inputs |
| Hora Kundali | `/dashboard/astrology/hora` | Hora service | Implemented and locally evidenced | Hora tests exist |
| Planetary Hora | API/service and mobile route | Astrology endpoint | Implemented, broader verification required | Web presentation is less prominent than API/mobile coverage |
| Prashna Kundali | `/dashboard/astrology/prashna` and API | Persisted Prashna + ephemeris + interpretation | Implemented and locally evidenced | Ask, history, delete/interpret routes exist |
| Vedic Calendar / Life Timeline | `/dashboard/calendar`, `/dashboard/astrology` timing surfaces | Calendar/life event services | Implemented, broader verification required | Calendar synthesis is expensive and prediction confidence needs careful UX |
| Planet Strength | `/dashboard/astrology/planet-strength` | Strength service | Implemented and locally evidenced | Deterministic report surface |
| Shadbala | `/dashboard/astrology/shadbala` | Shadbala service | Implemented and locally evidenced | Tests and page exist |
| Ashtakavarga | `/dashboard/astrology/ashtakavarga` | Ashtakavarga service | Implemented and locally evidenced | Tests/page exist |
| Jaimini | `/dashboard/astrology/jaimini` | Jaimini service/interpreter | Implemented and locally evidenced | Phase 2 includes Karaka, Argala, Arudha/Chara Dasha work; convention disclosure remains important |
| BNN | `/dashboard/astrology/bnn` | BNN service/interpreter | Implemented and locally evidenced | Jupiter groups, degree sequence and integration tests exist |
| Marriage Intelligence | `/dashboard/astrology/marriage-intelligence` | Marriage intelligence rules + chart | Implemented, broader verification required | AI evidence and contradictory-factor coverage need audit-level guarantees |
| Marriage timing | `/dashboard/kundli/marriage-timing` and API | Dasha/transit/rule services | Implemented, broader verification required | Timing language must remain probabilistic and transparent |
| Chart comparison | `/dashboard/astrology/chart-comparison`, `/dashboard/matches/compare` | Comparison API and charts | Implemented, broader verification required | Two entry contexts should be clearly differentiated |
| Celebrity charts | `/dashboard/astrology/celebrities` | Catalog, image and comparison APIs | Implemented and locally evidenced | Similarity/filter/comparison routes exist |
| Numerology | `/dashboard/astrology/numerology` | Numerology domain service | Implemented and locally evidenced | Separate system from chart interpretation |
| Celestial Horizon | `/dashboard/astrology/north-horizon` | Horizon/ephemeris service | Implemented and locally evidenced | Live/birth modes exist in API/mobile coverage |
| AI Guru | `/dashboard/ai-insights` and AI routes | Mastra tools, deterministic services, evidence bundle | Implemented, broader verification required | Server-bound identity and no-invention instructions exist |
| Consultation | `/dashboard/consultation/*` | Astrologer/chat/voice routes | Partial / broader verification required | Screens and APIs exist; provider, scheduling and operational completion not proven |
| Remedies / Sadhana | `/dashboard/remedies`, `/dashboard/astrology/remedies` | Rule/content paths | Implemented, broader verification required | Avoid overclaiming guaranteed outcomes |
| Lal Kitab | `/dashboard/astrology/lal-kitab` | Lal Kitab-inspired service | Implemented, methodology-limited | Not a verified complete classical implementation |
| Graha Katha | `/dashboard/kundli/graha-katha/*` | Catalog/progress model/API | Implemented and locally evidenced | Educational learning path and progress |
| Spiritual Journey | `/dashboard/astrology/spiritual-journey` | Service/API | Implemented, broader verification required | Reflective output requires clear limitations |
| Past-life deeds | API and related advanced paths | Deterministic/interpretive service | Implemented, broader verification required | Sensitive claims need careful framing |

## Matrimony feature inventory — web

| Feature | Main routes/APIs | Status | Evidence and open verification |
|---|---|---|---|
| Matrimony home | `/dashboard/matrimony` | Implemented and locally evidenced | Workspace landing and recommendations entry |
| Profile view/edit | `/dashboard/profile`, `/dashboard/profile/edit`, `/api/profile` | Implemented and locally evidenced | Shared profile foundation |
| Birth profile | `/dashboard/birth-details`, `/api/birth-details` | Implemented and locally evidenced | Shared with Astrology |
| Partner preferences | `/dashboard/preferences`, situational route, `/api/preferences` | Implemented and locally evidenced | Preference and situational alignment support |
| Search and filters | `/dashboard/search`, `/dashboard/search/filters`, `/api/search` | Implemented and locally evidenced | Search journey exists |
| Matches/recommendations | `/dashboard/matches`, `/dashboard/recommendations`, `/api/matches`, `/api/recommendations` | Implemented and locally evidenced | Ranking/compatibility services have tests |
| Match profile/detail | `/dashboard/matches/profile`, `/api/matches/[userId]` | Implemented, broader verification required | Privacy and visibility rules need end-to-end testing |
| Compatibility | `/dashboard/compatibility`, `/dashboard/compatibility/report`, `/api/compatibility` | Implemented and locally evidenced | Guna/compatibility-style deterministic output and report UI |
| Marriage Intelligence | Astrology route/API | Implemented, broader verification required | Connected conceptually; evidence contract coverage must be proven |
| Precautions | `/dashboard/matrimony/precautions`, API | Implemented, broader verification required | Sensitive chart caution UX needs clear limits |
| Likes/interests | `/dashboard/likes`, `/api/likes`, `/api/interests` | Implemented, broader verification required | State transitions and notifications not fully E2E verified |
| Shortlist | `/dashboard/shortlisted`, `/api/shortlist` | Implemented, broader verification required | Core data path exists |
| Visitors | `/dashboard/visitors`, `/api/visitors` | Implemented, broader verification required | Privacy visibility requires production testing |
| Connection requests | `/dashboard/connections`, `/api/connections/requests*` | Implemented, broader verification required | Accept/reject/remove/block flows exist in source |
| Blocks | Settings/blocks route and `/api/blocks` | Implemented, broader verification required | Authorization and complete hiding semantics need E2E coverage |
| Messaging/chat | `/dashboard/messages`, `/dashboard/chat`, `/api/chats*` | Implemented, broader verification required | Pagination, optimistic send, typing, media, translation and Pusher routes exist |
| Notifications | `/dashboard/notifications`, `/api/notifications` | Implemented, broader verification required | Deep-link mapping and delivery require provider/device verification |
| Subscription restrictions | Billing/premium routes and services | Implemented, broader verification required | Entitlement tests exist; production payment/provider behavior not verified |
| Moderation/reporting | Reports/admin-related routes exist | Partial | Full user safety and moderation lifecycle was not proven as a complete Matrimony journey |

## Wisdom feature inventory — web

| Feature | Main routes/data | Status | Notes |
|---|---|---|---|
| Wisdom home | `/dashboard/vedic-wisdom` | Implemented and locally evidenced | Visible mode label is Wisdom; legacy route remains |
| Guide catalog | `src/domain/wisdom/guides.ts`, Wisdom components | Implemented and locally evidenced | Structured guide metadata and portraits |
| Individual guide | `/dashboard/vedic-wisdom/[guideId]` | Implemented and locally evidenced | Guide detail and entry points |
| Ask the Sages | `/dashboard/vedic-wisdom/ask-the-sages` | Implemented, broader verification required | Council/guide question flow |
| Guide chat | `/dashboard/vedic-wisdom/[guideId]/chat` | Implemented and locally evidenced | Conversation history and response handling |
| Council chat | Wisdom API/agent tools | Implemented, broader verification required | Distinct council mode exists; long-term differentiation needs evaluation |
| Voice guidance | `/dashboard/vedic-wisdom/[guideId]/voice`, voice APIs | Implemented, broader verification required | TTS/provider/browser behavior not production verified |
| Wisdom Journal | `/dashboard/vedic-wisdom/journal`, `/api/wisdom/journal` | Implemented and locally evidenced | Saved reflections and private data boundary require production validation |
| Graha Katha | `/dashboard/kundli/graha-katha/*` | Implemented and locally evidenced | Learning/progress feature shared with Astrology |
| Spiritual Journey | Astrology route/API | Implemented, broader verification required | Reflective progression rather than deterministic forecast |

## Shared platform inventory

| Capability | Web evidence | Mobile evidence | Status |
|---|---|---|---|
| Authentication/session | Better Auth/session routes, middleware, session helpers | Auth endpoints, SecureStore/tokenStore, SessionProvider | Implemented; refresh/device/production verification required |
| Onboarding | Auth/onboarding/dashboard pages | Welcome, register and onboarding routes | Implemented; full cross-client parity needs testing |
| Profile | Profile/edit/photo routes and APIs | Profile/edit/photos/settings routes/endpoints | Implemented, broader verification required |
| Billing | Billing, checkout, invoice, Stripe/Razorpay routes | Billing screen and billing endpoint | Implemented, payment provider verification required |
| Notifications | Web notification route/page | Mobile notifications endpoint and native notification module | Implemented, delivery/deep-link verification required |
| Chat | Chat/messages/media/typing/translate/Pusher | Chat thread/list, media, Pusher realtime | Implemented, physical-device/realtime failure testing required |
| AI | Mastra agents/tools, AI routes | AI Guru and AI endpoint modules | Implemented, evidence parity and cost/latency verification required |
| Themes/localization | Web i18n/theme/navigation catalogs | Theme provider and locale screen | Implemented, locale completeness and visual QA required |
| Media | Cloudinary-backed uploads | Expo image picker/media | Implemented, upload security and device behavior require verification |
| Support/contact | Web landing/support/contact routes | Mobile support route | Implemented at surface level |

## Web/mobile parity matrix

| Capability | Web status | Mobile status | Parity | Notes |
|---|---|---|---|---|
| Auth/onboarding | Broad | Broad | High | Session mechanics differ; mobile refresh rotation not evidenced |
| Birth profile/chart | Broad | Broad | High | Native/mobile display and device QA not complete |
| Basic astrology | Broad | Broad | High | Mobile uses centralized astrology endpoint module |
| Advanced astrology | Broad | Many routes: Jaimini, BNN, strength, Hora, Prashna, celebrity, comparison, calendar | Medium-high | Web has more navigation depth and some route duplication |
| Vedic Calendar/Life Timeline | Broad | Calendar/Vedic Calendar routes | Medium | Exact synthesis and output parity require fixture comparison |
| Matrimony discovery | Broad | Discover/search/match/profile | Medium-high | Web has more adjacent pages; production permission parity unverified |
| Chat | Broad | Broad | High | Realtime/native media needs physical-device testing |
| Wisdom | Broad | Rishi/wisdom aliases, SageChat, journal/voice routes | Medium-high | Visible mode now Wisdom; legacy route identifiers remain |
| Billing | Broad | Billing screen/API | Medium | Checkout handoff/server verification and platform-specific behavior unverified |
| Notifications | Web list/deep links | Native notification module/deep-link targets | Medium | Push provider and cold-start tests pending |
| Offline mutation support | Not established as general feature | No durable general mutation queue found | Low | Chat clientMessageId is not a universal offline strategy |
| Native release behavior | N/A | EAS config exists | Unverified | No physical device or EAS build in this audit |

## Current feature relationship judgment

KUNDLIV has more implemented capability than the visible navigation consistently communicates. The main inventory problem is therefore not simply “missing features”; it is the combination of duplicated/legacy routes, uneven parity, incomplete end-to-end proof, and unclear boundaries between deterministic calculation, rule interpretation and AI explanation.

