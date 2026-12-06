import { describe, it, expect, vi, beforeEach } from "vitest";
import { buildPublicImageUrl } from "./public-url";

describe("buildPublicImageUrl", () => {
  beforeEach(() => { vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://lernzirkel-ludwigshafen.de"); });
  it("site URL + /uploads/ + dosya adını birleştirir", () => {
    expect(buildPublicImageUrl("abc123.png")).toBe("https://lernzirkel-ludwigshafen.de/uploads/abc123.png");
  });
});
