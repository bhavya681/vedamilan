# KUNDLIV — Product and UX Audit

**Audit date:** 23 December 2026  
**Scope:** Web and Expo mobile product experience; source-backed review only.

## Executive UX judgment

KUNDLIV has the ingredients of a strong professional product: clear workspace intent, shared layout primitives, responsive utilities, skeleton/loading/error/empty states, a substantial feature catalog, and a mobile client connected to the same backend family. The main UX risk is cognitive load. Astrology has many advanced modules and legacy entry points; Matrimony has a multi-step trust journey; Wisdom contains guide, council, journal and voice concepts that can appear similar. Users need a guided path before they need the full catalog.

The strongest UX direction is to preserve the three-workspace model while making each workspace goal-led, evidence-transparent, and progressively disclosed.

## Navigation and workspace switching

### Current implementation

- Web mode values are `astrology`, `matrimony`, and `wisdom`.
- The third mode is visibly labeled **Wisdom** after the current naming update.
- The canonical mode home is `/dashboard/vedic-wisdom`; this legacy route name should remain stable until a deliberate URL migration is planned.
- The sidebar is filtered by workspace mode and has grouped navigation.
- Phase 2 introduced active-item visibility behavior and navigation consolidation work.
- Mobile uses five primary tabs—Home, Matches, Kundli, Chat and Profile—with a long Explore catalog for secondary features.

### UX findings

| ID | Finding | Evidence | Impact | Priority |
|---|---|---|---|---|
| UX-01 | The mode model is clear conceptually but the feature catalog is large | Workspace switcher plus broad route inventory | New users may not know where to start | P1 |
| UX-02 | Legacy and canonical routes coexist | `kundli/*`, `astrology/*`, `vedic-wisdom`, `rishi-sages` | Links/bookmarks and labels can feel inconsistent | P2 |
| UX-03 | Mobile Explore is a large catalogue rather than a strong task-based launchpad | `app/(app)/explore.tsx` | Discoverability exists, prioritization is weak | P1 |
| UX-04 | Active sidebar behavior improved, but full cross-role/route regression is not automated | Sidebar and dashboard navigation tests exist; visual testing is absent | Deep routes may still be hard to orient in | P2 |
| UX-05 | Mode label and underlying legacy path differ | Visible Wisdom; `vedic-wisdom` route | Technically harmless, potentially confusing in analytics/docs | P2 |

### Recommended navigation principles

1. Keep the workspace switcher always understandable: Astrology = understand your chart; Matrimony = discover meaningful connections; Wisdom = reflect and learn.
2. Give each workspace a short “Start here” path before exposing every advanced module.
3. Keep legacy URLs working, but use canonical labels and route metadata consistently.
4. Use context-aware cross-links rather than duplicating whole feature lists in every workspace.
5. Make the active route, parent group and current intent visible on desktop and mobile drawer navigation.

## Design system and visual consistency

Source evidence includes shared web skeletons/page state primitives, layout/sidebar components, theme tokens, i18n catalogs and mobile `Screen`, `Card`, `Button`, `Skeleton`, `ScreenState` and toast primitives. This is a good foundation for consistency.

The audit did not perform a browser visual regression pass for every route. Therefore the following are risks to verify rather than claims of defects:

- long advanced reports may have inconsistent information density;
- wide chart/table content may require horizontal-scroll or compact alternatives;
- large data surfaces may not all have equivalent empty/error/loading treatment;
- typography and contrast across light/dark themes need route-level visual QA;
- mobile back behavior, deep-link headers and nested detail pages need device review.

## First-time user experience

### Current path

`Welcome/register → onboarding → birth details → chart/dashboard`

### What works

- Auth and onboarding routes exist on both platforms.
- Birth details are a shared foundation rather than a purely local screen.
- The chart and Astrology workspace provide a meaningful first product result.

### Friction to resolve

1. Ask only for information required for the next step; defer advanced preferences.
2. Explain why birth time/place accuracy matters before showing technical calculations.
3. Present one recommended next action after chart generation.
4. Label advanced systems as optional depth, not as mandatory setup.
5. Preserve a clear recovery path for incomplete or uncertain birth data.

## Workspace UX audit

### Astrology

The product has strong depth but should use progressive disclosure:

| Layer | Recommended user question | Current capability |
|---|---|---|
| Orientation | “What can I understand today?” | Astrology home, horoscope and chart summary |
| Chart basics | “What is in my chart?” | D1, planets, houses, Nakshatra, Varna/Gana |
| Timing | “When are themes active?” | Dasha, Gochar, Panchanga, Muhurta, Hora, Calendar |
| Advanced | “Why does the system say this?” | Vargas, Shadbala, Ashtakavarga, Jaimini, BNN |
| Guided interpretation | “How should I reflect on it?” | AI Guru, consultation, remedies, Graha Katha |

The main UX requirement is to state the system used, data inputs, supporting factors, contradictory factors and limitations near the result—not hidden in a generic disclaimer.

### Matrimony

The Matrimony experience must be trust-led rather than score-led. Users should always understand:

- what profile information is visible;
- why a recommendation appeared;
- what compatibility does and does not mean;
- how a like, interest, connection request, block or report changes state;
- when another user can contact or view them;
- which subscription restrictions apply before they attempt an action.

The underlying feature set is broad. The missing UX proof is an end-to-end state map with notification, privacy and failure states for every relationship transition.

### Wisdom

Wisdom should feel calmer and less technical than Astrology while retaining credibility. Current guides, council, chat, voice and journal are distinct capabilities, but the user needs a simple mental model:

1. **Choose a guide or council.**
2. **Ask or reflect.**
3. **Listen, save or journal.**
4. **Return to a continuing thread.**

The visible mode is Wisdom; guide personas may still be described as sages where appropriate. The product must not imply that a historical or divine figure is literally responding.

## Accessibility and responsive design

### Current strengths

- Shared responsive classes/layout components exist on web.
- Mobile uses native touch-oriented controls and safe-area-aware screen primitives.
- Web navigation has keyboard/focus-oriented active states in source.
- Notifications and deep-link target mapping exist in mobile source.

### Verification gaps

- No automated accessibility audit was run in this review.
- No full keyboard-only route pass was run.
- No screen-reader or dynamic text-size physical-device pass was run.
- No full set of small/medium/large breakpoint screenshots was collected.
- Charts, tables, dialogs, toast announcements and error summaries need route-level accessibility checks.

## End-to-end UX state requirements

Every major feature should have these states, visibly and consistently:

| State | Astrology example | Matrimony example | Wisdom example |
|---|---|---|---|
| Loading | Chart/report skeleton | Match list skeleton | Guide/conversation skeleton |
| Empty | Birth details not complete | No recommendations/shortlist | No saved journal |
| Error | Ephemeris/provider failure | Request or permission failure | AI/provider failure |
| Partial | Missing birth time or optional Varga | Incomplete profile | Guide history unavailable |
| Success | Evidence-backed result | Explicit state transition/toast | Saved/listened response |
| Recovery | Edit birth details/retry | Retry/change filters | Retry/change guide |

## Journey friction summary

| Journey | Main friction | Recommended product response |
|---|---|---|
| New astrology user | Too much depth too early | Guided chart-first onboarding and one next action |
| Advanced astrology user | Many systems and conventions | Method selector, calculation metadata and evidence panel |
| Matrimony user | Trust state is distributed across features | One connection-state model and clear privacy/action feedback |
| Wisdom user | Guide/council/chat/journal overlap | One calm Wisdom home with explicit paths |
| Returning user | Relevant continuation is not yet proven across devices | Recent activity, unread actions, deep-link resume and saved state |

## UX priority recommendations

1. Add a task-oriented start panel in each workspace without removing the full catalog.
2. Standardize result headers: input data, system/method, result summary, evidence, limitations and next action.
3. Treat privacy and state transitions as first-class UI in Matrimony.
4. Use a consistent mobile detail-screen header/back pattern and route-level skeletons.
5. Add automated and manual accessibility/visual regression gates for high-value pages.
6. Keep “Wisdom” as the user-facing mode while retaining legacy route compatibility.

