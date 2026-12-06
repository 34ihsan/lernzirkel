import { describe, it, expect, vi, beforeEach } from "vitest";
import { buildMetaOAuthUrl, exchangeMetaCode, exchangeForLongLivedToken, fetchConnectablePages } from "./meta-oauth";

describe("buildMetaOAuthUrl", () => {
  it("facebook.com/dialog/oauth'a doğru scope ve state ile linkler", () => {
    const url = buildMetaOAuthUrl("abc123");
    expect(url).toContain("https://www.facebook.com/");
    expect(url).toContain("dialog/oauth");
    expect(url).toContain("state=abc123");
    expect(url).toContain("pages_manage_posts");
    expect(url).toContain("instagram_content_publish");
  });
});

describe("exchangeMetaCode", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({
      ok: true, json: async () => ({ access_token: "short-token", expires_in: 3600 }),
    }));
  });
  it("graph.facebook.com/oauth/access_token çağırır, token döner", async () => {
    const result = await exchangeMetaCode("the-code");
    expect(result).toEqual({ accessToken: "short-token", expiresInSec: 3600 });
  });
});

describe("exchangeForLongLivedToken", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({
      ok: true, json: async () => ({ access_token: "long-token", expires_in: 5184000 }),
    }));
  });
  it("fb_exchange_token grant_type ile long-lived token döner", async () => {
    const result = await exchangeForLongLivedToken("short-token");
    expect(result).toEqual({ accessToken: "long-token", expiresInSec: 5184000 });
  });
});

describe("fetchConnectablePages", () => {
  it("instagram_business_account alanı olmayan sayfa için igUserId: null döner", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ data: [{ id: "page1", name: "Test Page", access_token: "page-token" }] }),
    }));
    const pages = await fetchConnectablePages("user-token");
    expect(pages).toEqual([{ pageId: "page1", pageName: "Test Page", pageAccessToken: "page-token", igUserId: null }]);
  });
});
