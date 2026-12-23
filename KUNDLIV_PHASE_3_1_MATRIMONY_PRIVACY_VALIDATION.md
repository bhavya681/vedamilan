# KUNDLIV Phase 3.1 — Matrimony Privacy Validation

## Remediation

Added `RelationshipService.filterVisiblePeerIds(viewerId, peerIds)`. It removes bilateral active blocks, inactive/missing profiles and hidden profiles that are not active connections. Hidden profiles remain available to an active connection so existing relationship continuity is not broken.

Applied to interests, connection hub, likes, shortlists and visitors. Notification list, unread count and mark-read queries now redact notifications whose `data.otherUserId` is an active blocked peer. New relationship notifications are not created when the pair is blocked.

Chat media now requires `chatId` and checks active participant/connection/block state before upload.

## Tests

- `privacy-behavior.test.ts`: blocked, hidden, inactive and connected visibility behavior; notification query redaction.
- `api-authorization-behavior.test.ts`: media authorization occurs before Cloudinary upload.
- Existing chat and matchmaking tests pass in the full suite.

## Remaining verification

Staging tests still required for push payloads, Pusher events already queued before a block, pagination races, cached profile responses, media URLs already persisted, and Mongo multi-user state transitions. This report does not claim physical push-provider verification.
