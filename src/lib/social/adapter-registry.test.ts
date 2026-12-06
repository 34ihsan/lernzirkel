import { describe, it, expect } from "vitest";
import { getAdapter } from "./adapter-registry";

describe("getAdapter", () => {
  it("FACEBOOK ve INSTAGRAM için çalışan adapter döner", () => {
    expect(() => getAdapter("FACEBOOK")).not.toThrow();
    expect(() => getAdapter("INSTAGRAM")).not.toThrow();
  });
  it("LINKEDIN için publish çağrıldığında 'henüz desteklenmiyor' hatası fırlatır", async () => {
    const adapter = getAdapter("LINKEDIN");
    await expect(adapter.publish({ pageId: null, igUserId: null, accessToken: "x" }, { caption: "x", imageUrl: "x" }))
      .rejects.toThrow(/desteklenmiyor/);
  });
});
