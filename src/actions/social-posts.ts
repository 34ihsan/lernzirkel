"use server";

import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { requireAreaPermission } from "@/lib/permissions";
import { berlinWallClockToUtc } from "@/lib/social/timezone";
import { generateSocialCaption } from "@/lib/social/text-gen";
import { generateSocialImage } from "@/lib/social/image-gen";
import { saveGeneratedImageToPublicUploads, deleteGeneratedImageFromPublicUploads } from "@/lib/social/save-generated-image";
import { ensureAbsoluteImageUrl } from "@/lib/social/public-url";
import { getImageGenSettings } from "./social-image-settings";
import { getAISettings } from "@/actions/ai";

async function getCaptionConfig(): Promise<{ provider: "gemini" | "openai"; apiKey: string; model?: string }> {
  const aiConfig = await getAISettings();
  if ((aiConfig.provider !== "gemini" && aiConfig.provider !== "openai") || !aiConfig.apiKey) {
    throw new Error(
      "Metin üretimi için Yapay Zeka (AI) Ayarları'nda gemini veya openai sağlayıcısı ve API anahtarı yapılandırılmalı (/admin/ai-settings)."
    );
  }
  return { provider: aiConfig.provider, apiKey: aiConfig.apiKey, model: aiConfig.model };
}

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
    const captionConfig = await getCaptionConfig();

    const caption = await generateSocialCaption(captionConfig, input.promptText);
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

export async function approveSocialPost(postId: string): Promise<{ success: boolean; error?: string }> {
  await requireAreaPermission("marketing", "edit");

  try {
    const post = await prisma.socialPost.findUnique({ where: { id: postId } });
    if (!post || post.status !== "DRAFT_PENDING_REVIEW") {
      return { success: false, error: "Sadece onay bekleyen taslaklar onaylanabilir." };
    }

    await prisma.socialPost.update({ where: { id: postId }, data: { status: "SCHEDULED" } });
    revalidatePath("/admin/marketing/social");
    return { success: true };
  } catch (error) {
    console.error("Error approving social post:", error);
    return { success: false, error: error instanceof Error ? error.message : "Onaylanırken hata oluştu." };
  }
}

export async function rejectSocialPost(
  postId: string,
  note: string
): Promise<{ success: boolean; error?: string }> {
  await requireAreaPermission("marketing", "edit");

  try {
    const post = await prisma.socialPost.findUnique({ where: { id: postId } });
    if (!post || post.status !== "DRAFT_PENDING_REVIEW") {
      return { success: false, error: "Sadece onay bekleyen taslaklar reddedilebilir." };
    }

    await prisma.socialPost.update({
      where: { id: postId },
      data: { status: "REJECTED", reviewNote: note, rejectedAt: new Date() },
    });
    revalidatePath("/admin/marketing/social");
    return { success: true };
  } catch (error) {
    console.error("Error rejecting social post:", error);
    return { success: false, error: error instanceof Error ? error.message : "Reddedilirken hata oluştu." };
  }
}

export async function rejectAndRegenerateSocialPost(
  postId: string,
  note: string
): Promise<{ success: boolean; error?: string }> {
  await requireAreaPermission("marketing", "edit");

  try {
    const post = await prisma.socialPost.findUnique({ where: { id: postId } });
    if (!post) {
      return { success: false, error: "Post bulunamadı." };
    }
    if (post.contentSourceType !== "AI_GENERATED" || !post.promptText) {
      return {
        success: false,
        error: "Galeri kaynaklı post'lar yeniden üretilemez; bunun yerine reddedin.",
      };
    }

    await prisma.socialPostRevision.create({
      data: {
        socialPostId: post.id,
        promptUsed: post.promptText,
        resultCaption: post.generatedCaption,
        resultImageUrl: post.imageUrl,
        adminNote: note,
      },
    });

    const imageGenConfig = await getImageGenSettings();
    const captionConfig = await getCaptionConfig();

    const regeneratedCaption = await generateSocialCaption(captionConfig, post.promptText, note);
    const regeneratedImage = await generateSocialImage(imageGenConfig, post.promptText);
    const newImageUrl = await saveGeneratedImageToPublicUploads(regeneratedImage.base64, regeneratedImage.mediaType);
    await deleteGeneratedImageFromPublicUploads(post.imageUrl);

    await prisma.socialPost.update({
      where: { id: postId },
      data: {
        generatedCaption: regeneratedCaption,
        imageUrl: newImageUrl,
        status: "DRAFT_PENDING_REVIEW",
        reviewNote: note,
      },
    });

    revalidatePath("/admin/marketing/social");
    return { success: true };
  } catch (error) {
    console.error("Error regenerating social post:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Yeniden üretilirken hata oluştu.",
    };
  }
}

export async function retryFailedTarget(targetId: string): Promise<{ success: boolean; error?: string }> {
  await requireAreaPermission("marketing", "edit");

  try {
    const target = await prisma.socialPostTarget.findUnique({ where: { id: targetId } });
    if (!target || target.status !== "FAILED") {
      return { success: false, error: "Sadece başarısız hedefler yeniden denenebilir." };
    }

    await prisma.socialPostTarget.update({
      where: { id: targetId },
      data: { status: "PENDING", errorMessage: null },
    });
    await prisma.socialPost.update({
      where: { id: target.socialPostId },
      data: { status: "SCHEDULED" },
    });

    revalidatePath("/admin/marketing/social");
    return { success: true };
  } catch (error) {
    console.error("Error retrying failed social post target:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Yeniden denenirken hata oluştu.",
    };
  }
}

export interface SocialPostDTO {
  id: string;
  status: string;
  scheduledAt: Date;
  contentSourceType: string;
  promptText: string | null;
  generatedCaption: string;
  imageUrl: string;
  reviewNote: string | null;
  targets: Array<{
    id: string;
    status: string;
    errorMessage: string | null;
    socialAccount: { id: string; platform: string; pageName: string };
  }>;
}

export async function listPendingReviewPosts(): Promise<SocialPostDTO[]> {
  await requireAreaPermission("marketing", "view");
  const posts = await prisma.socialPost.findMany({
    where: { status: "DRAFT_PENDING_REVIEW" },
    orderBy: { scheduledAt: "asc" },
    include: { targets: { include: { socialAccount: true } } },
  });
  return posts as unknown as SocialPostDTO[];
}

export async function listSocialPostsForCalendar(month: string): Promise<SocialPostDTO[]> {
  await requireAreaPermission("marketing", "view");
  const [year, monthNum] = month.split("-").map(Number);
  const start = new Date(Date.UTC(year, monthNum - 1, 1));
  const end = new Date(Date.UTC(year, monthNum, 1));

  const posts = await prisma.socialPost.findMany({
    where: { scheduledAt: { gte: start, lt: end } },
    orderBy: { scheduledAt: "asc" },
    include: { targets: { include: { socialAccount: true } } },
  });
  return posts as unknown as SocialPostDTO[];
}

export async function listGalleryPhotosForPicker(): Promise<
  Array<{ id: string; title: string; imageUrl: string }>
> {
  await requireAreaPermission("marketing", "view");
  const media = await prisma.galleryMedia.findMany({
    where: { type: "PHOTO", imageUrl: { not: null } },
    orderBy: { createdAt: "desc" },
    select: { id: true, title: true, imageUrl: true },
  });
  return media.map((m) => ({ id: m.id, title: m.title, imageUrl: m.imageUrl as string }));
}

export async function createGalleryMediaFromUpload(
  input: { title: string; imageUrl: string }
): Promise<{ success: boolean; id?: string; imageUrl?: string; error?: string }> {
  await requireAreaPermission("marketing", "edit");
  try {
    const media = await prisma.galleryMedia.create({
      data: {
        title: input.title,
        type: "PHOTO",
        imageUrl: input.imageUrl,
        category: "Sosyal Medya",
        isPublished: false,
      },
    });
    return { success: true, id: media.id, imageUrl: media.imageUrl ?? undefined };
  } catch (error) {
    console.error("Error creating gallery media from upload:", error);
    return { success: false, error: "Görsel galeriye kaydedilirken hata oluştu." };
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
        imageUrl: ensureAbsoluteImageUrl(media.imageUrl),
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
