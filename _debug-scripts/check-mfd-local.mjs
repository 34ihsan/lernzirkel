import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '@prisma/client';
const adapter = new PrismaPg(process.env.DATABASE_URL);
const prisma = new PrismaClient({ adapter });
const page = await prisma.page.findUnique({ where: { slug: 'beratung/mfd' }, include: { sections: true } });
console.log(JSON.stringify(page, null, 2));
await prisma.$disconnect();
