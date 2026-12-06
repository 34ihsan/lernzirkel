const GRAPH_API_VERSION = "v21.0";

interface PublishContent {
  caption: string;
  imageUrl: string;
}

async function postForm(path: string, body: Record<string, string>): Promise<any> {
  const params = new URLSearchParams(body);
  const res = await fetch(`https://graph.facebook.com/${GRAPH_API_VERSION}/${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: params.toString(),
  });
  const json = await res.json();
  if (!res.ok || json?.error) {
    throw new Error(json?.error?.message || "Meta Graph API publish failed");
  }
  return json;
}

export async function publishToFacebookPage(
  pageId: string,
  pageAccessToken: string,
  content: PublishContent
): Promise<{ platformPostId: string }> {
  const result = await postForm(`${pageId}/photos`, {
    url: content.imageUrl,
    caption: content.caption,
    access_token: pageAccessToken,
  });
  return { platformPostId: result.post_id || result.id };
}

export async function publishToInstagram(
  igUserId: string,
  pageAccessToken: string,
  content: PublishContent
): Promise<{ platformPostId: string }> {
  const container = await postForm(`${igUserId}/media`, {
    image_url: content.imageUrl,
    caption: content.caption,
    access_token: pageAccessToken,
  });
  const published = await postForm(`${igUserId}/media_publish`, {
    creation_id: container.id,
    access_token: pageAccessToken,
  });
  return { platformPostId: published.id };
}
