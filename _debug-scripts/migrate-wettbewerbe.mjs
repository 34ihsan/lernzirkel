import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '@prisma/client';

const adapter = new PrismaPg(process.env.DATABASE_URL);
const prisma = new PrismaClient({ adapter });

const SLUG = 'projekte/wettbewerbe';

const page = await prisma.page.findUnique({ where: { slug: SLUG }, include: { sections: true } });
if (!page) throw new Error('page not found: ' + SLUG);
if (page.sections.length > 0) {
  await prisma.section.deleteMany({ where: { pageId: page.id } });
}

await prisma.page.update({
  where: { slug: SLUG },
  data: {
    title: 'Wettbewerbe & Schülerinitiativen',
    description: 'Entdecken Sie die Wettbewerbe des Lernzirkel Ludwigshafen e.V.: „Wir sind Vielfalt“ zur Stärkung von Toleranz und die jährliche „Bildungsmesse“ für Forschergeist und Experimentierfreude.',
  },
});

const commonValues = [
  ['Begeisterung & Motivation', 'Lernen macht Spaß, wenn junge Menschen selbst aktiv gestalten, forschen und ihre eigenen Ideen verwirklichen dürfen.'],
  ['Chancengleichheit', 'Offen für alle Schulformen, Altersstufen und Hintergründe – 100% kostenlose Teilnahme ohne finanzielle Barrieren.'],
  ['Teamgeist & Verantwortung', 'In Kleingruppen gemeinsam an einem Ziel arbeiten, Aufgaben verteilen und soziale Verantwortung im Miteinander lernen.'],
  ['Öffentliche Wertschätzung', 'Große Abschlussveranstaltungen mit Auszeichnungen, Urkunden und öffentlicher Sichtbarkeit für das Engagement.'],
];
const valuesHtml = commonValues.map(([title, desc]) => `
        <div class="p-5 rounded-2xl border border-gray-100 bg-gray-50">
          <h4 class="font-bold text-sm text-gray-900 mb-1">${title}</h4>
          <p class="text-xs text-gray-600 leading-relaxed">${desc}</p>
        </div>`).join('');

const rows = [
  ['Zielgruppe', 'Schüler:innen & Jugendliche aller Schulformen', 'Schüler:innen & Teams in Kleingruppen'],
  ['Schwerpunkte', 'Toleranz, gegenseitige Achtung, Zivilcourage, Vielfalt', 'Experimentieren, MINT, Naturwissenschaft & Technik'],
  ['Format', 'Kunst, Text, Video, Medien & Schulaktionen', 'Eigene Messestände mit Live-Experimenten'],
  ['Turnus', 'Jährlich mit partizipativem Motto', 'Einmal im Jahr'],
  ['Prämierung', 'Öffentliche Auszeichnungsfeier & Urkunden', 'Jurybewertung & Kür des besten Projekts'],
  ['Kosten', '100% kostenfrei', '100% kostenfrei'],
];
const rowsHtml = rows.map(([f, v, m]) => `
        <tr class="border-b border-gray-100">
          <td class="py-2.5 pr-4 font-semibold text-gray-900 text-xs sm:text-sm">${f}</td>
          <td class="py-2.5 pr-4 text-gray-600 text-xs sm:text-sm">${v}</td>
          <td class="py-2.5 text-gray-600 text-xs sm:text-sm">${m}</td>
        </tr>`).join('');

const sections = [
  {
    type: 'HERO',
    order: 0,
    content: {
      eyebrow: 'Wettbewerbe & Schülerinitiativen · Jährliche Highlights · Kostenfreie Teilnahme',
      title: 'Wettbewerbe beim Lernzirkel',
      subtitle: 'Der Lernzirkel Ludwigshafen e.V. initiiert und begleitet jedes Jahr zwei herausragende Wettbewerbsformate für junge Menschen: den gesellschaftlichen Kreativwettbewerb „Wir sind Vielfalt" und die naturwissenschaftliche „Bildungsmesse".',
    },
    design: { backgroundColor: '#0F4761', textColor: '#ffffff', padding: 'py-16', textAlign: 'text-center' },
  },
  {
    type: 'CARD_GRID',
    order: 1,
    content: {
      eyebrow: 'Unsere beiden Wettbewerbsformate',
      title: 'Zwei Wege, ein Ziel',
      subtitle: 'Jugendliche stärken, Talente sichtbar machen und den Dialog in Ludwigshafen und der Metropolregion Rhein-Neckar fördern.',
      columns: 2,
      items: [
        {
          icon: 'Heart',
          badge: 'Demokratie & Vielfalt',
          title: 'Wir sind Vielfalt',
          description: 'Schüler- und Jugendwettbewerb für Toleranz & gesellschaftlichen Zusammenhalt. Ein jährlicher Wettbewerb mit partizipativ festgelegtem Motto: Kunstwerke, Texte, Filme oder Schulhof-Aktionen, feierlich prämiert.',
          linkUrl: '/projekte/wettbewerbe/wir-sind-vielfalt',
          linkText: 'Zum Wettbewerb „Wir sind Vielfalt"',
          imageUrl: 'https://lernzirkel-online.de/wp-content/uploads/2016/08/Beitragsbild.jpg',
        },
        {
          icon: 'Beaker',
          badge: 'MINT & Forschergeist',
          title: 'Bildungsmesse',
          description: 'Lernen, Forschen & Experimentieren: Schülerteams bereiten in Kleingruppen Experimente vor, präsentieren sie an eigenen Ständen, das beste Projekt wird gekürt.',
          linkUrl: '/projekte/wettbewerbe/bildungsmesse',
          linkText: 'Zur Projektseite „Bildungsmesse"',
          imageUrl: 'https://lernzirkel-online.de/wp-content/uploads/2016/08/Download-2-1.jpg',
        },
      ],
    },
    design: { padding: 'py-12', backgroundColor: 'bg-white' },
  },
  {
    type: 'HTML',
    order: 2,
    content: {
      code: `
    <div class="max-w-4xl mx-auto space-y-10">
      <section>
        <h2 class="text-xl font-bold text-gray-900 mb-1">Warum Wettbewerbe beim Lernzirkel?</h2>
        <p class="text-sm text-gray-600 mb-4">Wettbewerbe sind bei uns keine Ausgrenzung, sondern eine Plattform für gemeinsame Spitzenleistungen und gelebte Wertschätzung.</p>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">${valuesHtml}
        </div>
      </section>

      <section>
        <h2 class="text-xl font-bold text-gray-900 mb-1">Die Formate im direkten Vergleich</h2>
        <p class="text-xs text-gray-600 mb-4">Auf einen Blick: Welches Format passt zu Ihrer Klasse oder Jugendgruppe?</p>
        <div class="overflow-x-auto">
          <table class="w-full border-collapse">
            <thead>
              <tr class="border-b-2 border-gray-200 text-left">
                <th class="py-2 pr-4 text-xs font-bold uppercase text-gray-500">Merkmal</th>
                <th class="py-2 pr-4 text-xs font-bold uppercase text-gray-500">Wir sind Vielfalt</th>
                <th class="py-2 text-xs font-bold uppercase text-gray-500">Bildungsmesse</th>
              </tr>
            </thead>
            <tbody>${rowsHtml}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  `,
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
