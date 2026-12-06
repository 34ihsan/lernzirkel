import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '@prisma/client';

const adapter = new PrismaPg(process.env.DATABASE_URL);
const prisma = new PrismaClient({ adapter });

const checks = [
  { id: '6514b0d2-a376-4570-b202-eab76ca203a0', expectedSlug: 'kinder-jugendliche' },
  { id: '21bd4406-1389-4c46-94e2-4e23590c6893', expectedSlug: 'kurse' },
];
for (const c of checks) {
  const byId = await prisma.page.findUnique({ where: { id: c.id } });
  const bySlug = await prisma.page.findUnique({ where: { slug: c.expectedSlug } });
  console.log(c.expectedSlug, '| byId found:', !!byId, '| bySlug id:', bySlug?.id, '| match:', bySlug?.id === c.id);
}
await prisma.$disconnect();
