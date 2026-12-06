import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '@prisma/client';

const adapter = new PrismaPg(process.env.DATABASE_URL);
const prisma = new PrismaClient({ adapter });

const SLUG = 'aol-yoes';

let page = await prisma.page.findUnique({ where: { slug: SLUG }, include: { sections: true } });
if (!page) {
  page = await prisma.page.create({ data: { slug: SLUG, title: 'AÖL-YÖS-Beratung', isPublished: true }, include: { sections: true } });
} else if (page.sections.length > 0) {
  await prisma.section.deleteMany({ where: { pageId: page.id } });
}

await prisma.page.update({
  where: { slug: SLUG },
  data: {
    title: 'AÖL-YÖS-Beratung',
    description: 'Beratung und Vorbereitung für die YÖS-Prüfung (Studium in der Türkei) und offenes Gymnasium (AÖL).',
  },
});

const sections = [
  {
    type: 'HERO',
    order: 0,
    content: { title: 'AÖL-YÖS-Beratung', subtitle: 'Ihr Weg zum Studium in der Türkei' },
    design: { backgroundColor: '#0F4761', textColor: '#ffffff', padding: 'py-16', textAlign: 'text-center' },
  },
  {
    type: 'TEXT',
    order: 1,
    content: {
      title: 'Was ist YÖS?',
      text: '<p>Träumen Sie davon, in der Türkei zu studieren? Wir bieten umfassende Beratung und Vorbereitungskurse für die YÖS-Prüfung (Yabancı Uyruklu Öğrenci Sınavı) sowie Unterstützung für das offene Gymnasium (Açık Öğretim Lisesi - AÖL).</p><p>Die YÖS-Prüfung ist die zentrale Aufnahmeprüfung für ausländische Studenten an türkischen Universitäten. Sie prüft vor allem grundlegende Lernfähigkeiten und Mathematik. Eine gezielte Vorbereitung ist der Schlüssel zum Erfolg.</p>',
    },
    design: { padding: 'py-12', backgroundColor: 'bg-white' },
  },
  {
    type: 'CARD_GRID',
    order: 2,
    content: {
      title: 'Unser Angebot',
      columns: 2,
      items: [
        { icon: 'GraduationCap', title: 'Umfassende Beratung', description: 'Welche Universitäten kommen in Frage? Welche Fristen gelten? Wir klären all Ihre Fragen rund um das Studium in der Türkei.' },
        { icon: 'BookOpen', title: 'YÖS-Vorbereitungskurse', description: 'Gezieltes Training in Mathematik und Logik (IQ), basierend auf aktuellen Prüfungsfragen der türkischen Universitäten.' },
        { icon: 'School', title: 'AÖL (Açık Lise)', description: 'Unterstützung und Nachhilfe für Schüler des türkischen Fern-Gymnasiums (Açık Öğretim Lisesi), um den Schulabschluss erfolgreich zu meistern.' },
        { icon: 'FileCheck', title: 'Bewerbungshilfe', description: 'Wir unterstützen Sie aktiv bei der Anmeldung zur YÖS-Prüfung und bei der späteren Bewerbung an Ihren Wunschuniversitäten.' },
      ],
    },
    design: { padding: 'py-12', backgroundColor: '#f9fafb' },
  },
  {
    type: 'BANNER',
    order: 3,
    content: {
      title: 'Starten Sie jetzt Ihre Vorbereitung!',
      subtitle: 'Ein gutes YÖS-Ergebnis öffnet Ihnen die Türen zu den besten Universitäten der Türkei.',
      buttonText: 'Beratungstermin vereinbaren',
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
