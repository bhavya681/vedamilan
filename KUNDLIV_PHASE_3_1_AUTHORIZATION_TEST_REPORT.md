# KUNDLIV Phase 3.1 — Authorization Test Report

## Automated behavior coverage

`src/lib/security/__tests__/api-authorization-behavior.test.ts` executes route handlers and verifies:

- unauthenticated birth-details access returns 401 and does not call the profile service;
- authenticated birth-details access uses the session user ID;
- notification reads and unread counts use only the authenticated user ID;
- chat media rejects a non-authorized conversation before upload.

The static authorization surface test remains in place as a route inventory regression guard.

## Classification

| Test area | Status |
|---|---|
| Unauthenticated handler behavior | VERIFIED LOCALLY |
| Current-user identity scoping | VERIFIED LOCALLY |
| Chat participant pre-upload gate | VERIFIED LOCALLY |
| Wrong role on every admin route | PARTIALLY VERIFIED; source matrix and existing role tests only |
| Wrong owner/resource ID over HTTP | PARTIALLY VERIFIED; deployed fixture matrix required |
| Malformed/invalid identifiers | PARTIALLY VERIFIED; route-specific validator coverage exists but no complete matrix |
| Deployed proxy/auth configuration | NOT VERIFIED |

No claim is made that static scanning substitutes for deployed HTTP integration tests.
