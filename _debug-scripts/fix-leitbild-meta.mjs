import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '@prisma/client';
const adapter = new PrismaPg(process.env.DATABASE_URL);
const prisma = new PrismaClient({ adapter });
await prisma.page.update({
  where: { slug: 'ueber-uns/leitbild' },
  data: {
    title: 'Leitbild des Lernzirkel Ludwigshafen e.V.',
    description: 'Leitbild, Werte, Ziele und gesellschaftliche Verantwortung des gemeinnützigen Vereins Lernzirkel Ludwigshafen e.V. seit 2002.',
  },
});
console.log('Updated.');
await prisma.$disconnect();
