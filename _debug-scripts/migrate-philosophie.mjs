import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '@prisma/client';

const adapter = new PrismaPg(process.env.DATABASE_URL);
const prisma = new PrismaClient({ adapter });

const SLUG = 'ueber-uns/philosophie';

const page = await prisma.page.findUnique({ where: { slug: SLUG }, include: { sections: true } });
if (!page) throw new Error('page not found: ' + SLUG);
if (page.sections.length > 0) {
  console.log(`Replacing ${page.sections.length} stale section(s) with fresh content derived from the current static page.`);
  await prisma.section.deleteMany({ where: { pageId: page.id } });
}

await prisma.page.update({
  where: { slug: SLUG },
  data: {
    title: 'Entstehung und Intension des Lernzirkel Ludwigshafen e.V.',
    description: 'Geschichte, Entstehung und Leitidee des Lernzirkel Ludwigshafen e.V.',
  },
});

const sections = [
  {
    type: 'HERO',
    order: 0,
    content: {
      eyebrow: 'Unsere Geschichte',
      title: 'Entstehung und Intension des Lernzirkel Ludwigshafen e.V.',
    },
    design: { backgroundColor: '#0F4761', textColor: '#ffffff', padding: 'py-16', textAlign: 'text-center' },
  },
  {
    type: 'HTML',
    order: 1,
    content: {
      code: `
    <div class="max-w-4xl mx-auto space-y-10">
      <section>
        <h3 class="text-2xl font-bold mt-8 mb-4">Der gemeinnützige Verein</h3>
        <p class="text-lg leading-relaxed">
          Entstanden aus einer Privatinitiative engagierter Eltern, Studenten, Pädagogen sowie Sozialarbeitern und ehrenamtlichen Bürgern der Stadt im <strong>Januar 2002</strong> hat sich „der Lernzirkel" (wie er mittlerweile von allen gekürzt bezeichnet wird) schnell zu einem Knotenpunkt für bildungsnahe, als auch bildungsferne Bürger entwickelt.
        </p>
      </section>

      <section>
        <h3 class="text-2xl font-bold mt-4 mb-4">Ein Ort des Lernens und interkulturellen Austausches</h3>
        <p class="leading-relaxed">
          Sowohl in der Jugendarbeit als auch in der Erwachsenenbildung hat er sich von Jahr zu Jahr weiter entwickelt. Nach dem Umzug des Vereins im Januar 2011 sind aus ehemals 3 nun mittlerweile 12 Unterrichtsräume geworden. Im Jahr 2022 konnte zu den bestehenden Räumlichkeiten eine vollständige zweite Etage angemietet werden. Diese dienen vor allem dem Ausbau der Erwachsenenbildung.
        </p>
      </section>

      <div class="bg-gray-50 p-8 rounded-xl border border-gray-100">
        <h4 class="text-xl font-bold mb-4">Wir betreuen Menschen aus über 25 Ländern</h4>
        <p class="mb-0">
          Unser Team bestehend aus ehrenamtlichen Helfern, Pädagogen, Dozenten und Studenten gibt jeden Tag sein Bestes, um den Menschen, die unsere Hilfe suchen, ein Weiterkommen zu sichern. Das Angebot ist offen und richtet sich an alle Menschen, die wir auf ihrem Weg in eine bessere Zukunft verhelfen wollen.
        </p>
      </div>

      <section>
        <h3 class="text-2xl font-bold mt-4 mb-4">Die Schwerpunkte unserer Arbeit</h3>
        <p class="leading-relaxed mb-4">
          Die Schwerpunkte unserer Arbeit bestehen heute in der <strong>Jugendarbeit, Erwachsenenbildung und in sozialen Projekten</strong>. Sowohl im Bereich der Nachhilfe als auch in der Sprachausbildung ist der Lernzirkel eine wichtige Stütze des Ludwigshafener Bildungswesens geworden.
        </p>
        <p class="leading-relaxed">
          Auch das Engagement innerhalb verschiedenster kultureller und sozialer Projekte zeigt den hohen Stellenwert, den sich der Verein nach nun fast zwanzigjährigem Bestehen erarbeitet hat.
        </p>
      </section>

      <section class="border-t border-gray-200 pt-8">
        <h3 class="text-2xl font-bold mb-4">Historie</h3>
        <ul class="list-disc pl-6 space-y-1">
          <li>Lernzirkel wurde im Januar 2002 als gemeinnütziger, d.h. nicht gewinnorientierter Verein gegründet.</li>
          <li>Die Kurse begannen am 14.09.2002.</li>
          <li>Eröffnung einer Filiale im Stadtteil Oggersheim zur Beginn des Schuljahres 2005-2006 (2015 geschlossen).</li>
          <li>Umzug des Vereins im Januar 2011, Ausbau von 3 auf 12 Unterrichtsräume.</li>
          <li>Anmietung einer vollständigen zweiten Etage im Jahr 2022 zum Ausbau der Erwachsenenbildung.</li>
        </ul>
      </section>
    </div>
  `,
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
