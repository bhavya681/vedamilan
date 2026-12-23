# KUNDLIV Phase 3.1 — Swiss Ephemeris Isolation Report

## Verified behavior

- Unsupported ayanamsha values now throw `SWISS_EPHEMERIS_INVALID_AYANAMSHA` before native state changes.
- `withAyanamsha` restores the prior mode in `finally` after successful and failed body/house calculations.
- Direct body and house entry points were tested across Lahiri and Raman and remain deterministic when repeated.
- Existing planet and microtask-interleaving tests pass.

## Test coverage

`swiss-ephemeris-isolation.test.ts` now covers successful scoped restoration, native body failure, native house failure, invalid configuration, direct body mode changes and direct house mode changes.

## Limits

The wrapper's native calls are synchronous, so same-process event-loop interleaving cannot enter the critical section mid-call. No worker-thread or multi-process deployment was present to verify. A staging worker/concurrency test remains required before claiming universal parallel isolation.
