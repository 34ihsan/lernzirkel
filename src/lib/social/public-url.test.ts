import { describe, it, expect, vi, beforeEach } from "vitest";
import { buildPublicImageUrl, ensureAbsoluteImageUrl } from "./public-url";

describe("buildPublicImageUrl", () => {
  beforeEach(() => { vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://lernzirkel-ludwigshafen.de"); });
  it("site URL + /uploads/ + dosya adını birleştirir", () => {
    expect(buildPublicImageUrl("abc123.png")).toBe("https://lernzirkel-ludwigshafen.de/uploads/abc123.png");
  });
});

describe("ensureAbsoluteImageUrl", () => {
  beforeEach(() => { vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://lernzirkel-ludwigshafen.de"); });
  it("göreli /uploads/... yolunu site URL'i ile mutlak hale getirir (Meta göreli URL'i çekemez)", () => {
    expect(ensureAbsoluteImageUrl("/uploads/gallery123.png")).toBe(
      "https://lernzirkel-ludwigshafen.de/uploads/gallery123.png"
    );
  });
  it("zaten mutlak olan bir URL'i olduğu gibi döner", () => {
    expect(ensureAbsoluteImageUrl("https://fal.media/x.png")).toBe("https://fal.media/x.png");
  });
});
