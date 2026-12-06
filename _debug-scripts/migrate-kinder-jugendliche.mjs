import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '@prisma/client';

const adapter = new PrismaPg(process.env.DATABASE_URL);
const prisma = new PrismaClient({ adapter });

const SLUG = 'kinder-jugendliche';

const page = await prisma.page.findUnique({ where: { slug: SLUG }, include: { sections: true } });
if (!page) throw new Error('page not found: ' + SLUG);
if (page.sections.length > 0) {
  await prisma.section.deleteMany({ where: { pageId: page.id } });
}

await prisma.page.update({
  where: { slug: SLUG },
  data: {
    title: 'Kinder- & Jugendarbeit',
    description: 'Nachhilfe, Prüfungsvorbereitung, Hausaufgabenbetreuung und Jugendbetreuung beim Lernzirkel Ludwigshafen e.V.',
  },
});

const sections = [
  {
    type: 'CARD_GRID',
    order: 0,
    content: {
      eyebrow: 'Für die Zukunft',
      title: 'Kinder- & Jugendarbeit',
      subtitle: 'Wir unterstützen Schülerinnen und Schüler auf ihrem Bildungsweg. Mit gezielter Förderung, Geduld und modernen Lehrmethoden helfen wir dabei, schulische Defizite abzubauen und neue Potenziale zu wecken.',
      columns: 2,
      items: [
        { icon: 'Pencil', title: 'Intensive Nachhilfe', description: 'In kleinen Gruppen oder im Einzelunterricht. Für alle Fächer von der 2. bis zur 13. Klasse. Individuelle Förderung für bessere Noten.' },
        { icon: 'Trophy', title: 'Prüfungsvorbereitung', description: 'Gezielte und intensive Vorbereitung auf Klassenarbeiten, die Mittlere Reife oder das Abitur. Angstfrei in die Prüfung gehen.' },
        { icon: 'Puzzle', title: 'Hausaufgabenbetreuung', description: 'Ruhige Atmosphäre und pädagogische Betreuung, damit die Hausaufgaben vollständig und richtig erledigt werden.' },
        { icon: 'Lightbulb', title: 'Mentoring & Freizeit', description: 'Jugendbetreuung, Mentoring-Programme sowie abwechslungsreiche Ferienprogramme und Freizeitangebote.' },
      ],
    },
    design: { padding: 'py-16', backgroundColor: '#f9fafb' },
  },
  {
    type: 'BANNER',
    order: 1,
    content: {
      title: 'Kostenlose Förderung möglich (BuT)',
      subtitle: 'Wussten Sie schon? Über das Bildungs- und Teilhabepaket (BuT) können die Kosten für Nachhilfe unter bestimmten Voraussetzungen zu 100% übernommen werden. Wir beraten Sie gerne bei der Antragstellung!',
      buttonText: 'Jetzt Platz sichern',
      buttonLink: '/kontakt',
    },
    design: { backgroundColor: '#0F4761', textColor: '#ffffff', padding: 'py-16', textAlign: 'text-center', minHeight: 'min-h-[280px]', buttonBg: '#e63946', buttonColor: '#ffffff' },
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
