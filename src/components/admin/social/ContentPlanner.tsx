"use client";

import { useState, useEffect, useCallback } from "react";
import { ChevronLeft, ChevronRight, PlusCircle, X } from "lucide-react";
import { listSocialPostsForCalendar, type SocialPostDTO } from "@/actions/social-posts";
import type { SocialAccountDTO } from "@/actions/social-accounts";
import PostCard, { STATUS_COLORS, STATUS_LABELS } from "./PostCard";
import NewPostForm from "./NewPostForm";

interface InitialSourceRef {
  type: string;
  id: string;
  title: string;
}

interface ContentPlannerProps {
  accounts: SocialAccountDTO[];
  canEdit: boolean;
  initialSourceRef?: InitialSourceRef;
}

const WEEKDAYS = ["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"];

function monthKey(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

function toDateInputValue(year: number, month: number, day: number): string {
  return `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

export default function ContentPlanner({ accounts, canEdit, initialSourceRef }: ContentPlannerProps) {
  const today = new Date();
  const [cursor, setCursor] = useState(today);
  const [posts, setPosts] = useState<SocialPostDTO[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedDay, setSelectedDay] = useState<number | null>(today.getDate());
  const [isNewPostOpen, setIsNewPostOpen] = useState(Boolean(initialSourceRef));

  const load = useCallback((date: Date) => {
    setIsLoading(true);
    listSocialPostsForCalendar(monthKey(date))
      .then(setPosts)
      .finally(() => setIsLoading(false));
  }, []);

  useEffect(() => {
    load(cursor);
  }, [cursor, load]);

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

  const selectedDayPosts = selectedDay ? postsByDay.get(selectedDay) || [] : [];
  const selectedDateValue = selectedDay ? toDateInputValue(year, month, selectedDay) : "";

  function changeMonth(delta: number) {
    setCursor(new Date(year, month + delta, 1));
    setSelectedDay(null);
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_360px] gap-4">
      <div className="bg-white rounded-xl border border-gray-200 p-5">
        <div className="flex items-center justify-between mb-4">
          <button type="button" onClick={() => changeMonth(-1)} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500">
            <ChevronLeft size={18} />
          </button>
          <h3 className="text-sm font-semibold text-gray-900">
            {cursor.toLocaleDateString("de-DE", { month: "long", year: "numeric" })}
          </h3>
          <button type="button" onClick={() => changeMonth(1)} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500">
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
            {cells.map((day, i) => {
              const dayPosts = day ? postsByDay.get(day) || [] : [];
              const isSelected = day !== null && day === selectedDay;
              return (
                <button
                  type="button"
                  key={i}
                  disabled={!day}
                  onClick={() => day && setSelectedDay(day)}
                  className={`min-h-[72px] text-left rounded-lg border p-1.5 transition-colors ${
                    !day
                      ? "border-transparent cursor-default"
                      : isSelected
                        ? "border-sky-500 bg-sky-50"
                        : "border-gray-100 hover:border-gray-300"
                  }`}
                >
                  {day && (
                    <>
                      <p className="text-[11px] text-gray-400 mb-1">{day}</p>
                      <div className="space-y-0.5">
                        {dayPosts.slice(0, 3).map((post) => (
                          <div
                            key={post.id}
                            className={`text-[10px] text-white px-1.5 py-0.5 rounded truncate ${
                              STATUS_COLORS[post.status] || "bg-gray-300"
                            }`}
                            title={STATUS_LABELS[post.status] || post.status}
                          >
                            {post.generatedCaption || STATUS_LABELS[post.status] || post.status}
                          </div>
                        ))}
                        {dayPosts.length > 3 && (
                          <p className="text-[10px] text-gray-400">+{dayPosts.length - 3} daha</p>
                        )}
                      </div>
                    </>
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-gray-900">
            {selectedDay
              ? new Date(year, month, selectedDay).toLocaleDateString("de-DE", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })
              : "Bir gün seçin"}
          </h3>
          {canEdit && selectedDay && (
            <button
              type="button"
              onClick={() => setIsNewPostOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-sky-600 text-white rounded-lg text-xs font-medium hover:bg-sky-700 transition-colors"
            >
              <PlusCircle size={14} />
              Yeni Post
            </button>
          )}
        </div>

        {selectedDay && selectedDayPosts.length === 0 && (
          <p className="text-sm text-gray-500">Bu gün için planlanmış içerik yok.</p>
        )}

        <div className="space-y-3">
          {selectedDayPosts.map((post) => (
            <PostCard key={post.id} post={post} canEdit={canEdit} onChanged={() => load(cursor)} />
          ))}
        </div>
      </div>

      {isNewPostOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setIsNewPostOpen(false)} />
          <div className="relative bg-white rounded-xl shadow-2xl w-full max-w-xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-5 border-b border-gray-100 bg-gray-50/50 sticky top-0">
              <h2 className="text-base font-semibold text-gray-800">Yeni Post Oluştur</h2>
              <button
                onClick={() => setIsNewPostOpen(false)}
                className="p-2 rounded-full hover:bg-gray-200 text-gray-500 transition-colors"
              >
                <X size={18} />
              </button>
            </div>
            <div className="p-5">
              <NewPostForm
                accounts={accounts}
                canEdit={canEdit}
                initialSourceRef={initialSourceRef}
                initialDate={selectedDateValue}
                onCreated={() => {
                  setIsNewPostOpen(false);
                  load(cursor);
                }}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
