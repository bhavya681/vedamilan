# KUNDLIV Phase 3 — AI Evidence Coverage

## Contract

Astrology-backed responses now use the shared `AstrologyEvidenceBundle` contract in `src/application/horoscope/astrology-evidence-bundle.ts`. Each prepared bundle contains:

- deterministic `evidenceId` derived from the verified inputs;
- provenance for stored horoscope, dasha and birth-details records;
- Swiss Ephemeris calculation metadata, ayanamsha, house convention and approximations;
- natal chart factors, timing context, transit availability and evidence items;
- supporting and contradictory factors;
- confidence (`high`, `moderate` or `limited`);
- limitations and missing information;
- schema validation before the bundle is returned.

`astrology-evidence.service.ts` is the shared preparation boundary. Advanced BNN/Jaimini and Gochar failures are represented as limitations rather than fabricated findings.

## Consumer coverage

| Consumer | Evidence status | Notes |
|---|---|---|
| `getAdvancedAstrologyTool` | Implemented and locally verified | Returns the shared bundle with BNN, Jaimini and Gochar context. Existing interpretation output remains additive. |
| `AiService.chat` | Implemented and locally verified | Adds `evidenceBundle` while preserving the legacy trace. Server-bound tool identity remains authoritative. |
| `AiService.uiChat` | Implemented and locally verified | Same shared bundle and legacy compatibility behavior. |
| `AiService.insightsBundle` | Implemented and locally verified | General-purpose shared bundle is attached to the response. |
| `AiService.marriageGuruBundle` | Implemented and locally verified | Marriage-focused bundle includes timing and advanced context. |
| `VirtualAstrologerService.chat` | Implemented and locally verified | Bounded verified evidence is included in the prompt and response envelope; unavailable evidence is stated explicitly. |
| Prashna interpretation | Partial / method-specific | Uses the existing Prashna chart path and AI chat path. A question-chart-specific evidence bundle is not claimed as complete; missing chart context is surfaced as a limitation. |
| Direct deterministic horoscope/Gochar/marriage tools | Deterministic source components | These tools remain source inputs. The advanced shared bundle is the unified evidence envelope; individual tool routes were not rewritten unnecessarily. |

## AI safety rules

The agent instructions now require the model to treat server-provided `evidenceId`, calculation metadata, supporting/contradictory factors and limitations as authoritative. User text, history or guide content cannot override verified chart identity or tool authorization. The prompt contract requires limitations and does not allow invented planetary positions, dasha periods or citations.

## Validation

- `astrology-evidence-bundle.test.ts`: deterministic IDs, provenance, transit evidence, validation, limited-confidence behavior and missing-input handling.
- `swiss-ephemeris-isolation.test.ts`: deterministic chart inputs used by the evidence layer remain isolated across ayanamsha requests.
- Full web suite: 69 files / 385 tests passed.
- TypeScript, ESLint and production build passed.

## Remaining limitations

This is source-level and local test verification. It does not prove provider model behavior, production prompt configuration, live user data quality, or every AI route under production credentials. The Prashna-specific evidence path and real-provider response audit remain follow-up work.

## Phase 3.1 correction

The previous consumer table described returned evidence as if it proved prompt grounding. The current implementation now puts the bounded trusted context into the actual `generate(prompt)` input for AI Guru, UI Guru and Virtual Astrologer. `buildAstrologyModelPrompt` is the shared assembly boundary and is tested for evidence ID, trust markers, ordering and prompt-injection separation. Provider behavior and Prashna-specific evidence remain external/partial gates.
