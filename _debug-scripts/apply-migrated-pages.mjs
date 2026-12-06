import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '@prisma/client';
import fs from 'fs';

const adapter = new PrismaPg(process.env.DATABASE_URL);
const prisma = new PrismaClient({ adapter });

const data = JSON.parse(fs.readFileSync('./migrated-pages-dump.json', 'utf-8'));

for (const entry of data) {
  let parentId = null;
  if (entry.parentSlug) {
    const parent = await prisma.page.findUnique({ where: { slug: entry.parentSlug } });
    if (!parent) throw new Error(`parent "${entry.parentSlug}" not found on production for child "${entry.slug}"`);
    parentId = parent.id;
  }

  let page = await prisma.page.findUnique({ where: { slug: entry.slug } });
  if (!page) {
    page = await prisma.page.create({
      data: {
        slug: entry.slug,
        title: entry.title,
        description: entry.description,
        isPublished: entry.isPublished,
        ogImage: entry.ogImage,
        noIndex: entry.noIndex,
        parentId,
      },
    });
    console.log('Created page:', entry.slug);
  } else {
    await prisma.page.update({
      where: { slug: entry.slug },
      data: {
        title: entry.title,
        description: entry.description,
        isPublished: entry.isPublished,
        ogImage: entry.ogImage,
        noIndex: entry.noIndex,
        parentId: parentId ?? page.parentId,
      },
    });
    await prisma.section.deleteMany({ where: { pageId: page.id } });
    console.log('Updated page (replaced sections):', entry.slug);
  }

  for (const s of entry.sections) {
    await prisma.section.create({
      data: { pageId: page.id, type: s.type, content: s.content, design: s.design, order: s.order },
    });
  }
  console.log('  -> wrote', entry.sections.length, 'section(s) for', entry.slug);
}

console.log('All', data.length, 'pages applied to production.');
await prisma.$disconnect();
