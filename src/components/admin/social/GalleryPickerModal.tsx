"use client";

import { useState, useEffect, useRef } from "react";
import { X, UploadCloud, ImageOff, CheckCircle, Loader2 } from "lucide-react";
import Image from "next/image";
import { listGalleryPhotosForPicker, createGalleryMediaFromUpload } from "@/actions/social-posts";

export interface GalleryPhoto {
  id: string;
  title: string;
  imageUrl: string;
}

interface GalleryPickerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (photo: GalleryPhoto) => void;
}

export default function GalleryPickerModal({ isOpen, onClose, onSelect }: GalleryPickerModalProps) {
  const [photos, setPhotos] = useState<GalleryPhoto[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    setIsLoading(true);
    listGalleryPhotosForPicker()
      .then(setPhotos)
      .catch(() => setError("Galeri yüklenemedi."))
      .finally(() => setIsLoading(false));
  }, [isOpen]);

  if (!isOpen) return null;

  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    setError(null);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const uploadRes = await fetch("/api/upload", { method: "POST", body: formData });
      const uploadData = await uploadRes.json();
      if (!uploadRes.ok || !uploadData.url) {
        throw new Error(uploadData.error || "Yükleme başarısız oldu.");
      }

      const title = file.name.replace(/\.[^.]+$/, "");
      const result = await createGalleryMediaFromUpload({ title, imageUrl: uploadData.url });
      if (!result.success || !result.id) {
        throw new Error(result.error || "Galeriye kaydedilemedi.");
      }

      const newPhoto: GalleryPhoto = { id: result.id, title, imageUrl: result.imageUrl || uploadData.url };
      setPhotos((prev) => [newPhoto, ...prev]);
      onSelect(newPhoto);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Yükleme başarısız oldu.");
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />

      <div className="relative bg-white rounded-xl shadow-2xl w-full max-w-3xl max-h-[85vh] flex flex-col overflow-hidden">
        <div className="flex items-center justify-between p-5 border-b border-gray-100 bg-gray-50/50">
          <h2 className="text-lg font-semibold text-gray-800">Galeriden Görsel Seç</h2>
          <button onClick={onClose} className="p-2 rounded-full hover:bg-gray-200 text-gray-500 transition-colors">
            <X size={20} />
          </button>
        </div>

        <div className="p-4 border-b border-gray-100 bg-white">
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            className="hidden"
            ref={fileInputRef}
            disabled={isUploading}
            onChange={handleUpload}
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={isUploading}
            className="bg-sky-600 hover:bg-sky-700 text-white px-4 py-2 rounded-lg font-medium text-sm flex items-center gap-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isUploading ? <Loader2 className="animate-spin" size={18} /> : <UploadCloud size={18} />}
            {isUploading ? "Yükleniyor…" : "Yeni Görsel Yükle"}
          </button>
          {error && <p className="text-xs text-red-600 mt-2">{error}</p>}
        </div>

        <div className="p-5 overflow-y-auto flex-1 bg-gray-50/30">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center h-48 space-y-3 text-gray-400">
              <Loader2 className="animate-spin text-sky-500" size={32} />
              <p className="text-sm">Galeri yükleniyor…</p>
            </div>
          ) : photos.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-48 space-y-3 text-gray-400">
              <ImageOff size={32} className="text-gray-300" />
              <p className="text-sm">Galeride henüz görsel yok.</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {photos.map((photo) => (
                <div
                  key={photo.id}
                  onClick={() => {
                    onSelect(photo);
                    onClose();
                  }}
                  className="group relative aspect-square rounded-lg border border-gray-200 bg-white overflow-hidden cursor-pointer hover:border-sky-500 hover:shadow-md transition-all"
                >
                  <div className="absolute inset-0 bg-gray-100">
                    <Image
                      src={photo.imageUrl}
                      alt={photo.title}
                      fill
                      className="object-cover transition-transform duration-300 group-hover:scale-105"
                      sizes="(max-width: 768px) 50vw, 25vw"
                    />
                  </div>
                  <div className="absolute inset-0 bg-sky-900/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <CheckCircle className="text-white" size={24} />
                  </div>
                  <span className="absolute inset-x-0 bottom-0 bg-black/60 text-white text-[10px] px-1.5 py-1 truncate">
                    {photo.title}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
