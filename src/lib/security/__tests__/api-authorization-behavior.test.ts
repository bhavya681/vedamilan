import { describe, expect, it, vi } from "vitest";

import { ForbiddenError, UnauthorizedError } from "@/lib/utils/error-handler";

const mocks = vi.hoisted(() => ({
  requireSession: vi.fn(),
  getBirthDetails: vi.fn(),
  notificationEnsureWelcome: vi.fn(),
  notificationList: vi.fn(),
  notificationUnread: vi.fn(),
  assertParticipant: vi.fn(),
  uploadImage: vi.fn(),
  enforceRateLimit: vi.fn(),
}));

vi.mock("@/lib/auth/session", () => ({ requireSession: mocks.requireSession }));
vi.mock("@/application/profile/profile.service", () => ({
  profileService: { getBirthDetails: mocks.getBirthDetails },
}));
vi.mock("@/application/notifications/notification.service", () => ({
  notificationService: {
    ensureWelcome: mocks.notificationEnsureWelcome,
    list: mocks.notificationList,
    unreadCount: mocks.notificationUnread,
  },
}));
vi.mock("@/application/chat/chat.service", () => ({
  chatService: { assertParticipant: mocks.assertParticipant },
}));
vi.mock("@/lib/services/cloudinary", () => ({
  cloudinaryService: { uploadImage: mocks.uploadImage },
}));
vi.mock("@/lib/security/rate-limit", () => ({ enforceRateLimit: mocks.enforceRateLimit }));

import { GET as getBirthDetails } from "@/app/api/birth-details/route";
import { GET as getNotifications } from "@/app/api/notifications/route";
import { POST as uploadChatMedia } from "@/app/api/chats/media/route";

describe("authorization behavior at API handlers", () => {
  it("rejects unauthenticated requests before accessing member data", async () => {
    mocks.requireSession.mockRejectedValueOnce(new UnauthorizedError());

    const response = await getBirthDetails();

    expect(response.status).toBe(401);
    expect(mocks.getBirthDetails).not.toHaveBeenCalled();
  });

  it("passes the authenticated owner identity to a protected handler", async () => {
    mocks.requireSession.mockResolvedValueOnce({ user: { id: "owner-1" } });
    mocks.getBirthDetails.mockResolvedValueOnce({ date: "1990-01-01" });

    const response = await getBirthDetails();

    expect(response.status).toBe(200);
    expect(mocks.getBirthDetails).toHaveBeenCalledWith("owner-1");
  });

  it("scopes notification reads to the authenticated identity", async () => {
    mocks.requireSession.mockResolvedValueOnce({ user: { id: "member-1" } });
    mocks.notificationList.mockResolvedValueOnce([]);
    mocks.notificationUnread.mockResolvedValueOnce(0);

    const response = await getNotifications();

    expect(response.status).toBe(200);
    expect(mocks.notificationEnsureWelcome).toHaveBeenCalledWith("member-1");
    expect(mocks.notificationList).toHaveBeenCalledWith("member-1");
    expect(mocks.notificationUnread).toHaveBeenCalledWith("member-1");
  });

  it("authorizes chat media against the active conversation before upload", async () => {
    mocks.requireSession.mockResolvedValueOnce({ user: { id: "member-1" } });
    mocks.assertParticipant.mockRejectedValueOnce(new ForbiddenError("not a participant"));
    const form = new FormData();
    form.set("chatId", "chat-1");
    form.set("kind", "image");
    form.set("file", new File([new Uint8Array([1, 2, 3])], "avatar.png", { type: "image/png" }));

    const response = await uploadChatMedia(new Request("http://localhost/api/chats/media", {
      method: "POST",
      body: form,
    }));

    expect(response.status).toBe(403);
    expect(mocks.assertParticipant).toHaveBeenCalledWith("chat-1", "member-1");
    expect(mocks.uploadImage).not.toHaveBeenCalled();
  });
});
