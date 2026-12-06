import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '@prisma/client';
import fs from 'fs';

const adapter = new PrismaPg(process.env.DATABASE_URL);
const prisma = new PrismaClient({ adapter });

const slugs = ['esfplusalpha', 'kinder-jugendliche/abiturvorbereitung'];
const pages = await prisma.page.findMany({
  where: { slug: { in: slugs } },
  include: {
    sections: {
      include: { translations: true },
      orderBy: { order: 'asc' },
    },
  },
});

for (const p of pages) {
  console.log(p.slug, '-> parentId:', p.parentId, '| sections:', p.sections.length);
}

fs.writeFileSync('./_debug-scripts/missing-pages-dump.json', JSON.stringify(pages, null, 2));
console.log('Wrote missing-pages-dump.json');
await prisma.$disconnect();
