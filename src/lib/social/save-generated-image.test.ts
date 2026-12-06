import { describe, it, expect, vi } from "vitest";
vi.mock("fs/promises", () => ({ writeFile: vi.fn(), mkdir: vi.fn() }));
import { saveGeneratedImageToPublicUploads } from "./save-generated-image";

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
