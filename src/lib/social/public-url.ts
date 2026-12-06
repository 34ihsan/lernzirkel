export function buildPublicImageUrl(relativePath: string): string {
  const base = (process.env.NEXT_PUBLIC_SITE_URL || "").replace(/\/$/, "");
  return `${base}/uploads/${relativePath}`;
}
