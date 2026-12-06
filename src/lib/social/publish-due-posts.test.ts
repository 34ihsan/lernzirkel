import { describe, it, expect, vi } from "vitest";
vi.mock("@/lib/prisma", () => ({
  default: {
    socialPost: {
      findMany: vi.fn().mockResolvedValue([{ id: "p1", status: "SCHEDULED", scheduledAt: new Date("2026-01-01T09:00:00Z"), targets: [{ id: "t1", socialAccount: { platform: "FACEBOOK", pageId: "pg1", accessToken: "tok" } }] }]),
      updateMany: vi.fn()
        .mockResolvedValueOnce({ count: 1 }) // ilk çağrı claim'i kazanır
        .mockResolvedValueOnce({ count: 0 }), // ikinci (eşzamanlı) çağrı kaybeder
      update: vi.fn(),
    },
    socialPostTarget: { update: vi.fn() },
  },
}));
const publishMock = vi.fn().mockResolvedValue({ platformPostId: "fb-1" });
vi.mock("@/lib/social/adapter-registry", () => ({ getAdapter: () => ({ publish: publishMock }) }));
import prisma from "@/lib/prisma";
import { publishDuePosts } from "./publish-due-posts";

describe("publishDuePosts", () => {
  it("aynı post için iki eşzamanlı çağrıdan sadece biri yayınlar", async () => {
    const [first, second] = await Promise.all([publishDuePosts(new Date("2026-01-01T09:00:00Z")), publishDuePosts(new Date("2026-01-01T09:00:00Z"))]);
    expect(first.published + second.published).toBe(1);
  });

  it("bağlantısı kesilmiş (isActive=false) hesaba yayın denemez, hedefi FAILED yapar", async () => {
    vi.mocked(prisma.socialPost.findMany).mockResolvedValueOnce([
      {
        id: "p2", status: "SCHEDULED", scheduledAt: new Date("2026-01-01T09:00:00Z"),
        targets: [{ id: "t2", status: "PENDING", socialAccount: { platform: "FACEBOOK", pageId: "pg1", accessToken: "tok", isActive: false } }],
      },
    ] as any);
    vi.mocked(prisma.socialPost.updateMany).mockResolvedValueOnce({ count: 1 } as any);
    publishMock.mockClear();

    const result = await publishDuePosts(new Date("2026-01-01T09:00:00Z"));

    expect(publishMock).not.toHaveBeenCalled();
    expect(result.failed + result.partial).toBeGreaterThanOrEqual(1);
    expect(prisma.socialPostTarget.update).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: "t2" },
        data: expect.objectContaining({ status: "FAILED" }),
      })
    );
  });
});
