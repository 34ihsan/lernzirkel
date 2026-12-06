import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '@prisma/client';
const adapter = new PrismaPg(process.env.DATABASE_URL);
const prisma = new PrismaClient({ adapter });
await prisma.page.update({
  where: { slug: 'ueber-uns/satzung' },
  data: {
    title: 'Satzung & Organisation',
    description: 'Rechtliche Grundlagen, Vereinsstruktur, Gemeinnützigkeit und Organisation des Lernzirkel Ludwigshafen e.V.',
  },
});
console.log('Updated.');
await prisma.$disconnect();
