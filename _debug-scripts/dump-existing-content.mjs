import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '@prisma/client';
import fs from 'fs';
const adapter = new PrismaPg(process.env.DATABASE_URL);
const prisma = new PrismaClient({ adapter });

const slugs = ['agb','datenschutz','impressum','ueber-uns','ueber-uns/satzung','ueber-uns/philosophie','ueber-uns/leitbild','beratung/mfd'];
for (const slug of slugs) {
  const page = await prisma.page.findUnique({ where: { slug }, include: { sections: { orderBy: { order: 'asc' } } } });
  const safe = slug.replace(/\//g, '_');
  fs.writeFileSync(`_debug-scripts/existing-${safe}.json`, JSON.stringify(page, null, 2));
  console.log(slug, '-> dumped, sections:', page?.sections.length, 'updatedAt:', page?.sections.map(s=>s.updatedAt));
}
await prisma.$disconnect();
