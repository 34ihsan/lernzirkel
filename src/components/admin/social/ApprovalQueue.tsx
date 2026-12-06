"use client";

import { useState, useEffect, useCallback } from "react";
import { CheckCircle, XCircle, RefreshCw } from "lucide-react";
import {
  approveSocialPost,
  rejectSocialPost,
  rejectAndRegenerateSocialPost,
  listPendingReviewPosts,
  type SocialPostDTO,
} from "@/actions/social-posts";

interface ApprovalQueueProps {
  canEdit: boolean;
}

export default function ApprovalQueue({ canEdit }: ApprovalQueueProps) {
  const [posts, setPosts] = useState<SocialPostDTO[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [regenerate, setRegenerate] = useState<Record<string, boolean>>({});
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(() => {
    setIsLoading(true);
    listPendingReviewPosts()
      .then(setPosts)
      .finally(() => setIsLoading(false));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function handleApprove(id: string) {
    if (!canEdit) return;
    setPendingId(id);
    setError(null);
    const result = await approveSocialPost(id);
    if (!result.success) setError(result.error || "Onaylanamadı.");
    load();
    setPendingId(null);
  }

  async function handleReject(post: SocialPostDTO) {
    if (!canEdit) return;
    const note = notes[post.id] || "";
    setPendingId(post.id);
    setError(null);
    const result =
      post.contentSourceType === "AI_GENERATED" && regenerate[post.id]
        ? await rejectAndRegenerateSocialPost(post.id, note)
        : await rejectSocialPost(post.id, note);

    if (!result.success) setError(result.error || "İşlem başarısız oldu.");
    load();
    setPendingId(null);
  }

  if (isLoading) {
    return (
      <div className="bg-white rounded-xl border border-gray-200 p-8 text-center text-sm text-gray-500">
        Yükleniyor…
      </div>
    );
  }

  if (posts.length === 0) {
    return (
      <div className="bg-white rounded-xl border border-gray-200 p-8 text-center text-sm text-gray-500">
        Onay bekleyen taslak yok.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {error && (
        <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">{error}</p>
      )}
      {posts.map((post) => (
        <div key={post.id} className="bg-white rounded-xl border border-gray-200 p-5 flex gap-4">
          <div className="w-24 h-24 rounded-lg overflow-hidden border border-gray-200 bg-gray-100 shrink-0">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={post.imageUrl} alt="" className="w-full h-full object-cover" />
          </div>
          <div className="flex-1 space-y-3">
            <div>
              <p className="text-sm text-gray-900 whitespace-pre-wrap">{post.generatedCaption}</p>
              <p className="text-xs text-gray-500 mt-1">
                {new Date(post.scheduledAt).toLocaleString("de-DE")} ·{" "}
                {post.targets.map((t) => t.socialAccount.pageName).join(", ")}
              </p>
            </div>

            <textarea
              rows={2}
              placeholder="Not ekle (red / yeniden üretim için)"
              value={notes[post.id] || ""}
              disabled={!canEdit}
              onChange={(e) => setNotes((prev) => ({ ...prev, [post.id]: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-sky-500 focus:outline-none disabled:bg-gray-50"
            />

            {post.contentSourceType === "AI_GENERATED" && (
              <label className="flex items-center gap-2 text-xs text-gray-600">
                <input
                  type="checkbox"
                  checked={regenerate[post.id] || false}
                  disabled={!canEdit}
                  onChange={(e) => setRegenerate((prev) => ({ ...prev, [post.id]: e.target.checked }))}
                />
                Reddederken AI ile yeniden üret
              </label>
            )}

            <div className="flex gap-2">
              <button
                onClick={() => handleApprove(post.id)}
                disabled={!canEdit || pendingId === post.id}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-emerald-600 text-white rounded-lg text-xs font-medium hover:bg-emerald-700 disabled:opacity-50 transition-colors"
              >
                <CheckCircle size={14} />
                Onayla
              </button>
              <button
                onClick={() => handleReject(post)}
                disabled={!canEdit || pendingId === post.id}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-red-50 text-red-600 rounded-lg text-xs font-medium hover:bg-red-100 disabled:opacity-50 transition-colors"
              >
                {post.contentSourceType === "AI_GENERATED" && regenerate[post.id] ? (
                  <RefreshCw size={14} />
                ) : (
                  <XCircle size={14} />
                )}
                {post.contentSourceType === "AI_GENERATED" && regenerate[post.id]
                  ? "Reddet & Yeniden Üret"
                  : "Reddet"}
              </button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
