# KUNDLIV Phase 3.1 — AI Grounding Validation

## Execution path verified

`AiService.chat` and `AiService.uiChat` call `prepareUniversalEvidence`, then pass the result through `buildAstrologyModelPrompt`, and only then invoke the selected Mastra agent's `generate(prompt)`. `VirtualAstrologerService.chat` uses the same trusted context builder. The response envelope remains additive and retains the evidence bundle for UI/audit consumers.

## Prompt contract

The prompt contains a bounded `[TRUSTED_ASTROLOGY_EVIDENCE_START] ... END` block with evidence ID, provenance, calculation metadata, chart summary, timing, transit, supporting factors, contradictory factors, limitations, missing information and selected evidence items. The block explicitly states that member messages, conversation history and retrieved guide text cannot override it. A null bundle states that chart facts must not be inferred or invented.

## Validation

- `src/application/ai/__tests__/ai.disclaimer.test.ts` verifies the exact prompt assembly function used immediately before `generate`.
- `src/application/horoscope/__tests__/astrology-evidence-bundle.test.ts` verifies deterministic IDs, provenance, evidence markers, transit content and unavailable-evidence behavior.
- Tool identity remains bound by `AsyncLocalStorage` and `requireSessionToolUserId`.

## Classification

| Consumer | Result |
|---|---|
| AI Guru | VERIFIED LOCALLY |
| Structured UI Guru | VERIFIED LOCALLY |
| Virtual Astrologer / consultation-aware path | VERIFIED LOCALLY |
| Advanced astrology tool | VERIFIED LOCALLY as a deterministic tool response; model use depends on tool invocation |
| Marriage Guru bundle | PARTIALLY VERIFIED; bundle preparation is deterministic, but this method is not itself a model invocation |
| Prashna interpretation | PARTIALLY VERIFIED; question-specific chart path exists, but no new universal natal bundle was claimed |

Provider-model compliance, hallucination rate and streaming transport behavior require staging/provider tests and are not claimed here.
