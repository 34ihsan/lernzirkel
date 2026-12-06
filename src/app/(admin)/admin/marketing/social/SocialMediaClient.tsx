"use client";

import { useState } from "react";
import { Users, Calendar, PlusCircle, ClipboardCheck } from "lucide-react";
import AccountsPanel from "@/components/admin/social/AccountsPanel";
import NewPostForm from "@/components/admin/social/NewPostForm";
import type { SocialAccountDTO } from "@/actions/social-accounts";
import type { ImageGenSettings } from "@/actions/social-image-settings";

type Tab = "accounts" | "calendar" | "new-post" | "approval-queue";

interface SocialMediaClientProps {
  initialAccounts: SocialAccountDTO[];
  initialImageGenSettings: ImageGenSettings;
  canEdit: boolean;
  metaOAuthConfigured: boolean;
}

const TABS: Array<{ id: Tab; label: string; icon: typeof Users }> = [
  { id: "accounts", label: "Hesaplar", icon: Users },
  { id: "calendar", label: "Takvim", icon: Calendar },
  { id: "new-post", label: "Yeni Post", icon: PlusCircle },
  { id: "approval-queue", label: "Onay Kuyruğu", icon: ClipboardCheck },
];

export default function SocialMediaClient({
  initialAccounts,
  initialImageGenSettings,
  canEdit,
  metaOAuthConfigured,
}: SocialMediaClientProps) {
  const [activeTab, setActiveTab] = useState<Tab>("accounts");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-gray-900">Sosyal Medya Otomasyonu</h1>
        <p className="text-sm text-gray-500 mt-1">
          Facebook/Instagram hesap bağlantısı, AI içerik üretimi ve yayın takvimi.
        </p>
      </div>

      <div className="border-b border-gray-200">
        <nav className="flex gap-1 -mb-px">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 transition-colors ${
                  activeTab === tab.id
                    ? "border-sky-600 text-sky-600"
                    : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                }`}
              >
                <Icon size={16} />
                {tab.label}
              </button>
            );
          })}
        </nav>
      </div>

      {activeTab === "accounts" && (
        <AccountsPanel
          initialAccounts={initialAccounts}
          initialImageGenSettings={initialImageGenSettings}
          canEdit={canEdit}
          metaOAuthConfigured={metaOAuthConfigured}
        />
      )}

      {activeTab === "calendar" && (
        <div className="bg-white rounded-xl border border-gray-200 p-8 text-center text-sm text-gray-500">
          Takvim görünümü yakında eklenecek.
        </div>
      )}

      {activeTab === "new-post" && (
        <NewPostForm
          accounts={initialAccounts}
          canEdit={canEdit}
          onCreated={() => setActiveTab("approval-queue")}
        />
      )}

      {activeTab === "approval-queue" && (
        <div className="bg-white rounded-xl border border-gray-200 p-8 text-center text-sm text-gray-500">
          Onay kuyruğu yakında eklenecek.
        </div>
      )}
    </div>
  );
}
