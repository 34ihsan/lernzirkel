import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '@prisma/client';

const adapter = new PrismaPg(process.env.DATABASE_URL);
const prisma = new PrismaClient({ adapter });

const SLUG = 'projekte/menschen-staerken';

const page = await prisma.page.findUnique({ where: { slug: SLUG }, include: { sections: true } });
if (!page) throw new Error('page not found: ' + SLUG);
if (page.sections.length > 0) {
  await prisma.section.deleteMany({ where: { pageId: page.id } });
}

await prisma.page.update({
  where: { slug: SLUG },
  data: {
    title: 'Patenschaft „MENSCHEN STÄRKEN MENSCHEN“',
    description: 'Das Patenschaftsprogramm „Menschen stärken Menschen“ beim Lernzirkel Ludwigshafen e.V. begleitet Menschen mit Flucht- und Migrationshintergrund bei Arbeit, Bildung und gesellschaftlicher Teilhabe.',
  },
});

const focusAreas = [
  ['Suche nach Arbeit', 'Praktische Orientierung auf dem Arbeitsmarkt, Hilfe bei Bewerbungsunterlagen und Vorbereitung auf Vorstellungsgespräche.'],
  ['Gesellschaftliche Teilhabe', 'Teilhabe am städtischen Leben durch gemeinsame Freizeit-, Kultur- und Sportaktivitäten in Ludwigshafen und der Region.'],
  ['Kulturelle Umgangsformen', 'Kennenlernen von Gepflogenheiten, Alltagskultur und behördlichen Abläufen in einer offenen und respektvollen Atmosphäre.'],
  ['Freundschaften knüpfen', 'Begegnungen auf Augenhöhe, offener Erfahrungsaustausch und das Entstehen stabiler, bereichernder persönlicher Kontakte.'],
  ['Gemeinsam lernen', 'Unterstützung beim Deutschlernen, in der Schule oder in Ausbildungsfragen für dauerhaften Bildungserfolg.'],
];
const focusHtml = focusAreas.map(([title, desc]) => `
        <div class="p-5 rounded-2xl border border-sky-100 bg-sky-50/40">
          <h3 class="font-bold text-base text-gray-900 mb-2">${title}</h3>
          <p class="text-xs text-gray-600 leading-relaxed">${desc}</p>
        </div>`).join('');

const benefits = [
  'Bildung von individuellen Paten-Pärchen passend zu Interessen und Bedürfnissen',
  'Kostenlose gemeinsame Ausflüge und Veranstaltungen (z. B. Holiday Park, Kino, Museum etc.)',
  'Feste Begleitung und Ansprechpartner durch das erfahrene Team des Lernzirkel Ludwigshafen e.V.',
  'Persönlicher Gewinn und Horizonterweiterung für Pat:innen wie auch Mentees',
  '100 % kostenlose Teilnahme für alle Beteiligten',
];
const benefitsHtml = benefits.map(b => `<li class="flex items-start gap-3"><span class="text-emerald-600">✓</span><span>${b}</span></li>`).join('');

const sections = [
  {
    type: 'HERO',
    order: 0,
    content: {
      eyebrow: 'Patenschaftsprogramm · Bundesprogramm & fortlaufend · Kostenlos',
      title: 'Patenschaft „MENSCHEN STÄRKEN MENSCHEN“',
      subtitle: 'Gemeinsam Perspektiven schaffen: Miteinander lernen, Kultur erleben und verlässliche Partnerschaften aufbauen.',
      imageUrl: 'https://lernzirkel-online.de/wp-content/uploads/2016/09/Slide_Integration.jpg',
    },
    design: { backgroundColor: '#0F4761', textColor: '#ffffff', padding: 'py-16', textAlign: 'text-center' },
  },
  {
    type: 'HTML',
    order: 1,
    content: {
      code: `
    <div class="max-w-4xl mx-auto space-y-8">
      <div class="p-6 rounded-2xl bg-gradient-to-r from-sky-50 to-emerald-50 border border-sky-100">
        <p class="text-base sm:text-lg font-medium leading-relaxed"><strong>„Mit Unterstützung schafft man alles. Deshalb spielt das Miteinander eine große Rolle."</strong></p>
        <p class="mt-2 text-sm text-slate-600">
          Das bundesweite Programm <strong>„Menschen stärken Menschen"</strong> bringt Menschen mit
          Flucht- und Migrationshintergrund mit engagierten Bürgerinnen und Bürgern zusammen, um individuelle
          Patenschaften auf Augenhöhe zu stiften.
        </p>
      </div>

      <section>
        <h2 class="text-xl font-bold text-gray-900 mb-2">Worin unterstützt das Programm?</h2>
        <p class="text-sm text-gray-600 mb-4">Eine Patenschaft orientiert sich ganz flexibel an den konkreten Lebensbedürfnissen der Geflüchteten und Neuzugewanderten:</p>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">${focusHtml}
        </div>
      </section>

      <div class="bg-slate-50 rounded-2xl p-6 sm:p-8 border border-slate-200/80 space-y-4">
        <h3 class="text-lg font-bold text-gray-900">Wie funktioniert das Tandem-Modell?</h3>
        <p class="text-sm text-gray-700 leading-relaxed">
          Hierbei bilden wir als <strong>Lernzirkel Ludwigshafen e.V.</strong> passgenaue Paten-Pärchen
          und führen Pat(inn)en und Menschen mit Flucht- und Migrationshintergrund zusammen.
          Gemeinsam bestimmen die Tandems, wie oft sie sich treffen und welche Ziele sie verfolgen möchten –
          ob Unterstützung bei Behördengängen, das gemeinsame Üben der deutschen Sprache oder
          die Begleitung bei schulischen und beruflichen Fragen.
        </p>
      </div>

      <div class="bg-amber-50/70 rounded-2xl p-6 sm:p-8 border border-amber-200/80 space-y-3">
        <h3 class="text-lg font-bold text-amber-950">Kostenlose Veranstaltungen & Freizeitangebote</h3>
        <p class="text-sm text-amber-950/90 leading-relaxed">
          Die Tandems können im Rahmen des Programms regelmäßige gemeinsame Ausflüge und Freizeitaktivitäten unternehmen –
          vollkommen kostenlos! Dazu gehören beispielsweise gemeinsame Besuche im
          <strong> Holiday Park, Kinonachmittage, Museumsbesuche</strong> und weitere kulturelle Unternehmungen.
        </p>
      </div>

      <div class="p-6 rounded-2xl bg-sky-900 text-white">
        <span class="text-xs font-bold uppercase tracking-wider text-sky-300 block mb-2">Erfahrungen & Wirkung</span>
        <blockquote class="text-sm sm:text-base italic leading-relaxed text-sky-100">
          „Wir erhalten sowohl von den Pat(inn)en als auch von den Mentees eine tolle Rückmeldung.
          Viele von ihnen erzählten von den vielen positiven Auswirkungen der Patenschaft auf ihr Leben und ihren Alltag."
        </blockquote>
        <p class="text-xs text-sky-300 font-medium mt-2">— Lernzirkel Ludwigshafen e.V. Begleitteam</p>
      </div>

      <section>
        <h3 class="text-lg font-bold text-gray-900 mb-3">Ihre Vorteile auf einen Blick</h3>
        <ul class="space-y-2 text-sm text-gray-700">${benefitsHtml}</ul>
      </section>

      <div class="p-5 rounded-2xl bg-slate-100/80 border border-slate-200 text-sm">
        <h4 class="font-bold text-gray-900 mb-2">Kosten & Voraussetzungen</h4>
        <p class="text-xs sm:text-sm text-gray-600 leading-relaxed">
          Für die offizielle Teilnahme muss lediglich eine standardisierte <strong>Patenschaftsvereinbarung</strong> ausgefüllt werden.
          Das gesamte Programm ist <strong>vollständig kostenlos</strong> für alle Teilnehmenden.
        </p>
      </div>

      <div class="pt-6 border-t border-gray-100 space-y-4">
        <span class="text-xs font-bold uppercase tracking-wider text-gray-500 block">Dieses Projekt wird unterstützt und gefördert durch</span>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div class="p-6 rounded-2xl bg-white border border-gray-200 flex flex-col items-center text-center gap-3">
            <img src="https://lernzirkel-online.de/wp-content/uploads/2020/01/der-paritaetische-v2_LOGO-300x150.jpg" alt="Der Paritätische Wohlfahrtsverband" class="h-16 w-auto object-contain" />
            <h4 class="font-bold text-xs text-gray-900">Der Paritätische Wohlfahrtsverband</h4>
          </div>
          <div class="p-6 rounded-2xl bg-white border border-gray-200 flex flex-col items-center text-center gap-3">
            <img src="https://lernzirkel-online.de/wp-content/uploads/2020/04/Bafza-300x124.png" alt="BAFzA" class="h-16 w-auto object-contain" />
            <h4 class="font-bold text-xs text-gray-900">Bundesamt für Familie und zivilgesellschaftliche Aufgaben (BAFzA)</h4>
          </div>
        </div>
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
      eyebrow: 'Mitmachen & Anfragen',
      title: 'Interesse an einer Patenschaft?',
      subtitle: 'Wenn Sie Unterstützung brauchen oder selbst Pate bzw. Patin werden möchten, freuen wir uns auf Ihre Nachricht oder Ihren Anruf!',
      columns: 2,
      items: [
        {
          icon: 'MapPin',
          title: 'Adresse & Kontakt',
          description: 'Lernzirkel Ludwigshafen e.V.<br/>Ludwigsplatz 9a, 67059 Ludwigshafen<br/>Telefon: 0621 30737271',
          email: 'info@lernzirkel-online.de',
        },
        {
          icon: 'ArrowRight',
          title: 'Jetzt Patenschaft anfragen',
          description: 'Ob als Pate oder als Mentee – nehmen Sie Kontakt mit uns auf, wir vermitteln passgenau.',
          linkUrl: '/kontakt',
          linkText: 'Pate werden / Kontakt',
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
