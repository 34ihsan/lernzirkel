import prisma from "@/lib/prisma";
import { isPostDue, computeOverallStatus } from "./scheduling";
import { getAdapter } from "./adapter-registry";

export async function publishDuePosts(
  now: Date = new Date()
): Promise<{ attempted: number; published: number; partial: number; failed: number }> {
  const result = { attempted: 0, published: 0, partial: 0, failed: 0 };

  const candidates = await prisma.socialPost.findMany({
    where: { status: "SCHEDULED", scheduledAt: { lte: now } },
    include: { targets: { include: { socialAccount: true } } },
  });

  for (const post of candidates) {
    if (!isPostDue(post.status, post.scheduledAt, now)) continue;

    const claim = await prisma.socialPost.updateMany({
      where: { id: post.id, status: "SCHEDULED" },
      data: { status: "PARTIAL_FAILURE" },
    });
    if (claim.count === 0) continue;

    result.attempted++;

    const targetStatuses: Array<"PENDING" | "PUBLISHED" | "FAILED"> = [];
    for (const target of post.targets) {
      if (target.status === "PUBLISHED") {
        targetStatuses.push("PUBLISHED");
        continue;
      }
      if (target.socialAccount.isActive === false) {
        await prisma.socialPostTarget.update({
          where: { id: target.id },
          data: { status: "FAILED", errorMessage: "Hesap bağlantısı kesilmiş, yayınlanamadı." },
        });
        targetStatuses.push("FAILED");
        continue;
      }
      try {
        const adapter = getAdapter(target.socialAccount.platform);
        const published = await adapter.publish(
          {
            pageId: target.socialAccount.pageId,
            igUserId: target.socialAccount.igUserId,
            accessToken: target.socialAccount.accessToken,
          },
          { caption: post.generatedCaption, imageUrl: post.imageUrl }
        );
        await prisma.socialPostTarget.update({
          where: { id: target.id },
          data: { status: "PUBLISHED", publishedAt: new Date(), platformPostId: published.platformPostId },
        });
        targetStatuses.push("PUBLISHED");
      } catch (error) {
        await prisma.socialPostTarget.update({
          where: { id: target.id },
          data: {
            status: "FAILED",
            errorMessage: error instanceof Error ? error.message : "Yayınlama başarısız oldu.",
          },
        });
        targetStatuses.push("FAILED");
      }
    }

    const finalStatus = computeOverallStatus(targetStatuses);
    await prisma.socialPost.update({ where: { id: post.id }, data: { status: finalStatus } });

    if (finalStatus === "PUBLISHED") result.published++;
    else if (finalStatus === "PARTIAL_FAILURE") result.partial++;
    else result.failed++;
  }

  return result;
}
