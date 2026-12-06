"use server";

import prisma from "@/lib/prisma";
import { requireAreaPermission } from "@/lib/permissions";

export interface ImageGenSettings {
  provider: "gemini" | "openai" | "fal";
  apiKey: string;
  model: string;
}

export async function getImageGenSettings(): Promise<ImageGenSettings> {
  const settings = await prisma.siteSettings.findUnique({
    where: { id: "global" },
    select: { socialImageGenConfig: true },
  });

  const config = (settings?.socialImageGenConfig as any) || {};
  return {
    provider: config.provider || "gemini",
    apiKey: config.apiKey || "",
    model: config.model || "imagen-3.0",
  };
}

export async function updateImageGenSettings(
  config: ImageGenSettings
): Promise<{ success: boolean; error?: string }> {
  await requireAreaPermission("marketing", "edit");

  try {
    await prisma.siteSettings.upsert({
      where: { id: "global" },
      update: { socialImageGenConfig: config as any },
      create: { id: "global", socialImageGenConfig: config as any },
    });
    return { success: true };
  } catch (error) {
    console.error("Error updating social image gen settings:", error);
    return { success: false, error: "Görsel üretim ayarları kaydedilirken hata oluştu." };
  }
}
