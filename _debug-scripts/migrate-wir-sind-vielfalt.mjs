import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '@prisma/client';

const adapter = new PrismaPg(process.env.DATABASE_URL);
const prisma = new PrismaClient({ adapter });

const SLUG = 'projekte/wettbewerbe/wir-sind-vielfalt';

const page = await prisma.page.findUnique({ where: { slug: SLUG }, include: { sections: true } });
if (!page) throw new Error('page not found: ' + SLUG);
if (page.sections.length > 0) {
  await prisma.section.deleteMany({ where: { pageId: page.id } });
}

await prisma.page.update({
  where: { slug: SLUG },
  data: {
    title: 'Wir sind Vielfalt – Jährlicher Wettbewerb für Schüler & Jugendliche',
    description: 'Der Schüler- und Jugendwettbewerb „Wir sind Vielfalt“ stärkt Toleranz, gegenseitige Achtung und soziales Miteinander in Ludwigshafen und der Region. Jährlich mit wechselnden Mottos und feierlicher Preisverleihung.',
  },
});

const coreValues = [
  ['Toleranz & Akzeptanz', 'Vorurteile abbauen, unterschiedliche Lebensentwürfe und kulturelle Hintergründe wertschätzend als Bereicherung verstehen.'],
  ['Gegenseitiges Verständnis', 'Perspektiven wechseln, einander aufmerksam zuhören und das Verbindende über das Trennende stellen.'],
  ['Gegenseitige Achtung', 'Die unantastbare Würde jedes Einzelnen als festes Fundament eines respektvollen und friedlichen Miteinanders.'],
  ['Soziale Verantwortung', 'Zivilcourage im Alltag zeigen, Mitverantwortung für die Gemeinschaft übernehmen und schwächere Mitschüler:innen stärken.'],
];
const valuesHtml = coreValues.map(([t, d]) => `
        <div class="p-5 rounded-2xl border border-rose-100 bg-rose-50/40">
          <h3 class="font-bold text-base text-gray-900 mb-2">${t}</h3>
          <p class="text-xs text-gray-600 leading-relaxed">${d}</p>
        </div>`).join('');

const formats = [
  ['Kreativ & Bildende Kunst', 'Zeichnungen, Gemälde, Skulpturen, Collagen oder Fotoreihen zu den jeweiligen Jahresthemen.'],
  ['Wort & Text', 'Gedichte, Essays, Poetry Slam Texte, Kurzgeschichten oder Reportagen.'],
  ['Digitale Medien & Film', 'Kurzfilme, Podcasts, Video-Interviews, Social-Media-Kampagnen oder Web-Projekte.'],
  ['Aktionen & Projekte', 'Gemeinsame Schulhof-Initiativen, interkulturelle Begegnungstage und Solidaritätsaktionen.'],
];
const formatsHtml = formats.map(([t, d]) => `
        <div class="p-4 rounded-xl bg-white border border-gray-200 flex items-start gap-3">
          <div>
            <h4 class="font-bold text-xs text-gray-900">${t}</h4>
            <p class="text-[11px] text-gray-500 mt-0.5 leading-relaxed">${d}</p>
          </div>
        </div>`).join('');

const highlights = [
  'Jährlich wechselndes Motto unter direkter Mitbestimmung der Jugendlichen',
  'Offen für alle Schulformen, Jugendgruppen und Altersstufen',
  'Feierliche Prämierungsveranstaltung mit öffentlicher Auszeichnung und Urkunden',
  'Stärkung demokratischer Werte und Förderung des interkulturellen Dialogs',
  'Kostenlose Teilnahme für alle teilnehmenden Schüler:innen',
];
const highlightsHtml = highlights.map(h => `<div class="flex items-start gap-3"><span class="text-emerald-600">✓</span><span>${h}</span></div>`).join('');

const sections = [
  {
    type: 'HERO',
    order: 0,
    content: {
      eyebrow: 'Wettbewerb & Jugendinitiative · Jährliche Auszeichnung · Kostenlos',
      title: 'Wir sind Vielfalt',
      subtitle: 'Der Wettbewerb für Schüler:innen und Jugendliche zur Förderung von Toleranz, sozialer Verantwortung und Zusammenleben in Vielfalt.',
      imageUrl: 'https://lernzirkel-online.de/wp-content/uploads/2016/08/Beitragsbild.jpg',
    },
    design: { backgroundColor: '#0F4761', textColor: '#ffffff', padding: 'py-16', textAlign: 'text-center' },
  },
  {
    type: 'HTML',
    order: 1,
    content: {
      code: `
    <div class="max-w-4xl mx-auto space-y-8">
      <div class="p-6 rounded-2xl bg-gradient-to-r from-rose-50 to-amber-50 border border-rose-100">
        <p class="text-base sm:text-lg font-medium leading-relaxed">
          Der Wettbewerb unter dem Titel <strong>„Wir sind Vielfalt"</strong> richtet sich an Schüler und Jugendliche. Er wird jährlich ausgetragen.
        </p>
        <p class="text-sm text-slate-600 mt-2">
          Die Wettbewerbsreihe zielt darauf ab, sowohl das pluralistische Verständnis als auch das Gemeinsame in der Gesellschaft weiter zu fördern.
        </p>
      </div>

      <section>
        <h2 class="text-xl font-bold text-gray-900 mb-3">Werte für ein gelebtes Miteinander</h2>
        <p>Dazu sollen Werte, die wichtig für das Miteinander der Bürger sind und dem Zusammenleben in Vielfalt dienen, vermittelt bzw. gestärkt werden – wie z.B. <strong>Toleranz, Verständnis, gegenseitige Achtung und soziale Verantwortung</strong>.</p>
      </section>

      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">${valuesHtml}
      </div>

      <div class="bg-slate-50 rounded-2xl p-6 sm:p-8 border border-slate-200/80 space-y-3">
        <h3 class="text-lg font-bold text-gray-900">Partizipatives Konzept & Jährlich wechselndes Motto</h3>
        <p class="text-sm text-gray-700 leading-relaxed">Der Name <strong>„Wir sind Vielfalt"</strong> stellt den verlässlichen Rahmen für ein sich jährlich änderndes Wettbewerbsthema bzw. Motto dar.</p>
        <p class="text-sm text-gray-700 leading-relaxed">Besonderer Wert wird auf Partizipation gelegt: <strong>Die Themen werden unter aktiver Beteiligung der Schüler und Jugendlichen festgelegt</strong>, sodass Fragen verhandelt werden, die junge Menschen in ihrem Alltag und Lebensumfeld wirklich bewegen.</p>
      </div>

      <div class="p-6 rounded-2xl bg-sky-900 text-white">
        <span class="text-xs font-bold uppercase tracking-wider text-sky-300 block mb-2">Anerkennung & Festliche Prämierung</span>
        <p class="text-sm sm:text-base leading-relaxed text-sky-100">
          Dieser Wettbewerb soll mit der Beteiligung insbesondere der jugendlichen Bürger ein fester Bestandteil der Kultur- und Bildungslandschaft in der Region Ludwigshafen, Mainz und Umgebung sein. <strong>Die Teilnehmer werden im Rahmen einer festlichen Prämierungsveranstaltung öffentlich für ihre Bemühungen geehrt.</strong>
        </p>
      </div>

      <section>
        <h3 class="text-lg font-bold text-gray-900 mb-1">Mögliche Beitragsformate</h3>
        <p class="text-sm text-gray-600 mb-3">Jugendliche können ihre Ideen in den unterschiedlichsten Formen einreichen:</p>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3.5">${formatsHtml}
        </div>
      </section>

      <section>
        <h3 class="text-lg font-bold text-gray-900 mb-3">Der Wettbewerb auf einen Blick</h3>
        <div class="space-y-2 text-sm text-gray-700">${highlightsHtml}</div>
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
      eyebrow: 'Mitmachen & Einreichen',
      title: 'Fragen zum Wettbewerb?',
      subtitle: 'Ob als teilnehmende Gruppe, Lehrkraft oder Schule – wenden Sie sich gerne jederzeit an unser Organisationsteam.',
      columns: 2,
      items: [
        {
          icon: 'MapPin',
          title: 'Kontaktstelle',
          description: 'Lernzirkel Ludwigshafen e.V.<br/>Ludwigsplatz 9a, 67059 Ludwigshafen<br/>Telefon: 0621 30737271',
          email: 'info@lernzirkel-online.de',
        },
        {
          icon: 'ArrowRight',
          title: 'Kontakt aufnehmen',
          description: 'Anfragen zur Teilnahme oder Einreichung gerne über unser Kontaktformular.',
          linkUrl: '/kontakt',
          linkText: 'Jetzt anfragen',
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
