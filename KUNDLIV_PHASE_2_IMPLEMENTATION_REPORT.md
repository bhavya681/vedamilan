# KUNDLIV Phase 2 Implementation Report

Implementation date: 2026-12-23  
Project: `E:\vedamilan`  
Scope: Astrology workspace consolidation, navigation reliability, calculation metadata, and AI evidence contract.

## Completed

### Astrology navigation

- Reorganized Astrology mode into intent-led groups:
  - Main
  - My Chart
  - Today & Timing
  - Advanced Analysis
  - Explore & Compare
  - Guidance & Learning
  - Account
- Kept the existing Astrology, Matrimony, and Wisdom workspace separation.
- Preserved all existing astrology destinations, including Varna & Gana, Celebrity Charts, Chart Comparison, Numerology, Horizon, Lal Kitab, Remedies & Sadhana, Graha Katha, and Spiritual Journey.
- Added canonical calendar entry points:
  - `/dashboard/calendar?view=life` — Life Timeline
  - `/dashboard/calendar?view=vedic` — Vedic Calendar
- Added clear calendar view switching on the existing shared Calendar page. No duplicate calendar API or page was created.

### Compatibility routes

The following existing URLs remain valid and now redirect to the canonical destination:

- `/dashboard/kundli/dasha` → `/dashboard/astrology/dasha`
- `/dashboard/kundli/gochar` → `/dashboard/astrology/gochar`
- `/dashboard/kundli/charts` → `/dashboard/astrology/divisional-charts`
- `/dashboard/kundli/nakshatra` → `/dashboard/astrology/nakshatra`
- `/dashboard/kundli/transit` → `/dashboard/astrology/yogas`

Existing Raja Yoga/Yogas redirects remain intact. Lal Kitab (`/dashboard/remedies`) and Remedies & Sadhana (`/dashboard/astrology/remedies`) remain separate features.

### Sidebar behaviour

- Active route detection now understands query-based calendar views.
- Active sidebar items automatically scroll into the sidebar's own scroll container with nearest-item behaviour.
- The sidebar remains mounted during child-route navigation, preserving its scroll position.
- Mobile dashboard navigation also reveals the active item when the drawer content is mounted.
- Active items have a persistent left accent indicator, contrast, and icon styling.
- New navigation groups and labels use safe English fallbacks when a locale has not yet added a translation key.

### Calculation reliability contract

`HoroscopeService` now exposes `calculation` metadata in chart responses and generated chart metadata:

- Sidereal zodiac
- Selected ayanamsha
- Swiss Ephemeris
- The actual current convention: sidereal Placidus-derived Ascendant with whole-sign planetary houses
- Engine version
- Birth timezone
- Calculation timestamp
- Explicit approximation list

Birth-time conversion now validates the resolved local wall-clock time and rejects nonexistent DST-gap times instead of silently calculating a chart for a different time. Ambiguous fall-back times remain deterministic according to the runtime timezone resolver.

### Deterministic AI evidence

Added `src/application/horoscope/astrology-evidence-bundle.ts` as a reusable contract for AI/report layers. It summarizes only deterministic stored or calculated data and carries:

- Chart placements
- Current Dasha context
- Calculation metadata
- BNN and Jaimini methodologies
- Supporting factors
- Contradictory factors, including present stored doshas
- Missing information
- Explicit limitations

The advanced astrology Mastra tool now returns this bundle alongside the existing BNN/Jaimini system payload. The model remains an explanation layer and is not allowed to create planetary positions, dates, scores, or Dasha values.

## Verification

| Check | Result |
|---|---|
| `npm.cmd run test:horoscope` | Passed — 30 files, 175 tests |
| `npm.cmd run lint` | Passed — zero warnings/errors |
| `npm.cmd run typecheck` | Passed |
| `npm.cmd run build` | Passed — Next.js 16.5.3 production build completed |
| Route collection/static generation | Passed — 22 static pages generated; dynamic dashboard/API routes collected |

The build reports one existing/expected Turbopack warning because Swiss Ephemeris resolves a configurable filesystem path dynamically. It does not fail the build. Next.js also reports the repository's existing middleware-to-proxy deprecation warning.

## Methodology and remaining limitations

- Swiss Ephemeris calls are synchronous in the current Node process; no `await` can interleave the native calculation sequence. The new regression test verifies repeatability across concurrent Promise scheduling for Lahiri and Raman requests. Worker-thread isolation is not implemented.
- The product's current house convention is documented rather than silently changed. A future product decision can migrate to whole-sign or another complete house system, but that requires new golden reference fixtures and a deliberate compatibility plan.
- The current Vimshottari path exposes Maha and Antar periods. Pratyantar remains a separate future decision because the schema capability alone does not prove that the calculation/UI contract supports it.
- BNN and Jaimini methodology labels remain visible and convention-dependent. This phase does not replace working calculation engines with unvalidated alternative traditions.
- Deployed authenticated browser/device verification was not performed in this local build pass. Production environment variables, MongoDB, Swiss ephemeris files, and AI provider configuration still require a deployed smoke test.
- Physical mobile/browser responsive testing remains required for final release acceptance.

## Preserved work

Existing user changes in the working tree, including the prior Jaimini/BNN implementation and audit documents, were preserved. No database schema or existing astrology API contract was removed.
