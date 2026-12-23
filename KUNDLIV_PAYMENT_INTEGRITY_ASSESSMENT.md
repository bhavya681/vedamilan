# KUNDLIV Phase 3 — Payment Integrity Assessment

## Existing controls verified

- Checkout creates a server-side `Payment` row in `PENDING` state.
- Plan, amount and currency are loaded from the active server catalog.
- Razorpay verification validates the HMAC signature, order ownership, authoritative plan binding and catalog amount before activation.
- Stripe webhook processing verifies the raw-body Stripe signature and requires `payment_status === "paid"`.
- Stripe metadata and the existing payment row are reconciled before plan activation.
- `Payment.providerPaymentId` is unique.
- `activatePaid` atomically claims a payment only when it is not already `SUCCEEDED`; a replay or concurrent loser returns the existing subscription and does not issue a second activation notification.
- Subscription upsert is keyed by user and plan, and entitlement checks use active subscription state.

## Replay and ordering assessment

| Scenario | Current status | Evidence |
|---|---|---|
| Duplicate Razorpay verify request | Protected locally | Existing successful payment short-circuits; atomic status transition is guarded |
| Duplicate Stripe `checkout.session.completed` event | Protected locally by payment ID/status | Event ID is retained in raw data for traceability; the payment claim is the idempotency boundary |
| Concurrent activation race | Protected by atomic conditional update | `findOneAndUpdate` requires non-success status |
| Forged Razorpay amount/plan | Protected in service | Pending payment and active catalog determine values |
| Unpaid Stripe checkout event | Rejected from activation | `payment_status` must be `paid` |
| Refunds/disputes | Not implemented/verified in this phase | No live provider test or refund reconciliation worker was exercised |
| Out-of-order provider events | Partially assessed | Checkout completion is guarded; broader provider event taxonomy/reconciliation is not covered |
| Webhook delivery outage/reconciliation | Not verified | Requires provider dashboard, retry policy and production observability |

## Tests

`src/application/billing/__tests__/payment-integrity.test.ts` covers authoritative plan extraction. Existing billing period and entitlement tests also pass. No live Stripe or Razorpay calls were made.

## Release classification

**Implemented and locally verified:** server-side amount/plan binding, signatures, ownership, unique payment identity and replay-safe activation logic.

**Blocked by environment:** live provider sandbox replay, refund/dispute handling, webhook retry/reconciliation, invoice URL correctness and production secret/configuration verification. These must be completed before enabling a production paid launch without an operational payment runbook.

## Phase 3.1 correction

Successful-payment replay now calls an entitlement reconciliation helper. If the payment is already `SUCCEEDED` but the subscription write was interrupted, the subscription is repaired; an existing active/trialing period is preserved. Local tests cover both cases. Provider lifecycle scenarios remain external verification items.
