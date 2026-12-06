import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '@prisma/client';
const adapter = new PrismaPg(process.env.DATABASE_URL);
const prisma = new PrismaClient({ adapter });
const p = await prisma.project.findFirst({ where: { slug: 'esf-alpha' }, select: { id: true, slug: true, title: true } });
console.log(p);
await prisma.$disconnect();
