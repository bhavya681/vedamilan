# KUNDLIV — Master Product Overview

**Audit date:** 23 December 2026  
**Scope:** `E:\vedamilan` web application and `E:\vedamilanmobileapp` Expo application  
**Purpose:** Current-state product understanding; no application implementation was performed for this audit.

## Executive summary

KUNDLIV is an integrated Vedic astrology, relationship discovery, and reflective wisdom product. Its three workspaces are **Astrology**, **Matrimony**, and **Wisdom**. They share account identity, profile and birth details, billing, notifications, AI infrastructure, and chat-related services, while serving different user intents.

The current product is materially implemented rather than a static prototype. The web application contains a substantial Next.js App Router surface, 123 page files and 80 API route handlers. Astrology is the most technically mature workspace: it has Swiss Ephemeris-backed chart generation, persisted horoscope/dasha data, deterministic advanced modules, and a growing evidence contract for AI explanations. Matrimony has real profile, discovery, compatibility, connection, messaging, and privacy-oriented flows. Wisdom has guide/council conversations, journal persistence, voice/TTS routes, and structured guide data.

The principal maturity gap is not absence of features. It is production-level coherence and verification: web/mobile parity is incomplete, physical-device behavior is unverified, no durable job/queue implementation was found, some product surfaces remain duplicated or legacy-routed, and the AI evidence contract is not yet proven to be universal across every AI experience. The web build and automated tests are healthy locally, but that does not prove deployed-provider, payment, email, mobile-native, or production-data behavior.

## Product vision and positioning

### Vision

Make a user’s Vedic universe understandable and actionable through one trusted account: calculate a chart deterministically, explain it transparently, support thoughtful relationship discovery, and provide reflective learning without presenting AI as an oracle or replacing professional judgment.

### Core problem

Users currently have to combine several disconnected products to:

- generate and understand a Vedic birth chart;
- explore timing systems and advanced chart techniques;
- assess relationship compatibility;
- discover matrimonial connections;
- continue a private conversation or reflection practice;
- keep their birth details, subscription, and history in one place.

KUNDLIV addresses that fragmentation by using a shared identity and calculation foundation while separating the user experience into clear intents.

### Current value proposition

| Promise | Current evidence | Current qualification |
|---|---|---|
| Deterministic Vedic chart foundation | Swiss Ephemeris service, horoscope service, persisted models, horoscope tests | Ayanamsha state, house convention, deployment tracing, and timezone edge cases remain operational risks to verify |
| Explainable astrology | Chart tables, dasha/gochar modules, Jaimini/BNN screens, astrology evidence bundle | Evidence bundle adoption is not yet universal across all AI and report routes |
| Compatibility-led matrimony | Profile, search, recommendations, likes, shortlist, connections, compatibility and chat APIs/pages | Full end-to-end moderation, subscription, and production privacy behavior needs broader verification |
| Reflective wisdom | Wisdom routes, guide catalog, council/chat, journal, voice/TTS | Knowledge grounding and differentiation between guides need stronger measurable guarantees |
| One connected product | Shared auth, profile, birth details, billing, notifications and navigation modes | Web and mobile do not yet have complete feature parity |

These are internal product conclusions, not independently verified market claims.

## Who KUNDLIV serves today

| Persona | Supported intent | Evidence-backed maturity |
|---|---|---|
| New astrology learner | Onboarding, birth details, chart, basic insights, Panchanga and guided tools | Implemented, but first-use education and feature prioritization can overwhelm beginners |
| Astrology enthusiast | Dasha, Vargas, Gochar, Shadbala, Ashtakavarga, Jaimini, BNN, Hora, Prashna and advanced reports | Strong breadth; methodology transparency and cross-module consistency remain important |
| Timing-focused user | Horoscope, Gochar, Panchanga, Muhurta, Vedic Calendar and Life Timeline | Implemented across multiple surfaces; calendar synthesis and confidence policy require continued validation |
| Matrimony seeker | Profile, preferences, discovery, compatibility, interest, connection and chat | Broadly implemented; complete trust/moderation and production lifecycle require verification |
| Reflective/spiritual learner | Wisdom guides, council/chat, voice guidance, journal and Graha Katha | Implemented as a distinct workspace; source grounding and long-term progression are still developing |
| Professional or advanced consultant | Reports, consultation routes, chart comparison and detailed calculations | Some supporting capabilities exist; professional-grade exports, auditability and operational tooling are not established as a complete product |

## The three workspaces

### 1. Astrology

Astrology is the personal chart intelligence workspace. It starts with stored birth details, produces a deterministic chart, then exposes progressively deeper analysis: planetary placements, houses, nakshatras, dashas, Vargas, yogas/doshas, transits, Panchanga, Muhurta, Jaimini, BNN, strength systems, timing reports, and AI-assisted explanations.

The workspace should be understood as a layered path:

1. **Orient:** astrology home, today’s reading, chart summary and disclaimers.
2. **Understand:** D1 chart, planets, houses, Nakshatra, Varna/Gana and Yogas/Doshas.
3. **Time:** Vimshottari Dasha, Gochar, Panchanga, Muhurta, Hora, Vedic Calendar and Life Timeline.
4. **Analyze:** Vargas, Shadbala, Ashtakavarga, Jaimini, BNN, marriage intelligence and comparison.
5. **Reflect or act:** AI Guru, remedies, consultation, Graha Katha and Spiritual Journey.

### 2. Matrimony

Matrimony is the relationship discovery workspace, not merely a compatibility report. It combines a user profile and preferences with search/recommendations, profile review, likes/interests, shortlists, visitors, connection requests, compatibility, precautions, situational alignment, chat and notifications.

The intended journey is:

`Profile → preferences → discovery → profile review → compatibility → interest → connection → conversation`

The chart can enrich the relationship experience, but the product must preserve user agency, privacy, consent, and the distinction between compatibility evidence and guaranteed relationship outcomes.

### 3. Wisdom

Wisdom is the reflective learning and guidance workspace. The visible mode name is **Wisdom**; legacy route and internal identifiers such as `vedic-wisdom`, `rishi-sages`, and `RishiSageTile` remain for compatibility and guide-domain semantics.

Current experiences include the Wisdom home, guide pages, Ask the Sages, individual chat, council chat, voice guidance/TTS, Wisdom Journal, Graha Katha and Spiritual Journey. Wisdom should be treated as structured reflection and learning, not as a replacement for medical, legal, financial, mental-health, or professional advice.

## How the workspaces connect

The workspaces share:

- authenticated user identity and session;
- profile and privacy settings;
- birth details and location/timezone data where relevant;
- subscription and billing entitlements;
- notifications and deep-link routing;
- AI conversation infrastructure and safety disclaimers;
- chat/media primitives where relevant;
- shared responsive UI primitives and theme/localization infrastructure.

They should not share every page or every recommendation. Astrology is chart-first, Matrimony is relationship-first, and Wisdom is reflection-first. The workspace switcher and contextual cross-mode calls-to-action create the bridge; the navigation model should keep each intent legible.

## Main user journeys

### New astrology user

`Register → verify/reset if required → onboarding → birth details → generate chart → astrology home → chart explanation → first evidence-backed insight → return to timing or learning`

Primary risks are incomplete birth data, unclear calculation conventions, too many advanced options before the user understands the chart, and an AI answer that sounds more certain than the evidence supports.

### Advanced astrology user

`Chart → Dasha/Varga/Gochar → Jaimini/BNN/strength modules → supporting and contradictory factors → AI explanation or consultation`

This journey is broad and technically valuable. It needs a consistent calculation metadata contract, visible methodology, reproducible chart identity, and clear limits when traditions differ.

### Matrimony user

`Register → profile → birth details/preferences → discover/search → review profile → compatibility → like/interest → connection request → accept → chat`

The backend has the main building blocks. The complete production journey still needs end-to-end verification for visibility rules, moderation/reporting, notification delivery, subscription restrictions, and failure recovery.

### Wisdom user

`Enter Wisdom → browse guide/council → ask question → receive bounded response → listen or save → journal → continue conversation`

The core routes exist. The product needs stronger proof that each guide has differentiated, grounded behavior and that long-term history remains private, useful, and manageable.

### Returning user

`Restore session → personalized dashboard → unread notifications or relevant timing → resume chart, match, chat, journal, or consultation`

Session restoration exists in web and mobile with different client behaviors. Notification delivery and deep-link completion should be tested across web, iOS, Android, and cold-start scenarios.

## Product ecosystem diagram

```mermaid
flowchart LR
    U[User] --> W[Workspace switcher]
    W --> A[Astrology]
    W --> M[Matrimony]
    W --> S[Wisdom]

    A --> B[Birth profile]
    A --> E[Deterministic astrology engines]
    A --> I[Evidence-backed AI explanations]
    M --> P[Profile and preferences]
    M --> C[Compatibility and discovery]
    M --> H[Connections and chat]
    S --> G[Guides and council]
    S --> J[Journal and voice]

    B --> SH[Shared identity and account]
    P --> SH
    G --> SH
    SH --> BILL[Billing and entitlements]
    SH --> N[Notifications and deep links]
    SH --> SAFE[Privacy, auth and authorization]
```

## Product maturity assessment

| Area | Maturity | Assessment |
|---|---|---|
| Web foundation | Strong local implementation | Next.js routes, shared layouts, API routes, auth, tests and production build exist |
| Astrology breadth | Strong but methodology-sensitive | Wide deterministic and AI-assisted surface; requires ongoing convention and deployment validation |
| Matrimony breadth | Broad implementation | Main discovery and communication path exists; trust and lifecycle verification remain incomplete |
| Wisdom foundation | Functional foundation | Guide/council/chat/journal/voice routes exist; grounding and differentiation are not fully measurable |
| Mobile coverage | Substantial but not parity-complete | Expo routes and API endpoint coverage are broad; native/device/release verification is incomplete |
| Operational readiness | Not fully proven | No durable worker/queue found; production provider, scheduled work, device behavior and observability need verification |
| International readiness | Partial | Locale/timezone foundations exist; broader international birth-location, legal, privacy, accessibility and support validation remains |

## Strongest capabilities

1. A real deterministic astrology foundation rather than purely generated horoscope text.
2. Unusually broad integration of advanced Vedic modules in one product.
3. A clear three-intent model that can reduce the confusion of one undifferentiated super-app.
4. A credible Matrimony foundation with compatibility, discovery, connections and chat.
5. Shared evidence-oriented AI work already introduced through `astrology-evidence-bundle.ts`.
6. A mobile application that consumes the same backend family and covers many core experiences.

## Most important product gaps

1. Prove the evidence contract is used consistently by every astrology-aware AI path.
2. Close the highest-value web/mobile parity gaps and test on physical devices.
3. Establish durable background jobs for scheduled notifications, refreshes, consultations and other time-based work where required.
4. Make calculation conventions, uncertainty and methodology visible without overwhelming beginners.
5. Complete Matrimony trust flows: verification, moderation, reporting, privacy, notification and lifecycle testing.
6. Improve Wisdom grounding, persona differentiation and longitudinal user value.
7. Reduce legacy/duplicate route presentation while keeping backward-compatible redirects.
8. Verify production deployment with safe health/readiness, payment, email, native build and provider checks.

## Overall assessment

KUNDLIV is a real product foundation with enough breadth to support a coherent international platform, but it is not yet possible to classify the whole ecosystem as production-complete. The correct next step is evidence-led hardening and journey verification, not indiscriminate feature expansion. The companion documents separate architecture, feature inventory, UX, security/performance/quality, roadmap, and audit evidence so future implementation can be prioritized without confusing existing code with planned capability.

