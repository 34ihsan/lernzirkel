import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { randomBytes } from "crypto";
import { requireAdminSession } from "@/lib/auth-server";
import { buildMetaOAuthUrl } from "@/lib/social/adapters/meta-oauth";
import { META_OAUTH_STATE_COOKIE } from "@/lib/social/oauth-cookies";

export async function GET() {
  await requireAdminSession();

  const state = randomBytes(16).toString("hex");
  const cookieStore = await cookies();
  cookieStore.set(META_OAUTH_STATE_COOKIE, state, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 600,
    path: "/",
  });

  return NextResponse.redirect(buildMetaOAuthUrl(state));
}
