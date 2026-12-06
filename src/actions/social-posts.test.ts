import { describe, it, expect, vi } from "vitest";
vi.mock("@/lib/permissions", () => ({ requireAreaPermission: vi.fn().mockResolvedValue({ teamMemberId: "t1" }) }));
vi.mock("@/lib/social/text-gen", () => ({ generateSocialCaption: vi.fn().mockResolvedValue("Üretilen metin") }));
vi.mock("@/lib/social/image-gen", () => ({ generateSocialImage: vi.fn().mockRejectedValue(new Error("content policy violation")) }));
vi.mock("@/lib/prisma", () => ({
  default: {
    socialPost: { create: vi.fn(), findUnique: vi.fn(), update: vi.fn(), findMany: vi.fn().mockResolvedValue([]) },
    socialPostRevision: { create: vi.fn() },
    siteSettings: { findUnique: vi.fn().mockResolvedValue({ socialImageGenConfig: { provider: "gemini", apiKey: "k" } }) },
  },
}));
import prisma from "@/lib/prisma";
import {
  createAiGeneratedDraft,
  approveSocialPost,
  rejectAndRegenerateSocialPost,
  listPendingReviewPosts,
  listSocialPostsForCalendar,
} from "./social-posts";

describe("createAiGeneratedDraft", () => {
  it("görsel üretimi başarısız olursa post oluşturmaz, hatayı döner", async () => {
    const result = await createAiGeneratedDraft({
      promptText: "Yeni kurs duyurusu",
      scheduledAtBerlin: { date: "2026-12-10", time: "09:00" },
      platformAccountIds: ["acc1"],
    });
    expect(result.success).toBe(false);
    expect(result.error).toMatch(/content policy/);
  });
});

describe("rejectAndRegenerateSocialPost", () => {
  it("GALLERY kaynaklı (promptText=null) bir post'ta çağrılırsa hata döner", async () => {
    vi.mocked(prisma.socialPost.findUnique).mockResolvedValue({
      id: "p1", contentSourceType: "GALLERY", promptText: null, imageUrl: "https://x/old.png",
    } as any);
    const result = await rejectAndRegenerateSocialPost("p1", "görsel değiştirilsin");
    expect(result.success).toBe(false);
    expect(result.error).toMatch(/Galeri/);
  });
});

describe("approveSocialPost", () => {
  it("DRAFT_PENDING_REVIEW olmayan bir post'ta çağrılırsa reddeder", async () => {
    vi.mocked(prisma.socialPost.findUnique).mockResolvedValue({ id: "p1", status: "PUBLISHED" } as any);
    const result = await approveSocialPost("p1");
    expect(result.success).toBe(false);
  });
});

describe("listPendingReviewPosts", () => {
  it("DRAFT_PENDING_REVIEW filtresiyle prisma.socialPost.findMany çağırır", async () => {
    await listPendingReviewPosts();
    expect(prisma.socialPost.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: { status: "DRAFT_PENDING_REVIEW" } })
    );
  });
});

describe("listSocialPostsForCalendar", () => {
  it("verilen ay için scheduledAt aralığıyla prisma.socialPost.findMany çağırır", async () => {
    await listSocialPostsForCalendar("2026-12");
    expect(prisma.socialPost.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { scheduledAt: { gte: expect.any(Date), lt: expect.any(Date) } },
      })
    );
  });
});
