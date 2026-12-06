import { describe, it, expect, vi } from "vitest";
const { unlinkMock } = vi.hoisted(() => ({ unlinkMock: vi.fn().mockResolvedValue(undefined) }));
vi.mock("fs/promises", () => ({ writeFile: vi.fn(), mkdir: vi.fn(), unlink: unlinkMock }));
import { saveGeneratedImageToPublicUploads, deleteGeneratedImageFromPublicUploads } from "./save-generated-image";

describe("saveGeneratedImageToPublicUploads", () => {
  it("png mediaType için .png uzantılı public URL döner", async () => {
    const url = await saveGeneratedImageToPublicUploads("base64data", "image/png");
    expect(url).toMatch(/\.png$/);
  });

  it("jpeg mediaType için .jpeg uzantılı public URL döner", async () => {
    const url = await saveGeneratedImageToPublicUploads("base64data", "image/jpeg");
    expect(url).toMatch(/\.jpeg$/);
  });
});

describe("deleteGeneratedImageFromPublicUploads", () => {
  it("public URL'deki dosya adını upload dizininden siler", async () => {
    await deleteGeneratedImageFromPublicUploads("https://example.com/uploads/abc123-social.png");
    expect(unlinkMock).toHaveBeenCalledWith(expect.stringContaining("abc123-social.png"));
  });

  it("silme başarısız olursa (dosya yoksa) hata fırlatmaz", async () => {
    unlinkMock.mockRejectedValueOnce(new Error("ENOENT"));
    await expect(deleteGeneratedImageFromPublicUploads("https://example.com/uploads/missing.png")).resolves.toBeUndefined();
  });
});
