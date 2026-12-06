import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '@prisma/client';
import fs from 'fs';

const adapter = new PrismaPg(process.env.DATABASE_URL);
const prisma = new PrismaClient({ adapter });

const slugs = [
  'beratung/mfd',
  'agb', 'datenschutz', 'impressum',
  'ueber-uns', 'ueber-uns/leitbild', 'ueber-uns/philosophie', 'ueber-uns/satzung', 'ueber-uns/raeumlichkeiten',
  'projekte/future-connect', 'projekte/konfliktmanagement', 'projekte/menschen-staerken', 'projekte/sprach-cafe',
  'projekte/wettbewerbe', 'projekte/wettbewerbe/bildungsmesse', 'projekte/wettbewerbe/wir-sind-vielfalt', 'projekte/dsee',
  'aol-yoes', 'jugendbetreuung', 'kinder-jugendliche', 'spenden', 'telc-pruefungen',
  'deutsch-grundbildung', 'deutsch-grundbildung/integrationskurse', 'deutsch-grundbildung/privatkurse', 'deutsch-grundbildung/sprachkurse',
];

const out = [];
for (const slug of slugs) {
  const page = await prisma.page.findUnique({
    where: { slug },
    include: {
      parent: { select: { slug: true } },
      sections: { orderBy: { order: 'asc' } },
    },
  });
  if (!page) {
    console.log('MISSING locally:', slug);
    continue;
  }
  out.push({
    slug: page.slug,
    title: page.title,
    description: page.description,
    isPublished: page.isPublished,
    ogImage: page.ogImage,
    noIndex: page.noIndex,
    parentSlug: page.parent?.slug || null,
    sections: page.sections.map(s => ({
      type: s.type,
      content: s.content,
      design: s.design,
      order: s.order,
    })),
  });
  console.log('Dumped:', slug, '-> sections:', page.sections.length);
}

fs.writeFileSync('_debug-scripts/migrated-pages-dump.json', JSON.stringify(out, null, 2));
console.log('Wrote migrated-pages-dump.json with', out.length, 'pages.');
await prisma.$disconnect();
