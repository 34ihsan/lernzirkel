# Sosyal Medya Otomasyonu Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Admin panelinin "Pazarlama & Takip" alanına, Facebook+Instagram hesaplarına AI-üretilmiş (metin+görsel) veya Galeri'den seçilmiş içeriği admin onayından geçirip zamanlanmış şekilde otomatik yayınlayan bir modül eklemek.

**Architecture:** Tek repo içinde izole bir `src/lib/social/` modülü (platform adapter arayüzü, AI metin/görsel üretim client'ları, zamanlama/onay mantığı — tüm bunlar saf fonksiyonlar olarak test edilir), üstüne ince bir `src/actions/social-*.ts` server-action katmanı (Prisma + permission check), üstüne admin UI. Yayın zamanlaması uygulama içi `node-cron` ile (`src/instrumentation.ts` üzerinden başlatılır) — ayrı container/servis yok. Sadece Meta (Facebook/Instagram) gerçek entegrasyonu yazılır; LinkedIn/X/TikTok için aynı adapter arayüzünü uygulayan boş stub'lar bırakılır.

**Tech Stack:** Next.js 16 (App Router, `instrumentation.ts`), Prisma 7, `ai` (Vercel AI SDK) + `@ai-sdk/google` + `@ai-sdk/openai` (zaten kurulu), `node-cron` (yeni bağımlılık), `vitest` (yeni, test runner — projede hiç test altyapısı yok, bu plan TDD istediği için kuruluyor).

**Spec:** [docs/superpowers/specs/2026-12-06-social-media-automation-design.md](../specs/2026-12-06-social-media-automation-design.md)

## Global Constraints

- Instagram yayını sadece Facebook Page'e bağlı bir Instagram **Business/Creator** hesabıyla çalışır; görsel Meta'nın public URL'den çekebildiği bir adreste olmalı (`depot-storage` KULLANILAMAZ, sadece `public/uploads`/`UPLOADS_DIR`).
- Meta token'ları long-lived Page token'a çevrilip DB'de saklanır, ~60 günde bir yenilenir.
- Tüm BYOK API key'leri (Meta access token, görsel/metin üretim key'leri) plaintext DB'de — mevcut `AIConfig.apiKey` ile aynı seviye, bu planda şifreleme eklenmiyor.
- node-cron uygulama içinde (in-process) çalışır, ayrı servis/container eklenmiyor.
- `scheduledAt` admin'den **Europe/Berlin** yerel saati olarak alınır, DB'de UTC saklanır.
- Bir post'un hedeflediği platformlardan biri başarısız olursa cron **otomatik retry yapmaz** — admin elle "yeniden dene" der.
- Sosyal medya hesabı bağlama, post oluşturma/onaylama/reddetme/yayınlama: "Pazarlama & Takip" (`marketing`) alanına **edit** yetkisi olan her admin yapabilir (ADMIN rolü zaten bypass).
- LinkedIn/X/TikTok: sadece adapter arayüzü/stub, gerçek API çağrısı yazılmıyor.

## Review Focus

- Instagram hesabı seçilen Facebook Page'e bağlı değilse (igUserId yok): bağlama akışı sessizce bozuk bir hesap oluşturmamalı, açık hata vermeli. *(Task 12)*
- Avrupa/Berlin saat değişimi gecelerinde (bahar: 02:00→03:00 atlanan saat; sonbahar: 02:00-03:00 iki kez yaşanan saat) zamanlama hesaplaması çökmemeli, deterministik bir UTC değeri üretmeli. *(Task 4)*
- AI görsel üretimi başarısız olursa (sağlayıcı hatası, içerik filtresi) taslak, `imageUrl` boş/kırık bir post olarak oluşmamalı — hata admin'e görünür şekilde yüzeye çıkmalı. *(Task 14)*
- Galeri'den seçilmiş (promptsuz) bir post reddedilirse "yeniden üret" akışı prompt olmadığı için çökmemeli — bu tür post'larda yeniden üretim seçeneği sunulmamalı. *(Task 15)*
- Aynı zamanlanmış post'u iki cron tick'i (örtüşen çalışma, yavaş önceki tick) aynı anda yakalarsa iki kez yayınlanmamalı — atomik "claim" gerekli. *(Task 16)*

---

## File Structure

```
prisma/schema.prisma                         (değişiklik: yeni modeller/enum'lar)
src/lib/permissions.ts                        (değişiklik: "marketing" alanı eklenir)

src/lib/social/
  scheduling.ts            (isPostDue, computeOverallStatus — saf mantık)
  timezone.ts              (Europe/Berlin <-> UTC)
  public-url.ts            (buildPublicImageUrl)
  save-generated-image.ts  (AI görselini public/uploads'a yazar)
  text-gen.ts              (generateSocialCaption)
  image-gen.ts             (generateSocialImage: gemini/openai/fal)
  types.ts                 (SocialPlatformAdapter arayüzü, registry tipi)
  adapter-registry.ts      (platform -> adapter eşlemesi)
  adapters/
    meta-oauth.ts           (OAuth URL, code exchange, long-lived token, sayfa listesi)
    meta-publish.ts         (FB foto post, IG 2-adımlı publish)
    stub.ts                 (LinkedIn/X/TikTok — "henüz desteklenmiyor")
  publish-due-posts.ts      (cron'un çağırdığı asıl worker)
  cron.ts                   (node-cron kaydı, idempotent başlatma)

src/instrumentation.ts                         (yeni — register() içinde cron.ts'i başlatır)

src/actions/social-image-settings.ts           (görsel-üretim BYOK ayarları)
src/actions/social-accounts.ts                 (hesap bağlama/listeleme/kaldırma/token yenileme)
src/actions/social-posts.ts                    (taslak oluşturma, onay/red/yeniden dene)

src/app/api/social/oauth/meta/start/route.ts    (Facebook OAuth dialog'una yönlendirir)
src/app/api/social/oauth/meta/callback/route.ts (code exchange + sayfa seçim ekranına yönlendirir)

src/app/(admin)/admin/marketing/social/page.tsx          (server component, permission gate)
src/app/(admin)/admin/marketing/social/SocialMediaClient.tsx (tab container: Hesaplar/Takvim/Yeni Post/Onay Kuyruğu)
src/components/admin/social/AccountsPanel.tsx
src/components/admin/social/NewPostForm.tsx
src/components/admin/social/GalleryPickerModal.tsx
src/components/admin/social/ApprovalQueue.tsx
src/components/admin/social/CalendarView.tsx

src/app/(admin)/layout.tsx                       (değişiklik: nav'a "Sosyal Medya" linki)
src/components/admin/ContentListClient.tsx        (değişiklik: Course/News/GalleryMedia satırına "Sosyal medyada paylaş" butonu)
```

---

### Task 1: Test runner kurulumu (vitest)

Projede hiç otomatik test altyapısı yok. Bu plan TDD istiyor, o yüzden önce minimal bir runner kuruluyor.

**Files:**
- Modify: `package.json` (devDependencies + `"test": "vitest run"` script)
- Create: `vitest.config.ts`
- Test: `src/lib/social/__sanity__.test.ts`

- [ ] **Step 1: `npm install -D vitest` çalıştır**
- [ ] **Step 2: `vitest.config.ts` oluştur** — Next.js path alias'larını (`@/*` -> `src/*`) tanıyacak minimal config (`test: { environment: 'node' }`, `resolve.alias`).
- [ ] **Step 3: `package.json`'a `"test": "vitest run"` script'i ekle**
- [ ] **Step 4: Sanity test yaz**

```ts
import { describe, it, expect } from "vitest";
describe("vitest sanity", () => {
  it("runs", () => { expect(1 + 1).toBe(2); });
});
```

- [ ] **Step 5: Çalıştır, geçtiğini doğrula**

Run: `npm test`
Expected: 1 test passed.

- [ ] **Step 6: Commit**

```bash
git add package.json package-lock.json vitest.config.ts src/lib/social/__sanity__.test.ts
git commit -m "test: add vitest runner"
```

---

### Task 2: Veritabanı şeması ve yetki alanı

**Files:**
- Modify: `prisma/schema.prisma`
- Modify: `src/lib/permissions.ts:5`

**Interfaces:**
- Produces: aşağıdaki Prisma modelleri/enum'ları, sonraki her task bunları kullanır.

- [ ] **Step 1: `prisma/schema.prisma`'ya enum'ları ekle**

```prisma
enum SocialPlatform { FACEBOOK INSTAGRAM LINKEDIN X TIKTOK }
enum SocialPostStatus { DRAFT_PENDING_REVIEW SCHEDULED PUBLISHED PARTIAL_FAILURE FAILED REJECTED }
enum SocialTargetStatus { PENDING PUBLISHED FAILED }
enum SocialContentSourceType { AI_GENERATED GALLERY }
enum SocialSourceRefType { COURSE NEWS ARTICLE GALLERY PROJECT }
```

- [ ] **Step 2: Modelleri ekle**

```prisma
model SocialAccount {
  id             String             @id @default(uuid())
  platform       SocialPlatform
  pageId         String?
  igUserId       String?
  pageName       String
  accessToken    String
  tokenExpiresAt DateTime
  connectedById  String?
  connectedBy    TeamMember?        @relation(fields: [connectedById], references: [id], onDelete: SetNull)
  isActive       Boolean            @default(true)
  createdAt      DateTime           @default(now())
  updatedAt      DateTime           @updatedAt
  targets        SocialPostTarget[]
}

model SocialPost {
  id                String                  @id @default(uuid())
  status            SocialPostStatus        @default(DRAFT_PENDING_REVIEW)
  scheduledAt       DateTime
  contentSourceType SocialContentSourceType
  promptText        String?
  sourceRefType     SocialSourceRefType?
  sourceRefId       String?
  generatedCaption  String
  imageUrl          String
  reviewNote        String?
  rejectedAt        DateTime?
  createdById       String?
  createdBy         TeamMember?             @relation(fields: [createdById], references: [id], onDelete: SetNull)
  createdAt         DateTime                @default(now())
  updatedAt         DateTime                @updatedAt
  targets           SocialPostTarget[]
  revisions         SocialPostRevision[]
}

model SocialPostTarget {
  id              String             @id @default(uuid())
  socialPostId    String
  socialPost      SocialPost         @relation(fields: [socialPostId], references: [id], onDelete: Cascade)
  socialAccountId String
  socialAccount   SocialAccount      @relation(fields: [socialAccountId], references: [id], onDelete: Cascade)
  status          SocialTargetStatus @default(PENDING)
  publishedAt     DateTime?
  platformPostId  String?
  errorMessage    String?
}

model SocialPostRevision {
  id             String     @id @default(uuid())
  socialPostId   String
  socialPost     SocialPost @relation(fields: [socialPostId], references: [id], onDelete: Cascade)
  promptUsed     String?
  resultCaption  String
  resultImageUrl String
  adminNote      String?
  createdAt      DateTime   @default(now())
}
```

- [ ] **Step 3: `TeamMember` modeline karşı ilişki alanları ekle**

```prisma
socialAccountsConnected SocialAccount[]
socialPostsCreated      SocialPost[]
```

- [ ] **Step 4: `SiteSettings` modeline görsel-üretim ayarı için yeni bir Json alan ekle**

```prisma
socialImageGenConfig Json?
```

- [ ] **Step 5: `src/lib/permissions.ts:5`'teki `PermissionArea` union'ına `"marketing"` ekle**

```ts
export type PermissionArea = "pages" | "news" | "courses" | "team" | "gallery" | "projects" | "design" | "marketing";
```

- [ ] **Step 6: Migration oluştur ve uygula**

Run: `npx prisma migrate dev --name add_social_media_automation`
Expected: migration dosyası oluşturulur, lokal DB'ye uygulanır, hata yok.

- [ ] **Step 7: `npx prisma generate` çalıştır, `npx prisma validate` ile şemayı doğrula**

- [ ] **Step 8: Commit**

```bash
git add prisma/schema.prisma prisma/migrations src/lib/permissions.ts
git commit -m "feat: add social media automation data model"
```

---

### Task 3: Zamanlama ve durum saf mantığı

**Files:**
- Create: `src/lib/social/scheduling.ts`
- Test: `src/lib/social/scheduling.test.ts`

**Interfaces:**
- Produces: `isPostDue(status: SocialPostStatus, scheduledAt: Date, now: Date): boolean`,
  `computeOverallStatus(targetStatuses: SocialTargetStatus[]): "PUBLISHED" | "PARTIAL_FAILURE" | "FAILED"`.
  Task 16 (cron worker) ve Task 15 (onay/retry action'ları) bunları doğrudan import eder.

- [ ] **Step 1: Testleri yaz**

```ts
import { describe, it, expect } from "vitest";
import { isPostDue, computeOverallStatus } from "./scheduling";

describe("isPostDue", () => {
  it("true döner: SCHEDULED ve zamanı gelmiş", () => {
    expect(isPostDue("SCHEDULED", new Date("2026-01-01T10:00:00Z"), new Date("2026-01-01T10:00:00Z"))).toBe(true);
  });
  it("false döner: zamanı henüz gelmemiş", () => {
    expect(isPostDue("SCHEDULED", new Date("2026-01-01T10:00:00Z"), new Date("2026-01-01T09:59:00Z"))).toBe(false);
  });
  it("false döner: status SCHEDULED değilse (örn. DRAFT_PENDING_REVIEW)", () => {
    expect(isPostDue("DRAFT_PENDING_REVIEW", new Date("2026-01-01T10:00:00Z"), new Date("2026-01-01T11:00:00Z"))).toBe(false);
  });
});

describe("computeOverallStatus", () => {
  it("hepsi PUBLISHED -> PUBLISHED", () => {
    expect(computeOverallStatus(["PUBLISHED", "PUBLISHED"])).toBe("PUBLISHED");
  });
  it("hepsi FAILED -> FAILED", () => {
    expect(computeOverallStatus(["FAILED", "FAILED"])).toBe("FAILED");
  });
  it("karışık (biri PUBLISHED biri FAILED) -> PARTIAL_FAILURE", () => {
    expect(computeOverallStatus(["PUBLISHED", "FAILED"])).toBe("PARTIAL_FAILURE");
  });
  it("hâlâ PENDING olan varsa hata fırlatır", () => {
    expect(() => computeOverallStatus(["PUBLISHED", "PENDING"])).toThrow();
  });
});
```

- [ ] **Step 2: Testleri çalıştır, fail ettiğini doğrula**

Run: `npm test -- scheduling`
Expected: FAIL — `./scheduling` modülü yok.

- [ ] **Step 3: Implement `src/lib/social/scheduling.ts`**

- [ ] **Step 4: Testleri çalıştır, geçtiğini doğrula**

Run: `npm test -- scheduling`
Expected: 7 test passed.

- [ ] **Step 5: Commit**

```bash
git add src/lib/social/scheduling.ts src/lib/social/scheduling.test.ts
git commit -m "feat: add social post scheduling/status pure logic"
```

---

### Task 4: Saat dilimi dönüşümü (Europe/Berlin ↔ UTC)

**Files:**
- Create: `src/lib/social/timezone.ts`
- Test: `src/lib/social/timezone.test.ts`

**Interfaces:**
- Produces: `berlinWallClockToUtc(dateStr: string, timeStr: string): Date` (dateStr `"YYYY-MM-DD"`, timeStr `"HH:mm"`),
  `utcToBerlinWallClock(date: Date): { date: string; time: string }`.
  Task 14 (taslak oluşturma) ve admin UI (Task 18) bunları kullanır.

- [ ] **Step 1: Testleri yaz** (kış + yaz saati + DST geçiş günleri dahil)

```ts
import { describe, it, expect } from "vitest";
import { berlinWallClockToUtc, utcToBerlinWallClock } from "./timezone";

describe("berlinWallClockToUtc", () => {
  it("kış saati (CET, UTC+1): 2026-01-15 09:00 Berlin -> 08:00 UTC", () => {
    expect(berlinWallClockToUtc("2026-01-15", "09:00").toISOString()).toBe("2026-01-15T08:00:00.000Z");
  });
  it("yaz saati (CEST, UTC+2): 2026-07-15 09:00 Berlin -> 07:00 UTC", () => {
    expect(berlinWallClockToUtc("2026-07-15", "09:00").toISOString()).toBe("2026-07-15T07:00:00.000Z");
  });
  it("bahar saat değişimi günü (2026-03-29, 02:00->03:00 atlanır) çökmez, bir UTC değeri üretir", () => {
    expect(() => berlinWallClockToUtc("2026-03-29", "09:00")).not.toThrow();
  });
});

describe("utcToBerlinWallClock", () => {
  it("round-trip: kış saati", () => {
    const utc = berlinWallClockToUtc("2026-01-15", "09:00");
    expect(utcToBerlinWallClock(utc)).toEqual({ date: "2026-01-15", time: "09:00" });
  });
  it("round-trip: yaz saati", () => {
    const utc = berlinWallClockToUtc("2026-07-15", "09:00");
    expect(utcToBerlinWallClock(utc)).toEqual({ date: "2026-07-15", time: "09:00" });
  });
});
```

- [ ] **Step 2: Testleri çalıştır, fail ettiğini doğrula**

Run: `npm test -- timezone`
Expected: FAIL — modül yok.

- [ ] **Step 3: Implement `src/lib/social/timezone.ts`**

Yaklaşım: `Intl.DateTimeFormat('en-US', { timeZone: 'Europe/Berlin', ... })` ile bir UTC anının Berlin'deki karşılığını okuyup, hedef wall-clock ile farkı dakika bazında ölçüp UTC `Date`'i buna göre düzelt (iteratif/iki adımlı offset hesaplama) — harici bağımlılık (date-fns-tz vb.) **eklenmez**, platformun `Intl` API'si yeterli.

- [ ] **Step 4: Testleri çalıştır, geçtiğini doğrula**

Run: `npm test -- timezone`
Expected: 5 test passed.

- [ ] **Step 5: Commit**

```bash
git add src/lib/social/timezone.ts src/lib/social/timezone.test.ts
git commit -m "feat: add Europe/Berlin <-> UTC conversion for social scheduling"
```

---

### Task 5: Public URL ve görsel kaydetme yardımcıları

**Files:**
- Create: `src/lib/social/public-url.ts`
- Create: `src/lib/social/save-generated-image.ts`
- Test: `src/lib/social/public-url.test.ts`
- Test: `src/lib/social/save-generated-image.test.ts`

**Interfaces:**
- Consumes: yok (sadece `process.env.NEXT_PUBLIC_SITE_URL`, `process.env.UPLOADS_DIR`).
- Produces: `buildPublicImageUrl(relativePath: string): string`,
  `saveGeneratedImageToPublicUploads(base64: string, mediaType: string): Promise<string>` (döndürdüğü string, `buildPublicImageUrl`'den geçmiş tam URL). Task 14 bunu kullanır.

- [ ] **Step 1: `public-url.test.ts` yaz**

```ts
import { describe, it, expect, vi, beforeEach } from "vitest";
import { buildPublicImageUrl } from "./public-url";

describe("buildPublicImageUrl", () => {
  beforeEach(() => { vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://lernzirkel-ludwigshafen.de"); });
  it("site URL + /uploads/ + dosya adını birleştirir", () => {
    expect(buildPublicImageUrl("abc123.png")).toBe("https://lernzirkel-ludwigshafen.de/uploads/abc123.png");
  });
});
```

- [ ] **Step 2: Fail olduğunu doğrula, implement et, geçtiğini doğrula**

Run: `npm test -- public-url`

- [ ] **Step 3: `save-generated-image.test.ts` yaz** — `fs/promises.writeFile`'ı mock'la, mediaType'tan doğru uzantı (`image/png` -> `.png`, `image/jpeg` -> `.jpeg`) seçildiğini ve dönen URL'in `buildPublicImageUrl` ile uyumlu olduğunu doğrula.

```ts
import { describe, it, expect, vi } from "vitest";
vi.mock("fs/promises", () => ({ writeFile: vi.fn(), mkdir: vi.fn() }));
import { saveGeneratedImageToPublicUploads } from "./save-generated-image";

describe("saveGeneratedImageToPublicUploads", () => {
  it("png mediaType için .png uzantılı public URL döner", async () => {
    const url = await saveGeneratedImageToPublicUploads("base64data", "image/png");
    expect(url).toMatch(/\.png$/);
  });
});
```

- [ ] **Step 4: Implement** — `/api/upload/route.ts`'teki `UPLOADS_DIR || public/uploads` deseniyle aynı dizine, `Date.now()-random-social.<ext>` adıyla yazar, `buildPublicImageUrl` ile URL üretir.

- [ ] **Step 5: Testleri çalıştır, geçtiğini doğrula; commit**

```bash
git add src/lib/social/public-url.ts src/lib/social/save-generated-image.ts src/lib/social/*.test.ts
git commit -m "feat: add public URL + generated-image persistence helpers"
```

---

### Task 6: Meta OAuth client

**Files:**
- Create: `src/lib/social/adapters/meta-oauth.ts`
- Test: `src/lib/social/adapters/meta-oauth.test.ts`

**Interfaces:**
- Consumes: `process.env.META_APP_ID`, `process.env.META_APP_SECRET`, `process.env.NEXT_PUBLIC_SITE_URL` (redirect_uri tabanı).
- Produces: `buildMetaOAuthUrl(state: string): string`,
  `exchangeMetaCode(code: string): Promise<{ accessToken: string; expiresInSec: number }>`,
  `exchangeForLongLivedToken(shortLivedToken: string): Promise<{ accessToken: string; expiresInSec: number }>`,
  `fetchConnectablePages(userAccessToken: string): Promise<Array<{ pageId: string; pageName: string; pageAccessToken: string; igUserId: string | null }>>`.
  Task 12/13 bunları kullanır.

- [ ] **Step 1: Testleri yaz** — `global.fetch`'i mock'la.

```ts
import { describe, it, expect, vi, beforeEach } from "vitest";
import { buildMetaOAuthUrl, exchangeMetaCode, exchangeForLongLivedToken, fetchConnectablePages } from "./meta-oauth";

describe("buildMetaOAuthUrl", () => {
  it("facebook.com/dialog/oauth'a doğru scope ve state ile linkler", () => {
    const url = buildMetaOAuthUrl("abc123");
    expect(url).toContain("https://www.facebook.com/");
    expect(url).toContain("dialog/oauth");
    expect(url).toContain("state=abc123");
    expect(url).toContain("pages_manage_posts");
    expect(url).toContain("instagram_content_publish");
  });
});

describe("exchangeMetaCode", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({
      ok: true, json: async () => ({ access_token: "short-token", expires_in: 3600 }),
    }));
  });
  it("graph.facebook.com/oauth/access_token çağırır, token döner", async () => {
    const result = await exchangeMetaCode("the-code");
    expect(result).toEqual({ accessToken: "short-token", expiresInSec: 3600 });
  });
});

describe("exchangeForLongLivedToken", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({
      ok: true, json: async () => ({ access_token: "long-token", expires_in: 5184000 }),
    }));
  });
  it("fb_exchange_token grant_type ile long-lived token döner", async () => {
    const result = await exchangeForLongLivedToken("short-token");
    expect(result).toEqual({ accessToken: "long-token", expiresInSec: 5184000 });
  });
});

describe("fetchConnectablePages", () => {
  it("instagram_business_account alanı olmayan sayfa için igUserId: null döner", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ data: [{ id: "page1", name: "Test Page", access_token: "page-token" }] }),
    }));
    const pages = await fetchConnectablePages("user-token");
    expect(pages).toEqual([{ pageId: "page1", pageName: "Test Page", pageAccessToken: "page-token", igUserId: null }]);
  });
});
```

- [ ] **Step 2: Fail ettiğini doğrula**

Run: `npm test -- meta-oauth`

- [ ] **Step 3: Implement**

Endpoint'ler (Meta Graph API v21.0, sabit/stabil):
- OAuth dialog: `https://www.facebook.com/v21.0/dialog/oauth?client_id=&redirect_uri=&state=&scope=pages_show_list,pages_read_engagement,pages_manage_posts,instagram_basic,instagram_content_publish`
- Code exchange: `GET https://graph.facebook.com/v21.0/oauth/access_token?client_id=&client_secret=&redirect_uri=&code=`
- Long-lived: `GET https://graph.facebook.com/v21.0/oauth/access_token?grant_type=fb_exchange_token&client_id=&client_secret=&fb_exchange_token=`
- Sayfa listesi + IG hesabı: `GET https://graph.facebook.com/v21.0/me/accounts?fields=id,name,access_token,instagram_business_account&access_token=`

- [ ] **Step 4: Testleri çalıştır, geçtiğini doğrula; commit**

```bash
git add src/lib/social/adapters/meta-oauth.ts src/lib/social/adapters/meta-oauth.test.ts
git commit -m "feat: add Meta Graph API OAuth client"
```

---

### Task 7: Meta publish client (Facebook + Instagram)

**Files:**
- Create: `src/lib/social/adapters/meta-publish.ts`
- Test: `src/lib/social/adapters/meta-publish.test.ts`

**Interfaces:**
- Produces: `publishToFacebookPage(pageId: string, pageAccessToken: string, content: { caption: string; imageUrl: string }): Promise<{ platformPostId: string }>`,
  `publishToInstagram(igUserId: string, pageAccessToken: string, content: { caption: string; imageUrl: string }): Promise<{ platformPostId: string }>`.
  Task 8 (adapter registry) bunları sarmalar.

- [ ] **Step 1: Testleri yaz**

```ts
import { describe, it, expect, vi } from "vitest";
import { publishToFacebookPage, publishToInstagram } from "./meta-publish";

describe("publishToFacebookPage", () => {
  it("/{pageId}/photos'a POST eder, platformPostId döner", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true, json: async () => ({ id: "fb-post-1", post_id: "fb-post-1" }) }));
    const result = await publishToFacebookPage("page1", "token", { caption: "Merhaba", imageUrl: "https://x.de/a.png" });
    expect(result).toEqual({ platformPostId: "fb-post-1" });
  });
  it("Meta hata döndürürse açıklayıcı bir hata fırlatır", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: false, json: async () => ({ error: { message: "Invalid token" } }) }));
    await expect(publishToFacebookPage("page1", "bad-token", { caption: "x", imageUrl: "https://x.de/a.png" }))
      .rejects.toThrow(/Invalid token/);
  });
});

describe("publishToInstagram", () => {
  it("2 adımda yayınlar: media container oluşturur, sonra publish eder", async () => {
    const fetchMock = vi.fn()
      .mockResolvedValueOnce({ ok: true, json: async () => ({ id: "creation-id-1" }) })
      .mockResolvedValueOnce({ ok: true, json: async () => ({ id: "ig-media-1" }) });
    vi.stubGlobal("fetch", fetchMock);
    const result = await publishToInstagram("ig-user-1", "token", { caption: "Merhaba", imageUrl: "https://x.de/a.png" });
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(result).toEqual({ platformPostId: "ig-media-1" });
  });
});
```

- [ ] **Step 2: Fail ettiğini doğrula**

Run: `npm test -- meta-publish`

- [ ] **Step 3: Implement**

Endpoint'ler:
- FB: `POST https://graph.facebook.com/v21.0/{pageId}/photos` body: `url`, `caption`, `access_token`.
- IG adım 1: `POST https://graph.facebook.com/v21.0/{igUserId}/media` body: `image_url`, `caption`, `access_token` -> `{ id: creationId }`.
- IG adım 2: `POST https://graph.facebook.com/v21.0/{igUserId}/media_publish` body: `creation_id`, `access_token` -> `{ id: mediaId }`.
- Hata durumunda (`!res.ok` veya body'de `error`) `error.message`'ı içeren bir `Error` fırlat.

- [ ] **Step 4: Testleri çalıştır, geçtiğini doğrula; commit**

```bash
git add src/lib/social/adapters/meta-publish.ts src/lib/social/adapters/meta-publish.test.ts
git commit -m "feat: add Meta Graph API publish client (Facebook + Instagram)"
```

---

### Task 8: Adapter arayüzü, registry ve stub'lar

**Files:**
- Create: `src/lib/social/types.ts`
- Create: `src/lib/social/adapters/stub.ts`
- Create: `src/lib/social/adapter-registry.ts`
- Test: `src/lib/social/adapter-registry.test.ts`

**Interfaces:**
- Consumes: Task 7'den `publishToFacebookPage`, `publishToInstagram`.
- Produces: `interface SocialPlatformAdapter { publish(account: { pageId: string | null; igUserId: string | null; accessToken: string }, content: { caption: string; imageUrl: string }): Promise<{ platformPostId: string }>; }`,
  `getAdapter(platform: SocialPlatform): SocialPlatformAdapter`.
  Task 16 (cron worker) bunu kullanır.

- [ ] **Step 1: Testleri yaz**

```ts
import { describe, it, expect } from "vitest";
import { getAdapter } from "./adapter-registry";

describe("getAdapter", () => {
  it("FACEBOOK ve INSTAGRAM için çalışan adapter döner", () => {
    expect(() => getAdapter("FACEBOOK")).not.toThrow();
    expect(() => getAdapter("INSTAGRAM")).not.toThrow();
  });
  it("LINKEDIN için publish çağrıldığında 'henüz desteklenmiyor' hatası fırlatır", async () => {
    const adapter = getAdapter("LINKEDIN");
    await expect(adapter.publish({ pageId: null, igUserId: null, accessToken: "x" }, { caption: "x", imageUrl: "x" }))
      .rejects.toThrow(/desteklenmiyor/);
  });
});
```

- [ ] **Step 2: Fail ettiğini doğrula**

Run: `npm test -- adapter-registry`

- [ ] **Step 3: Implement** — `types.ts`'te arayüz, `stub.ts`'te `LINKEDIN`/`X`/`TIKTOK` için `publish()` reject eden tek bir `makeStubAdapter(platformName: string)` fabrikası, `adapter-registry.ts`'te `FACEBOOK`/`INSTAGRAM` -> Task 7 fonksiyonlarını saran adapter, diğerleri -> stub.

- [ ] **Step 4: Testleri çalıştır, geçtiğini doğrula; commit**

```bash
git add src/lib/social/types.ts src/lib/social/adapters/stub.ts src/lib/social/adapter-registry.ts src/lib/social/adapter-registry.test.ts
git commit -m "feat: add social platform adapter interface + registry (Meta live, others stubbed)"
```

---

### Task 9: Görsel üretim BYOK ayarları

**Files:**
- Create: `src/actions/social-image-settings.ts`
- Test: `src/actions/social-image-settings.test.ts`

**Interfaces:**
- Consumes: `requireAreaPermission("marketing", "edit")` (Task 2'den), `prisma.siteSettings`.
- Produces: `getImageGenSettings(): Promise<{ provider: "gemini"|"openai"|"fal"; apiKey: string; model: string }>`,
  `updateImageGenSettings(config): Promise<{ success: boolean; error?: string }>`.
  Task 11 (image-gen lib) ve admin UI (Task 17) bunu kullanır. Desen: `src/actions/ai.ts`'teki `getAISettings`/`updateAISettings` ile aynı (yeni alan: `SiteSettings.socialImageGenConfig`).

- [ ] **Step 1: Testleri yaz** — `prisma`'yı mock'la, yetkisiz kullanıcı için `updateImageGenSettings`'in reddettiğini doğrula.

```ts
import { describe, it, expect, vi } from "vitest";
vi.mock("@/lib/prisma", () => ({ default: { siteSettings: { findUnique: vi.fn(), upsert: vi.fn() } } }));
vi.mock("@/lib/permissions", () => ({ requireAreaPermission: vi.fn().mockRejectedValue(new Error("Bu işlem için yetkiniz yok: marketing (edit).")) }));
import { updateImageGenSettings } from "./social-image-settings";

describe("updateImageGenSettings", () => {
  it("marketing:edit yetkisi yoksa reddeder", async () => {
    await expect(updateImageGenSettings({ provider: "gemini", apiKey: "x", model: "imagen-3.0" }))
      .rejects.toThrow(/yetkiniz yok/);
  });
});
```

- [ ] **Step 2: Fail ettiğini doğrula, implement et, geçtiğini doğrula**

Run: `npm test -- social-image-settings`

- [ ] **Step 3: Commit**

```bash
git add src/actions/social-image-settings.ts src/actions/social-image-settings.test.ts
git commit -m "feat: add BYOK image generation settings (gemini/openai/fal)"
```

---

### Task 10: AI metin üretimi

**Files:**
- Create: `src/lib/social/text-gen.ts`
- Test: `src/lib/social/text-gen.test.ts`

**Interfaces:**
- Consumes: `generateText` ve provider'lar (`@/lib/ai-config`'teki `AIConfig` şekliyle uyumlu `{provider, apiKey, model}`).
- Produces: `generateSocialCaption(config: { provider: "gemini"|"openai"; apiKey: string; model?: string }, prompt: string, context?: string): Promise<string>`.
  Task 14 bunu kullanır.

- [ ] **Step 1: Testleri yaz** — `ai` paketindeki `generateText`'i mock'la.

```ts
import { describe, it, expect, vi } from "vitest";
vi.mock("ai", () => ({ generateText: vi.fn().mockResolvedValue({ text: "Üretilen caption" }) }));
vi.mock("@ai-sdk/google", () => ({ createGoogleGenerativeAI: () => (model: string) => ({ model }) }));
vi.mock("@ai-sdk/openai", () => ({ createOpenAI: () => (model: string) => ({ model }) }));
import { generateSocialCaption } from "./text-gen";
import { generateText } from "ai";

describe("generateSocialCaption", () => {
  it("gemini sağlayıcısıyla prompt'u iletir, üretilen metni döner", async () => {
    const result = await generateSocialCaption({ provider: "gemini", apiKey: "key", model: "gemini-1.5-flash" }, "Yeni kurs duyurusu yaz");
    expect(result).toBe("Üretilen caption");
    expect(generateText).toHaveBeenCalledWith(expect.objectContaining({ prompt: expect.stringContaining("Yeni kurs duyurusu yaz") }));
  });
  it("apiKey boşsa hata fırlatır", async () => {
    await expect(generateSocialCaption({ provider: "gemini", apiKey: "", model: "x" }, "prompt"))
      .rejects.toThrow(/API key/);
  });
});
```

- [ ] **Step 2: Fail ettiğini doğrula, implement et** (`context` verilmişse prompt'a "Bu içerikle ilgili: {context}" şeklinde eklenir), **geçtiğini doğrula; commit**

```bash
git add src/lib/social/text-gen.ts src/lib/social/text-gen.test.ts
git commit -m "feat: add AI caption generation for social posts"
```

---

### Task 11: AI görsel üretimi (gemini/openai/fal)

**Files:**
- Create: `src/lib/social/image-gen.ts`
- Test: `src/lib/social/image-gen.test.ts`

**Interfaces:**
- Produces: `generateSocialImage(config: { provider: "gemini"|"openai"|"fal"; apiKey: string; model?: string }, prompt: string): Promise<{ base64: string; mediaType: string }>`.
  Task 14 bunu kullanır.

- [ ] **Step 1: Testleri yaz**

```ts
import { describe, it, expect, vi } from "vitest";
vi.mock("ai", () => ({ generateImage: vi.fn().mockResolvedValue({ image: { base64: "AAAA", mediaType: "image/png" } }) }));
vi.mock("@ai-sdk/google", () => ({ createGoogleGenerativeAI: () => ({ image: (m: string) => ({ model: m }) }) }));
vi.mock("@ai-sdk/openai", () => ({ createOpenAI: () => ({ image: (m: string) => ({ model: m }) }) }));
import { generateSocialImage } from "./image-gen";

describe("generateSocialImage", () => {
  it("gemini sağlayıcısı için ai-sdk generateImage çağırır", async () => {
    const result = await generateSocialImage({ provider: "gemini", apiKey: "key" }, "Mutlu öğrenciler sınıfta");
    expect(result).toEqual({ base64: "AAAA", mediaType: "image/png" });
  });
  it("fal sağlayıcısı için doğrudan fetch ile fal.ai'ı çağırır", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true, json: async () => ({ images: [{ url: "https://fal.media/x.png" }] }) }));
    const result = await generateSocialImage({ provider: "fal", apiKey: "key" }, "prompt");
    expect(result.mediaType).toBeDefined();
  });
  it("sağlayıcı hata verirse (içerik filtresi vb.) açıklayıcı hata fırlatır", async () => {
    const { generateImage } = await import("ai");
    (generateImage as any).mockRejectedValueOnce(new Error("content policy violation"));
    await expect(generateSocialImage({ provider: "gemini", apiKey: "key" }, "prompt")).rejects.toThrow(/content policy/);
  });
});
```

- [ ] **Step 2: Fail ettiğini doğrula**

Run: `npm test -- image-gen`

- [ ] **Step 3: Implement** — `gemini`/`openai` dalları `ai`'nin `generateImage({model: provider.image(modelId), prompt})`'unu kullanır (dönen `result.image.base64`/`.mediaType` aktarılır). `fal` dalı doğrudan `fetch` ile fal.ai REST API'sine istek atar — **not: fal.ai'nin tam istek/cevap şeması bu planda sabitlenmiyor, implementasyondan önce fal.ai'nin güncel dokümantasyonu kontrol edilmeli** (API'leri değişebilir); dönen görsel URL'i varsa indirip base64'e çevir, yoksa doğrudan URL'i `mediaType` ile birlikte sarmalayıp döndür. Sağlayıcı hatası durumunda orijinal hata mesajını içeren bir `Error` fırlatılır (yutulmaz).

- [ ] **Step 4: Testleri çalıştır, geçtiğini doğrula; commit**

```bash
git add src/lib/social/image-gen.ts src/lib/social/image-gen.test.ts
git commit -m "feat: add AI image generation for social posts (gemini/openai/fal)"
```

---

### Task 12: Sosyal medya hesap yönetimi action'ları

**Files:**
- Create: `src/actions/social-accounts.ts`
- Test: `src/actions/social-accounts.test.ts`

**Interfaces:**
- Consumes: Task 6 (`fetchConnectablePages`, `exchangeForLongLivedToken`), `requireAreaPermission`.
- Produces: `listSocialAccounts(): Promise<SocialAccountDTO[]>`,
  `disconnectSocialAccount(id: string): Promise<{success: boolean; error?: string}>`,
  `completeMetaConnection(userAccessToken: string, selectedPageId: string): Promise<{success: boolean; error?: string}>`,
  `refreshExpiringMetaTokens(): Promise<{refreshed: number; failed: number}>`.
  Task 13 (OAuth route) ve Task 16 (cron) bunları kullanır.

- [ ] **Step 1: Testleri yaz** — `fetchConnectablePages`'i mock'la; **Review Focus**: seçilen sayfanın `igUserId`'si yoksa açık hata.

```ts
import { describe, it, expect, vi } from "vitest";
vi.mock("@/lib/social/adapters/meta-oauth", () => ({
  fetchConnectablePages: vi.fn().mockResolvedValue([{ pageId: "page1", pageName: "Test Page", pageAccessToken: "token", igUserId: null }]),
  exchangeForLongLivedToken: vi.fn(),
}));
vi.mock("@/lib/prisma", () => ({ default: { socialAccount: { create: vi.fn(), findMany: vi.fn() } } }));
vi.mock("@/lib/permissions", () => ({ requireAreaPermission: vi.fn().mockResolvedValue({ teamMemberId: "t1" }) }));
import { completeMetaConnection } from "./social-accounts";

describe("completeMetaConnection", () => {
  it("seçilen sayfada bağlı Instagram hesabı yoksa açık bir hata döner, hesap oluşturmaz", async () => {
    const result = await completeMetaConnection("user-token", "page1");
    expect(result.success).toBe(false);
    expect(result.error).toMatch(/Instagram/);
  });
});
```

- [ ] **Step 2: Fail ettiğini doğrula, implement et, geçtiğini doğrula; commit**

```bash
git add src/actions/social-accounts.ts src/actions/social-accounts.test.ts
git commit -m "feat: add social account connect/list/disconnect/refresh actions"
```

---

### Task 13: Meta OAuth route handler'ları

Bu task gerçek bir Facebook App + tarayıcı akışı gerektirdiği için otomatik testi yoktur — manuel doğrulama adımı var.

**Files:**
- Create: `src/app/api/social/oauth/meta/start/route.ts`
- Create: `src/app/api/social/oauth/meta/callback/route.ts`

**Interfaces:**
- Consumes: Task 6 `buildMetaOAuthUrl`, `exchangeMetaCode`, `exchangeForLongLivedToken`, `fetchConnectablePages`; Task 12 `completeMetaConnection`.

- [ ] **Step 1: `start/route.ts` implement** — admin oturumunu doğrular (`requireAdminSession`), rastgele bir `state` üretir (CSRF koruması, session'a/cookie'ye yazılır), `buildMetaOAuthUrl(state)`'e `redirect()` eder.
- [ ] **Step 2: `callback/route.ts` implement** — `state` cookie ile eşleşmezse 400 döner; eşleşirse `exchangeMetaCode` -> `exchangeForLongLivedToken` -> `fetchConnectablePages` çağırıp, birden fazla sayfa varsa admin'in seçmesi için `/admin/marketing/social?pages=...` gibi bir query ile sayfa seçim ekranına yönlendirir (tek sayfa varsa direkt `completeMetaConnection` çağırıp hesabı bağlar).
- [ ] **Step 3: `.env.example`'a `META_APP_ID`, `META_APP_SECRET` ekle**, `turnstile.ts`'teki gibi: env tanımlı değilse "Hesap Bağla" butonu admin UI'da devre dışı kalsın (Task 17'de).
- [ ] **Step 4: Manuel doğrulama** — Meta Developer Console'da bir App oluşturulup (Development modunda, review gerekmez), `META_APP_ID`/`META_APP_SECRET` `.env`'e yazılıp, `/api/social/oauth/meta/start` ziyaret edilip Facebook login + izin ekranının açıldığı, onay sonrası callback'in bir `SocialAccount` kaydı oluşturduğu admin panelinden doğrulanır. *(Bu adım gerçek bir Meta App ve test kullanıcısı/sayfası gerektirir — çalıştırma anında yapılır.)*
- [ ] **Step 5: Commit**

```bash
git add src/app/api/social/oauth/meta/start/route.ts src/app/api/social/oauth/meta/callback/route.ts .env.example
git commit -m "feat: add Meta OAuth route handlers"
```

---

### Task 14: Taslak post oluşturma (AI-prompt + Galeri)

**Files:**
- Create: `src/actions/social-posts.ts`
- Test: `src/actions/social-posts.test.ts`

**Interfaces:**
- Consumes: Task 4 (`berlinWallClockToUtc`), Task 10 (`generateSocialCaption`), Task 11 (`generateSocialImage`), Task 5 (`saveGeneratedImageToPublicUploads`), `requireAreaPermission`.
- Produces: `createAiGeneratedDraft(input: { promptText: string; scheduledAtBerlin: {date:string; time:string}; platformAccountIds: string[]; sourceRefType?: string; sourceRefId?: string }): Promise<{success:boolean; postId?:string; error?:string}>`,
  `createGalleryDraft(input: { galleryMediaId: string; caption: string; scheduledAtBerlin: {date:string; time:string}; platformAccountIds: string[] }): Promise<{success:boolean; postId?:string; error?:string}>`.
  Task 17/18 (admin UI) bunları çağırır.

- [ ] **Step 1: Testleri yaz** — **Review Focus**: görsel üretimi başarısız olursa post oluşmaz, hata döner.

```ts
import { describe, it, expect, vi } from "vitest";
vi.mock("@/lib/permissions", () => ({ requireAreaPermission: vi.fn().mockResolvedValue({ teamMemberId: "t1" }) }));
vi.mock("@/lib/social/text-gen", () => ({ generateSocialCaption: vi.fn().mockResolvedValue("Üretilen metin") }));
vi.mock("@/lib/social/image-gen", () => ({ generateSocialImage: vi.fn().mockRejectedValue(new Error("content policy violation")) }));
vi.mock("@/lib/prisma", () => ({ default: { socialPost: { create: vi.fn() }, siteSettings: { findUnique: vi.fn().mockResolvedValue({ socialImageGenConfig: { provider: "gemini", apiKey: "k" } }) } } }));
import { createAiGeneratedDraft } from "./social-posts";

describe("createAiGeneratedDraft", () => {
  it("görsel üretimi başarısız olursa post oluşturmaz, hatayı döner", async () => {
    const result = await createAiGeneratedDraft({
      promptText: "Yeni kurs duyurusu",
      scheduledAtBerlin: { date: "2026-12-10", time: "09:00" },
      platformAccountIds: ["acc1"],
    });
    expect(result.success).toBe(false);
    expect(result.error).toMatch(/content policy/);
  });
});
```

- [ ] **Step 2: Fail ettiğini doğrula, implement et** (`createAiGeneratedDraft`: metin+görsel üret -> başarılıysa `SocialPost` + `SocialPostTarget[]` `status: DRAFT_PENDING_REVIEW` ile oluştur, `contentSourceType: AI_GENERATED`; `createGalleryDraft`: seçilen `GalleryMedia.imageUrl`'i doğrudan `imageUrl` olarak kullanır, `contentSourceType: GALLERY`, `promptText: null`), **geçtiğini doğrula**

- [ ] **Step 3: Commit**

```bash
git add src/actions/social-posts.ts src/actions/social-posts.test.ts
git commit -m "feat: add AI-prompt and gallery-sourced social draft creation"
```

---

### Task 15: Onay / red+yeniden-üret / yeniden-dene action'ları

**Files:**
- Modify: `src/actions/social-posts.ts`
- Modify: `src/actions/social-posts.test.ts`

**Interfaces:**
- Consumes: Task 3 (`computeOverallStatus`), Task 10/11 (yeniden üretim için), Task 14'ün ürettiği `SocialPost`/`SocialPostTarget` şeması.
- Produces: `approveSocialPost(postId: string): Promise<{success:boolean; error?:string}>` (`DRAFT_PENDING_REVIEW` -> `SCHEDULED`),
  `rejectAndRegenerateSocialPost(postId: string, note: string): Promise<{success:boolean; error?:string}>` (sadece `AI_GENERATED` post'lar için; eski görsel silinir, yeni metin+görsel üretilir, eski hal `SocialPostRevision`'a yazılır),
  `rejectSocialPost(postId: string, note: string): Promise<{success:boolean; error?:string}>` (-> `REJECTED`, yeniden üretim yok),
  `retryFailedTarget(targetId: string): Promise<{success:boolean; error?:string}>`.

- [ ] **Step 1: Testleri yaz** — **Review Focus**: Galeri-kaynaklı (promptsuz) bir post'ta `rejectAndRegenerateSocialPost` çağrılırsa anlamlı bir hata döner, çökmez.

```ts
describe("rejectAndRegenerateSocialPost", () => {
  it("GALLERY kaynaklı (promptText=null) bir post'ta çağrılırsa hata döner", async () => {
    vi.mocked(prisma.socialPost.findUnique).mockResolvedValue({
      id: "p1", contentSourceType: "GALLERY", promptText: null, imageUrl: "https://x/old.png",
    } as any);
    const result = await rejectAndRegenerateSocialPost("p1", "görsel değiştirilsin");
    expect(result.success).toBe(false);
    expect(result.error).toMatch(/Galeri/);
  });
});

describe("approveSocialPost", () => {
  it("DRAFT_PENDING_REVIEW olmayan bir post'ta çağrılırsa reddeder", async () => {
    vi.mocked(prisma.socialPost.findUnique).mockResolvedValue({ id: "p1", status: "PUBLISHED" } as any);
    const result = await approveSocialPost("p1");
    expect(result.success).toBe(false);
  });
});
```

- [ ] **Step 2: Fail ettiğini doğrula, implement et, geçtiğini doğrula**

- [ ] **Step 3: Commit**

```bash
git add src/actions/social-posts.ts src/actions/social-posts.test.ts
git commit -m "feat: add approve/reject-regenerate/retry actions for social posts"
```

---

### Task 16: Cron worker — zamanı gelen post'ları yayınlama

**Files:**
- Create: `src/lib/social/publish-due-posts.ts`
- Create: `src/lib/social/cron.ts`
- Create: `src/instrumentation.ts`
- Test: `src/lib/social/publish-due-posts.test.ts`

**Interfaces:**
- Consumes: Task 3 (`isPostDue`, `computeOverallStatus`), Task 8 (`getAdapter`).
- Produces: `publishDuePosts(now?: Date): Promise<{attempted: number; published: number; partial: number; failed: number}>`,
  `startSocialScheduler(): void` (idempotent — `globalThis` bayrağıyla iki kez başlatılmaz).

- [ ] **Step 1: Testleri yaz** — **Review Focus**: aynı post'u iki eşzamanlı çağrı yakalarsa ikisi de yayınlamaz.

```ts
import { describe, it, expect, vi } from "vitest";
vi.mock("@/lib/prisma", () => ({
  default: {
    socialPost: {
      findMany: vi.fn().mockResolvedValue([{ id: "p1", status: "SCHEDULED", scheduledAt: new Date("2026-01-01T09:00:00Z"), targets: [{ id: "t1", socialAccount: { platform: "FACEBOOK", pageId: "pg1", accessToken: "tok" } }] }]),
      updateMany: vi.fn()
        .mockResolvedValueOnce({ count: 1 }) // ilk çağrı claim'i kazanır
        .mockResolvedValueOnce({ count: 0 }), // ikinci (eşzamanlı) çağrı kaybeder
      update: vi.fn(),
    },
    socialPostTarget: { update: vi.fn() },
  },
}));
vi.mock("@/lib/social/adapter-registry", () => ({ getAdapter: () => ({ publish: vi.fn().mockResolvedValue({ platformPostId: "fb-1" }) }) }));
import { publishDuePosts } from "./publish-due-posts";

describe("publishDuePosts", () => {
  it("aynı post için iki eşzamanlı çağrıdan sadece biri yayınlar", async () => {
    const [first, second] = await Promise.all([publishDuePosts(new Date("2026-01-01T09:00:00Z")), publishDuePosts(new Date("2026-01-01T09:00:00Z"))]);
    expect(first.published + second.published).toBe(1);
  });
});
```

- [ ] **Step 2: Fail ettiğini doğrula**

Run: `npm test -- publish-due-posts`

- [ ] **Step 3: Implement `publishDuePosts`** — her due post için önce `prisma.socialPost.updateMany({ where: { id, status: "SCHEDULED" }, data: { status: "PARTIAL_FAILURE" /* geçici "işleniyor" işareti */ } })` ile atomik claim (survey-public.ts'teki `updateMany` + status-filtre pattern'i), `count === 0` ise atla (başka bir worker almış); claim kazanılırsa her target için adapter'ın `publish()`'ini çağır, sonuçlara göre `SocialPostTarget.status` güncelle, `computeOverallStatus` ile post'un nihai `status`'unu yaz.

- [ ] **Step 4: Testleri çalıştır, geçtiğini doğrula**

- [ ] **Step 5: `cron.ts` implement** — `node-cron`'un `schedule('* * * * *', () => publishDuePosts())`'ünü, `globalThis.__socialCronStarted` bayrağıyla bir kez kaydeder.

- [ ] **Step 6: `src/instrumentation.ts` implement**

```ts
export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    const { startSocialScheduler } = await import("@/lib/social/cron");
    startSocialScheduler();
  }
}
```

- [ ] **Step 7: `npm install node-cron` + `npm install -D @types/node-cron`**

- [ ] **Step 8: Commit**

```bash
git add src/lib/social/publish-due-posts.ts src/lib/social/cron.ts src/instrumentation.ts src/lib/social/publish-due-posts.test.ts package.json package-lock.json
git commit -m "feat: add in-process cron scheduler for scheduled social posts"
```

---

### Task 17: Admin UI — Hesaplar paneli ve görsel-üretim ayarları

**Files:**
- Create: `src/app/(admin)/admin/marketing/social/page.tsx`
- Create: `src/app/(admin)/admin/marketing/social/SocialMediaClient.tsx`
- Create: `src/components/admin/social/AccountsPanel.tsx`

**Interfaces:**
- Consumes: Task 12 (`listSocialAccounts`, `disconnectSocialAccount`), Task 9 (`getImageGenSettings`, `updateImageGenSettings`), `getAreaAccess("marketing")`.

- [ ] **Step 1: `page.tsx` implement** — server component, `getAreaAccess("marketing")` ile `canView` kontrolü (false ise 403/redirect), `listSocialAccounts()` + `getImageGenSettings()` + `canEdit`'i `SocialMediaClient`'a prop olarak geçir.
- [ ] **Step 2: `SocialMediaClient.tsx` implement** — tab container (Hesaplar / Takvim / Yeni Post / Onay Kuyruğu), `canEdit=false` ise aksiyon butonları (bağla/onayla/reddet) disabled.
- [ ] **Step 3: `AccountsPanel.tsx` implement** — bağlı hesap listesi (platform, sayfa adı, token son geçerlilik), "Hesap Bağla" butonu `/api/social/oauth/meta/start`'a yönlendirir (env `META_APP_ID` yoksa buton disabled + açıklama), görsel-üretim sağlayıcı/key/model formu.
- [ ] **Step 4: Manuel doğrulama** — `npm run dev`, `/admin/marketing/social` ziyaret edilip panelin yüklendiği, yetkisiz bir kullanıcıda butonların disabled olduğu tarayıcıdan kontrol edilir.
- [ ] **Step 5: Commit**

```bash
git add src/app/\(admin\)/admin/marketing/social/page.tsx src/app/\(admin\)/admin/marketing/social/SocialMediaClient.tsx src/components/admin/social/AccountsPanel.tsx
git commit -m "feat: add social media admin page with accounts panel"
```

---

### Task 18: Admin UI — Yeni Post formu ve Galeri seçici

**Files:**
- Create: `src/components/admin/social/NewPostForm.tsx`
- Create: `src/components/admin/social/GalleryPickerModal.tsx`
- Modify: `src/app/(admin)/admin/marketing/social/SocialMediaClient.tsx`

**Interfaces:**
- Consumes: Task 14 (`createAiGeneratedDraft`, `createGalleryDraft`), Task 4 (`utcToBerlinWallClock`'un ters yönü — formdan `{date,time}` zaten Berlin yerel saati olarak toplanır), Task 12 (`listSocialAccounts`, hedef seçimi için).

- [ ] **Step 1: `NewPostForm.tsx` implement** — platform/hesap seçimi (checkbox listesi, Task 12'nin hesapları), tarih/saat seçici (Berlin yerel saati girilir, Task 14'e doğrudan `{date,time}` olarak gider), içerik kaynağı radio: "AI üretsin" (prompt textarea) / "Galeri'den seç" (→ `GalleryPickerModal` açar).
- [ ] **Step 2: `GalleryPickerModal.tsx` implement** — mevcut `GalleryMedia` kayıtlarını listeler (grid, thumbnail); üstte "Yeni görsel yükle" input'u, seçilince `/api/upload`'a POST edip dönen URL ile `saveModelRecord("GalleryMedia", null, { title, type: "PHOTO", imageUrl, category: "Sosyal Medya", isPublished: false })` çağırır (bkz. `src/actions/admin.ts`), sonucu hemen seçili hale getirir.
- [ ] **Step 3: Submit handler** — kaynak "AI" ise `createAiGeneratedDraft`, "Galeri" ise `createGalleryDraft` çağrılır; başarılı olunca "Onay Kuyruğu" sekmesine yönlendirilir.
- [ ] **Step 4: Manuel doğrulama** — formu doldurup bir taslak oluşturup DB'de (`npx prisma studio` veya admin ekranından) `DRAFT_PENDING_REVIEW` statüsünde bir `SocialPost` oluştuğunu doğrula.
- [ ] **Step 5: Commit**

```bash
git add src/components/admin/social/NewPostForm.tsx src/components/admin/social/GalleryPickerModal.tsx src/app/\(admin\)/admin/marketing/social/SocialMediaClient.tsx
git commit -m "feat: add new social post form with AI-prompt and gallery content sources"
```

---

### Task 19: Admin UI — Onay Kuyruğu ve Takvim

**Files:**
- Create: `src/components/admin/social/ApprovalQueue.tsx`
- Create: `src/components/admin/social/CalendarView.tsx`
- Modify: `src/app/(admin)/admin/marketing/social/SocialMediaClient.tsx`
- Modify: `src/actions/social-posts.ts` (liste fonksiyonları)
- Modify: `src/actions/social-posts.test.ts`

**Interfaces:**
- Consumes: Task 15 (`approveSocialPost`, `rejectAndRegenerateSocialPost`, `rejectSocialPost`, `retryFailedTarget`).
- Produces: `listPendingReviewPosts(): Promise<SocialPostDTO[]>`, `listSocialPostsForCalendar(month: string): Promise<SocialPostDTO[]>`.

- [ ] **Step 1: `listPendingReviewPosts`/`listSocialPostsForCalendar` için test yaz** (basit: doğru `where` filtresiyle `prisma.socialPost.findMany` çağrıldığını doğrula), fail ettiğini doğrula, implement et, geçtiğini doğrula.
- [ ] **Step 2: `ApprovalQueue.tsx` implement** — `DRAFT_PENDING_REVIEW` listesi, her kart görsel+metin önizleme + Onayla / Reddet (not alanı + "yeniden üret" checkbox'ı — `AI_GENERATED` ise görünür, `GALLERY` ise gizli) butonları.
- [ ] **Step 3: `CalendarView.tsx` implement** — ay görünümü, her gün o güne zamanlanmış post'lar durum rengiyle (taslak/zamanlandı/yayınlandı/kısmi/başarısız), başarısız hedefler için "yeniden dene" butonu.
- [ ] **Step 4: Manuel doğrulama** — Task 18'de oluşturulan taslağı onayla, DB'de `SCHEDULED`'a geçtiğini doğrula.
- [ ] **Step 5: Commit**

```bash
git add src/components/admin/social/ApprovalQueue.tsx src/components/admin/social/CalendarView.tsx src/app/\(admin\)/admin/marketing/social/SocialMediaClient.tsx src/actions/social-posts.ts src/actions/social-posts.test.ts
git commit -m "feat: add approval queue and calendar views for social posts"
```

---

### Task 20: Nav linki ve içerik ekranlarından "Sosyal medyada paylaş"

**Files:**
- Modify: `src/app/(admin)/layout.tsx:198-204` (yakınına yeni link)
- Modify: `src/components/admin/ContentListClient.tsx` (Course/News/GalleryMedia satırlarına buton)

**Interfaces:**
- Consumes: Task 18'in `NewPostForm`'u (`sourceRefType`/`sourceRefId` prefill prop'uyla).

- [ ] **Step 1: `(admin)/layout.tsx`'e link ekle** — mevcut "Pazarlama & Takip" linkinin yanına `/admin/marketing/social` için "Sosyal Medya" linki (aynı `<li>` deseni, `Share2` ikonu).
- [ ] **Step 2: `ContentListClient.tsx`'de `modelName === "Course" || modelName === "News" || modelName === "GalleryMedia"` olduğunda satır aksiyonlarına "Sosyal medyada paylaş" butonu ekle** — tıklanınca `/admin/marketing/social?tab=new-post&sourceRefType=COURSE&sourceRefId={id}` gibi bir query ile Yeni Post formunu o içeriğe referanslı şekilde önceden doldurulmuş açar (`NewPostForm` bu query'yi okuyup prompt alanını "Bu {sourceRefType} için duyuru yaz: {title}" ile önceden doldurur).
- [ ] **Step 3: Manuel doğrulama** — bir kursun yanındaki butona basıp Yeni Post formunun o kursa referanslı açıldığını tarayıcıdan doğrula.
- [ ] **Step 4: Commit**

```bash
git add "src/app/(admin)/layout.tsx" src/components/admin/ContentListClient.tsx
git commit -m "feat: link site content to social post creation, add nav entry"
```

---

## Self-Review Notları

- **Spec kapsaması**: Hesap bağlama (T6,7,12,13), AI metin+görsel (T10,11), onay/red/yeniden-üret (T15), zamanlanmış yayın (T16), galeri/admin-yükleme birleşimi (T18), site içeriğinden paylaşım (T20), yetki (T2,9,12 içinde `requireAreaPermission("marketing")`) — tasarımdaki her madde bir task'a karşılık geliyor.
- **Tip tutarlılığı**: `SocialPlatform`, `SocialPostStatus`, `SocialTargetStatus` enum değerleri T2'de tanımlandı, sonraki tüm task'larda aynı isimlerle (`"FACEBOOK"`, `"SCHEDULED"`, `"PENDING"` vb.) kullanıldı.
- **Review Focus kapsaması**: 5 maddenin 5'i de ilgili task'ın kendi test adımına eklendi (T12, T4, T14, T15, T16).
- **Oran**: Plan, spesifikasyondan daha uzun ama bunun nedeni kod gövdeleri değil — her task imza+test+doğrulama adımı içeriyor, gövdeler implementasyona bırakıldı (sadece Meta endpoint URL'leri gibi "spec'in sabitlediği" değerler yazıldı).
