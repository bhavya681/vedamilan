import { describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  blockFind: vi.fn(),
  profileFind: vi.fn(),
  connectionFind: vi.fn(),
  notificationFind: vi.fn(),
  notificationCount: vi.fn(),
}));

vi.mock("@/infrastructure/database/mongodb", () => ({
  connectMongo: vi.fn().mockResolvedValue(undefined),
  getMongoDb: vi.fn(),
}));
vi.mock("@/infrastructure/database/models", () => ({
  Block: { find: mocks.blockFind, findOne: vi.fn() },
  Profile: { find: mocks.profileFind },
  Connection: { find: mocks.connectionFind },
  ConnectionRequest: {},
  Like: {},
  Notification: {
    find: mocks.notificationFind,
    countDocuments: mocks.notificationCount,
  },
}));

import { relationshipService } from "@/application/relationship/relationship.service";
import { NotificationService } from "@/application/notifications/notification.service";

function query<T>(value: T) {
  return {
    select: vi.fn().mockReturnThis(),
    sort: vi.fn().mockReturnThis(),
    limit: vi.fn().mockReturnThis(),
    lean: vi.fn().mockResolvedValue(value),
  };
}

describe("matrimony privacy behavior", () => {
  it("filters blocked, hidden and inactive peers while preserving active connections", async () => {
    mocks.blockFind.mockReturnValue(query([{ blockerId: "viewer", blockedId: "blocked" }]));
    mocks.profileFind.mockReturnValue(
      query([
        { userId: "visible", visibility: "MEMBERS" },
        { userId: "hidden-connected", visibility: "HIDDEN" },
        { userId: "hidden-stranger", visibility: "HIDDEN" },
      ]),
    );
    mocks.connectionFind.mockReturnValue(
      query([{ userAId: "viewer", userBId: "hidden-connected" }]),
    );

    const result = await relationshipService.filterVisiblePeerIds("viewer", [
      "visible",
      "blocked",
      "hidden-connected",
      "hidden-stranger",
      "inactive-without-profile",
    ]);

    expect(result).toEqual(new Set(["visible", "hidden-connected"]));
  });

  it("adds blocked-peer filtering to notification list and unread count queries", async () => {
    mocks.blockFind.mockReturnValue(query([{ blockerId: "viewer", blockedId: "blocked" }]));
    mocks.notificationFind.mockReturnValue(query([]));
    mocks.notificationCount.mockResolvedValue(0);
    const service = new NotificationService();

    await service.list("viewer");
    await service.unreadCount("viewer");

    const listFilter = mocks.notificationFind.mock.calls[0][0] as Record<string, unknown>;
    const countFilter = mocks.notificationCount.mock.calls[0][0] as Record<string, unknown>;
    expect(listFilter.userId).toBe("viewer");
    expect(countFilter.userId).toBe("viewer");
    expect(listFilter.$and).toEqual([
      {
        $or: [
          { "data.otherUserId": { $exists: false } },
          { "data.otherUserId": { $nin: ["blocked"] } },
        ],
      },
    ]);
  });
});
