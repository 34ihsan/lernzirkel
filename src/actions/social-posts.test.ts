import { describe, it, expect, vi } from "vitest";
vi.mock("@/lib/permissions", () => ({ requireAreaPermission: vi.fn().mockResolvedValue({ teamMemberId: "t1" }) }));
vi.mock("@/lib/social/text-gen", () => ({ generateSocialCaption: vi.fn().mockResolvedValue("Üretilen metin") }));
vi.mock("@/lib/social/image-gen", () => ({ generateSocialImage: vi.fn().mockRejectedValue(new Error("content policy violation")) }));
vi.mock("@/actions/ai", () => ({ getAISettings: vi.fn().mockResolvedValue({ provider: "gemini", apiKey: "k", model: "gemini-1.5-flash" }) }));
vi.mock("@/lib/social/save-generated-image", () => ({
  saveGeneratedImageToPublicUploads: vi.fn().mockResolvedValue("https://site/uploads/new.png"),
  deleteGeneratedImageFromPublicUploads: vi.fn().mockResolvedValue(undefined),
}));
vi.mock("@/lib/prisma", () => ({
  default: {
    socialPost: { create: vi.fn(), findUnique: vi.fn(), update: vi.fn(), findMany: vi.fn().mockResolvedValue([]) },
    socialPostRevision: { create: vi.fn() },
    galleryMedia: { findUnique: vi.fn() },
    siteSettings: { findUnique: vi.fn().mockResolvedValue({ socialImageGenConfig: { provider: "gemini", apiKey: "k" } }) },
  },
}));
import prisma from "@/lib/prisma";
import { getAISettings } from "@/actions/ai";
import { generateSocialCaption } from "@/lib/social/text-gen";
import { generateSocialImage } from "@/lib/social/image-gen";
import { deleteGeneratedImageFromPublicUploads } from "@/lib/social/save-generated-image";
import {
  createAiGeneratedDraft,
  createGalleryDraft,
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

  it("metin üretimi için AI Ayarları'ndaki (chatbot) config'i kullanır, görsel config'ini değil", async () => {
    await createAiGeneratedDraft({
      promptText: "Yeni kurs duyurusu",
      scheduledAtBerlin: { date: "2026-12-10", time: "09:00" },
      platformAccountIds: ["acc1"],
    });
    expect(generateSocialCaption).toHaveBeenCalledWith(
      { provider: "gemini", apiKey: "k", model: "gemini-1.5-flash" },
      "Yeni kurs duyurusu"
    );
  });

  it("AI Ayarları'nda geçerli bir sağlayıcı/anahtar yoksa açıklayıcı hata döner", async () => {
    vi.mocked(getAISettings).mockResolvedValueOnce({ provider: "builtin", apiKey: "", model: "" } as any);
    const result = await createAiGeneratedDraft({
      promptText: "Yeni kurs duyurusu",
      scheduledAtBerlin: { date: "2026-12-10", time: "09:00" },
      platformAccountIds: ["acc1"],
    });
    expect(result.success).toBe(false);
    expect(result.error).toMatch(/ai-settings/i);
  });
});

describe("createGalleryDraft", () => {
  it("galerideki göreli imageUrl'i mutlak URL'e çevirip post'a kaydeder", async () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://lernzirkel-ludwigshafen.de");
    vi.mocked(prisma.galleryMedia.findUnique).mockResolvedValue({
      id: "g1", imageUrl: "/uploads/gallery123.png",
    } as any);
    vi.mocked(prisma.socialPost.create).mockResolvedValue({ id: "p1" } as any);

    await createGalleryDraft({
      galleryMediaId: "g1",
      caption: "Yeni etkinlik",
      scheduledAtBerlin: { date: "2026-12-10", time: "09:00" },
      platformAccountIds: ["acc1"],
    });

    expect(prisma.socialPost.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          imageUrl: "https://lernzirkel-ludwigshafen.de/uploads/gallery123.png",
        }),
      })
    );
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

describe("rejectAndRegenerateSocialPost - eski görseli siler", () => {
  it("yeniden üretim başarılı olursa eski görseli diskten siler", async () => {
    vi.mocked(prisma.socialPost.findUnique).mockResolvedValue({
      id: "p1", contentSourceType: "AI_GENERATED", promptText: "Yeni kurs duyurusu",
      generatedCaption: "Eski metin", imageUrl: "https://site/uploads/old.png",
    } as any);
    vi.mocked(generateSocialImage).mockResolvedValueOnce({ base64: "AAAA", mediaType: "image/png" });

    await rejectAndRegenerateSocialPost("p1", "görsel değiştirilsin");

    expect(deleteGeneratedImageFromPublicUploads).toHaveBeenCalledWith("https://site/uploads/old.png");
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
