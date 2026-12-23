# KUNDLIV Phase 3 — Matrimony Privacy Validation

## Lifecycle policy implemented

Relationship visibility and communication now re-check current state instead of relying only on the state at discovery time. A blocked peer is excluded in both directions. Messaging requires an active connection and is denied when either side is blocked or the connection is no longer active.

## Surface matrix

| Surface | Result | Verification |
|---|---|---|
| Search/recommendations | Existing block and hidden-profile filtering retained | Source review + existing tests |
| Candidate detail | Existing `assertCandidateAccessible` retained | Source review |
| Likes | Blocked target IDs filtered before enrichment | Typecheck, tests and source review |
| Shortlist | Blocked target IDs filtered before enrichment | Typecheck, tests and source review |
| Visitors | Blocked visitor IDs filtered before enrichment | Typecheck, tests and source review |
| Interests | Blocked peers filtered from sent/received lists | Typecheck, tests and source review |
| Chat list | Chats are retained only while `canMessage` is true | Chat suite + source review |
| Chat creation | Requires connection and no block in either direction | Chat suite + source review |
| Message read/send/typing | Participant plus current `assertCanMessage` check | Chat suite + source review |
| Pusher private channel | Re-checks current message access before authorization | Typecheck + source review |

## Privacy state behavior

- Blocking is treated as bilateral for discovery enrichment and messaging.
- Removing or losing a connection stops messaging access.
- Existing historical relationship records are not deleted by this change.
- The patch does not claim to implement a new account-deletion or deactivation policy; those remain governed by existing profile/access behavior.

## Status

**Implemented and locally verified:** service-level filtering and chat/realtime authorization. The full web suite passed (69 files / 385 tests), including the chat pair regression test and matchmaking tests.

**Requires integration verification:** multi-user Mongo fixtures for block direction, connection removal between pagination calls, Pusher authorization and every list endpoint; production privacy review should also inspect response caching and analytics logs.

## Phase 3.1 correction

Privacy filtering is now shared across interests, connection hub, likes, shortlist and visitors, and notification list/unread/mark-read filters redact active blocked-peer notifications. Chat media requires an authorized active `chatId` before upload. These changes are locally behavior-tested; push/Pusher race and deployed Mongo verification remain required.
