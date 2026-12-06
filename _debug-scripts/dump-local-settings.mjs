import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '@prisma/client';
import fs from 'fs';

const adapter = new PrismaPg(process.env.DATABASE_URL);
const prisma = new PrismaClient({ adapter });

const row = await prisma.siteSettings.findUnique({ where: { id: 'global' } });
fs.writeFileSync('./_debug-scripts/local-settings-dump.json', JSON.stringify(row, null, 2));
console.log('Wrote local-settings-dump.json');
await prisma.$disconnect();
