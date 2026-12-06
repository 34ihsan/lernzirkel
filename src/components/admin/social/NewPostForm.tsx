"use client";

import { useState } from "react";
import { Image as ImageIcon, Sparkles } from "lucide-react";
import { createAiGeneratedDraft, createGalleryDraft } from "@/actions/social-posts";
import type { SocialAccountDTO } from "@/actions/social-accounts";
import GalleryPickerModal, { type GalleryPhoto } from "./GalleryPickerModal";

interface InitialSourceRef {
  type: string;
  id: string;
  title: string;
}

interface NewPostFormProps {
  accounts: SocialAccountDTO[];
  canEdit: boolean;
  onCreated: () => void;
  initialSourceRef?: InitialSourceRef;
  initialDate?: string;
}

type ContentSource = "ai" | "gallery";

export default function NewPostForm({ accounts, canEdit, onCreated, initialSourceRef, initialDate }: NewPostFormProps) {
  const [selectedAccountIds, setSelectedAccountIds] = useState<string[]>([]);
  const [date, setDate] = useState(initialDate || "");
  const [time, setTime] = useState("");
  const [source, setSource] = useState<ContentSource>("ai");
  const [promptText, setPromptText] = useState(
    initialSourceRef ? `Bu ${initialSourceRef.type} için duyuru yaz: ${initialSourceRef.title}` : ""
  );
  const [isGalleryPickerOpen, setIsGalleryPickerOpen] = useState(false);
  const [selectedGalleryPhoto, setSelectedGalleryPhoto] = useState<GalleryPhoto | null>(null);
  const [galleryCaption, setGalleryCaption] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const activeAccounts = accounts.filter((a) => a.isActive);

  function toggleAccount(id: string) {
    setSelectedAccountIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }

  function validate(): string | null {
    if (selectedAccountIds.length === 0) return "En az bir hesap seçin.";
    if (!date || !time) return "Tarih ve saat girin.";
    if (source === "ai" && !promptText.trim()) return "Bir prompt girin.";
    if (source === "gallery" && !selectedGalleryPhoto) return "Bir galeri görseli seçin.";
    if (source === "gallery" && !galleryCaption.trim()) return "Paylaşım metni girin.";
    return null;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!canEdit) return;

    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    setIsSubmitting(true);
    setError(null);
    try {
      const result =
        source === "ai"
          ? await createAiGeneratedDraft({
              promptText,
              scheduledAtBerlin: { date, time },
              platformAccountIds: selectedAccountIds,
              sourceRefType: initialSourceRef?.type,
              sourceRefId: initialSourceRef?.id,
            })
          : await createGalleryDraft({
              galleryMediaId: selectedGalleryPhoto!.id,
              caption: galleryCaption,
              scheduledAtBerlin: { date, time },
              platformAccountIds: selectedAccountIds,
            });

      if (result.success) {
        onCreated();
      } else {
        setError(result.error || "Taslak oluşturulamadı.");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Taslak oluşturulurken hata oluştu.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-xl border border-gray-200 p-5 space-y-6">
      <div>
        <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-2">
          Hesaplar
        </label>
        {activeAccounts.length === 0 ? (
          <p className="text-sm text-gray-500">Bağlı hesap yok — önce Hesaplar sekmesinden bir hesap bağlayın.</p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {activeAccounts.map((account) => (
              <label
                key={account.id}
                className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-sm cursor-pointer transition-colors ${
                  selectedAccountIds.includes(account.id)
                    ? "border-sky-600 bg-sky-50 text-sky-700"
                    : "border-gray-200 text-gray-600 hover:border-gray-300"
                }`}
              >
                <input
                  type="checkbox"
                  checked={selectedAccountIds.includes(account.id)}
                  onChange={() => toggleAccount(account.id)}
                  disabled={!canEdit}
                  className="sr-only"
                />
                {account.pageName} ({account.platform})
              </label>
            ))}
          </div>
        )}
      </div>

      <div className="grid grid-cols-2 gap-4 max-w-sm">
        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1">Tarih</label>
          <input
            type="date"
            value={date}
            disabled={!canEdit}
            onChange={(e) => setDate(e.target.value)}
            className="w-full px-3.5 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-sky-500 focus:outline-none disabled:bg-gray-50"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1">Saat (Berlin yerel saati)</label>
          <input
            type="time"
            value={time}
            disabled={!canEdit}
            onChange={(e) => setTime(e.target.value)}
            className="w-full px-3.5 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-sky-500 focus:outline-none disabled:bg-gray-50"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-2">
          İçerik Kaynağı
        </label>
        <div className="flex gap-3">
          <label
            className={`flex-1 flex items-center gap-2 px-4 py-3 rounded-lg border cursor-pointer transition-colors ${
              source === "ai" ? "border-sky-600 bg-sky-50" : "border-gray-200 hover:border-gray-300"
            }`}
          >
            <input
              type="radio"
              name="content-source"
              checked={source === "ai"}
              onChange={() => setSource("ai")}
              disabled={!canEdit}
              className="sr-only"
            />
            <Sparkles size={18} className="text-sky-600" />
            <span className="text-sm font-medium text-gray-900">AI üretsin</span>
          </label>
          <label
            className={`flex-1 flex items-center gap-2 px-4 py-3 rounded-lg border cursor-pointer transition-colors ${
              source === "gallery" ? "border-sky-600 bg-sky-50" : "border-gray-200 hover:border-gray-300"
            }`}
          >
            <input
              type="radio"
              name="content-source"
              checked={source === "gallery"}
              onChange={() => setSource("gallery")}
              disabled={!canEdit}
              className="sr-only"
            />
            <ImageIcon size={18} className="text-sky-600" />
            <span className="text-sm font-medium text-gray-900">Galeri&apos;den seç</span>
          </label>
        </div>
      </div>

      {source === "ai" ? (
        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1">Prompt</label>
          <textarea
            rows={3}
            value={promptText}
            disabled={!canEdit}
            onChange={(e) => setPromptText(e.target.value)}
            placeholder="Örn: Yeni C1 Deutschkurs grubumuz için duyuru yaz"
            className="w-full px-3.5 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-sky-500 focus:outline-none disabled:bg-gray-50"
          />
        </div>
      ) : (
        <div className="space-y-3">
          <div className="flex items-center gap-3">
            {selectedGalleryPhoto ? (
              <div className="w-16 h-16 rounded-lg overflow-hidden border border-gray-200 bg-gray-100 shrink-0">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={selectedGalleryPhoto.imageUrl}
                  alt={selectedGalleryPhoto.title}
                  className="w-full h-full object-cover"
                />
              </div>
            ) : null}
            <button
              type="button"
              onClick={() => setIsGalleryPickerOpen(true)}
              disabled={!canEdit}
              className="inline-flex items-center gap-2 px-3.5 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg text-sm font-medium transition-colors disabled:opacity-50"
            >
              <ImageIcon size={16} />
              {selectedGalleryPhoto ? "Görseli Değiştir" : "Galeriden Görsel Seç"}
            </button>
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">Paylaşım Metni (Caption)</label>
            <textarea
              rows={3}
              value={galleryCaption}
              disabled={!canEdit}
              onChange={(e) => setGalleryCaption(e.target.value)}
              className="w-full px-3.5 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-sky-500 focus:outline-none disabled:bg-gray-50"
            />
          </div>
        </div>
      )}

      {error && (
        <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">{error}</p>
      )}

      <button
        type="submit"
        disabled={!canEdit || isSubmitting}
        className="inline-flex items-center gap-2 px-4 py-2 bg-sky-600 text-white rounded-lg text-sm font-medium hover:bg-sky-700 disabled:bg-gray-200 disabled:text-gray-400 transition-colors"
      >
        {isSubmitting ? "Oluşturuluyor…" : "Taslak Oluştur"}
      </button>

      <GalleryPickerModal
        isOpen={isGalleryPickerOpen}
        onClose={() => setIsGalleryPickerOpen(false)}
        onSelect={(photo) => setSelectedGalleryPhoto(photo)}
      />
    </form>
  );
}
