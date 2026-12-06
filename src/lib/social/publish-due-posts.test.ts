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
vi.mock("@/lib/social/adapter-registry", () => ({ getAdapter: () => ({ publish: vi.fn().mockResolvedValue({ platformPostId: "fb-1" }) }) }));
import { publishDuePosts } from "./publish-due-posts";

describe("publishDuePosts", () => {
  it("aynı post için iki eşzamanlı çağrıdan sadece biri yayınlar", async () => {
    const [first, second] = await Promise.all([publishDuePosts(new Date("2026-01-01T09:00:00Z")), publishDuePosts(new Date("2026-01-01T09:00:00Z"))]);
    expect(first.published + second.published).toBe(1);
  });
});
