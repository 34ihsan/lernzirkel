import { describe, it, expect, vi } from "vitest";
import { publishToFacebookPage, publishToInstagram } from "./meta-publish";

describe("publishToFacebookPage", () => {
  it("/{pageId}/photos'a POST eder, platformPostId döner", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true, json: async () => ({ id: "fb-post-1", post_id: "fb-post-1" }) }));
    const result = await publishToFacebookPage("page1", "token", { caption: "Merhaba", imageUrl: "https://x.de/a.png" });
    expect(result).toEqual({ platformPostId: "fb-post-1" });
  });
  it("Meta hata döndürürse açıklayıcı bir hata fırlatır", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: false, json: async () => ({ error: { message: "Invalid token" } }) }));
    await expect(publishToFacebookPage("page1", "bad-token", { caption: "x", imageUrl: "https://x.de/a.png" }))
      .rejects.toThrow(/Invalid token/);
  });
});

describe("publishToInstagram", () => {
  it("2 adımda yayınlar: media container oluşturur, sonra publish eder", async () => {
    const fetchMock = vi.fn()
      .mockResolvedValueOnce({ ok: true, json: async () => ({ id: "creation-id-1" }) })
      .mockResolvedValueOnce({ ok: true, json: async () => ({ id: "ig-media-1" }) });
    vi.stubGlobal("fetch", fetchMock);
    const result = await publishToInstagram("ig-user-1", "token", { caption: "Merhaba", imageUrl: "https://x.de/a.png" });
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(result).toEqual({ platformPostId: "ig-media-1" });
  });
});
