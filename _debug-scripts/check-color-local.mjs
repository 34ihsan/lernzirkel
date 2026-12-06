import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '@prisma/client';

const adapter = new PrismaPg(process.env.DATABASE_URL);
const prisma = new PrismaClient({ adapter });

const row = await prisma.siteSettings.findUnique({
  where: { id: 'global' },
});
console.log(JSON.stringify(row, null, 2));
await prisma.$disconnect();
