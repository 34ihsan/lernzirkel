import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '@prisma/client';

const adapter = new PrismaPg(process.env.DATABASE_URL);
const prisma = new PrismaClient({ adapter });

const news = await prisma.news.findFirst({ select: { id: true, title: true } });
const article = await prisma.article.findFirst({ where: { isPublished: true }, select: { slug: true, title: true } });
const course = await prisma.course.findFirst({ select: { id: true, title: true } });
const project = await prisma.project.findFirst({ select: { slug: true, title: true } });

console.log('news:', news);
console.log('article:', article);
console.log('course:', course);
console.log('project:', project);
await prisma.$disconnect();
