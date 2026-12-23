# KUNDLIV — Current Technical Architecture

**Audit date:** 23 December 2026  
**Repositories:** `E:\vedamilan`, `E:\vedamilanmobileapp`  
**Status:** Source inspection and safe local verification only; no source implementation changes made for this audit.

## Architecture at a glance

The web application is a Next.js 16.5.3 App Router application using React 19, TypeScript, Mongoose/MongoDB, Swiss Ephemeris, Mastra/OpenAI-oriented AI services, Redis/ioredis, Stripe, Razorpay, Pusher, Cloudinary and related integrations declared in `package.json`. The mobile application is an Expo 58 React Native/React Native Web client using Expo Router and a centralized HTTP API client.

The source does not match every older architecture note. `docs/ARCHITECTURE.md` describes PostgreSQL/Prisma as a future or target direction, while the current implemented persistence layer inspected for this audit is Mongo/Mongoose under `src/infrastructure/database/models` and repository/service code. The current source is the authority for this report.

## System diagram

```mermaid
flowchart TB
    WEB[Next.js web App Router]
    MOBILE[Expo React Native mobile]
    WEB --> API[Next.js API route handlers]
    MOBILE --> API

    API --> SESSION[Auth/session and security middleware]
    API --> APP[Application/use-case services]
    APP --> DOMAIN[Domain and rule modules]
    APP --> MODELS[Mongoose models/repositories]
    MODELS --> DB[(MongoDB)]

    APP --> SWE[Swiss Ephemeris service]
    APP --> AI[Mastra agents and AI tools]
    APP --> PAY[Stripe/Razorpay billing]
    APP --> CHAT[Pusher/chat/media providers]
    APP --> MEDIA[Cloudinary/media]
    APP --> CACHE[Redis when configured]

    WEB --> UI[Shared UI/layout/theme/i18n]
    MOBILE --> NATIVE[SecureStore, notifications, media, speech and native capabilities]
```

## Web architecture

### Routing and presentation

- `src/app` uses App Router route groups for landing, auth, dashboard and admin pages.
- The audited source contains 123 `page.tsx`/`page.ts` files and 80 API route handlers under `src/app/api`.
- Shared layout/navigation lives primarily under `src/components/layout`, `src/config/navigation.ts`, `src/lib/workspace/mode.ts`, and dashboard providers.
- Workspace mode values are `astrology`, `matrimony`, and `wisdom`. The visible third-mode label is now **Wisdom**; legacy `vedic-wisdom` and `rishi-sages` route identifiers remain.
- Shared loading, error and empty-state primitives exist, including page skeletons and screen-level state helpers, but coverage and visual consistency are not automatically proven across every route.

### API structure

API routes are organized by concern: authentication, profile, birth details, horoscope/astrology, calendar/timing, matrimony, connections/chat, wisdom, AI, billing, notifications and settings. Route handlers generally delegate to application services, security/session helpers and model/repository code.

Representative families:

| Family | Examples |
|---|---|
| Auth/session | `/api/auth/[...all]`, `/api/auth/me`, `/api/auth/clear-session` |
| Chart/astrology | `/api/horoscope`, `/api/horoscope/vedic-extras`, `/api/astrology/*`, `/api/gochar`, `/api/panchanga`, `/api/muhurta`, `/api/calendar` |
| Matrimony | `/api/profile`, `/api/preferences`, `/api/search`, `/api/matches`, `/api/recommendations`, `/api/compatibility`, `/api/likes`, `/api/connections/*` |
| Communication | `/api/chats/*`, `/api/chat/translate`, `/api/pusher/auth`, `/api/chats/media` |
| Wisdom | `/api/wisdom`, `/api/wisdom/journal`, `/api/wisdom/voice/*`, `/api/graha-katha/progress` |
| AI | `/api/ai/chat`, `/api/ai/guide`, `/api/ai/insights`, `/api/ai/marriage-guru` |
| Billing | `/api/billing`, `/api/billing/checkout`, `/api/billing/invoices`, Razorpay verify and Stripe webhook |
| Platform | `/api/health`, `/api/ready`, contact and settings endpoints |

### Authentication and authorization

- `src/lib/auth/session.ts` provides session, role and ownership helpers such as `requireSession`, `requireRole`, `requireAdmin` and `requireOwnership`.
- `src/middleware.ts` protects dashboard/admin path groups and handles API CORS/preflight behavior.
- `src/lib/security/csrf.ts` applies origin checks to mutations; requests without an Origin are deliberately allowed for React Native/server clients, so bearer authentication and route authorization remain essential.
- `src/lib/security/rate-limit.ts` uses Redis when configured and a process-memory fallback when not configured; production behavior is designed to fail closed when configured Redis is unavailable.
- The audit did not prove every route through a complete authorization matrix or production penetration test.

## Data and persistence architecture

```mermaid
flowchart LR
    USER[User] --> PROFILE[Profile and birth details]
    PROFILE --> HORO[Horoscope / Dasha persistence]
    PROFILE --> MATCH[Match, like, shortlist, visitor, request and connection records]
    USER --> AIH[AI conversations and journal]
    USER --> CHAT[Chat pair and message records]
    USER --> BILL[Billing/subscription records]
    USER --> NOTIF[Notifications]
    PROFILE --> MONGO[(MongoDB/Mongoose collections)]
    HORO --> MONGO
    MATCH --> MONGO
    AIH --> MONGO
    CHAT --> MONGO
    BILL --> MONGO
    NOTIF --> MONGO
```

Inspected model/index evidence includes user ownership indexes, profile uniqueness, chat pair/message client-message uniqueness, compatibility pair records, Graha Katha progress, billing, AI conversation, journal, voice usage, Prashna, match/like/shortlist/request/connection/block and related indexes. `src/infrastructure/database/ensure-indexes.ts` exists; deployment-time execution and drift enforcement were not verified.

The audit found no evidence of a general transaction strategy across all multi-write business workflows. That is not proof of an active data-integrity defect; it is a review gap for operations such as billing, connection state changes, and coupled profile/chart updates.

## Astrology calculation architecture

```mermaid
flowchart LR
    BD[Birth date/time/place/timezone] --> HS[Horoscope service]
    HS --> SWE[Swiss Ephemeris]
    SWE --> D1[D1 placements and ascendant]
    D1 --> VARGA[Divisional charts]
    D1 --> DASHA[Vimshottari Dasha]
    D1 --> GOCHAR[Transits/Gochar]
    D1 --> ADV[Jaimini, BNN, strength and rule engines]
    D1 --> EVID[Astrology evidence bundle]
    EVID --> AIEXP[AI explanation tools/agents]
```

Current source evidence:

- `src/lib/services/swiss-ephemeris.ts` initializes Swiss Ephemeris and sets sidereal mode.
- `src/application/horoscope/horoscope.service.ts` coordinates chart generation, persistence, metadata and advanced outputs.
- Horoscope, dasha, Varga, Panchanga, Hora, BNN, Jaimini, marriage intelligence, reference-chart and related tests exist.
- `src/application/horoscope/astrology-evidence-bundle.ts` provides a structured evidence layer introduced by Phase 2.

Important methodology risks remain:

1. Swiss Ephemeris sidereal mode is process-global in the native library; the inspected architecture must continue to prove that concurrent requests cannot leak one request’s ayanamsha into another.
2. The current implementation uses a hybrid convention: sidereal/Placidus-derived ascendant calculation with whole-sign-style planetary house interpretation in relevant paths. This needs to remain explicit in user-facing metadata.
3. Selected Jaimini/Chara Dasha conventions are implementation choices, not universal defaults. The UI/report must show the selected convention.
4. Lal Kitab is implemented as a bounded/inspired feature, not evidence of a complete classical corpus.
5. Boundary, DST, IANA timezone, ephemeris-file and deployment-runtime behavior require continued environment-level verification.

## AI architecture

```mermaid
sequenceDiagram
    participant U as User
    participant R as AI route
    participant S as Session/security
    participant T as Veda tools
    participant H as Horoscope/rules services
    participant E as Evidence bundle
    participant M as Model/agent

    U->>R: Question or report request
    R->>S: Require authenticated tool user
    S->>T: Bind tools to session user
    T->>H: Fetch deterministic chart/domain outputs
    H->>E: Assemble chart factors, timing and limits
    E->>M: Supply grounded evidence/context
    M-->>R: Explanation with disclaimer/constraints
    R-->>U: AI response
```

The inspected Mastra agents/tools and `src/application/ai/ai.service.ts` use deterministic application services for chart-aware context. Tool identity is server-bound through `requireSessionToolUserId`; model-supplied user IDs are not trusted. Agent instructions prohibit invented chart facts, scores and dates.

The remaining architecture gap is contract coverage: the report evidence supports the existence and use of the bundle in Phase 2 paths, but does not prove that every astrology-aware experience—especially all prediction, Marriage Intelligence, Marriage Guru, consultation and mobile paths—uses one universal evidence schema, evidence IDs, confidence policy and contradiction handling.

## Mobile architecture

The Expo project uses:

- Expo Router route groups for auth, onboarding, app detail routes and five primary tabs: Home, Matches, Kundli, Chat and Profile.
- A centralized HTTP client at `src/api/client/http.ts` with bearer/cookie support, timeout, abort handling, one GET retry and 401 handling.
- `src/lib/auth/tokenStore.ts` using native SecureStore and web sessionStorage.
- `src/providers/SessionProvider.tsx` for hydration, `/auth/me`, transient retry and session clearing.
- API endpoint modules under `src/api/endpoints` for astrology, matchmaking, AI, Wisdom, chat, profile, billing and notifications.
- Shared UI primitives for screen state, skeletons, toast, cards, buttons, report views, tabs and theme tokens.
- Expo notification, image, camera/media, localization, secure-store, splash, font, web-browser and router plugins in `app.json`.

The mobile client does not show an explicit refresh-token rotation implementation in the inspected token store. It restores bearer/cookie credentials and clears on 401. Durable offline mutation queueing was not found; chat has `clientMessageId` support, but equivalent idempotent retry semantics were not evidenced for all mutations.

## External integrations and operations

Inspected integrations include MongoDB/Mongoose, Redis/ioredis, Swiss Ephemeris, Stripe, Razorpay, Pusher, Cloudinary, OpenAI/Mastra and email/auth provider paths. No durable queue/worker/cron framework was found through repository searches for common scheduler/queue/worker implementations. ScheduledAt fields and client timers exist, but they do not prove a server-side scheduler.

Deployment evidence:

- Web production build completed locally with Next.js 16.5.3.
- Build warning: dynamic filesystem access around `path.resolve(process.cwd(), configured)` in `src/lib/services/swiss-ephemeris.ts` causes broad output tracing.
- Build warning: Next.js reports the middleware convention as deprecated in favor of proxy.
- Mobile EAS project configuration exists in `app.json`/`eas.json`; EAS build and physical-device behavior were not run in this audit.

## Key technical debt and risks

| ID | Risk | Evidence | Impact |
|---|---|---|---|
| ARCH-01 | Documentation/source mismatch | `docs/ARCHITECTURE.md` describes PostgreSQL/Prisma direction; source uses Mongoose/Mongo | New engineers may design against the wrong persistence model |
| ARCH-02 | Global ephemeris state | Swiss Ephemeris service sets sidereal mode | Concurrent requests could affect calculation reproducibility if isolation is insufficient |
| ARCH-03 | Evidence contract coverage | Phase 2 bundle exists, but universal adoption is not proven | AI explanations may vary in grounding and confidence behavior |
| ARCH-04 | No durable worker found | Repository search did not find queue/cron/worker implementation | Scheduled notifications and time-based workflows may be incomplete or client-dependent |
| ARCH-05 | Mobile refresh/offline gaps | Token store has restore/401 behavior but no visible refresh rotation or general mutation queue | Intermittent connectivity and long-lived sessions can be fragile |
| ARCH-06 | Build tracing | Swiss Ephemeris dynamic filesystem path warning | Deployment size, startup and native-runtime behavior may be affected |
| ARCH-07 | Environment verification | Production endpoints, EAS build and physical devices not verified | Local green checks cannot establish release readiness |

