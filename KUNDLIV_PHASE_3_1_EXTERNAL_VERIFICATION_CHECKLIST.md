# KUNDLIV Phase 3.1 — External Verification Checklist

Use this checklist before production approval:

- [ ] Stop any Next dev/build process holding `.next\trace` or `.next\lock`; rerun `npm.cmd run build`.
- [ ] Run web `npm.cmd test`, `npm.cmd run typecheck`, `npm.cmd run lint` and `npm.cmd run build` in a clean CI workspace.
- [ ] Configure isolated `MONGODB_URI` and run live repository/authorization fixtures.
- [ ] Test each sensitive route with no session, owner, wrong user, wrong role, admin and malformed IDs.
- [ ] Verify blocked matrimony users disappear from list, unread, push, Pusher, profile detail, media and deep-link paths.
- [ ] Run provider sandbox tests for duplicate, invalid signature, failure, out-of-order, refund, partial refund, dispute, expiry, cancellation and renewal.
- [ ] Run Swiss Ephemeris worker/process concurrency and failure-recovery tests using different ayanamshas.
- [ ] Verify real model prompts and streaming responses in staging with prompt injection and missing/contradictory evidence cases.
- [ ] Run mobile tests/typecheck/lint and install an EAS Android build on a physical device.
- [ ] Verify Android background location, foreground service, offline queue retry/idempotency, notifications and deep links.
- [ ] Record provider, device, build number, environment and timestamps for every external result.
