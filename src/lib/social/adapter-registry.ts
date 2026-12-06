import type { SocialPlatform, SocialPlatformAdapter } from "./types";
import { makeStubAdapter } from "./adapters/stub";
import { publishToFacebookPage, publishToInstagram } from "./adapters/meta-publish";

export function getAdapter(platform: SocialPlatform): SocialPlatformAdapter {
  switch (platform) {
    case "FACEBOOK":
      return {
        async publish(account, content) {
          if (!account.pageId) throw new Error("Facebook adapter için pageId gerekli");
          return publishToFacebookPage(account.pageId, account.accessToken, content);
        },
      };
    case "INSTAGRAM":
      return {
        async publish(account, content) {
          if (!account.igUserId) throw new Error("Instagram adapter için igUserId gerekli");
          return publishToInstagram(account.igUserId, account.accessToken, content);
        },
      };
    default:
      return makeStubAdapter(platform);
  }
}
