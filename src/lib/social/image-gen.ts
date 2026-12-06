import { generateImage } from "ai";
import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { createOpenAI } from "@ai-sdk/openai";

interface ImageGenConfig {
  provider: "gemini" | "openai" | "fal";
  apiKey: string;
  model?: string;
}

interface GeneratedImage {
  base64: string;
  mediaType: string;
}

async function downloadAsBase64(url: string): Promise<GeneratedImage | null> {
  try {
    const res = await fetch(url);
    if (!res.ok || typeof (res as any).arrayBuffer !== "function") return null;
    const buf = await (res as any).arrayBuffer();
    const mediaType = (res as any).headers?.get?.("content-type") || "image/png";
    return { base64: Buffer.from(buf).toString("base64"), mediaType };
  } catch {
    return null;
  }
}

function mediaTypeFromUrl(url: string): string {
  const match = url.match(/\.(png|jpe?g|webp)(\?|$)/i);
  if (!match) return "image/png";
  const ext = match[1].toLowerCase();
  return `image/${ext === "jpg" ? "jpeg" : ext}`;
}

async function generateViaFal(config: ImageGenConfig, prompt: string): Promise<GeneratedImage> {
  const res = await fetch("https://fal.run/fal-ai/flux/dev", {
    method: "POST",
    headers: {
      Authorization: `Key ${config.apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ prompt }),
  });
  const json = await res.json();
  if (!res.ok || json?.error) {
    throw new Error(json?.error?.message || json?.detail || "fal.ai görsel üretimi başarısız oldu");
  }
  const url = json?.images?.[0]?.url;
  if (!url) {
    throw new Error("fal.ai görsel üretimi başarısız oldu: görsel URL'i alınamadı");
  }
  const downloaded = await downloadAsBase64(url);
  if (downloaded) return downloaded;
  return { base64: url, mediaType: mediaTypeFromUrl(url) };
}

export async function generateSocialImage(
  config: ImageGenConfig,
  prompt: string
): Promise<GeneratedImage> {
  if (!config.apiKey) {
    throw new Error("API key gerekli");
  }

  if (config.provider === "fal") {
    return generateViaFal(config, prompt);
  }

  const model =
    config.provider === "openai"
      ? createOpenAI({ apiKey: config.apiKey }).image(config.model || "gpt-image-1")
      : createGoogleGenerativeAI({ apiKey: config.apiKey }).image(config.model || "imagen-3.0-generate-002");

  const result = await generateImage({ model, prompt });
  return { base64: result.image.base64, mediaType: result.image.mediaType };
}
