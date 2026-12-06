import { ShieldAlert } from "lucide-react";
import { getAreaAccess } from "@/lib/permissions";
import { listSocialAccounts } from "@/actions/social-accounts";
import { getImageGenSettings } from "@/actions/social-image-settings";
import SocialMediaClient from "./SocialMediaClient";

export const metadata = {
  title: "Sosyal Medya Otomasyonu | Lernzirkel Admin",
  description: "Facebook/Instagram hesap bağlantısı, AI içerik üretimi ve yayın takvimi.",
};

export default async function SocialMediaPage() {
  const access = await getAreaAccess("marketing");

  if (!access.canView) {
    return (
      <div className="max-w-2xl mx-auto mt-12 bg-white rounded-lg shadow-sm border border-red-200 p-8 text-center">
        <ShieldAlert className="mx-auto mb-4 text-red-500" size={40} />
        <h1 className="text-lg font-bold text-gray-900 mb-2">Bu bölümü görüntüleme yetkiniz yok</h1>
        <p className="text-sm text-gray-500">Erişmek için yöneticinizden yetki talep edin.</p>
      </div>
    );
  }

  const [accounts, imageGenSettings] = await Promise.all([
    listSocialAccounts(),
    getImageGenSettings(),
  ]);

  return (
    <SocialMediaClient
      initialAccounts={accounts}
      initialImageGenSettings={imageGenSettings}
      canEdit={access.canEdit}
      metaOAuthConfigured={Boolean(process.env.META_APP_ID)}
    />
  );
}
