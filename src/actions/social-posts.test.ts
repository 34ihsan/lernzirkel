import { describe, it, expect, vi } from "vitest";
vi.mock("@/lib/permissions", () => ({ requireAreaPermission: vi.fn().mockResolvedValue({ teamMemberId: "t1" }) }));
vi.mock("@/lib/social/text-gen", () => ({ generateSocialCaption: vi.fn().mockResolvedValue("Üretilen metin") }));
vi.mock("@/lib/social/image-gen", () => ({ generateSocialImage: vi.fn().mockRejectedValue(new Error("content policy violation")) }));
vi.mock("@/lib/prisma", () => ({ default: { socialPost: { create: vi.fn() }, siteSettings: { findUnique: vi.fn().mockResolvedValue({ socialImageGenConfig: { provider: "gemini", apiKey: "k" } }) } } }));
import { createAiGeneratedDraft } from "./social-posts";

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
