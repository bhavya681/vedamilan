# KUNDLIV Astrology Module Audit

Audit date: 2026-12-23  
Audited project: `E:\vedamilan` (`vedamilan-ai`)  
Production URL supplied: `https://vedamilan-lihn.vercel.app`  
Scope: source and test audit only. No existing feature, API, schema, calculation, UI, or configuration was changed.

## Executive summary

The Astrology Mode is substantially implemented. It is not a mock shell: natal charts are calculated by a server-side Swiss Ephemeris wrapper, persisted as MongoDB `Horoscope` and `Dasha` documents, and reused by most analysis pages. The application has separate Parashari, Jaimini, BNN, Panchanga/Gochar, Lal Kitab, numerology, Prashna, celebrity comparison, consultation, and AI pathways.

The largest product issue is information architecture, not a lack of astrology pages. The same chart workspace is reachable through both `/dashboard/kundli/*` and `/dashboard/astrology/*`; `Horoscope`, `Predictions`, `Calendar`, `Gochar`, and marriage timing consume related but different layers; and the sidebar exposes calculation-oriented destinations before user goals. Several aliases and redirects are evidence of this overlap, including `routes.lalKitab` and `routes.remedies` pointing to the same route and `routes.yogas` pointing to the Kundli transit page.

The largest technical risks are:

1. Swiss Ephemeris configuration is held in mutable process-global state. Concurrent requests for different ayanamshas can theoretically affect one another because `set_sid_mode` mutates the native module before calculations.
2. The chart uses a Placidus-derived sidereal Ascendant but assigns stored planet houses with whole-sign counting. This is valid as a documented hybrid convention, but it must not be presented as a full Placidus chart or silently mixed with other house assumptions.
3. The Chara Dasha implementation is explicitly one selected convention with a configurable one-year scale, not a complete multi-tradition implementation. This is documented in the response and should remain visibly labelled.
4. Lal Kitab is a deterministic, house-based Lal Kitab-style layer, but it is not a complete classical Lal Kitab implementation. The source explicitly describes it as inspired and explain-only; Varshphal, sleeping/awakened planets, Rin concepts, Masnui planets, and a source lineage are not implemented.
5. Build verification is currently blocked by Windows filesystem access to `.next/trace`, `.next/trace-build`, `.next/lock`, and `tsconfig.tsbuildinfo`. The horoscope tests and ESLint passed, but a production build and semantic TypeScript check cannot be claimed as passed.

Recommended product direction: keep the engines and advanced pages, introduce one Astrology workspace with goal-led entry points, make Kundli the chart source of truth, make AI Guru the evidence-grounded interpretation layer, and move technical methods such as BNN, Jaimini, Shadbala, and Ashtakavarga into an Advanced Analysis area. Do not remove advanced functionality until usage and correctness validation support it.

## Verification record

| Check | Result | Evidence / limitation |
|---|---|---|
| Source inspection | Completed | Routes, pages, API routes, services, models, UI components, and navigation configuration inspected in `E:\vedamilan`. |
| Horoscope test suite | Passed | `npm.cmd run test:horoscope`: 30 test files, 173 tests passed. |
| ESLint | Passed | `npm.cmd run lint` exited 0 with no output. |
| TypeScript | Blocked | `npm.cmd run typecheck` failed before semantic diagnostics because it could not write `E:\vedamilan\tsconfig.tsbuildinfo` (`EPERM`). |
| Production build | Blocked | `npm.cmd run build` failed before compilation while opening `.next\trace`, `.next\trace-build`, and acquiring `.next\lock` (`EPERM` / access denied). |
| Deployed website | Not source-verified | The supplied Vercel URL was not accessible through the available browser tool. A logged-in browser/device pass is still required. |
| Mobile app | Not included in this source audit | `E:\vedamilanmobileapp` exists as a separate project, but this audit was scoped to the VedaMilan/Kundliv web project supplied in the request. |
| Physical-device/browser matrix | Not performed | Requires a running deployed session, test accounts, and devices. |

The working tree already contained user changes and `KUNDLIV_JAIMINI_BNN_UX_AUDIT.md` before this audit. Those changes were preserved and not modified by this audit.

## Part 1 — Complete feature inventory

### 1.1 Navigation inventory

The current Astrology sidebar is defined in `src/config/navigation.ts` and icon/active-route handling is in `src/config/dashboard-nav.ts`.

| Section | Page / route | Actual functionality | Backend/API and calculation path | Status |
|---|---|---|---|---|
| Main | Astrology home — `/dashboard/astrology` | Dashboard summary, birth/profile state, chart snapshot, AI insight teaser, Gochar highlights, feature links | `/api/auth/me`, `/api/profile`, `/api/horoscope`, `/api/ai/insights`, `/api/gochar`; `resolveCurrentDasha` is also used in page code | Implemented; aggregation page, not a separate calculation engine |
| Chart | My Kundli — `/dashboard/kundli` | Chart hub, D1 links, key chart facts, analysis links, setup state | `/api/horoscope`, `/api/horoscope/vedic-extras`; `HoroscopeService`, chart builder, dasha | Implemented |
| Chart | North chart — `/dashboard/kundli/north` | North Indian D1 chart view | Stored `chartNorth` from `/api/horoscope` and chart components | Implemented |
| Chart | South chart — `/dashboard/kundli/south` | South Indian D1 chart view | Stored `chartSouth` from `/api/horoscope` | Implemented |
| Chart | East chart — `/dashboard/kundli/east` | East Indian D1 chart view | Stored `chartEast` from `/api/horoscope` | Implemented |
| Chart | Planet table — `/dashboard/kundli/planets` | Planet sign, house, degree, dignity, Nakshatra and links to Graha Katha | `/api/horoscope`; persisted planet rows | Implemented |
| Chart | Charts / Vargas — `/dashboard/kundli/charts`, `/dashboard/astrology/divisional-charts` | Chart catalogue and D1/D2/D3/D4/D7/D9/D10/D11/D12/D16/D20/D24/D27/D30/D40/D45/D60 views; Moon and Sun reference charts | `/api/horoscope/vedic-extras`; `varga.ts`, `chart-variants.ts`, `navamsa-chart.ts` | Implemented; duplicated entry points |
| Chart | Dashas — `/dashboard/astrology/dasha`, `/dashboard/kundli/dasha` | Vimshottari Maha/Antar timeline and current period | `/api/horoscope` / `useHoroscope`; `dasha-engine.ts` | Implemented; duplicated entry points |
| Chart | Yogas — `/dashboard/astrology/yogas`, `/dashboard/kundli/yogas`, `/dashboard/kundli/raja-yogas` | Yoga/dosha lists, categories, Raja Yoga filtering and insights | `/api/horoscope/vedic-extras`; `detectYogas`, `detectDoshas`, yoga catalog/filter/insight modules; some routes redirect | Implemented; overlapping/redirected |
| Chart | Nakshatra — `/dashboard/astrology/nakshatra`, `/dashboard/kundli/nakshatra` | Planet and Lagna Nakshatra details, pada/deity/meaning content | `/api/horoscope`; `nakshatra-catalog.ts` and constants | Implemented; duplicated entry points |
| Chart | Celebrities — `/dashboard/astrology/celebrities` | Similarity discovery, filters, minimum score, comparison, D9/chart and yoga comparison | `/api/astrology/celebrities`, `/similar`, `/compare`, `/image`; celebrity catalogue/chart/similarity/comparison services | Implemented |
| Chart | Varna & Gana / Natal profile — `/dashboard/kundli/natal-profile` | Natal Koota-derived Varna/Gana and profile-level chart characteristics | `/api/horoscope/vedic-extras`; `natal-koota.ts` and stored Moon/Nakshatra | Implemented; functionally adjacent to Nakshatra |
| Chart | Numerology — `/dashboard/astrology/numerology` | Mulank, Bhagyank, name number, personal year, combinations and chart connection | `/api/numerology`, `/api/profile`, `/api/horoscope`; `src/domain/numerology/*` | Implemented; separate system, not a chart calculation |
| Today | Horoscope — `/dashboard/horoscope` | Short personal horoscope, current dasha/gochar context, quick links | `/api/horoscope`, `/api/ai/insights`, `/api/gochar` | Implemented; purpose overlaps Predictions |
| Today | Predictions — `/dashboard/predictions` | Longer/period-based personal predictions and timing-oriented cards | Page/API traces include calendar and timing services; `life-events-calendar.ts`, `timing-prediction.ts` are the core rule layers | Implemented; purpose needs clearer separation from Horoscope/Calendar |
| Today | Panchanga — `/dashboard/astrology/panchanga` | Tithi, Nakshatra, Yoga, Karana, sunrise/sunset, Rahu Kalam/Yamaganda/Gulika/Abhijit, Muhurta tab | `/api/panchanga`; `computePanchanga`, `computeMuhurta`, Swiss rise/set and Sun/Moon positions | Implemented |
| Today | Muhurta — `/dashboard/astrology/muhurta` | Redirects into Panchanga with `tab=muhurta` | Same Panchanga endpoint and studio | Implemented as a route alias |
| Today | Gochar — `/dashboard/astrology/gochar`, `/dashboard/kundli/gochar`, `/dashboard/kundli/transit` | Current or selected-date transit chart, house-from-natal-Lagna rows, retrograde status, highlights | `/api/gochar`; `gochar.service.ts`, Swiss Ephemeris, stored natal chart/birth details | Implemented; duplicated route families |
| Today | Hora Kundali — `/dashboard/astrology/hora` | D2 Hora chart and planetary Hora for a selected date/place | `/api/astrology/hora`, `/api/astrology/planetary-hora`; `hora.service.ts` | Implemented |
| Today | Prashna Kundali — `/dashboard/astrology/prashna` | Question form, category, location/time context, saved history, chart result, delete and AI interpretation | `/api/prashna`, `/api/prashna/[id]`, `/api/prashna/[id]/interpret`; `prashna.service.ts`, Swiss Ephemeris, AI provider | Implemented |
| Today | Calendar — `/dashboard/calendar` | Life-event calendar, past/present/future phases, Dasha chapters, Gochar support, marriage windows and Vedic event calendar | `/api/calendar`; `LifeCalendarService`, `computeLifeEventsCalendar`, `computeVedicCalendar`, dated Gochar sampling | Implemented; combines two calendar concepts |
| Today | Horizon — `/dashboard/astrology/north-horizon` | Live/birth sky exploration, horizon/sky map, rising/setting bodies and deep links | `/api/celestial-horizon`; Swiss Ephemeris and sky components | Implemented |
| Analysis | Planet Strength — `/dashboard/astrology/planet-strength` | Planet strength summary and detail | `/api/astrology/planet-strength`; `planet-strength.ts` | Implemented |
| Analysis | Shadbala — `/dashboard/astrology/shadbala` | Six strength components, Virupas, Bhava Bala, explanatory notes | `/api/astrology/shadbala`; `shadbala.ts` | Implemented; overlaps Planet Strength in presentation |
| Analysis | Ashtakavarga — `/dashboard/astrology/ashtakavarga` | BAV/SAV matrices, bindu totals, sign/house views and transit-oriented interpretation | `/api/horoscope/vedic-extras`, `/api/gochar`; `ashtakavarga.ts` | Implemented; deterministic rule engine, source comments say it does not use Swiss Ephemeris directly |
| Analysis | Jaimini Karakas — `/dashboard/astrology/jaimini` | Chara Karakas, convention/retrograde options, profiles, Karakamsha, Chara Dasha, Argala, Arudha Padas and predictions | `/api/astrology/jaimini`; `jaimini.service.ts`, `chara-karaka.ts`, `jaimini-interpreter.ts`, `chara-dasha.ts`, `argala.ts`, `arudha-pada.ts`, `navamsa-chart.ts` | Implemented; advanced layer, methodology is explicitly convention-dependent |
| Analysis | BNN — `/dashboard/astrology/bnn` | Question focus, Jupiter groups, degree sequence, retrograde previous-sign option, patterns, activation, Saturn career and Nakshatra predictions | `/api/astrology/bnn`; BNN service, patterns, advanced/rule/interpreter modules, Gochar and Dasha | Implemented; practitioner-derived interpretation and limitations are surfaced |
| Analysis | Marriage Intelligence — `/dashboard/astrology/marriage-intelligence` | D1/D9, Parashari/Jaimini/BNN, Desh-Kaal-Patra, timing factors, cautions and marriage windows | `/api/astrology/marriage-intelligence`; `marriage-intelligence.ts`, timing/rules, D9, Gochar/Dasha | Implemented; overlaps compatibility/marriage timing |
| Guidance | AI Guru — `/dashboard/ai-insights` | Chart-aware chat, history, structured OpenUI responses, follow-ups, chart panels and evidence-grounded tool calls | `/api/ai/chat`, `/api/ai/insights`; Mastra agents/tools, OpenAI/Gemini selection, Mongo AI conversations | Implemented |
| Guidance | Consultation — `/dashboard/consultation` and nested routes | Astrologer directory, detail, text chat, voice session and quota | `/api/consultation/astrologers`, `/chat`, `/voice/session`; Mastra virtual astrologer and billing/quota services | Implemented; human/AI consultation boundary needs explicit product copy |
| Guidance | Remedies — `/dashboard/astrology/remedies`, `/dashboard/remedies` | Lal Kitab-style placements, Sutras, house scan, upayas, avoid guidance and links to Graha Katha | `/api/lal-kitab`; `lal-kitab.ts` | Implemented; `/dashboard/astrology/remedies` appears to be the same implementation as the `/dashboard/remedies` route family |
| Guidance | Lal Kitab — `/dashboard/remedies` | Same Lal Kitab report labelled as Lal Kitab | `/api/lal-kitab`; `lal-kitab.ts` | Implemented but duplicate naming/route alias |
| Guidance | Graha Katha — `/dashboard/kundli/graha-katha` and `...[grahaId]` | Nine-graha educational path, chapters, progress, bookmarks/insights and chart links | `/api/graha-katha/progress`; `src/domain/graha-katha/*`, progress service | Implemented |
| Guidance | Spiritual Journey — `/dashboard/astrology/spiritual-journey` | Dasha-linked spiritual themes and active planet guidance | `/api/astrology/spiritual-journey`; `spiritual-journey.ts`, Dasha display | Implemented, not a sidebar item in current `dashboardNav` |
| Guidance | Past-life deeds — linked through remedies/advanced pages | Past-life themed deterministic chart narrative | `/api/astrology/past-life-deeds`; `past-life-deeds.ts` | Implemented, not a top-level sidebar item |
| Account | Birth Details — `/dashboard/birth-details` | Birth date/time/place, coordinates, timezone, ayanamsha and chart preferences | `/api/birth-details`, profile service, `BirthDetails` model | Implemented; separate from profile but needs one canonical entry |
| Account | My Profile — `/dashboard/profile` and edit | Profile, photos, preferences and links to birth details/Kundli | `/api/profile`, photo/profile routes, profile model | Implemented |
| Account | Notifications — `/dashboard/notifications` | Notification list, unread state, deep-link routing and mark/open behavior | `/api/notifications` family; notification model and route mapping in page | Implemented |
| Account | Premium / Billing — `/dashboard/premium`, `/dashboard/billing/*` | Plans, subscription, checkout, payment verification, invoices/downloads | Billing APIs, Razorpay/Stripe integrations, billing models | Implemented, outside the Astrology sidebar but relevant to gated AI/consultation |
| Account | Settings — `/dashboard/settings/*` | General, appearance, privacy, security, language/region and blocked members | Settings/profile/auth APIs | Implemented |
| Other | Marriage Guru — `/dashboard/matrimony/marriage-guru` | Marriage-focused AI chat and timing guidance | `/api/ai/marriage-guru`, marriage timing/compatibility services | Implemented; distinct intent but overlaps AI Guru and Marriage Intelligence |
| Other | Matrimony precautions — `/dashboard/matrimony/precautions` | Relationship safety/caution guidance with chart context and explicit real-world safety disclaimer | `/api/matrimony/marriage-precautions`; `marriage-precautions.ts` | Implemented |

### 1.2 Backend and data source summary

The principal persistence boundary is MongoDB via Mongoose models in `src/infrastructure/database/models`:

- `Horoscope` stores the latest generated chart snapshots, planet rows, chart variants, yoga/dosha output, ayanamsha and engine version.
- `Dasha` stores Vimshottari Maha/Antar periods and current values. The schema permits `PRATYANTAR`, but the current computation path returns Maha and Antar periods only.
- `BirthDetails` stores the local civil birth date/time, coordinates, timezone and ayanamsha.
- `PrashnaQuery` stores question charts and interpretations.
- `AiConversation` stores AI chat history; `GrahaLearningProgress` stores Graha Katha progress.
- Profile, compatibility, consultation, billing and notification models support connected experiences.

Most authenticated astrology API routes bind `session.user.id` through `requireSession()`. Several routes also apply per-user rate limits. The AI tools bind user identity through server-side tool context rather than trusting an LLM-supplied `userId`.

## Part 2 — Duplicate and overlapping feature analysis

| Feature A | Feature B | Current overlap | Genuine unique functionality | Recommendation |
|---|---|---|---|---|
| My Kundli | Charts | Both lead users to chart views and analysis links | My Kundli is a personal overview/D1 entry; Charts is the multi-varga catalogue | Keep both as Overview and Advanced Charts, but nest Charts under My Kundli and remove duplicate top-level emphasis |
| My Kundli | North/South/East chart routes | Same stored chart snapshot rendered in different visual traditions | Only chart presentation differs | Keep visual variants as a Chart View selector, not separate product destinations |
| Dashas | Predictions | Predictions use Dasha periods as timing context | Dashas is a timeline; Predictions is a synthesized guidance layer | Keep separate, make Predictions link to the exact Dasha factor and avoid restating the full timeline |
| Horoscope | Predictions | Both return personal time-based guidance and use current Dasha/Gochar | Horoscope is short daily/near-term reading; Predictions is multi-period or event guidance | Rename and clarify scope: “Today’s Reading” vs “Life & Timing” |
| Gochar | Predictions | Both use current sky and house activation | Gochar exposes calculated transit facts; Predictions interprets them | Keep as data layer and interpretation layer; cross-link evidence rather than duplicate prose |
| Calendar | Panchanga | Calendar includes Vedic events and daily Panchanga; Panchanga is the detailed almanac/Muhurta studio | Calendar includes life-event/Dasha chapters and date range; Panchanga is local day timing | Split into “Life Timeline” and “Daily Panchanga”; avoid two generic “Calendar” labels |
| Hora Kundali | Prashna Kundali | Both are question/time-oriented astrology experiences | Hora is D2 wealth chart plus planetary hours; Prashna creates a horary chart for a question | Keep separate, add purpose copy before entry |
| Planet Strength | Shadbala | Both show planetary strength | Planet Strength is a summary service; Shadbala shows detailed Virupa components and Bhava Bala | Merge presentation into one Planetary Strength workspace with Summary and Shadbala tabs |
| Shadbala | Ashtakavarga | Both can be read as strength/support | Shadbala is planet/component strength; Ashtakavarga is bindu/sign/house support and transit scoring | Keep separate under Advanced Analysis, with definitions that prevent “same score” confusion |
| Nakshatra | Varna & Gana | Both derive birth characteristics from Moon/Nakshatra | Nakshatra is a full lunar mansion analysis; Varna/Gana is a compact Koota/profile attribute | Move Varna & Gana into Nakshatra or “Birth Profile” detail; do not expose as equivalent modules |
| Jaimini Karakas | BNN | Both are advanced interpretive systems and now feed AI Guru | Jaimini is Karakas/Argala/Arudha/Chara Dasha; BNN is pattern/sign-group/degree-order interpretation | Keep separate under one Advanced Systems page or tabs; share evidence contracts, not calculations |
| Marriage Intelligence | Yogas | Both discuss relationship combinations | Marriage Intelligence integrates D1/D9, timing, Desh-Kaal-Patra and cautions; Yogas is general yoga catalogue | Keep Marriage Intelligence as goal report; link to the exact yoga evidence instead of repeating definitions |
| Marriage Intelligence | Marriage Guru | Both discuss marriage timing and relationship guidance | One is deterministic report; one is conversational AI | Keep, but make Marriage Guru the conversational explanation of the report, not a parallel prediction engine |
| AI Guru | Predictions | AI can restate predictions and timing | AI Guru is interactive synthesis with tool evidence; Predictions is deterministic precomputed guidance | AI Guru should cite/expand deterministic cards; never create an uncited second prediction system |
| AI Guru | Consultation | Both can answer astrology questions | AI Guru is self-service product guidance; Consultation is human/virtual astrologer service with booking/chat/voice | Keep distinct with clear provider/price/response-time labels |
| Remedies | Lal Kitab | Current remedies route is the Lal Kitab report | Lal Kitab source layer is the actual deterministic house/combination implementation; generic remedies are not independently visible as a system | Keep Lal Kitab as its own method; rename generic Remedies to “Remedies & Practice” only if it gains a separate ruleset |
| Graha Katha | AI Guru | Both explain grahas | Graha Katha is structured education; AI Guru personalizes from the user chart | Keep separate and link from a planet explanation to the relevant lesson |
| Birth Details | My Profile | Profile links to birth details and both feel like personal data editing | Birth Details is calculation-critical and has timezone/ayanamsha; Profile is social/account data | Keep one canonical Birth Details editor and show a compact summary in Profile |
| Astrology home | My Kundli | Both are dashboard-like entry pages with chart facts/links | Astrology home is mode landing; My Kundli is chart workspace | Keep, but set a clear primary CTA and avoid duplicate metric cards |
| `/dashboard/remedies` | `/dashboard/astrology/remedies` | Same feature family and same `/api/lal-kitab` implementation | No verified user-facing distinction in source | Consolidate to one canonical route in a later change; preserve redirects during migration |
| `/dashboard/kundli/gochar` | `/dashboard/astrology/gochar` | Same Gochar service and chart data | No clear calculation distinction | One canonical Gochar route with compatibility redirect |
| `/dashboard/kundli/dasha` | `/dashboard/astrology/dasha` | Same Vimshottari source | No clear calculation distinction | One canonical Dasha route with compatibility redirect |

## Part 3 — Recommended navigation architecture

This is a future architecture recommendation only; it was not implemented during this audit.

```text
Astrology
├── Home
│   ├── Today at a glance
│   ├── Current Dasha
│   ├── Current Gochar
│   └── Recommended next action
├── My Chart
│   ├── Chart overview (D1)
│   ├── Planets & Nakshatra
│   ├── Dashas
│   ├── Yogas & Doshas
│   ├── Divisional charts
│   └── Birth details
├── Today & Timing
│   ├── Today’s Reading
│   ├── Daily Panchanga
│   ├── Gochar
│   ├── Muhurta
│   ├── Planetary Hora
│   ├── Prashna
│   └── Life Timeline / Calendar
├── Advanced Analysis
│   ├── Planetary Strength (summary + Shadbala)
│   ├── Ashtakavarga
│   ├── Jaimini
│   ├── BNN
│   ├── Marriage Intelligence
│   ├── Celebrity comparison
│   └── Chart comparison
├── Guidance
│   ├── AI Guru
│   ├── Remedies & Practice
│   ├── Lal Kitab
│   ├── Graha Katha
│   ├── Spiritual Journey
│   └── Consultation
└── Account
    ├── Profile
    ├── Notifications
    ├── Premium / Billing
    └── Settings
```

Design principles for the future redesign:

- Organize first by user intent: understand my chart, know today, explore timing, ask for guidance, learn, or compare.
- Keep one canonical route per calculation. Existing links can redirect during migration.
- Treat D1 chart data, Dasha, Gochar and deterministic advanced outputs as evidence. Interpretation pages should consume them instead of recomputing silently.
- Keep technical method labels visible in detail views, but use plain-language entry labels for beginners.
- Put Numerology under a broader “Other systems” or “Explore” area unless product strategy makes it a first-class mode.

## Part 4 — Feature-by-feature recommendations

| Feature | Recommendation | Reason |
|---|---|---|
| Astrology Home | KEEP / IMPROVE | Useful mode entry and summary, but reduce duplicate cards and show evidence links. |
| My Kundli | KEEP / REDESIGN | Make this the canonical chart workspace and entry to all chart-derived features. |
| North/South/East charts | KEEP / MERGE presentation | Valuable visual conventions, but use a chart-style switcher instead of three navigation destinations. |
| Charts/Vargas | KEEP / MOVE | Keep all supported Vargas under My Chart → Divisional Charts. Show each chart’s precision/interpretation scope. |
| Dashas | KEEP | Core timing data. Add exact Maha/Antar evidence links to prediction pages. |
| Yogas & Doshas | KEEP / IMPROVE | Preserve detected rules, but separate present, absent, and interpretive cautions so a “dosha” is not framed as destiny. |
| Nakshatra | KEEP | Distinct lunar mansion analysis. Fold compact Varna/Gana summary into its birth-profile context. |
| Celebrities | KEEP / MOVE | Strong exploratory feature; place under Compare/Explore rather than the core chart list. |
| Varna & Gana | MOVE / MERGE | Keep the calculation but make it a section of Nakshatra/Birth Profile. |
| Numerology | KEEP / MOVE | Separate calculation system; keep accessible without implying it is derived from Swiss Ephemeris. |
| Horoscope | RENAME / IMPROVE | Use “Today’s Reading” and state whether it is deterministic, AI-assisted, or both. |
| Predictions | KEEP / REDESIGN | Make it the user-facing timing interpretation, with Dasha/Gochar evidence and uncertainty. |
| Panchanga | KEEP | Clear daily almanac and Muhurta value. |
| Muhurta | MERGE | Keep the tab and deep link, not a separate top-level item. |
| Gochar | KEEP | Important calculated transit layer. Make natal-reference and timestamp explicit. |
| Hora Kundali | KEEP / CLARIFY | Explain D2 chart versus planetary-hour tool before users enter. |
| Prashna Kundali | KEEP | Distinct question-driven workflow; label the generated chart time/location and interpretation limits. |
| Calendar | RENAME / SPLIT | “Life Timeline” for Dasha/life chapters and “Vedic Calendar” for astronomical/panchanga events. |
| Horizon | KEEP / MOVE | Valuable visual exploration, but better under Explore/Today than core timing. |
| Planet Strength | MERGE with Shadbala presentation | Summary and detailed strength views should be one coherent module. |
| Shadbala | KEEP as detail | Preserve component-level calculations and methodology disclosure. |
| Ashtakavarga | KEEP | Distinct bindu method; clearly distinguish it from strength scores. |
| Jaimini Karakas | KEEP / ADVANCED | Strong implementation and explanation contract; expose convention selection and limitations. |
| BNN | KEEP / ADVANCED | Preserve as a selectable interpretive system; do not present practitioner-derived rules as universal or deterministic. |
| Marriage Intelligence | KEEP / IMPROVE | Valuable synthesis, but make it the single deterministic marriage report feeding Marriage Guru. |
| AI Guru | KEEP / CENTRALIZE | Central chart-grounded conversation and evidence explanation. |
| Consultation | KEEP | Distinct service workflow; clarify whether the provider is human, AI, or hybrid on every entry. |
| Remedies | REDESIGN | Separate general conduct/Sadhana from Lal Kitab-specific remedies. |
| Lal Kitab | KEEP / LABEL HONESTLY | Current implementation is useful as a deterministic Lal Kitab-inspired layer, but not a complete classical system. |
| Graha Katha | KEEP | Education and retention feature; link to chart planets and AI follow-up. |
| Spiritual Journey | KEEP / MOVE | Guidance feature not shown in the primary sidebar; place under Guidance. |
| Birth Details | KEEP / CANONICALIZE | Calculation-critical editor; keep one authoritative form and show a read-only summary elsewhere. |
| Marriage Guru | KEEP / MERGE EXPERIENCE | Retain specialist persona, but use the same evidence/tool contract as AI Guru rather than a parallel prediction path. |
| Matrimony precautions | KEEP | Safety-aware relationship guidance is distinct and has appropriate real-world disclaimers. |

## Part 5 — Technical architecture findings

### 5.1 Shared source of truth

The strongest part of the architecture is the stored-chart boundary:

```text
BirthDetails
    ↓ HoroscopeService.computeNatal()
Swiss Ephemeris → D1 planet rows, Lagna, chart variants, yogas/doshas
    ↓
Horoscope + Dasha Mongo documents
    ↓
vedic-extras / gochar / Jaimini / BNN / Shadbala / AI tools / calendar
```

Most advanced services load the latest `Horoscope` document by `userId`, so the application is not independently calculating a different natal chart on each page. This should be preserved.

### 5.2 Swiss Ephemeris and zodiac configuration

Relevant files:

- `src/lib/services/swiss-ephemeris.ts`
- `src/application/horoscope/horoscope.service.ts`
- `src/application/horoscope/vedic-constants.ts`
- `src/application/horoscope/panchanga.ts`
- `src/application/horoscope/gochar.service.ts`
- `src/application/calendar/vedic-events.service.ts`

Observed behavior:

- Swiss Ephemeris is loaded server-side through `sweph` and initialized lazily.
- Planet positions use `SEFLG_SPEED | SEFLG_SIDEREAL` with Swiss or Moshier fallback.
- Supported ayanamshas are Lahiri, Raman, Krishnamurti, and Fagan-Bradley; the default is Lahiri.
- `calculateHouses()` uses the `P` house-system code and sidereal flags to obtain the Ascendant/cusps.
- Natal planet rows then call `wholeSignHouse()` from the planet sign and Lagna sign. Consequently, the current stored house is whole-sign, while the Ascendant degree originates from the Placidus calculation. This hybrid is documented in comments but must be exposed to users as such.
- Panchanga and calendar calculations use Swiss Ephemeris for rise/set, planetary longitudes, transitions, stations, conjunctions and eclipse maxima. The calendar response includes zodiac, ayanamsha, timezone, coordinates, engine and limitations.

Technical risks:

- `set_sid_mode()` is mutable state on the singleton native module. A concurrent request that switches ayanamsha while another request is calculating can create a race. P0/P1: isolate calculations per request or serialize/lock mode changes, then add a concurrency test.
- The native module and ephemeris path are deployment-sensitive. Production health checks should verify that `sweph.node` and ephemeris data are available rather than only checking the Next.js process.
- Local civil times are resolved through an iterative `Intl.DateTimeFormat` conversion. The implementation validates IANA timezone names, but ambiguous/nonexistent DST wall times do not have an explicit user-facing policy. P1: detect and explain DST ambiguity or ask for a confirmed UTC offset.

### 5.3 Natal, dasha, and chart variants

`HoroscopeService.computeNatal()` is the natal orchestration point. It computes Lagna, planets, Nakshatra, Manglik, yogas, doshas, house lords and Vimshottari, then persists a versioned snapshot.

`dasha-engine.ts` derives Vimshottari from the Moon longitude and Nakshatra. Antardashas are expanded using classical proportions and the first balance Mahadasha is handled as a remainder. Tests cover balance and stale stored current values. The schema accepts `PRATYANTAR`, but the current engine/UI path visibly supports Maha and Antar rather than a complete Pratyantar timeline. This is a product/technical gap if micro-timing is promised.

`varga.ts` and `chart-variants.ts` implement a catalog from D1 through D60, including D2, D9, D10 and other charts. D9 has a dedicated Navamsa builder. D1/D9 precision depends on exact stored longitudes and Lagna information; fallback code can approximate Lagna at 15° when exact Lagna longitude is absent. That fallback is disclosed in notes, but it should be prominent in the UI for sensitive charts such as D60.

### 5.4 Advanced engines

- `shadbala.ts` computes six components, Naisargika constants, planet totals and Bhava Bala with explanatory notes. It is a deterministic rule engine, but product copy should avoid presenting its internal grade as a universal percentage.
- `ashtakavarga.ts` computes BAV/SAV from classical contributor tables and stored chart positions. It is not an ephemeris calculation itself; its transit display combines it with Gochar.
- Jaimini has explicit Saptakaraka and Ashtakaraka conventions, in-sign degree ranking, Rahu handling, retrograde mode, tie notes, Karakamsha context, Argala, Arudha Padas and Chara Dasha. It returns methodology and limitations.
- BNN has a separate pattern layer and advanced layer. It canonicalizes signs from exact longitude at boundaries, uses in-sign degree sequence, question filters, natal/transit separation and explicit retrograde previous-sign output. The previous-sign option is exposed as an influence record; it is not silently substituted for the actual sign in the main chart.
- Marriage Intelligence consumes multiple systems and includes Desh-Kaal-Patra language, D1/D9, Dasha and Gochar context. It should be treated as a synthesis report, not another independent calculation source.

### 5.5 Calendar and timing risks

`LifeCalendarService` combines Dasha chapters, current/historical Gochar samples, marriage timing, life events and user-recorded milestones. `computeVedicCalendar()` separately creates astronomical/Panchanga events. This is powerful but currently creates one large mixed calendar payload and a potentially expensive path: it samples Gochar at up to 48 Antardasha midpoints.

Recommendations:

- Split the API payload conceptually into `lifeTimeline` and `vedicCalendar` while preserving compatibility.
- Cache deterministic dated Gochar samples by user/chart-engine/date/ayanamsha/location.
- Label `user-asserted` milestones separately from calculated events, as the current code does.
- Keep exact event time, local date/time, timezone, engine and visibility scope in the UI.
- Add regression fixtures for dates near DST changes, midnight, sunrise boundaries, sign ingress, stations and eclipse visibility.

## Part 6 — AI architecture findings

### 6.1 Current architecture

Relevant files:

- `src/app/api/ai/chat/route.ts`
- `src/app/api/ai/guide/route.ts`
- `src/app/api/ai/insights/route.ts`
- `src/app/api/ai/marriage-guru/route.ts`
- `src/application/ai/ai.service.ts`
- `src/application/ai/chat-intent.ts`
- `src/application/ai/ai-tool-context.ts`
- `src/mastra/agents/veda-agents.ts`
- `src/mastra/tools/veda-tools.ts`
- `src/features/ai/openui/server.ts`

The provider is selected from environment configuration: Google/Gemini when its key is present, otherwise OpenAI, with a configured model override. Mastra agents include AI Guru, horoscope, compatibility, marriage timing, Marriage Guru, wisdom, consultation and other product agents.

The strongest safety design is tool grounding:

- `getHoroscopeTool` reads the authenticated user’s stored chart and Dasha.
- `getGocharTool` calls the deterministic Gochar service.
- `getAdvancedAstrologyTool` loads BNN and Jaimini outputs.
- `getMarriageTimingTool` loads the deterministic marriage timing result.
- `getPrashnaTool` loads a user-owned Prashna record.
- Tool context binds identity server-side and does not trust the model’s `userId` argument.
- Agent instructions explicitly say not to invent planets, houses, Dashas, scores or dates and to identify the source system.
- OpenUI output is parsed against a defined component contract; fallback output exists if parsing fails.

### 6.2 AI separation assessment

The intended separation is sound but not yet architecturally enforced as one canonical interpretation service:

- AI Guru is the general chart-grounded conversational layer.
- Marriage Guru is a specialist agent with marriage-only intent.
- Predictions and Marriage Intelligence are deterministic rule/report layers.
- Consultation uses virtual/human astrologer workflows and quotas.

The risk is duplicated synthesis logic in `ai.service.ts`, agent prompts, Marriage Guru, and page-specific deterministic text. A future central `AstrologyEvidenceBundle` should be generated once per request with:

1. chart identity and engine metadata;
2. relevant Parashari factors;
3. Dasha and Gochar timing context;
4. optional Jaimini/BNN/Lal Kitab evidence by requested focus;
5. supporting factors, contradictory factors and missing data;
6. explicit limitations and confidence policy.

The model should only verbalize this bundle. It should never be the owner of calculations, percentages, dates, or source-system selection without server-side validation.

### 6.3 AI gaps and controls

- Add structured evidence IDs so a response can cite the exact chart row, Dasha period, transit snapshot or rule output rendered in the UI.
- Log which tools were called and which evidence items were included, without storing unnecessary sensitive prompts.
- Standardize confidence language. Current engines use different terms such as low/moderate, scores, “activated,” and favorable windows.
- Explicitly label Lal Kitab as a distinct tradition and avoid blending its remedies into Parashari/Jaimini responses unless the user asks for synthesis.
- Add prompt regression tests for missing chart, conflicting systems, unsupported question, and provider failure.
- Keep real-world safety rules in the deterministic application layer, especially health, abuse, financial and legal guidance.

## Part 7 — Lal Kitab findings

### 7.1 What exists

`src/application/horoscope/lal-kitab.ts` is a deterministic implementation, not an LLM prompt. It consumes stored planet house/sign rows and produces:

- planet × house placements;
- house themes;
- ratings such as Pakka, strong, favorable, neutral and challenging;
- combination Sutra hits for selected planet pairs/clusters;
- everyday remedy cards and avoid guidance;
- Dasha-aware remedy prioritization at the API/UI layer;
- an explicit disclaimer that it is Lal Kitab-inspired/explain-only and not medical, legal or financial advice.

The `/dashboard/remedies` page is a full interactive report with house table, Sutras, Upayas, chart focus, Dasha badge, Graha Katha links and empty/loading states. The `/api/lal-kitab` endpoint binds to the authenticated user’s latest chart.

### 7.2 What is not verified/present

The source does not show a full independent classical Lal Kitab engine for:

- complete Lal Kitab chart construction distinct from the stored Vedic house model;
- sleeping, awakened or dead planet states;
- Rin/loan/debt concepts as a formal rule model;
- Masnui/artificial planets;
- Varshphal/yearly Lal Kitab analysis;
- a source/citation/version registry for each rule;
- a comprehensive planetary relationship and house-rule catalogue.

Therefore the correct status is **implemented Lal Kitab-style deterministic layer, incomplete as a full classical Lal Kitab system**. It should not be marketed as exhaustive Lal Kitab until a tradition, source corpus, rule registry and validation set are selected.

## Part 8 — Prioritised improvement roadmap

### P0 — Critical correctness and platform trust

1. Resolve the `.next` and `tsconfig.tsbuildinfo` Windows access problem, then rerun typecheck and production build. Identify the locking process/ACL issue without deleting `.next` blindly.
2. Make Swiss Ephemeris ayanamsha selection request-safe. Remove or isolate mutable global mode changes, or serialize calculations by mode; add parallel different-ayanamsha tests.
3. Publish one explicit house-system convention in chart metadata: current source is sidereal Swiss Ephemeris Ascendant with whole-sign planet houses. Ensure every page and AI tool reads that metadata.
4. Add independent golden-chart fixtures against a trusted reference for D1, Lagna, Moon, Sun, Rahu/Ketu, Nakshatra, Dasha boundaries, D9, D10, Gochar and Panchanga.
5. Verify the deployed Vercel environment with authenticated test accounts and confirm native `sweph`/ephemeris availability, Mongo connectivity, AI provider configuration and rate limits.

### P1 — Architecture and navigation

1. Choose canonical routes for Kundli, Dasha, Gochar, Nakshatra, Charts, Yogas and Lal Kitab; retain existing routes as redirects during migration.
2. Replace the technical sidebar grouping with the proposed intent-led hierarchy while keeping advanced features reachable.
3. Merge Planet Strength and Shadbala into a single presentation with summary/detail tabs.
4. Split the life-event calendar and Vedic astronomical calendar in the UI and API contract.
5. Establish one deterministic evidence bundle consumed by Predictions, Marriage Intelligence, AI Guru and Marriage Guru.
6. Add a page/API inventory test that flags navigation links without a page, duplicate canonical destinations, and routes that silently redirect.

### P2 — Product and experience

1. Add a unified Astrology Home “why this is shown” panel with current Dasha, relevant Gochar, exact chart factors and links.
2. Make each prediction expandable into methodology, evidence, supporting factors, contradictory factors and limitations.
3. Add a user-friendly chart setup status: exact birth time, timezone, coordinates, ayanamsha and whether any fallback approximation was used.
4. Add cache/queue controls for the 48-point dated Gochar sampling path and show progress/error state for large calendar requests.
5. Improve cross-linking: planet → Nakshatra/Graha Katha/strength; Dasha → predictions; Gochar → timing; Jaimini/BNN → AI Guru evidence.
6. Add browser responsive verification at small, medium and large widths for tables, charts, tabs, and long advanced analysis pages.

### P3 — Advanced opportunities

1. Pratyantar Dasha with a clearly selected convention and golden tests if the product promises micro-timing.
2. User prediction journal and outcome tracking, with explicit separation between recorded outcomes and calculated predictions.
3. Evidence-linked personalized alerts for major Gochar, Dasha changes, Panchanga events and user-selected themes.
4. Formal Lal Kitab rule registry and versioned tradition profile, only after choosing a source tradition and validation approach.
5. Practitioner/research mode exposing calculation traces, exact longitudes, house convention, ayanamsha and engine version.
6. Chart comparison and AI synthesis that can display agreements and contradictions between Parashari, Jaimini, BNN and Lal Kitab without collapsing them into one score.

## Part 9 — Questions and uncertainties

1. Which exact house convention is the product promise: whole-sign Vedic houses, Placidus, or a selectable system? The implementation currently combines Placidus-derived Ascendant calculation with whole-sign house assignment.
2. Which Jaimini Chara Dasha tradition should be canonical? The current implementation explicitly chooses odd-sign-forward/even-sign-reverse with sign-to-lord count and a one-year scale; other traditions differ.
3. Should Pratyantar Dasha be a supported product feature? The schema allows it, but the current computation and visible UI are Maha/Antar-focused.
4. Is Lal Kitab intended to be “Lal Kitab-inspired guidance” or a formally sourced classical Lal Kitab engine? The current code supports the former.
5. Should Numerology remain in Astrology Mode or become its own Explore/Systems section?
6. Should Horoscope and Predictions have a strict daily versus life-timing contract, or is one a short view of the other?
7. Are AI Guru and Marriage Guru meant to share one conversation history and evidence contract, or remain separate products?
8. Which external reference charts and practitioners are the acceptance authority for Swiss Ephemeris, varga boundaries, Dasha and Jaimini/BNN conventions?
9. What are the production browser/device targets and test accounts for verifying the deployed Vercel application?
10. Is the separate `E:\vedamilanmobileapp` part of the same release scope? It was not included in this web source audit.

## Final audit conclusion

The Astrology Mode is feature-rich and has a credible deterministic foundation. The best next step is consolidation and validation, not adding more top-level pages. Preserve the central stored chart pipeline, make calculation conventions explicit, eliminate mutable ephemeris races, canonicalize navigation, and make every interpretation—including AI—trace back to deterministic evidence. The Lal Kitab and advanced-system labels should remain honest about tradition and limitations.

No Phase 2 implementation was started. This report is the only artifact created for this audit.

## Appendix A — Overview of the three workspace modes

The application currently has three workspace modes controlled by `src/lib/workspace/mode` and filtered through `dashboardNav` in `src/config/navigation.ts`:

```text
VedaMilan / Kundliv
├── Astrology mode  → understand my chart, timing and guidance
├── Matrimony mode  → discover, compare and build meaningful connections
└── Wisdom mode     → learn, reflect and speak with Rishi Sage guides
```

The modes share authentication, profile, notifications, billing, settings and stored birth details where relevant. They differ in their primary user goal and should feel like focused workspaces rather than three unrelated applications.

### A. Astrology mode — personal chart intelligence

Purpose: calculate and explain the user’s Vedic chart, current sky, life timing and astrology systems in one place.

Main navigation:

- **Astrology Home** — chart status, current Dasha, Gochar highlights, AI insight preview and shortcuts into the main tools.
- **My Kundli** — the central personal chart workspace with D1 chart access, key placements, yogas/doshas and links to deeper analysis.
- **Charts** — North, South and East chart presentations plus divisional charts from D1 through D60, including D2 Hora, D9 Navamsha and D10 Dashamsha.
- **Dashas** — Vimshottari Mahadasha and Antardasha timeline with current-period context.
- **Yogas** — detected yogas, Raja Yogas, doshas, explanations and current-period insight.
- **Nakshatra** — Moon/Lagna Nakshatra, pada, deity and planet-level Nakshatra information.
- **Celebrities** — discover similar celebrity charts and compare chart, D9, yoga and similarity factors.
- **Varna & Gana** — compact birth-profile/Koota attributes derived from Moon and Nakshatra data.
- **Numerology** — Mulank, Bhagyank, name number, personal year and numerology combinations; this is a separate numerology engine, not Swiss Ephemeris astrology.

Today and timing features:

- **Horoscope** — short personal reading using stored chart, Dasha, Gochar and AI insight context.
- **Predictions** — broader personal timing and life-event guidance.
- **Panchanga** — Tithi, Nakshatra, Yoga, Karana, sunrise/sunset, Rahu Kalam, Yamaganda, Gulika and Abhijit.
- **Muhurta** — activity-specific auspicious windows inside the Panchanga studio.
- **Gochar** — live or selected-date transits calculated against the natal Lagna.
- **Hora Kundali** — D2 wealth chart and daily planetary Hora windows.
- **Prashna Kundali** — ask a question, generate a question chart from the selected time/location, save history and request AI interpretation.
- **Calendar** — Dasha chapters, life-event windows, marriage timing, dated Gochar support and Vedic astronomical/Panchanga events.
- **Horizon** — live or birth-sky exploration with rising/setting celestial bodies and sky-map visualization.

Advanced analysis:

- **Planet Strength** — high-level planetary strength.
- **Shadbala** — detailed Virupa components and Bhava Bala.
- **Ashtakavarga** — BAV/SAV bindu matrices and sign/house support.
- **Jaimini Karakas** — Chara Karakas, Saptakaraka/Ashtakaraka conventions, Karakamsha, Argala, Arudha Padas, Chara Dasha and Jaimini interpretations.
- **BNN** — Jupiter-reference groups, same-sign/trinal patterns, degree sequence, retrograde previous-sign option, question focus, Dasha/Gochar activation and limitations.
- **Marriage Intelligence** — integrated D1/D9, Parashari, Jaimini, BNN, Desh-Kaal-Patra, timing and relationship-caution analysis.

Guidance and learning:

- **AI Guru** — chart-grounded conversational assistant using deterministic chart, Dasha, Gochar, BNN and Jaimini tools.
- **Consultation** — astrologer discovery, detail pages, text chat and voice sessions.
- **Remedies / Lal Kitab** — planet-house placements, selected Sutra combinations, everyday upayas and “avoid” guidance based on the stored chart.
- **Graha Katha** — educational learning path for the nine Grahas, with progress and chapter detail pages.
- **Spiritual Journey** — Dasha-linked spiritual themes and practices.
- **Birth Details** — authoritative birth date, local time, place, coordinates, timezone and ayanamsha input used by the calculation pipeline.

Typical Astrology journey:

```text
Birth Details
  → Generate Kundli
  → Review My Kundli / Planets / Dasha
  → Explore Gochar, Panchanga or Calendar
  → Open a goal report such as Career, Wealth or Marriage
  → Ask AI Guru to explain the deterministic evidence
```

Important boundary: Astrology pages should calculate facts through the server engine; AI Guru should explain those facts and their limitations, not invent planetary positions, dates or scores.

### B. Matrimony mode — discover and evaluate compatible connections

Purpose: help a member discover suitable profiles, evaluate compatibility and communicate safely.

Main navigation:

- **Matrimony Home** — greeting, recommendations, profile completeness, relationship actions and entry points into discovery.
- **Matches** — recommended profiles and match feed.
- **Search** — profile search with filters and a dedicated filter page.
- **Compatibility** — create/open compatibility reports and compare two users using Ashta Koota plus deeper relationship modules.
- **Marriage AI Guru** — marriage-focused conversational guidance using marriage timing, chart and compatibility evidence.
- **Precautions** — relationship-caution guidance, boundaries and real-world safety-oriented advice.
- **Partner Preferences** — preferred partner criteria and discovery settings.
- **Situational Quiz** — non-chart relationship alignment and practical preference inputs.
- **Messages** — conversation entry point.
- **Connections** — connection hub and relationship state.
- **Shortlist** — saved profiles.
- **Your Connection** — deeper journey space for an active connection.

Connected matrimony capabilities found outside the mode-specific sidebar include likes, visitors, recommendations, match profile pages, match comparison, connection requests, blocking/reporting, chat media, translation, ice-breakers, typing indicators and Pusher-backed real-time chat.

Compatibility flow:

```text
Complete profile + birth details
  → Discover through Matches or Search
  → Open profile
  → Like / shortlist / send connection request
  → Compare compatibility
  → Review Ashta Koota, deeper modules, D9, relationship factors and timing
  → Connect through protected chat
```

The compatibility layer uses more than a single score. Source references include Ashta Koota, Manglik/Nadi/Bhakoot checks, Shukra Milan, D1/D9 factors, relationship modules, life-goal alignment, communication/intimacy/family themes and marriage timing. The product should present the score as guided assessment, not certainty.

Role of Astrology mode inside Matrimony:

- Matrimony can request chart-grounded compatibility and marriage timing.
- It should not duplicate the full Astrology navigation.
- Marriage AI Guru should explain the compatibility/marriage report rather than create an unrelated prediction engine.
- Relationship safety and consent must remain real-world guidance, never be overridden by a chart result.

### C. Wisdom mode — learning, reflection and guided conversation

Purpose: provide educational and reflective experiences through Rishi Sage guides, without presenting the historical or spiritual persona as a factual living advisor.

Main navigation:

- **Rishi Sage Home** — wisdom-mode landing page with available guides and entry points.
- **Ask the Sages** — ask a question and choose or engage an appropriate Sage guide.
- **Wisdom Journal** — save and revisit personal reflections, notes and insights.
- **Guide detail pages** — individual Sage profile/context pages.
- **Guide chat** — text conversation with a selected guide.
- **Guide voice** — voice conversation where configured, subject to usage quotas.

Typical Wisdom journey:

```text
Open Wisdom mode
  → Choose a Sage / learning theme
  → Read guide context
  → Ask a question by text or voice
  → Receive a reflective response
  → Save a personal insight in Wisdom Journal
```

The Wisdom mode is conceptually different from AI Guru:

| Area | AI Guru | Wisdom mode |
|---|---|---|
| Primary purpose | Explain the user’s calculated chart and timing | Offer educational/reflection-oriented guidance |
| Required chart context | Usually yes for astrology questions | Not necessarily; guide context can be sufficient |
| Evidence expectation | Planet, house, Dasha, Gochar or rule evidence must be traceable | Tradition and modern interpretation should be labelled clearly |
| User outcome | Understand a personal chart or decision context | Learn, reflect, journal and continue a wisdom conversation |
| Safety boundary | No invented chart facts or deterministic promises | Do not impersonate historical figures or present reflection as certainty |

### Shared account and platform features

All three modes operate within the same authenticated member account and can use shared platform features:

- Profile and profile editing.
- Birth details and chart generation.
- Notifications with deep links.
- Premium plans, subscriptions, checkout and invoices.
- Appearance, language/region, privacy, security and blocked-member settings.
- AI conversation history where the selected agent supports persistence.
- Help/support and sign-out/session handling.

The clearest future mode-switching experience is:

```text
Mode switcher
  ├── Astrology — chart, timing and guidance
  ├── Matrimony — discover and connect
  └── Wisdom — learn and reflect
```

Each mode should retain its own primary navigation state while shared Account items remain available. A mode switch should not imply that the user’s data or permissions changed; it changes the workspace and the visible task-oriented navigation.

### Product-level relationship between the modes

```text
Birth details / profile
        │
        ├── Astrology: calculate and explain the personal chart
        │
        ├── Matrimony: use permitted chart/profile data for compatibility
        │
        └── Wisdom: provide reflection and learning, optionally informed by user context
```

The modes should share data responsibly but keep their experiences distinct. Astrology is the calculation source, Matrimony is the connection workflow, and Wisdom is the education/reflection workflow. This separation reduces duplicate pages and makes it clear to users why they are entering each workspace.
