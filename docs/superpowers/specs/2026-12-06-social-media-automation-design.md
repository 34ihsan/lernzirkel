# Sosyal Medya Otomasyonu — Tasarım Dokümanı

Durum: Onaylandı — builder-check yapıldı, açık sorular kapatıldı.
Tarih: 2026-12-06

## Amaç / Neden

Admin panelinin "Pazarlama & Takip" bölümüne, Facebook ve Instagram hesaplarına
yönelik bir sosyal medya içerik planlama/yayınlama özelliği ekleniyor. İçerik
(metin + görsel) AI ile üretilir veya sitedeki mevcut içerikten/galeri
görsellerinden derlenir; admin onaylamadan hiçbir şey yayınlanmaz. Admin
reddedip not yazarsa AI notu okuyup içeriği yeniden üretir, tekrar onaya
sunar. Onaylanan içerik, admin'in belirlediği tarih/saatte otomatik yayınlanır.

Bugün bu iş tamamen manuel: biri Facebook/Instagram'a girip içerik yazıp
görsel seçip paylaşıyor. Hedef, bu süreci AI-destekli taslak üretimi + admin
onayı + otomatik zamanlanmış yayınla değiştirmek.

## Kapsam (Goals)

1. **Hesap bağlama**: Facebook Page + ona bağlı Instagram Business/Creator
   hesabı, Meta Graph API OAuth ile admin panelinden bağlanır.
2. **Platform adapter arayüzü**: `SocialPlatformAdapter` ortak arayüzü
   (connect/refresh/publish/validateMedia). Şimdilik sadece `MetaAdapter`
   (Facebook+Instagram) implemente edilir. LinkedIn/X/TikTok için aynı
   arayüzü uygulayacak dosya iskeletleri (boş implementasyon, admin UI'da
   "Yakında" rozetiyle) bırakılır — gerçek entegrasyon yazılmaz.
3. **Takvim/planlama ekranı**: Admin yeni post planlarken sırayla seçer:
   - Hedef platform(lar) (Facebook / Instagram / ikisi birden)
   - Yayın tarihi/saati
   - İçerik kaynağı:
     - **"AI üretsin"**: serbest prompt metni + opsiyonel olarak sitedeki
       bir içeriğe (Course/News/Article/GalleryMedia/Project) referans
       verme ("bu kursla ilgili yaz"). AI hem başlık/metin hem görsel üretir.
     - **"Galeri'den seç"**: mevcut `GalleryMedia`'dan görsel seçilir; metin
       hâlâ AI ile üretilebilir veya admin elle yazabilir. Yeni görsel
       yüklemek istenirse bu ekrandan GalleryMedia'ya yeni bir öğe eklenir
       (yeni bir "Sosyal Medya" kategorisiyle) ve hemen seçilir — ayrı bir
       "admin yükler" akışı yoktur, yükleme Galeri akışının bir parçasıdır.
4. **AI üretimi — iki ayrı sağlayıcı ayarı**:
   - Metin: mevcut `AIConfig` (gemini/openai, admin BYOK key) yeniden
     kullanılır.
   - Görsel: yeni `ImageGenConfig` — sağlayıcı seçimi **Gemini Imagen /
     OpenAI (gpt-image-1) / fal.ai**, admin BYOK key, aynı
     `SiteSettings.marketingConfig`/ayrı bir JSON alanında saklanır.
5. **Onay akışı**: AI üretince post durumu `DRAFT_PENDING_REVIEW` olur.
   Admin ekranda metin+görseli görür:
   - Onayla → `SCHEDULED` (belirlenen zamanda otomatik yayınlanır)
   - Reddet + not yaz → not AI'a tekrar prompt olarak verilir, içerik
     yeniden üretilir, durum tekrar `DRAFT_PENDING_REVIEW` olur.
6. **Zamanlanmış otomatik yayın**: Uygulama içi `node-cron` (ayrı servis/
   container YOK), her dakika "zamanı gelmiş + `SCHEDULED`" postları
   kontrol eder, Meta Graph API'ye gönderir, durumu `PUBLISHED` veya
   `FAILED` yapar, hata `logSecurityEvent`/`AuditLog` benzeri bir yere
   loglanır.
7. **Site içeriğinden öneri**: Admin bir kurs/haber/galeri öğesinin
   yanında "Sosyal medyada paylaş" butonuna basınca, o içerik AI'a context
   olarak verilir ve doğrudan "AI üretsin" akışı, o içeriğe referansla
   önceden doldurulmuş olarak açılır.

## Non-goals (bu sürümde yapılmayacak)

- Yorum/mesaj (inbox) yönetimi, beğeni/engagement analytics çekme.
- Video/Reels/Story içerik — sadece statik görsel feed post.
- LinkedIn/X/TikTok'a gerçek yayın — sadece adapter iskeleti.

## Anti-goals (başarısızlık sayılır)

- Meta **App Review**'a bağımlı bir akış kurmak. İlk sürüm, sadece
  kurumun kendi Page/Instagram hesabıyla, bağlayan kullanıcı o hesaplarda
  admin/rol sahibiyken çalışmalı (review gerektirmeyen "kendi varlığın"
  modeli). Review süreci haftalar sürebilir, bu projeyi bloklamamalı.
- Paylaşımlı/multi-tenant bir platform servisi kurmak (`/opt/platform/`
  altına). Bu özellik sadece lernzirkel reposu içinde, izole bir modül
  olarak kalır (bkz. Yaklaşımlar → B).
- Scheduling için ek bir container/servis eklemek.

## Kısıtlar (Constraints)

- **Instagram Content Publish API**: sadece Instagram **Business/Creator**
  hesabı, bir Facebook Page'e bağlı olmalı. Meta, görseli kendi
  sunucularından URL üzerinden çeker — yani görsel **public olarak
  erişilebilir bir URL**'den servis edilmeli. Mevcut `public/uploads`
  kullanılabilir; `depot-storage` (private, admin-only indirme) burada
  **kullanılamaz**.
- **Token yönetimi**: Meta kısa ömürlü user token → long-lived Page
  token'a çevrilip DB'de saklanır, ~60 günde bir yenilenmesi gerekir
  (cron'a bir "token yenile" adımı eklenecek).
- **BYOK key'ler şifrelenmeden duruyor**: mevcut `AIConfig.apiKey` zaten
  plaintext DB'de (bugünkü pattern). Yeni `SocialAccount.accessToken` ve
  `ImageGenConfig.apiKey` için de aynı seviye (plaintext) kabul ediliyor —
  bu konuşmada güvenlik yükseltmesi talep edilmedi, mevcut riskle aynı
  seviyede bırakılıyor. (Not: ileride hepsi birlikte şifrelenebilir.)
- **node-cron in-process**: tek container; deploy/restart sırasında
  (saniyeler-dakika) kısa bir pencerede zamanlanmış bir post kaçabilir —
  günlük/haftalık post sıklığında önemsiz kabul ediliyor.

## Yaklaşımlar (konuşmada karara bağlandı)

- **Platform**: Meta (Facebook+Instagram) şimdi, ortak adapter arayüzü
  ile diğerleri (LinkedIn/X/TikTok) ileride. *Gerekçe: X API ücretli/kısıtlı,
  TikTok Content Posting API yeni/sınırlı, LinkedIn ayrı API — hepsini
  şimdi kurmak işçiliği gereksiz büyütür; FB+IG aynı Graph API altında.*
- **Scheduler**: Uygulama içi `node-cron`, ayrı servis yok. *Gerekçe: VPS'te
  host crontab'ı henüz yok, ek container kurmak paylaşımlı platforma yeni
  bir bakım yükü ekler; dakikalık in-process kontrol bu ölçekte yeterli.*
- **Görsel kaynağı**: "AI üretsin" (prompt) veya "Galeri'den seç" (yükleme
  dahil). *Gerekçe: admin'in istediği 3 seçenek (AI/galeri/admin-yükler),
  "admin yükler"in Galeri'ye yükleyip oradan seçmekle aynı olduğu
  görülünce 2 moda sadeleşti — ayrı bir üçüncü akış yazmaya değmez.*
- **Görsel sağlayıcı**: Gemini Imagen / OpenAI / fal.ai, admin BYOK.
  *Gerekçe: admin birden fazla sağlayıcı arasında geçiş/karşılaştırma
  yapabilsin, tek sağlayıcıya kilitlenmesin.*
- **Mimari**: Tek site (lernzirkel) içinde izole modül; paylaşımlı servis
  **kurulmuyor**. *Gerekçe: sosyal hesap token'ları, AI key'leri, içerik
  zaten her site için ayrı/özel veri — paylaşılacak gerçek bir "ortak veri"
  yok, sadece kod tekrarı riski var. Mevcut platform zaten her siteyi
  kendi DB'si+deploy'uyla izole tutuyor (bkz. proje belleği: Contabo
  paylaşımlı VPS, ama Postgres rolü/DB her site için ayrı). İkinci bir
  site bu özelliği gerçekten istediğinde, modül private bir pakete/git
  submodule'a çıkarılır — bugünden o soyutlamayı tasarlamak erken
  optimizasyon olur.*

Elenen alternatifler: (B yerine) paylaşımlı platform mikroservisi — tek
arıza noktası + gereksiz inter-service auth katmanı yaratıyordu, veri
paylaşımı ihtiyacı yoktu. Üçüncü parti posting API'si (Ayrshare vb.) —
aylık ücret + içerik üçüncü taraftan geçiyor, kullanıcı bunu istemedi.

## Veri Modeli (taslak — builder netleştirecek)

Yeni Prisma modelleri (önerilen alan adları, builder gerekirse ayarlar):

```
SocialAccount {
  id, platform (FACEBOOK | INSTAGRAM), pageId, igUserId?,
  accessToken, tokenExpiresAt, pageName, connectedBy, isActive,
  createdAt, updatedAt
}

ImageGenConfig  // SiteSettings içinde yeni bir Json alan, ayrı tablo değil
  { provider: "gemini" | "openai" | "fal", apiKey, model }

SocialPost {
  id, status (DRAFT_PENDING_REVIEW | SCHEDULED | PUBLISHED | PARTIAL_FAILURE | FAILED | REJECTED),
  scheduledAt (UTC olarak saklanır, admin'e Europe/Berlin gösterilir),
  contentSourceType (AI_GENERATED | GALLERY),
  promptText?, sourceRefType? (COURSE|NEWS|ARTICLE|GALLERY|PROJECT),
  sourceRefId?,
  generatedCaption, imageUrl,
  reviewNote?, rejectedAt?,
  createdBy, createdAt, updatedAt
}

SocialPostTarget {  // her hedef platform/hesap için ayrı satır
  id, socialPostId, socialAccountId,
  status (PENDING | PUBLISHED | FAILED),
  publishedAt?, platformPostId?, errorMessage?
}

SocialPostRevision {  // opsiyonel, audit/geçmiş
  id, socialPostId, promptUsed, resultCaption, resultImageUrl,
  adminNote?, createdAt
}
```

## Admin UI (taslak)

`/admin/marketing` içine yeni alt sayfa/sekme: **Sosyal Medya**
- **Hesaplar**: Bağlı Facebook Page + Instagram hesabı listesi, "Hesap
  Bağla" (OAuth başlatma), token durumu/son yenileme tarihi.
- **Takvim**: Ay/hafta görünümü, her post durum rengiyle (taslak/
  onay bekliyor/zamanlandı/yayınlandı/başarısız).
- **Yeni Post**: platform seç → tarih/saat seç → içerik kaynağı seç (AI
  prompt alanı ya da Galeri picker) → "Taslak Oluştur".
- **Onay Kuyruğu**: `DRAFT_PENDING_REVIEW` listesi, görsel+metin önizleme,
  Onayla / Reddet+not butonları.

## Builder-Check Sonrası Ek Kararlar

Bağımsız bir builder-check sonrası netleşen noktalar:

- **Yetki**: "Pazarlama & Takip" alanına **edit** yetkisi olan her admin,
  hesap bağlayabilir ve post onaylayıp yayınlayabilir. Yeni, daha dar bir
  izin türü (örn. "sadece yayınlama") eklenmiyor — mevcut view/edit
  deseniyle tutarlı kalınıyor. *(Human partner kararı.)*
- **Kısmi platform hatası**: `SocialPostTarget` üzerinden her platform
  hedefi kendi sonucunu tutar. Hedeflenen platformların **hepsi**
  başarılı olmadan post `PUBLISHED` sayılmaz; biri başarısızsa post
  `PARTIAL_FAILURE` durumuna düşer. Cron **otomatik retry yapmaz** (aynı
  içeriğin iki kez yayınlanma riskini önlemek için) — admin ekranda elle
  "yeniden dene" butonuyla tetikler. *(Builder-call.)*
- **Saat dilimi**: `scheduledAt` admin'in girdiği saat **Europe/Berlin**
  kabul edilir, DB'de UTC olarak saklanır; uygulama container'ının
  `TZ=Europe/Berlin` ile çalıştığı doğrulanır (node-cron, container'ın
  sistem saatine göre tetiklenir). *(Builder-call.)*
- **Hesap referansı**: `SocialPost`, `SocialPostTarget` üzerinden zaten
  bağlı `SocialAccount`'a referans tutacağı için, ileride ikinci bir
  Facebook Page/Instagram hesabı bağlanırsa şema değişikliği gerekmez —
  ekstra maliyetsiz, baştan bu şekilde kuruluyor. *(Builder-call.)*
- **Reddedilen/değişen görseller**: Bir post reddedilip AI yeniden
  ürettiğinde veya içerik tamamen reddedildiğinde, `public/uploads`'taki
  eski AI-üretimi görsel senkron olarak silinir — guessable public
  URL'lerde onaylanmamış taslaklar süresiz kalmaz. *(Builder-call.)*

## Builder'a Bırakılanlar

- Meta Graph API OAuth akışının tam implementasyonu (Facebook Login for
  Business / embedded signup detayları, hangi `scope`'lar istenecek).
- Long-lived token yenileme cron'unun tam zamanlaması/hata yönetimi.
- node-cron job'ının çakışma/kilitleme mantığı — aynı post'un iki worker
  tarafından iki kez yayınlanmaması için `survey-public.ts`'teki
  `updateMany` + status-filtre pattern'i örnek alınabilir.
- fal.ai / OpenAI image API'lerinin tam request/response şeması.
- Instagram'a verilecek görsel için public URL üretim detayı (hangi
  dizin, `NEXT_PUBLIC_SITE_URL` ile birleşim).
- `SocialPost.platforms` için ayrı join tablo mu yoksa string[] mı —
  her platforma farklı yayın sonucu (platformPostId, hata) gerektiği için
  büyük olasılıkla ayrı tablo (`SocialPostTarget`) daha doğru; builder
  karar verip burada not düşsün.
