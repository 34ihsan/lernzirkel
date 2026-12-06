import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '@prisma/client';

const adapter = new PrismaPg(process.env.DATABASE_URL);
const prisma = new PrismaClient({ adapter });

const SLUG = 'projekte/dsee';

let page = await prisma.page.findUnique({ where: { slug: SLUG }, include: { sections: true } });
if (!page) {
  const parent = await prisma.page.findUnique({ where: { slug: 'projekte' } });
  page = await prisma.page.create({
    data: { slug: SLUG, title: 'DSEE Projekt: Ehrenamt stärken', isPublished: true, parentId: parent?.id },
    include: { sections: true },
  });
} else if (page.sections.length > 0) {
  await prisma.section.deleteMany({ where: { pageId: page.id } });
}

await prisma.page.update({
  where: { slug: SLUG },
  data: {
    title: 'DSEE Projekt: Ehrenamt stärken',
    description: 'Ein Projekt in Kooperation mit der Deutschen Stiftung für Engagement und Ehrenamt (DSEE) zur Stärkung lokaler Ehrenamtsstrukturen in Ludwigshafen.',
  },
});

const sections = [
  {
    type: 'HERO',
    order: 0,
    content: {
      eyebrow: 'Aktuelles Projekt',
      title: 'DSEE Projekt: Ehrenamt stärken',
      subtitle: 'Ein Projekt in Kooperation mit der Deutschen Stiftung für Engagement und Ehrenamt zur Stärkung lokaler Ehrenamtsstrukturen.',
      imageUrl: 'https://images.unsplash.com/photo-1552664730-d307ca884978?q=80&w=2070&auto=format&fit=crop',
    },
    design: { backgroundColor: '#0F4761', textColor: '#ffffff', padding: 'py-16', textAlign: 'text-center' },
  },
  {
    type: 'HTML',
    order: 1,
    content: {
      code: `
    <div class="max-w-4xl mx-auto space-y-8">
      <section>
        <h3 class="text-2xl font-bold text-primary mb-4">Über das Projekt</h3>
        <p class="mb-4">
          Im Rahmen unseres Projekts, gefördert durch die <strong>Deutsche Stiftung für Engagement und Ehrenamt (DSEE)</strong>,
          setzen wir uns aktiv für den Aufbau und die Stärkung lokaler Ehrenamtsstrukturen in Ludwigshafen ein.
        </p>
        <p>
          Ohne das Engagement von Freiwilligen wären viele unserer Angebote nicht möglich. Wir suchen stetig nach motivierten Menschen,
          die sich im Rahmen des DSEE-Projekts bei uns einbringen möchten – sei es als Mentor, im Sprachcafé oder bei der Nachhilfe.
        </p>
      </section>

      <section>
        <h3 class="text-2xl font-bold text-primary mb-4">Unsere Ziele</h3>
        <div class="grid sm:grid-cols-2 gap-6">
          <div class="bg-white p-6 rounded-xl border border-gray-100">
            <h4 class="font-bold text-primary mb-2">Strukturen schaffen</h4>
            <p class="text-sm leading-relaxed text-gray-600">Aufbau von nachhaltigen Netzwerken zwischen Freiwilligen und Hilfesuchenden im Bildungsbereich.</p>
          </div>
          <div class="bg-white p-6 rounded-xl border border-gray-100">
            <h4 class="font-bold text-primary mb-2">Qualifizierung</h4>
            <p class="text-sm leading-relaxed text-gray-600">Begleitung, Schulung und Weiterbildung der ehrenamtlichen Helferinnen und Helfer.</p>
          </div>
        </div>
      </section>

      <div class="bg-amber-50/50 p-8 rounded-xl border border-amber-100">
        <h4 class="font-bold text-primary text-xl mb-4">Schwerpunkte:</h4>
        <ul class="space-y-2">
          <li class="flex items-start gap-2"><span class="text-accent font-bold">✓</span> Stärkung ehrenamtlicher Strukturen</li>
          <li class="flex items-start gap-2"><span class="text-accent font-bold">✓</span> Förderung von Integration und Teilhabe</li>
          <li class="flex items-start gap-2"><span class="text-accent font-bold">✓</span> Qualifizierung von Engagierten</li>
        </ul>
      </div>
    </div>
  `,
    },
    design: { padding: 'py-12', backgroundColor: 'bg-white' },
  },
  {
    type: 'CARD_GRID',
    order: 2,
    content: {
      columns: 2,
      items: [
        {
          icon: 'Users',
          title: 'Projekt-Infos',
          description: 'Zielgruppe: Ehrenamtliche & Engagierte<br/>Förderer: DSEE<br/>Status: Aktiv',
        },
        {
          icon: 'HeartHandshake',
          title: 'Jetzt engagieren',
          description: 'Interesse geweckt? Kontaktieren Sie uns unverbindlich für weitere Informationen zur Mitarbeit.',
          linkUrl: '/kontakt',
          linkText: 'Kontakt aufnehmen',
        },
      ],
    },
    design: { padding: 'py-12', backgroundColor: '#f9fafb' },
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
