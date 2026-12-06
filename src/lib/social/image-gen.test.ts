import { describe, it, expect, vi } from "vitest";
vi.mock("ai", () => ({ generateImage: vi.fn().mockResolvedValue({ image: { base64: "AAAA", mediaType: "image/png" } }) }));
vi.mock("@ai-sdk/google", () => ({ createGoogleGenerativeAI: () => ({ image: (m: string) => ({ model: m }) }) }));
vi.mock("@ai-sdk/openai", () => ({ createOpenAI: () => ({ image: (m: string) => ({ model: m }) }) }));
import { generateSocialImage } from "./image-gen";

describe("generateSocialImage", () => {
  it("gemini sağlayıcısı için ai-sdk generateImage çağırır", async () => {
    const result = await generateSocialImage({ provider: "gemini", apiKey: "key" }, "Mutlu öğrenciler sınıfta");
    expect(result).toEqual({ base64: "AAAA", mediaType: "image/png" });
  });
  it("fal sağlayıcısı için doğrudan fetch ile fal.ai'ı çağırır ve görseli indirir", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ images: [{ url: "https://fal.media/x.png" }] }),
      headers: { get: () => "image/png" },
      arrayBuffer: async () => new ArrayBuffer(4),
    }));
    const result = await generateSocialImage({ provider: "fal", apiKey: "key" }, "prompt");
    expect(result.mediaType).toBe("image/png");
    expect(typeof result.base64).toBe("string");
  });
  it("fal.ai görseli indirilemezse kırık görsel kaydetmek yerine hata fırlatır", async () => {
    const fetchMock = vi.fn()
      .mockResolvedValueOnce({ ok: true, json: async () => ({ images: [{ url: "https://fal.media/broken.png" }] }) })
      .mockResolvedValueOnce({ ok: false });
    vi.stubGlobal("fetch", fetchMock);
    await expect(generateSocialImage({ provider: "fal", apiKey: "key" }, "prompt")).rejects.toThrow(/indirilemedi/);
  });
  it("sağlayıcı hata verirse (içerik filtresi vb.) açıklayıcı hata fırlatır", async () => {
    const { generateImage } = await import("ai");
    (generateImage as any).mockRejectedValueOnce(new Error("content policy violation"));
    await expect(generateSocialImage({ provider: "gemini", apiKey: "key" }, "prompt")).rejects.toThrow(/content policy/);
  });
});
