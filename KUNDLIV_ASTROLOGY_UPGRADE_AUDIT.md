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

## Phase 2 validation and completion

### BNN validation

- Exact longitude is canonical at sign boundaries. A stored sign that disagrees with the exact longitude is normalized before Jupiter grouping and degree sequencing.
- Degree sequencing uses degree within the sign, not absolute zodiac longitude.
- Jupiter trinal groups are generated with wrap-around-safe sign indexing and all occupants are retained.
- Retrograde previous-sign interpretation remains opt-in/configurable and reports actual versus interpretive sign separately.
- Natal planets and transit planets are separate fields; transit activations never add transit bodies to the natal degree sequence or combination matcher.
- Combination matching now requires a complete same-sign/trinal group or a contiguous degree-sequence cluster for the full rule, preventing partial pair matches from being presented as complete combinations.
- Duplicate combination IDs are suppressed and question filtering is tested for focus-specific output.

### Jaimini validation

- Sapta Karaka returns AK, AmK, BK, MK, PiK, PK and DK only.
- Ashta Karaka explicitly adds Rahu and continues to exclude Ketu; conventions are not mixed.
- Exact degrees, minutes and seconds remain available for ranking/tie reasoning. Duplicate stored planet records are ignored after the first record and documented in notes.
- Karaka rows now use exact-longitude signs and include same-sign conjunctions plus D9 placement in their calculation evidence.
- Karakamsha is explicitly computed as the Atmakaraka’s D9 sign, not the D9 Lagna. The API now returns D1 AK sign, D9 AK sign, D9 house, D9 sign lord and D1 Lagna relationship.
- Chara Dasha now matches its documented default: odd-sign-forward/even-sign-reverse sequence, sign-lord distance-derived duration, one year per counted sign, exact period boundaries and no arbitrary equal duration per sign.
- Argala and Virodhargala retain multiple occupants and source/obstruction reasoning.
- Arudha calculation now performs the required double count and exposes AL, A2–A11 and UL/A12. Each row includes source house, lord, count, raw pada, exception and calculation text. The selected exception convention is raw 1st→10th and raw 7th→4th.

### AI Guru integration

- Added the authenticated `get-advanced-astrology` tool for deterministic BNN and Jaimini output.
- Astrology agents are instructed to select a relevant focus for career, marriage, wealth or general questions before making chart claims.
- The tool returns system labels, actual factors, dasha/transit context, supporting combinations, limitations and Arudha/Karakamsha/Jaimini evidence.
- Deterministic fallback answers also include the first matched BNN factor and relevant AK/AmK/DK evidence when available.
- The AI contract continues to prohibit invented positions, periods, dates or scripture references.

### Parashari audit

Existing D1, D9, D10 and other Varga mappings, Vimshottari, Shadbala, Ashtakavarga, yogas, planetary aspects and Bhava Chalit-related chart calculations were inspected and retained. Existing horoscope regression tests cover these modules; no duplicate Parashari engine was created in Phase 2.

### Phase 2 tests and build

- `npx tsc --noEmit --incremental false` — passed.
- `npm run lint` — passed with no errors or warnings.
- `npm run test:horoscope` — passed: 29 files, 169 tests.
- New edge/reference coverage includes BNN boundary normalization, natal/transit separation, retrograde toggle, full-rule filtering, duplicate IDs, Chara Dasha boundaries, Arudha double counting/exceptions, all 12 Padas, Sapta/Ashta separation and Karakamsha convention.
- `npm run build` — passed using the existing project configuration. The first normal attempt was blocked by sandbox permission on the old generated `.next/trace`; the elevated clean production run completed successfully.
- Build warnings: Next reports the existing Swiss Ephemeris NFT tracing warning through `next.config.ts`, and the existing `middleware` convention is deprecated in favour of `proxy`. Neither warning failed the build and no source/config rewrite was made for them.

### Remaining limitations

- Jaimini and BNN conventions differ across practitioner lineages. The selected conventions are returned in methodology text, but no single tradition can be presented as universal.
- Production database/user-specific output and AI provider responses still require staging/live smoke testing with real credentials and representative charts.
- Historical timezone, uncertain birth time and incomplete birth details can materially affect D1/D9/D10 and timing results.
- Astrology outputs remain interpretive and probabilistic; they are not scientific certainty or professional medical, legal or financial advice.

## Phase 3 real-world validation, AI integrity and production-readiness audit

Date: 2026-12-21

### Phase 3 changes completed

- Birth input validation now rejects impossible civil dates, invalid clock times and invalid IANA timezones at the profile schema boundary.
- `parseBirthDateTime` no longer silently falls back to IST or UTC when a timezone cannot be resolved. It returns a validation error instead, preventing a plausible-looking but incorrect chart.
- Added a reproducible Swiss Ephemeris reference-chart test for 1990-01-01 12:00 Asia/Kolkata, New Delhi, Lahiri. It locks Julian day, ayanamsha, Lagna, major planet longitudes, signs, houses, retrograde flags and the Rahu/Ketu 180-degree relationship to the current local engine output. This is a regression baseline, not an independent external ephemeris certification.
- AI intent routing now distinguishes wealth from career and sends wealth questions to the existing wealth-focused BNN/Jaimini path.
- AI chat and OpenUI chat responses now expose an authenticated `evidence` trace with separate Parashari, BNN and Jaimini factors, dasha context, supporting factors, conflicting/absent evidence and limitations. The trace is generated only for the authenticated member's own chart; compatibility and Prashna remain separate flows.
- AI evidence generation is fail-soft: a temporary evidence-service failure is reported as unavailable/uncertain rather than turning an otherwise valid response into a false chart-grounded claim.
- AI Guru instructions now require source-system attribution and visible disagreement/missing-evidence handling. Existing session-bound tools, candidate allowlisting, conversation ownership checks and rate limits remain in place.

### Phase 3 status matrix

| Area | Status | Evidence |
| --- | --- | --- |
| Swiss Ephemeris input conversion and local reference reproducibility | Implemented and verified | Reference chart, DST conversion, invalid timezone and invalid date/time tests pass. |
| D1/Varga/Dasha/BNN/Jaimini regression surface | Implemented and verified by automated tests | Existing horoscope suite plus the new reference suite pass. |
| AI evidence ownership and method-selection contract | Implemented and verified by code inspection and automated security/AI tests | Tool context remains session-bound; evidence is user-scoped and systems are returned separately. |
| Multi-system synthesis and limitations | Implemented and verified at response-contract level | Chat responses expose Parashari, BNN, Jaimini, supporting/conflicting factors and limitations. |
| Direct dependency security baseline | Implemented and verified | Patched direct Next.js, MongoDB, Mongoose and Zod versions; full tests, lint and build pass afterward. |
| Complete dependency vulnerability closure | Blocked by dependency/configuration follow-up | 37 transitive advisories remain; force upgrades were intentionally not applied without compatibility review. |
| Live production MongoDB/provider responses | Blocked by environment configuration | `MONGODB_URI` is not set; no live database or LLM provider smoke test was claimed. |
| Browser/manual UX validation | Not run in this audit | No browser/device session was available; automated build and route generation passed. |
| Physical-device/background capability checks | Not applicable to this web project | No mobile/Android runtime claim is made here. |
| Verified failing implementation defect | None found in automated checks | The prior timezone fallback and wealth-intent routing gaps were corrected. |

### Phase 3 test and build evidence

- `npx tsc --noEmit --incremental false` — passed.
- `npm test` — passed: 66 files, 375 tests.
- `npm run test:horoscope` — passed: 30 files, 172 tests.
- Focused Phase 3 tests — passed: 4 files, 12 tests; this includes the reference-chart validation and AI ownership/intent tests.
- `npm run lint` — passed with zero warnings/errors.
- `npm run build` — passed. Next.js compiled successfully, completed TypeScript, generated 22 static pages and finalized route optimization.
- Existing live Mongo connectivity test was skipped because `MONGODB_URI` is not configured in this environment.

### Build warnings and remaining production work

- Next.js still reports the existing `middleware` convention deprecation; migrating it to `proxy` was outside this audit because it is not a build failure.
- Next.js still reports the existing Swiss Ephemeris NFT tracing warning from `next.config.ts`; the build completes, but deployment should verify that the `ephe` data required by Swiss Ephemeris is included in the deployed artifact.
- `npm audit --omit=dev` was run against the registry. Targeted upgrades were applied for direct runtime dependencies: Next.js/eslint-config-next `16.5.3`, MongoDB `7.9.0`, Mongoose `9.12.2` and Zod `4.6.6`. The audit reduced from 41 to 37 advisories.
- The remaining audit findings are predominantly transitive packages in Mastra/MCP, Razorpay's Axios dependency, Prisma/better-auth and development tooling (Vitest/Vite). They require broader or breaking upstream upgrades; `npm audit fix --force` was not run. Treat the dependency audit as `Blocked by dependency/configuration follow-up`, not as clean, and review those advisories before a public release.
- A staging/live smoke test remains required with real MongoDB, configured LLM credentials, representative charts (including DST and uncertain-time cases), and production-like auth/rate-limit configuration.
- Independent comparison against a trusted external ephemeris/reference chart was not performed; the new reference suite protects against regressions in this repository's current engine output.
- Astrology remains interpretive and probabilistic. The evidence trace improves transparency; it does not establish scientific accuracy or guarantee events.

### Phase 3 changed files

- `src/lib/validators/profile.ts`
- `src/application/horoscope/horoscope.service.ts`
- `src/application/horoscope/__tests__/reference-chart-validation.test.ts`
- `src/application/ai/chat-intent.ts`
- `src/application/ai/ai.service.ts`
- `src/application/ai/__tests__/chat-intent.test.ts`
- `src/mastra/agents/veda-agents.ts`
- `src/app/(dashboard)/dashboard/billing/page.tsx`
- `src/components/i18n/locale-navigation.tsx`
- `package.json`
- `package-lock.json`
