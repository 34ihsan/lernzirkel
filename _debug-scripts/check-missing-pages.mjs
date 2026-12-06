import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '@prisma/client';

const adapter = new PrismaPg(process.env.DATABASE_URL);
const prisma = new PrismaClient({ adapter });

for (const slug of ['esfplusalpha', 'kinder-jugendliche/abiturvorbereitung']) {
  const row = await prisma.page.findUnique({ where: { slug } });
  console.log(slug, '->', row ? `FOUND (isPublished=${row.isPublished}, sections not counted)` : 'NOT FOUND');
}
await prisma.$disconnect();
