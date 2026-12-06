// Prisma'ya veya herhangi bir server-only modüle BAĞIMLI DEĞİLDİR, kasıtlı olarak:
// TeamMemberForm.tsx ("use client") bu dosyadan import eder — permissions.ts'den
// import etseydi, onun prisma import'u client bundle'a sürüklenir ve build'i kırardı.
export type PermissionArea =
  | "pages"
  | "news"
  | "courses"
  | "team"
  | "gallery"
  | "projects"
  | "design"
  | "marketing";

// Admin UI'da (TeamMemberForm) tek tek görüntüle/düzenle kutucuğu çizilen alanlar —
// tek kaynak, çünkü bu listeden unutulan bir alan asla kısıtlanamaz
// (requireAreaPermission eksik anahtarı "izin var" sayar).
export const EDITABLE_PERMISSION_AREAS: readonly PermissionArea[] = [
  "pages", "news", "courses", "team", "gallery", "projects", "design", "marketing",
] as const;
