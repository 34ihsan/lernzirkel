import { describe, it, expect, vi } from "vitest";
vi.mock("ai", () => ({ generateText: vi.fn().mockResolvedValue({ text: "Üretilen caption" }) }));
vi.mock("@ai-sdk/google", () => ({ createGoogleGenerativeAI: () => (model: string) => ({ model }) }));
vi.mock("@ai-sdk/openai", () => ({ createOpenAI: () => (model: string) => ({ model }) }));
import { generateSocialCaption } from "./text-gen";
import { generateText } from "ai";

describe("generateSocialCaption", () => {
  it("gemini sağlayıcısıyla prompt'u iletir, üretilen metni döner", async () => {
    const result = await generateSocialCaption({ provider: "gemini", apiKey: "key", model: "gemini-1.5-flash" }, "Yeni kurs duyurusu yaz");
    expect(result).toBe("Üretilen caption");
    expect(generateText).toHaveBeenCalledWith(expect.objectContaining({ prompt: expect.stringContaining("Yeni kurs duyurusu yaz") }));
  });
  it("apiKey boşsa hata fırlatır", async () => {
    await expect(generateSocialCaption({ provider: "gemini", apiKey: "", model: "x" }, "prompt"))
      .rejects.toThrow(/API key/);
  });
});
