import type { SocialPlatform } from "@prisma/client";

export interface SocialPlatformAccount {
  pageId: string | null;
  igUserId: string | null;
  accessToken: string;
}

export interface SocialPlatformContent {
  caption: string;
  imageUrl: string;
}

export interface SocialPlatformAdapter {
  publish(
    account: SocialPlatformAccount,
    content: SocialPlatformContent
  ): Promise<{ platformPostId: string }>;
}

export type { SocialPlatform };
