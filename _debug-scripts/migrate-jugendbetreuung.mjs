import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '@prisma/client';

const adapter = new PrismaPg(process.env.DATABASE_URL);
const prisma = new PrismaClient({ adapter });

const SLUG = 'jugendbetreuung';

let page = await prisma.page.findUnique({ where: { slug: SLUG }, include: { sections: true } });
if (!page) {
  page = await prisma.page.create({ data: { slug: SLUG, title: 'Jugendbetreuung', isPublished: true }, include: { sections: true } });
} else if (page.sections.length > 0) {
  await prisma.section.deleteMany({ where: { pageId: page.id } });
}

await prisma.page.update({
  where: { slug: SLUG },
  data: {
    title: 'Jugendbetreuung',
    description: 'Unsere Angebote zur Jugendbetreuung, Freizeitgestaltung und sozialen Entwicklung.',
  },
});

const sections = [
  {
    type: 'HERO',
    order: 0,
    content: { title: 'Jugendbetreuung', subtitle: 'Gemeinsam wachsen, lernen und Freizeit sinnvoll gestalten' },
    design: { backgroundColor: '#0F4761', textColor: '#ffffff', padding: 'py-16', textAlign: 'text-center' },
  },
  {
    type: 'TEXT',
    order: 1,
    content: {
      text: '<p>Jugendbetreuung bedeutet für uns mehr als nur eine Aufsicht nach der Schule. Es geht um die Schaffung eines sicheren Raums, in dem sich Jugendliche entfalten, soziale Kompetenzen stärken und ihre Freizeit sinnvoll verbringen können.</p>',
    },
    design: { padding: 'py-12', backgroundColor: 'bg-white' },
  },
  {
    type: 'FEATURES',
    order: 2,
    content: {
      items: [
        { icon: 'Users', title: 'Pädagogische Begleitung', text: 'Unsere erfahrenen Pädagogen und Betreuer stehen den Jugendlichen als Ansprechpartner bei alltäglichen Herausforderungen zur Seite. Wir hören zu und unterstützen.' },
        { icon: 'Puzzle', title: 'Gemeinsame Aktivitäten', text: 'Ob Ausflüge, kreative Workshops oder sportliche Aktivitäten – wir fördern den Teamgeist und bieten spannende Alternativen zum Medienkonsum.' },
      ],
    },
    design: { padding: 'py-12', backgroundColor: '#f9fafb' },
  },
  {
    type: 'HTML',
    order: 3,
    content: {
      code: `
    <div class="max-w-3xl mx-auto space-y-6">
      <div class="bg-gray-50 border-l-4 border-accent p-6 rounded-r-xl">
        <h3 class="text-xl font-bold mb-2">Unsere Ziele</h3>
        <ul class="list-disc pl-6 space-y-1">
          <li>Stärkung des Selbstbewusstseins</li>
          <li>Förderung sozialer Kompetenzen und Toleranz</li>
          <li>Sinnvolle Freizeitgestaltung</li>
          <li>Gewaltprävention</li>
        </ul>
      </div>
      <p>Interesse an unseren Jugendangeboten? Wir freuen uns über jede neue Teilnehmerin und jeden neuen Teilnehmer!</p>
    </div>
  `,
    },
    design: { padding: 'py-8', backgroundColor: 'bg-white' },
  },
  {
    type: 'BANNER',
    order: 4,
    content: {
      title: 'Jetzt mitmachen',
      subtitle: 'Wir freuen uns über jede neue Teilnehmerin und jeden neuen Teilnehmer!',
      buttonText: 'Kontakt aufnehmen',
      buttonLink: '/kontakt',
    },
    design: { backgroundColor: '#0F4761', textColor: '#ffffff', padding: 'py-16', textAlign: 'text-center', minHeight: 'min-h-[260px]', buttonBg: '#e63946', buttonColor: '#ffffff' },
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
