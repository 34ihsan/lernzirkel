import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '@prisma/client';

const adapter = new PrismaPg(process.env.DATABASE_URL);
const prisma = new PrismaClient({ adapter });

const SLUG = 'ueber-uns/raeumlichkeiten';

const page = await prisma.page.findUnique({ where: { slug: SLUG }, include: { sections: true } });
if (!page) throw new Error('page not found: ' + SLUG);
if (page.sections.length > 0) {
  await prisma.section.deleteMany({ where: { pageId: page.id } });
}

await prisma.page.update({
  where: { slug: SLUG },
  data: {
    title: 'Räumlichkeiten',
    description: 'Rundgang durch die Räumlichkeiten des Lernzirkel Ludwigshafen e.V. am Ludwigsplatz.',
  },
});

const images = [
  ['https://lernzirkel-online.de/wp-content/uploads/2016/09/DSC07796-1024x512.jpg', 'Eingang'],
  ['https://lernzirkel-online.de/wp-content/uploads/2016/09/innenhof-1024x768.jpeg', 'Eingang durch Bismarckstr.'],
  ['https://lernzirkel-online.de/wp-content/uploads/2016/09/durchLudwigsplatz2-1024x768.jpeg', 'Eingang durch Ludwigsplatz'],
  ['https://lernzirkel-online.de/wp-content/uploads/2016/09/durchLudwigsplatz1-1024x768.jpeg', 'Eingang durch Ludwigsplatz'],
  ['https://lernzirkel-online.de/wp-content/uploads/2016/09/RichtungRathaus-1024x768.jpeg', 'Eingang durch Bismarckstr.'],
  ['https://lernzirkel-online.de/wp-content/uploads/2016/09/Bibliothek-1024x768.jpeg', 'Bibliothek'],
  ['https://lernzirkel-online.de/wp-content/uploads/2016/09/Empfang-1024x768.jpeg', 'Empfang'],
  ['https://lernzirkel-online.de/wp-content/uploads/2016/09/Warteraum_hinten-1024x768.jpeg', 'Warteraum hinten'],
  ['https://lernzirkel-online.de/wp-content/uploads/2016/09/Flur_hinten-1024x768.jpeg', 'Flur'],
  ['https://lernzirkel-online.de/wp-content/uploads/2016/09/signal-2024-09-21-132053_009-1024x683.jpeg', ''],
  ['https://lernzirkel-online.de/wp-content/uploads/2016/09/WhatsApp-Image-2026-09-07-at-17.34.41-1024x768.jpeg', 'Projekt: Fit fürs Ehrenamt'],
  ['https://lernzirkel-online.de/wp-content/uploads/2016/09/Freizeitraum-09-2024-1024x768.jpg', 'Freizeitraum'],
];

const sections = [
  {
    type: 'HERO',
    order: 0,
    content: {
      eyebrow: 'Rundgang',
      title: 'Räumlichkeiten',
      subtitle: 'Machen Sie sich ein Bild von unseren Räumlichkeiten. Hier lernen, arbeiten und begegnen sich Menschen jeden Alters in einer einladenden und motivierenden Atmosphäre.',
    },
    design: { backgroundColor: '#0F4761', textColor: '#ffffff', padding: 'py-16', textAlign: 'text-center' },
  },
  {
    type: 'CARD_GRID',
    order: 1,
    content: {
      columns: 3,
      items: images.map(([src, caption]) => ({ imageUrl: src, title: caption })),
    },
    design: { padding: 'py-12', backgroundColor: 'bg-white' },
  },
];

for (const s of sections) {
  const created = await prisma.section.create({
    data: { pageId: page.id, type: s.type, content: s.content, design: s.design, order: s.order },
  });
  console.log('Created section:', created.type, created.id);
}
console.log('Done.');
await prisma.$disconnect();
