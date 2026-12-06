import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { requireAdminSession } from "@/lib/auth-server";
import {
  exchangeMetaCode,
  exchangeForLongLivedToken,
  fetchConnectablePages,
} from "@/lib/social/adapters/meta-oauth";
import { completeMetaConnection } from "@/actions/social-accounts";
import { META_OAUTH_STATE_COOKIE, META_OAUTH_USER_TOKEN_COOKIE } from "@/lib/social/oauth-cookies";

function siteUrl(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL || "").replace(/\/$/, "");
}

export async function GET(request: NextRequest) {
  await requireAdminSession();

  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");

  const cookieStore = await cookies();
  const savedState = cookieStore.get(META_OAUTH_STATE_COOKIE)?.value;
  cookieStore.delete(META_OAUTH_STATE_COOKIE);

  if (!code || !state || !savedState || state !== savedState) {
    return NextResponse.json({ error: "Geçersiz OAuth state." }, { status: 400 });
  }

  try {
    const { accessToken: shortLivedToken } = await exchangeMetaCode(code);
    const { accessToken: longLivedToken } = await exchangeForLongLivedToken(shortLivedToken);
    const pages = await fetchConnectablePages(longLivedToken);

    if (pages.length === 0) {
      return NextResponse.redirect(`${siteUrl()}/admin/marketing/social?error=no-pages`);
    }

    if (pages.length === 1) {
      const result = await completeMetaConnection(longLivedToken, pages[0].pageId);
      const query = result.success ? "connected=1" : `error=${encodeURIComponent(result.error || "connect-failed")}`;
      return NextResponse.redirect(`${siteUrl()}/admin/marketing/social?${query}`);
    }

    // Birden fazla sayfa: admin seçsin. Token'ı client'a sızdırmamak için
    // kısa ömürlü httpOnly cookie'de tutuyoruz; seçim ekranı sadece
    // pageId/pageName listesini görür (bkz. Task 17 — seçimden sonra
    // çağrılacak action bu cookie'den token'ı okumalı, forma koymamalı).
    cookieStore.set(META_OAUTH_USER_TOKEN_COOKIE, longLivedToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 600,
      path: "/",
    });
    const pagesParam = encodeURIComponent(
      JSON.stringify(pages.map((p) => ({ id: p.pageId, name: p.pageName })))
    );
    return NextResponse.redirect(`${siteUrl()}/admin/marketing/social?pages=${pagesParam}`);
  } catch (error) {
    console.error("Meta OAuth callback error:", error);
    return NextResponse.json({ error: "Meta bağlantısı tamamlanamadı." }, { status: 500 });
  }
}
