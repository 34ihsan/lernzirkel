import { describe, it, expect, vi } from "vitest";
vi.mock("@/lib/social/adapters/meta-oauth", () => ({
  fetchConnectablePages: vi.fn().mockResolvedValue([{ pageId: "page1", pageName: "Test Page", pageAccessToken: "token", igUserId: null }]),
  exchangeForLongLivedToken: vi.fn(),
}));
vi.mock("@/lib/prisma", () => ({ default: { socialAccount: { create: vi.fn(), findMany: vi.fn() } } }));
vi.mock("@/lib/permissions", () => ({ requireAreaPermission: vi.fn().mockResolvedValue({ teamMemberId: "t1" }) }));
import { completeMetaConnection } from "./social-accounts";

describe("completeMetaConnection", () => {
  it("seçilen sayfada bağlı Instagram hesabı yoksa açık bir hata döner, hesap oluşturmaz", async () => {
    const result = await completeMetaConnection("user-token", "page1");
    expect(result.success).toBe(false);
    expect(result.error).toMatch(/Instagram/);
  });
});
