import { writeFile, mkdir } from "fs/promises";
import { join } from "path";
import { buildPublicImageUrl } from "./public-url";

const EXTENSION_BY_MEDIA_TYPE: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpeg",
  "image/webp": "webp",
};

export async function saveGeneratedImageToPublicUploads(base64: string, mediaType: string): Promise<string> {
  const extension = EXTENSION_BY_MEDIA_TYPE[mediaType] || "png";
  const fileName = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}-social.${extension}`;

  const uploadDir = process.env.UPLOADS_DIR || join(process.cwd(), "public", "uploads");
  await mkdir(uploadDir, { recursive: true });
  await writeFile(join(uploadDir, fileName), Buffer.from(base64, "base64"));

  return buildPublicImageUrl(fileName);
}
