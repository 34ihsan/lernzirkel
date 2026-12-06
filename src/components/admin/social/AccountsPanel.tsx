"use client";

import { useState, useTransition } from "react";
import { useSearchParams } from "next/navigation";
import { Link2, Unlink, Save, AlertTriangle, CheckCircle2, XCircle } from "lucide-react";
import { disconnectSocialAccount, type SocialAccountDTO } from "@/actions/social-accounts";
import { updateImageGenSettings, type ImageGenSettings } from "@/actions/social-image-settings";

const OAUTH_ERROR_MESSAGES: Record<string, string> = {
  "no-pages": "Bu Facebook hesabına bağlı, yönetici olduğunuz bir Sayfa bulunamadı.",
  "connect-failed": "Hesap bağlantısı tamamlanamadı.",
};

interface AccountsPanelProps {
  initialAccounts: SocialAccountDTO[];
  initialImageGenSettings: ImageGenSettings;
  canEdit: boolean;
  metaOAuthConfigured: boolean;
}

const PLATFORM_LABELS: Record<string, string> = {
  FACEBOOK: "Facebook",
  INSTAGRAM: "Instagram",
  LINKEDIN: "LinkedIn",
  X: "X (Twitter)",
  TIKTOK: "TikTok",
};

const PLATFORM_COLORS: Record<string, string> = {
  FACEBOOK: "bg-blue-600",
  INSTAGRAM: "bg-pink-600",
  LINKEDIN: "bg-sky-700",
  X: "bg-gray-900",
  TIKTOK: "bg-black",
};

export default function AccountsPanel({
  initialAccounts,
  initialImageGenSettings,
  canEdit,
  metaOAuthConfigured,
}: AccountsPanelProps) {
  const [accounts, setAccounts] = useState(initialAccounts);
  const [imageGenConfig, setImageGenConfig] = useState(initialImageGenSettings);
  const [hasChanges, setHasChanges] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [saveMessage, setSaveMessage] = useState<string | null>(null);

  const searchParams = useSearchParams();
  const connected = searchParams?.get("connected") === "1";
  const oauthError = searchParams?.get("error") || null;

  function handleDisconnect(id: string) {
    if (!canEdit) return;
    startTransition(async () => {
      const result = await disconnectSocialAccount(id);
      if (result.success) {
        setAccounts((prev) => prev.map((a) => (a.id === id ? { ...a, isActive: false } : a)));
      }
    });
  }

  function handleSaveImageGenSettings() {
    if (!canEdit) return;
    startTransition(async () => {
      const result = await updateImageGenSettings(imageGenConfig);
      setSaveMessage(result.success ? "Kaydedildi." : result.error || "Kaydedilemedi.");
      if (result.success) setHasChanges(false);
    });
  }

  return (
    <div className="space-y-6">
      {connected && (
        <p className="text-sm text-green-700 bg-green-50 border border-green-200 rounded-lg px-3 py-2 flex items-center gap-2">
          <CheckCircle2 size={16} className="shrink-0" />
          Hesap başarıyla bağlandı.
        </p>
      )}
      {oauthError && (
        <p className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2 flex items-center gap-2">
          <XCircle size={16} className="shrink-0" />
          {OAUTH_ERROR_MESSAGES[oauthError] || `Hesap bağlanamadı: ${oauthError}`}
        </p>
      )}

      <div className="bg-white rounded-xl border border-gray-200 p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-semibold text-gray-900">Bağlı Hesaplar</h2>
          <a
            href={metaOAuthConfigured && canEdit ? "/api/social/oauth/meta/start" : undefined}
            aria-disabled={!metaOAuthConfigured || !canEdit}
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium transition-colors ${
              metaOAuthConfigured && canEdit
                ? "bg-sky-600 text-white hover:bg-sky-700"
                : "bg-gray-100 text-gray-400 cursor-not-allowed pointer-events-none"
            }`}
            title={!metaOAuthConfigured ? "META_APP_ID / META_APP_SECRET tanımlı değil" : undefined}
          >
            <Link2 size={16} />
            Hesap Bağla
          </a>
        </div>

        {!metaOAuthConfigured && (
          <p className="text-xs text-amber-600 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2 mb-4 flex items-start gap-2">
            <AlertTriangle size={14} className="mt-0.5 shrink-0" />
            Meta App bilgileri (META_APP_ID / META_APP_SECRET) tanımlı değil — hesap bağlama devre dışı.
          </p>
        )}

        {accounts.length === 0 ? (
          <p className="text-sm text-gray-500">Henüz bağlı bir hesap yok.</p>
        ) : (
          <ul className="divide-y divide-gray-100">
            {accounts.map((account) => (
              <li key={account.id} className="flex items-center justify-between py-3">
                <div className="flex items-center gap-3">
                  <span
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold ${
                      PLATFORM_COLORS[account.platform] || "bg-gray-400"
                    }`}
                  >
                    {(PLATFORM_LABELS[account.platform] || account.platform).charAt(0)}
                  </span>
                  <div>
                    <p className="text-sm font-medium text-gray-900">{account.pageName}</p>
                    <p className="text-xs text-gray-500">
                      {PLATFORM_LABELS[account.platform] || account.platform} ·{" "}
                      {account.isActive ? "Bağlı" : "Bağlantısı kesildi"} · Token geçerlilik:{" "}
                      {new Date(account.tokenExpiresAt).toLocaleDateString("de-DE")}
                    </p>
                  </div>
                </div>
                {account.isActive && (
                  <button
                    onClick={() => handleDisconnect(account.id)}
                    disabled={!canEdit || isPending}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-red-600 hover:bg-red-50 disabled:text-gray-300 disabled:cursor-not-allowed transition-colors"
                  >
                    <Unlink size={14} />
                    Bağlantıyı Kes
                  </button>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-5">
        <h2 className="text-sm font-semibold text-gray-900 mb-4">Görsel Üretim Ayarları (BYOK)</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">Sağlayıcı</label>
            <select
              value={imageGenConfig.provider}
              disabled={!canEdit}
              onChange={(e) => {
                setImageGenConfig({ ...imageGenConfig, provider: e.target.value as ImageGenSettings["provider"] });
                setHasChanges(true);
              }}
              className="w-full px-3.5 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-sky-500 focus:outline-none disabled:bg-gray-50"
            >
              <option value="gemini">Google Gemini (Imagen)</option>
              <option value="openai">OpenAI (DALL·E / GPT Image)</option>
              <option value="fal">fal.ai (Flux)</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">API Key</label>
            <input
              type="password"
              value={imageGenConfig.apiKey}
              disabled={!canEdit}
              onChange={(e) => {
                setImageGenConfig({ ...imageGenConfig, apiKey: e.target.value });
                setHasChanges(true);
              }}
              className="w-full px-3.5 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-sky-500 focus:outline-none disabled:bg-gray-50"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">Model</label>
            <input
              type="text"
              value={imageGenConfig.model}
              disabled={!canEdit}
              onChange={(e) => {
                setImageGenConfig({ ...imageGenConfig, model: e.target.value });
                setHasChanges(true);
              }}
              className="w-full px-3.5 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-sky-500 focus:outline-none disabled:bg-gray-50"
            />
          </div>
        </div>

        {canEdit && (
          <div className="mt-4 flex items-center gap-3">
            <button
              onClick={handleSaveImageGenSettings}
              disabled={!hasChanges || isPending}
              className="inline-flex items-center gap-2 px-4 py-2 bg-sky-600 text-white rounded-lg text-sm font-medium hover:bg-sky-700 disabled:bg-gray-200 disabled:text-gray-400 transition-colors"
            >
              <Save size={16} />
              Kaydet
            </button>
            {saveMessage && <span className="text-xs text-gray-500">{saveMessage}</span>}
          </div>
        )}
      </div>
    </div>
  );
}
