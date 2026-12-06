import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '@prisma/client';

const adapter = new PrismaPg(process.env.DATABASE_URL);
const prisma = new PrismaClient({ adapter });

const urlRegex = /\/uploads\/[^"'\\<>\s)]+/g;

function extractUrls(obj, found) {
  if (obj == null) return;
  if (typeof obj === 'string') {
    const matches = obj.match(urlRegex);
    if (matches) matches.forEach(m => found.add(m));
    return;
  }
  if (Array.isArray(obj)) {
    obj.forEach(v => extractUrls(v, found));
    return;
  }
  if (typeof obj === 'object') {
    Object.values(obj).forEach(v => extractUrls(v, found));
  }
}

const found = new Map(); // url -> [sources]

function record(url, source) {
  if (!found.has(url)) found.set(url, []);
  found.get(url).push(source);
}

// Sections
const sections = await prisma.section.findMany({ select: { id: true, pageId: true, content: true, design: true } });
for (const s of sections) {
  const set = new Set();
  extractUrls(s.content, set);
  extractUrls(s.design, set);
  for (const u of set) record(u, `Section:${s.id}`);
}

// Pages (ogImage)
const pages = await prisma.page.findMany({ select: { id: true, slug: true, ogImage: true } });
for (const p of pages) {
  if (p.ogImage) {
    const set = new Set();
    extractUrls(p.ogImage, set);
    for (const u of set) record(u, `Page:${p.slug}`);
  }
}

// Courses
const courses = await prisma.course.findMany({ select: { id: true, title: true, design: true } }).catch(() => []);
for (const c of courses) {
  const set = new Set();
  extractUrls(c.design, set);
  for (const u of set) record(u, `Course:${c.title}`);
}

// Projects
const projects = await prisma.project.findMany({ select: { id: true, title: true, imageUrl: true } }).catch(() => []);
for (const p of projects) {
  if (p.imageUrl) {
    const set = new Set();
    extractUrls(p.imageUrl, set);
    for (const u of set) record(u, `Project:${p.title}`);
  }
}

// News
const news = await prisma.news.findMany({ select: { id: true, title: true, imageUrl: true } }).catch(() => []);
for (const n of news) {
  if (n.imageUrl) {
    const set = new Set();
    extractUrls(n.imageUrl, set);
    for (const u of set) record(u, `News:${n.title}`);
  }
}

// GalleryMedia
const gallery = await prisma.galleryMedia.findMany({ select: { id: true, url: true, title: true } }).catch(() => []);
for (const g of gallery) {
  if (g.url) {
    const set = new Set();
    extractUrls(g.url, set);
    for (const u of set) record(u, `GalleryMedia:${g.title || g.id}`);
  }
}

console.log('Found', found.size, 'distinct /uploads/ URLs referenced in DB content.\n');
for (const [url, sources] of found) {
  console.log(url, '  <-  ', sources.slice(0, 3).join(', '), sources.length > 3 ? `(+${sources.length - 3} more)` : '');
}

await prisma.$disconnect();
