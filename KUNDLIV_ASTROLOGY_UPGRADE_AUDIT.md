# Kundliv Astrology Intelligence Upgrade

Date: 2026-12-21

## Scope

This upgrade extends the existing Vedamilan/Kundliv astrology stack. It keeps the stored Swiss Ephemeris chart and existing Parashari, Vimshottari, BNN, Jaimini, Varga, Shadbala, Ashtakavarga, compatibility, calendar and AI Guru systems in place. No duplicate chart engine or alternate API route was introduced.

## Implemented and verified

### Shared chart foundation

- Sidereal Lahiri chart generation with stored exact longitudes, signs, houses, Lagna and nakshatra data.
- D1 chart and the existing divisional-chart/Varga calculators.
- Existing planetary dignity, aspects, yogas/doshas, Shadbala and Ashtakavarga layers.
- Existing Vimshottari Dasha calculations and current Maha/Antar activation data.

### Bhrigu Nandi Nadi

- Existing documented pattern engine remains the first layer: conjunctions, depositors, exchanges, chains, themes and dasha/gochar activation.
- Added `bnn-advanced.ts` as a separate, deterministic advanced layer with:
  - Jupiter-reference sign groups: 1-5-9, 3-7-11, 2-6-10 and 4-8-12.
  - In-sign degree sequence using exact stored longitudes.
  - Explicit retrograde previous-sign interpretation, including the actual sign and interpreted previous sign.
  - Focused question filters for career, business, wealth, marriage, relationships, property, education, spirituality and family.
  - Practitioner-derived combinations with supportive expression, caution expression, confidence and limitations.
  - Transit review activations connected to matching natal planets.
  - Dasha context in every advanced hit where available.
- BNN API now accepts `question` and `retrogradePreviousSign` query parameters.
- BNN UI now exposes the focus selector, Jupiter reference, degree order, retrograde context, matched combinations and transit review signals.

### Jaimini

- Existing exact-longitude Chara Karaka engine and Sapta/Ashta plus retrograde conventions remain unchanged.
- Added sign-based Argala and Virodhargala calculation with explicit source, target, relative house, occupants, obstruction and explanation.
- Added configurable Chara Dasha with an explicit default convention: odd-sign forward/even-sign reverse sign-lord duration. The chosen convention is returned with the data so it is not confused with Vimshottari.
- Jaimini service now loads birth details, returns Chara Dasha and Argala data, and retains all existing AK/AmK/DK profiles and predictions.
- Jaimini UI now includes Chara Dasha and Argala tabs.

### Safety and interpretation

- Advanced results are labeled as interpretive indicators, not guaranteed events, professions, dates or medical/legal/financial conclusions.
- No single combination is presented as sufficient. Dasha, transit, chart context and Desh-Kaal-Patra remain required for interpretation.
- Practitioner-specific rules and Chara Dasha conventions are returned as methodology text so users can audit the selected approach.

## Existing capabilities confirmed by repository audit

- Parashari D1 and supporting Varga calculations.
- Vimshottari Dasha and gochar services.
- BNN pattern/theme analysis, Saturn-career and nakshatra prediction layers.
- Jaimini Chara Karakas, Karakamsha, AK/AmK/DK interpretation and comparison.
- Shadbala, Ashtakavarga, planetary aspects, yogas/doshas and marriage intelligence.
- Panchanga, muhurta/calendar, Prashna, Hora, celestial horizon and celebrity comparison features.
- AI Guru/report routes that can use chart context.

## Test evidence

- `npx tsc --noEmit --incremental false` — passed.
- `npm run test:horoscope` — passed: 29 files, 163 tests.
- New advanced tests — passed: 5 tests covering BNN reference groups, degree sequence, retrograde context, question filtering, transit activation, Argala and Chara Dasha.
- Targeted ESLint run on changed files — passed with no errors or warnings after the final cleanup.

## Not claimed as fully verified here

- Live production API responses and database data for a particular user were not exercised in this local run.
- Historical timezone/birth-time quality and incomplete birth details still require product-level validation.
- Astrology is an interpretive tradition and the implementation cannot establish scientific certainty or guarantee prediction accuracy.
- AI response quality still depends on the configured provider, prompt/tool context and runtime credentials.

## Changed files

- `src/application/horoscope/bnn/bnn-advanced.ts`
- `src/application/horoscope/bnn/bnn.service.ts`
- `src/app/api/astrology/bnn/route.ts`
- `src/app/(dashboard)/dashboard/astrology/bnn/page.tsx`
- `src/application/horoscope/jaimini/argala.ts`
- `src/application/horoscope/jaimini/chara-dasha.ts`
- `src/application/horoscope/jaimini/jaimini.service.ts`
- `src/app/(dashboard)/dashboard/astrology/jaimini/page.tsx`
- `src/application/horoscope/__tests__/bnn-advanced.test.ts`
- `src/application/horoscope/__tests__/jaimini-advanced.test.ts`
