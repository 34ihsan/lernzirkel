"use server";

import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { requireAreaPermission } from "@/lib/permissions";
import { berlinWallClockToUtc } from "@/lib/social/timezone";
import { generateSocialCaption } from "@/lib/social/text-gen";
import { generateSocialImage } from "@/lib/social/image-gen";
import { saveGeneratedImageToPublicUploads } from "@/lib/social/save-generated-image";
import { getImageGenSettings } from "./social-image-settings";

interface CreateAiGeneratedDraftInput {
  promptText: string;
  scheduledAtBerlin: { date: string; time: string };
  platformAccountIds: string[];
  sourceRefType?: string;
  sourceRefId?: string;
}

interface CreateGalleryDraftInput {
  galleryMediaId: string;
  caption: string;
  scheduledAtBerlin: { date: string; time: string };
  platformAccountIds: string[];
}

interface DraftResult {
  success: boolean;
  postId?: string;
  error?: string;
}

export async function createAiGeneratedDraft(input: CreateAiGeneratedDraftInput): Promise<DraftResult> {
  const session = await requireAreaPermission("marketing", "edit");

  try {
    const imageGenConfig = await getImageGenSettings();

    if (imageGenConfig.provider !== "gemini" && imageGenConfig.provider !== "openai") {
      throw new Error("Metin üretimi için gemini veya openai sağlayıcısı gerekli (fal.ai sadece görsel üretir).");
    }

    const caption = await generateSocialCaption(
      { provider: imageGenConfig.provider, apiKey: imageGenConfig.apiKey, model: imageGenConfig.model },
      input.promptText
    );
    const image = await generateSocialImage(imageGenConfig, input.promptText);
    const imageUrl = await saveGeneratedImageToPublicUploads(image.base64, image.mediaType);

    const scheduledAt = berlinWallClockToUtc(input.scheduledAtBerlin.date, input.scheduledAtBerlin.time);

    const post = await prisma.socialPost.create({
      data: {
        status: "DRAFT_PENDING_REVIEW",
        scheduledAt,
        contentSourceType: "AI_GENERATED",
        promptText: input.promptText,
        sourceRefType: input.sourceRefType as any,
        sourceRefId: input.sourceRefId,
        generatedCaption: caption,
        imageUrl,
        createdById: session.teamMemberId,
        targets: {
          create: input.platformAccountIds.map((socialAccountId) => ({ socialAccountId })),
        },
      },
    });

    revalidatePath("/admin/marketing/social");
    return { success: true, postId: post.id };
  } catch (error) {
    console.error("Error creating AI-generated social draft:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Taslak oluşturulurken hata oluştu.",
    };
  }
}

export async function createGalleryDraft(input: CreateGalleryDraftInput): Promise<DraftResult> {
  const session = await requireAreaPermission("marketing", "edit");

  try {
    const media = await prisma.galleryMedia.findUnique({ where: { id: input.galleryMediaId } });
    if (!media?.imageUrl) {
      return { success: false, error: "Seçilen galeri öğesinin bir görseli yok." };
    }

    const scheduledAt = berlinWallClockToUtc(input.scheduledAtBerlin.date, input.scheduledAtBerlin.time);

    const post = await prisma.socialPost.create({
      data: {
        status: "DRAFT_PENDING_REVIEW",
        scheduledAt,
        contentSourceType: "GALLERY",
        promptText: null,
        sourceRefType: "GALLERY",
        sourceRefId: input.galleryMediaId,
        generatedCaption: input.caption,
        imageUrl: media.imageUrl,
        createdById: session.teamMemberId,
        targets: {
          create: input.platformAccountIds.map((socialAccountId) => ({ socialAccountId })),
        },
      },
    });

    revalidatePath("/admin/marketing/social");
    return { success: true, postId: post.id };
  } catch (error) {
    console.error("Error creating gallery social draft:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Taslak oluşturulurken hata oluştu.",
    };
  }
}
