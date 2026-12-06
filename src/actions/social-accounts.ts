"use server";

import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { requireAreaPermission } from "@/lib/permissions";
import { fetchConnectablePages, exchangeForLongLivedToken } from "@/lib/social/adapters/meta-oauth";

const LONG_LIVED_TOKEN_LIFETIME_MS = 60 * 24 * 60 * 60 * 1000;

export interface SocialAccountDTO {
  id: string;
  platform: string;
  pageName: string;
  isActive: boolean;
  tokenExpiresAt: Date;
}

export async function listSocialAccounts(): Promise<SocialAccountDTO[]> {
  await requireAreaPermission("marketing", "view");
  const accounts = await prisma.socialAccount.findMany({ orderBy: { createdAt: "desc" } });
  return accounts.map((a: any) => ({
    id: a.id,
    platform: a.platform,
    pageName: a.pageName,
    isActive: a.isActive,
    tokenExpiresAt: a.tokenExpiresAt,
  }));
}

export async function disconnectSocialAccount(id: string): Promise<{ success: boolean; error?: string }> {
  await requireAreaPermission("marketing", "edit");
  try {
    await prisma.socialAccount.update({ where: { id }, data: { isActive: false } });
    revalidatePath("/admin/marketing/social");
    return { success: true };
  } catch (error) {
    console.error("Error disconnecting social account:", error);
    return { success: false, error: "Hesap bağlantısı kesilirken hata oluştu." };
  }
}

export async function completeMetaConnection(
  userAccessToken: string,
  selectedPageId: string
): Promise<{ success: boolean; error?: string }> {
  const session = await requireAreaPermission("marketing", "edit");

  try {
    const pages = await fetchConnectablePages(userAccessToken);
    const page = pages.find((p) => p.pageId === selectedPageId);

    if (!page) {
      return { success: false, error: "Seçilen sayfa bulunamadı." };
    }
    if (!page.igUserId) {
      return { success: false, error: "Seçilen sayfaya bağlı bir Instagram işletme hesabı bulunamadı." };
    }

    const tokenExpiresAt = new Date(Date.now() + LONG_LIVED_TOKEN_LIFETIME_MS);

    await prisma.socialAccount.create({
      data: {
        platform: "FACEBOOK",
        pageId: page.pageId,
        pageName: page.pageName,
        accessToken: page.pageAccessToken,
        tokenExpiresAt,
        connectedById: session.teamMemberId,
      },
    });
    await prisma.socialAccount.create({
      data: {
        platform: "INSTAGRAM",
        igUserId: page.igUserId,
        pageName: page.pageName,
        accessToken: page.pageAccessToken,
        tokenExpiresAt,
        connectedById: session.teamMemberId,
      },
    });

    revalidatePath("/admin/marketing/social");
    return { success: true };
  } catch (error) {
    console.error("Error completing Meta connection:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Bağlantı tamamlanırken hata oluştu.",
    };
  }
}

export async function refreshExpiringMetaTokens(): Promise<{ refreshed: number; failed: number }> {
  const accounts = await prisma.socialAccount.findMany({
    where: {
      isActive: true,
      tokenExpiresAt: { lte: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) },
    },
  });

  let refreshed = 0;
  let failed = 0;
  for (const account of accounts) {
    try {
      const { accessToken, expiresInSec } = await exchangeForLongLivedToken(account.accessToken);
      await prisma.socialAccount.update({
        where: { id: account.id },
        data: { accessToken, tokenExpiresAt: new Date(Date.now() + expiresInSec * 1000) },
      });
      refreshed++;
    } catch (error) {
      console.error(`Error refreshing token for social account ${account.id}:`, error);
      failed++;
    }
  }

  return { refreshed, failed };
}
