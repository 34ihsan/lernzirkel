import { describe, it, expect, vi } from "vitest";
vi.mock("@/lib/prisma", () => ({ default: { siteSettings: { findUnique: vi.fn(), upsert: vi.fn() } } }));
vi.mock("@/lib/permissions", () => ({ requireAreaPermission: vi.fn().mockRejectedValue(new Error("Bu işlem için yetkiniz yok: marketing (edit).")) }));
import { updateImageGenSettings } from "./social-image-settings";

describe("updateImageGenSettings", () => {
  it("marketing:edit yetkisi yoksa reddeder", async () => {
    await expect(updateImageGenSettings({ provider: "gemini", apiKey: "x", model: "imagen-3.0" }))
      .rejects.toThrow(/yetkiniz yok/);
  });
});
