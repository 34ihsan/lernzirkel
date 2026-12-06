"use client";

import { useState } from "react";
import { CheckCircle, XCircle, RefreshCw, RotateCcw } from "lucide-react";
import {
  approveSocialPost,
  rejectSocialPost,
  rejectAndRegenerateSocialPost,
  retryFailedTarget,
  type SocialPostDTO,
} from "@/actions/social-posts";

export const STATUS_COLORS: Record<string, string> = {
  DRAFT_PENDING_REVIEW: "bg-gray-400",
  SCHEDULED: "bg-sky-500",
  PUBLISHED: "bg-emerald-500",
  PARTIAL_FAILURE: "bg-amber-500",
  FAILED: "bg-red-500",
  REJECTED: "bg-gray-300",
};

export const STATUS_LABELS: Record<string, string> = {
  DRAFT_PENDING_REVIEW: "Taslak — Onay Bekliyor",
  SCHEDULED: "Zamanlandı",
  PUBLISHED: "Yayınlandı",
  PARTIAL_FAILURE: "Kısmi Başarısız",
  FAILED: "Başarısız",
  REJECTED: "Reddedildi",
};

interface PostCardProps {
  post: SocialPostDTO;
  canEdit: boolean;
  onChanged: () => void;
}

export default function PostCard({ post, canEdit, onChanged }: PostCardProps) {
  const [note, setNote] = useState("");
  const [regenerate, setRegenerate] = useState(false);
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isPendingReview = post.status === "DRAFT_PENDING_REVIEW";
  const failedTargets = post.targets.filter((t) => t.status === "FAILED");

  async function run(action: () => Promise<{ success: boolean; error?: string }>) {
    if (!canEdit) return;
    setIsPending(true);
    setError(null);
    const result = await action();
    if (!result.success) setError(result.error || "İşlem başarısız oldu.");
    onChanged();
    setIsPending(false);
  }

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-4 flex gap-4">
      <div className="w-20 h-20 rounded-lg overflow-hidden border border-gray-200 bg-gray-100 shrink-0">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={post.imageUrl} alt="" className="w-full h-full object-cover" />
      </div>
      <div className="flex-1 space-y-2 min-w-0">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <span
            className={`text-[10px] text-white px-2 py-0.5 rounded-full font-medium ${
              STATUS_COLORS[post.status] || "bg-gray-300"
            }`}
          >
            {STATUS_LABELS[post.status] || post.status}
          </span>
          <span className="text-xs text-gray-500">
            {new Date(post.scheduledAt).toLocaleString("de-DE", {
              dateStyle: "medium",
              timeStyle: "short",
            })}
          </span>
        </div>

        <p className="text-sm text-gray-900 whitespace-pre-wrap">{post.generatedCaption}</p>
        <p className="text-xs text-gray-500">
          {post.targets.map((t) => `${t.socialAccount.pageName} (${t.socialAccount.platform})`).join(", ")}
        </p>

        {failedTargets.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {failedTargets.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => run(() => retryFailedTarget(t.id))}
                disabled={!canEdit || isPending}
                className="inline-flex items-center gap-1 text-xs text-red-600 hover:text-red-700 disabled:opacity-50"
                title={t.errorMessage || undefined}
              >
                <RotateCcw size={12} />
                {t.socialAccount.pageName} yeniden dene
              </button>
            ))}
          </div>
        )}

        {error && <p className="text-xs text-red-600 bg-red-50 border border-red-200 rounded-lg px-2.5 py-1.5">{error}</p>}

        {isPendingReview && (
          <div className="space-y-2 pt-1">
            <textarea
              rows={2}
              placeholder="Not ekle (red / yeniden üretim için)"
              value={note}
              disabled={!canEdit}
              onChange={(e) => setNote(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-sky-500 focus:outline-none disabled:bg-gray-50"
            />
            {post.contentSourceType === "AI_GENERATED" && (
              <label className="flex items-center gap-2 text-xs text-gray-600">
                <input
                  type="checkbox"
                  checked={regenerate}
                  disabled={!canEdit}
                  onChange={(e) => setRegenerate(e.target.checked)}
                />
                Reddederken AI ile yeniden üret
              </label>
            )}
            <div className="flex gap-2">
              <button
                onClick={() => run(() => approveSocialPost(post.id))}
                disabled={!canEdit || isPending}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 text-white rounded-lg text-xs font-medium hover:bg-emerald-700 disabled:opacity-50 transition-colors"
              >
                <CheckCircle size={14} />
                Onayla
              </button>
              <button
                onClick={() =>
                  run(() =>
                    post.contentSourceType === "AI_GENERATED" && regenerate
                      ? rejectAndRegenerateSocialPost(post.id, note)
                      : rejectSocialPost(post.id, note)
                  )
                }
                disabled={!canEdit || isPending}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-red-50 text-red-600 rounded-lg text-xs font-medium hover:bg-red-100 disabled:opacity-50 transition-colors"
              >
                {post.contentSourceType === "AI_GENERATED" && regenerate ? (
                  <RefreshCw size={14} />
                ) : (
                  <XCircle size={14} />
                )}
                {post.contentSourceType === "AI_GENERATED" && regenerate ? "Reddet & Yeniden Üret" : "Reddet"}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
