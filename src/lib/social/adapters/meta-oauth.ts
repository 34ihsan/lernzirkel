const GRAPH_API_VERSION = "v21.0";
const OAUTH_SCOPES = [
  "pages_show_list",
  "pages_read_engagement",
  "pages_manage_posts",
  "instagram_basic",
  "instagram_content_publish",
].join(",");

function redirectUri(): string {
  return `${(process.env.NEXT_PUBLIC_SITE_URL || "").replace(/\/$/, "")}/api/social/oauth/meta/callback`;
}

async function parseGraphResponse<T>(res: Response): Promise<T> {
  const body = await res.json();
  if (!res.ok || body?.error) {
    throw new Error(body?.error?.message || "Meta Graph API request failed");
  }
  return body as T;
}

export function buildMetaOAuthUrl(state: string): string {
  const params = new URLSearchParams({
    client_id: process.env.META_APP_ID || "",
    redirect_uri: redirectUri(),
    state,
    scope: OAUTH_SCOPES,
  });
  return `https://www.facebook.com/${GRAPH_API_VERSION}/dialog/oauth?${params.toString()}`;
}

export async function exchangeMetaCode(code: string): Promise<{ accessToken: string; expiresInSec: number }> {
  const params = new URLSearchParams({
    client_id: process.env.META_APP_ID || "",
    client_secret: process.env.META_APP_SECRET || "",
    redirect_uri: redirectUri(),
    code,
  });
  const res = await fetch(`https://graph.facebook.com/${GRAPH_API_VERSION}/oauth/access_token?${params.toString()}`);
  const body = await parseGraphResponse<{ access_token: string; expires_in: number }>(res);
  return { accessToken: body.access_token, expiresInSec: body.expires_in };
}

export async function exchangeForLongLivedToken(shortLivedToken: string): Promise<{ accessToken: string; expiresInSec: number }> {
  const params = new URLSearchParams({
    grant_type: "fb_exchange_token",
    client_id: process.env.META_APP_ID || "",
    client_secret: process.env.META_APP_SECRET || "",
    fb_exchange_token: shortLivedToken,
  });
  const res = await fetch(`https://graph.facebook.com/${GRAPH_API_VERSION}/oauth/access_token?${params.toString()}`);
  const body = await parseGraphResponse<{ access_token: string; expires_in: number }>(res);
  return { accessToken: body.access_token, expiresInSec: body.expires_in };
}

export async function fetchConnectablePages(
  userAccessToken: string
): Promise<Array<{ pageId: string; pageName: string; pageAccessToken: string; igUserId: string | null }>> {
  const params = new URLSearchParams({
    fields: "id,name,access_token,instagram_business_account",
    access_token: userAccessToken,
  });
  const res = await fetch(`https://graph.facebook.com/${GRAPH_API_VERSION}/me/accounts?${params.toString()}`);
  const body = await parseGraphResponse<{ data: Array<{ id: string; name: string; access_token: string; instagram_business_account?: { id: string } }> }>(res);
  return body.data.map((page) => ({
    pageId: page.id,
    pageName: page.name,
    pageAccessToken: page.access_token,
    igUserId: page.instagram_business_account?.id ?? null,
  }));
}
