"use client";

import { useState, useEffect, useCallback } from "react";
import { ChevronLeft, ChevronRight, RotateCcw } from "lucide-react";
import { listSocialPostsForCalendar, retryFailedTarget, type SocialPostDTO } from "@/actions/social-posts";

interface CalendarViewProps {
  canEdit: boolean;
}

const STATUS_COLORS: Record<string, string> = {
  DRAFT_PENDING_REVIEW: "bg-gray-400",
  SCHEDULED: "bg-sky-500",
  PUBLISHED: "bg-emerald-500",
  PARTIAL_FAILURE: "bg-amber-500",
  FAILED: "bg-red-500",
  REJECTED: "bg-gray-300",
};

const STATUS_LABELS: Record<string, string> = {
  DRAFT_PENDING_REVIEW: "Taslak",
  SCHEDULED: "Zamanlandı",
  PUBLISHED: "Yayınlandı",
  PARTIAL_FAILURE: "Kısmi Başarısız",
  FAILED: "Başarısız",
  REJECTED: "Reddedildi",
};

const WEEKDAYS = ["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"];

function monthKey(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

export default function CalendarView({ canEdit }: CalendarViewProps) {
  const [cursor, setCursor] = useState(() => new Date());
  const [posts, setPosts] = useState<SocialPostDTO[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [retryingId, setRetryingId] = useState<string | null>(null);

  const load = useCallback((date: Date) => {
    setIsLoading(true);
    listSocialPostsForCalendar(monthKey(date))
      .then(setPosts)
      .finally(() => setIsLoading(false));
  }, []);

  useEffect(() => {
    load(cursor);
  }, [cursor, load]);

  async function handleRetry(targetId: string) {
    if (!canEdit) return;
    setRetryingId(targetId);
    await retryFailedTarget(targetId);
    load(cursor);
    setRetryingId(null);
  }

  const year = cursor.getFullYear();
  const month = cursor.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstWeekday = (new Date(year, month, 1).getDay() + 6) % 7;

  const postsByDay = new Map<number, SocialPostDTO[]>();
  for (const post of posts) {
    const d = new Date(post.scheduledAt);
    if (d.getFullYear() === year && d.getMonth() === month) {
      const day = d.getDate();
      postsByDay.set(day, [...(postsByDay.get(day) || []), post]);
    }
  }

  const cells: Array<number | null> = [
    ...Array.from({ length: firstWeekday }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5">
      <div className="flex items-center justify-between mb-4">
        <button
          type="button"
          onClick={() => setCursor(new Date(year, month - 1, 1))}
          className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500"
        >
          <ChevronLeft size={18} />
        </button>
        <h3 className="text-sm font-semibold text-gray-900">
          {cursor.toLocaleDateString("de-DE", { month: "long", year: "numeric" })}
        </h3>
        <button
          type="button"
          onClick={() => setCursor(new Date(year, month + 1, 1))}
          className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500"
        >
          <ChevronRight size={18} />
        </button>
      </div>

      {isLoading ? (
        <p className="text-sm text-gray-500 text-center py-8">Yükleniyor…</p>
      ) : (
        <div className="grid grid-cols-7 gap-1.5">
          {WEEKDAYS.map((d) => (
            <div key={d} className="text-[11px] font-semibold text-gray-400 text-center pb-1">
              {d}
            </div>
          ))}
          {cells.map((day, i) => (
            <div
              key={i}
              className={`min-h-[72px] rounded-lg border p-1.5 ${day ? "border-gray-100" : "border-transparent"}`}
            >
              {day && (
                <>
                  <p className="text-[11px] text-gray-400 mb-1">{day}</p>
                  <div className="space-y-1">
                    {(postsByDay.get(day) || []).map((post) => (
                      <div key={post.id} className="space-y-0.5">
                        <div
                          className={`text-[10px] text-white px-1.5 py-0.5 rounded truncate ${
                            STATUS_COLORS[post.status] || "bg-gray-300"
                          }`}
                          title={STATUS_LABELS[post.status] || post.status}
                        >
                          {STATUS_LABELS[post.status] || post.status}
                        </div>
                        {(post.status === "FAILED" || post.status === "PARTIAL_FAILURE") &&
                          post.targets
                            .filter((t) => t.status === "FAILED")
                            .map((t) => (
                              <button
                                type="button"
                                key={t.id}
                                onClick={() => handleRetry(t.id)}
                                disabled={!canEdit || retryingId === t.id}
                                className="flex items-center gap-1 text-[9px] text-red-600 hover:text-red-700 disabled:opacity-50"
                              >
                                <RotateCcw size={9} />
                                {t.socialAccount.platform} yeniden dene
                              </button>
                            ))}
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
