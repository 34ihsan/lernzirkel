import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '@prisma/client';
const adapter = new PrismaPg(process.env.DATABASE_URL);
const prisma = new PrismaClient({ adapter });

const slugs = [
  'beratung/mfd',
  'projekte/future-connect','projekte/konfliktmanagement','projekte/menschen-staerken','projekte/sprach-cafe',
  'projekte/wettbewerbe','projekte/wettbewerbe/bildungsmesse','projekte/wettbewerbe/wir-sind-vielfalt',
  'ueber-uns/leitbild','ueber-uns/organigramm','ueber-uns/philosophie',
  'aol-yoes','jugendbetreuung','kinder-jugendliche','projekte/dsee','spenden','telc-pruefungen',
  'deutsch-grundbildung','deutsch-grundbildung/integrationskurse','deutsch-grundbildung/privatkurse','deutsch-grundbildung/sprachkurse',
  'ueber-uns','ueber-uns/raeumlichkeiten',
  'agb','datenschutz','impressum','cookies','ueber-uns/satzung',
];

const pages = await prisma.page.findMany({
  where: { slug: { in: slugs } },
  include: { _count: { select: { sections: true } } },
});

for (const slug of slugs) {
  const p = pages.find(x => x.slug === slug);
  console.log(slug.padEnd(45), '->', p ? `sections: ${p._count.sections}` : 'NO DB ROW');
}
await prisma.$disconnect();
