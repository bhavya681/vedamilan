import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  planFindOne: vi.fn(),
  paymentFindOne: vi.fn(),
  paymentFindOneAndUpdate: vi.fn(),
  subscriptionFindOne: vi.fn(),
  subscriptionFindOneAndUpdate: vi.fn(),
  notificationCreate: vi.fn(),
}));

vi.mock("@/infrastructure/database/mongodb", () => ({
  connectMongo: vi.fn().mockResolvedValue(undefined),
}));
vi.mock("@/infrastructure/database/models", () => ({
  Plan: { findOne: mocks.planFindOne },
  Payment: {
    findOne: mocks.paymentFindOne,
    findOneAndUpdate: mocks.paymentFindOneAndUpdate,
  },
  Subscription: {
    findOne: mocks.subscriptionFindOne,
    findOneAndUpdate: mocks.subscriptionFindOneAndUpdate,
  },
  Notification: { create: mocks.notificationCreate },
}));

import { BillingService } from "@/application/billing/billing.service";

function query<T>(value: T) {
  return {
    lean: vi.fn().mockResolvedValue(value),
  };
}

describe("paid payment entitlement reconciliation", () => {
  beforeEach(() => vi.clearAllMocks());

  it("repairs a missing subscription when a successful payment is replayed", async () => {
    const plan = { _id: "plan-1", code: "PRO", name: "Pro", interval: "MONTHLY" };
    mocks.planFindOne.mockReturnValueOnce(query(plan));
    mocks.paymentFindOne.mockReturnValueOnce(query({
      userId: "user-1",
      providerPaymentId: "order-1",
      paymentStatus: "SUCCEEDED",
    }));
    mocks.subscriptionFindOne.mockReturnValueOnce(query(null));
    mocks.subscriptionFindOneAndUpdate.mockReturnValueOnce(query({
      userId: "user-1",
      planCode: "PRO",
      subscriptionStatus: "ACTIVE",
    }));

    const result = await new BillingService().activatePaid({
      userId: "user-1",
      planCode: "PRO",
      provider: "STRIPE",
      orderPaymentId: "order-1",
      captureId: "capture-1",
      amount: 100,
      currency: "USD",
    });

    expect(result?.subscriptionStatus).toBe("ACTIVE");
    expect(mocks.subscriptionFindOneAndUpdate).toHaveBeenCalledWith(
      { userId: "user-1", planCode: "PRO" },
      expect.objectContaining({ $set: expect.objectContaining({ subscriptionStatus: "ACTIVE" }) }),
      { upsert: true, new: true },
    );
    expect(mocks.notificationCreate).not.toHaveBeenCalled();
  });

  it("preserves an existing active period on a duplicate successful payment", async () => {
    const active = {
      userId: "user-1",
      planCode: "PRO",
      subscriptionStatus: "ACTIVE",
      currentPeriodEnd: new Date("2027-01-01T00:00:00Z"),
    };
    mocks.planFindOne.mockReturnValueOnce(query({ _id: "plan-1", code: "PRO", interval: "MONTHLY" }));
    mocks.paymentFindOne.mockReturnValueOnce(query({ userId: "user-1", paymentStatus: "SUCCEEDED" }));
    mocks.subscriptionFindOne.mockReturnValueOnce(query(active));

    const result = await new BillingService().activatePaid({
      userId: "user-1",
      planCode: "PRO",
      provider: "RAZORPAY",
      orderPaymentId: "order-1",
      amount: 100,
      currency: "INR",
    });

    expect(result).toEqual(active);
    expect(mocks.subscriptionFindOneAndUpdate).not.toHaveBeenCalled();
  });
});
