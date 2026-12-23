# KUNDLIV Phase 3.1 — Baseline

**Baseline date:** 23 December 2026  
**Branch:** `main`  
**HEAD:** `7f04c42a71fbe56b1666e0bfa24dd79fb53f3cf0`  
**Project:** `E:\vedamilan`

## Preservation boundary

The worktree already contains user and prior Phase 2/3 changes across astrology, Jaimini/BNN, navigation, Wisdom labels, evidence, privacy, chat, Pusher and audit reports. No reset, checkout, destructive operation, dependency update or cleanup was performed. Those changes remain preserved and are not treated as Phase 3.1 work.

## Existing Phase 3 findings being remediated

- Prepared evidence was returned from `AiService.chat`/`uiChat` but was not included in their model prompts.
- API authorization coverage used a static source scan rather than behavior-level route tests.
- Matrimony notifications were not privacy-filtered after blocking.
- Chat media upload checked authentication and file type but not authorized conversation state.
- Historical relationship list enrichment did not consistently apply current profile status/visibility.
- Swiss isolation lacked exception-path and complete entry-point fixtures.
- Payment lifecycle reconciliation and provider event coverage were incomplete.

## Baseline quality results

| Check | Result |
|---|---|
| Web `npm.cmd test` | Passed: 69 files, 385 tests; live Mongo test skipped because `MONGODB_URI` is absent |
| Web `npm.cmd run typecheck` | Passed |
| Web `npm.cmd run lint` | Passed with `--max-warnings=0` |
| Web `npm.cmd run build` | Passed; existing middleware deprecation and Swiss Ephemeris dynamic filesystem tracing warnings |
| Mobile `npm.cmd test` | Passed: 6 files, 30 tests |
| Mobile `npm.cmd run typecheck` | Passed |
| Mobile `npm.cmd run lint` | Exit 0 with 3 existing import-order warnings |
| Mobile `npm.cmd run doctor` | Blocked: `expo-doctor` is not recognized in the environment |

## Phase 3.1 implementation boundary

This phase will make targeted corrections for actual model grounding, Matrimony privacy, authorization behavior tests, Swiss exception/isolation tests and payment lifecycle documentation/controls. It will not add product modules, change astrology conventions, run real payments, perform destructive database operations or claim production/device verification.
