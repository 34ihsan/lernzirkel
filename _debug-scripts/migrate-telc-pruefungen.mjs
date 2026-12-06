import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '@prisma/client';

const adapter = new PrismaPg(process.env.DATABASE_URL);
const prisma = new PrismaClient({ adapter });

const SLUG = 'telc-pruefungen';

let page = await prisma.page.findUnique({ where: { slug: SLUG }, include: { sections: true } });
if (!page) {
  page = await prisma.page.create({ data: { slug: SLUG, title: 'telc Prüfungen A1-C1', isPublished: true }, include: { sections: true } });
} else if (page.sections.length > 0) {
  await prisma.section.deleteMany({ where: { pageId: page.id } });
}

await prisma.page.update({
  where: { slug: SLUG },
  data: {
    title: 'telc Prüfungen A1-C1',
    description: 'Offizielles telc Prüfungszentrum in Ludwigshafen: Anmeldung, Hinweise und Informationen zu den Sprachprüfungen A1 bis C1.',
  },
});

const sections = [
  {
    type: 'HERO',
    order: 0,
    content: { eyebrow: 'Zertifizierung', title: 'telc Prüfungen A1-C1' },
    design: { backgroundColor: '#0F4761', textColor: '#ffffff', padding: 'py-16', textAlign: 'text-center' },
  },
  {
    type: 'HTML',
    order: 1,
    content: {
      code: `
    <div class="max-w-3xl mx-auto space-y-8">
      <div class="bg-red-50 border-l-4 border-red-500 p-6 rounded-r-lg">
        <h3 class="font-bold text-red-800 text-lg mb-1">Jetzt einen Platz sichern!</h3>
        <p class="text-red-700 m-0">Anmeldung vor Ort oder Online möglich.</p>
      </div>

      <div class="bg-gray-50 p-8 rounded-xl border border-gray-200 text-center">
        <h3 class="text-2xl font-bold text-primary mb-4">Online Anmeldung</h3>
        <p class="mb-6 text-gray-600">Sichern Sie sich Ihren Prüfungsplatz bequem von zu Hause aus über das offizielle Prüfungscenter.</p>
        <a href="https://pruefungscenter.de/#/de/classes?location=Ludwigshafen%20am%20Rhein" target="_blank" rel="noopener noreferrer" class="inline-flex items-center justify-center bg-accent text-white hover:bg-accent/90 font-bold py-4 px-8 rounded-lg transition-colors text-lg">
          Hier zur Online Anmeldung ↗
        </a>
      </div>

      <section>
        <h3 class="text-2xl font-bold mb-4">Wichtige Hinweise zur Anmeldung</h3>
        <div class="grid sm:grid-cols-2 gap-6">
          <div class="bg-white p-6 rounded-lg border border-gray-100">
            <p class="text-sm font-medium m-0">Die Anmeldung ist erst nach Erhalt der <strong>vollständigen Anmeldegebühr</strong> gültig.</p>
          </div>
          <div class="bg-white p-6 rounded-lg border border-gray-100">
            <p class="text-sm font-medium m-0">Bei vor Ort Anmeldungen ist <strong>nur Barzahlung</strong> möglich.</p>
          </div>
        </div>
      </section>
    </div>
  `,
    },
    design: { padding: 'py-12', backgroundColor: 'bg-white' },
  },
  {
    type: 'CARD_GRID',
    order: 2,
    content: {
      columns: 1,
      items: [
        {
          icon: 'Mail',
          title: 'Haben Sie Fragen zu den Prüfungen?',
          description: 'Schreiben Sie uns gerne eine E-Mail.',
          email: 'exams@lernzirkel-online.de',
        },
      ],
    },
    design: { padding: 'py-12', backgroundColor: '#f9fafb', textAlign: 'text-center' },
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
