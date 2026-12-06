import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '@prisma/client';

const adapter = new PrismaPg(process.env.DATABASE_URL);
const prisma = new PrismaClient({ adapter });

const SLUG = 'ueber-uns';

const page = await prisma.page.findUnique({ where: { slug: SLUG }, include: { sections: true } });
if (!page) throw new Error('page not found: ' + SLUG);
if (page.sections.length > 0) {
  await prisma.section.deleteMany({ where: { pageId: page.id } });
}

await prisma.page.update({
  where: { slug: SLUG },
  data: {
    title: 'Über uns',
    description: 'Erfahren Sie alles über das Leitbild, die Entstehungsgeschichte seit 2002, die Satzung, Räumlichkeiten und Spendenmöglichkeiten des Lernzirkel Ludwigshafen e.V.',
  },
});

const previewImages = [
  ['https://lernzirkel-online.de/wp-content/uploads/2016/09/DSC07796-1024x512.jpg', 'Haupteingang & Empfang', 'Ludwigsplatz 9a, 67059 Ludwigshafen'],
  ['https://lernzirkel-online.de/wp-content/uploads/2016/09/durchLudwigsplatz2-1024x768.jpeg', 'Zentrale Innenstadtlage', 'Beste Erreichbarkeit mit Bus & Bahn'],
  ['https://lernzirkel-online.de/wp-content/uploads/2016/09/Bibliothek-1024x768.jpeg', 'Bibliothek & Selbstlernbereich', 'Ruhiger Raum für Recherche & Vertiefung'],
  ['https://lernzirkel-online.de/wp-content/uploads/2016/09/Empfang-1024x768.jpeg', 'Beratung & Kundenbereich', 'Persönliche Einstufung & Betreuung'],
];
const galleryHtml = previewImages.map(([src, title, subtitle]) => `
        <div class="rounded-2xl overflow-hidden border border-gray-200 bg-slate-100">
          <img src="${src}" alt="${title}" class="w-full h-40 object-cover" />
          <div class="p-3">
            <h5 class="font-bold text-xs text-gray-900">${title}</h5>
            <p class="text-[11px] text-gray-500 mt-0.5">${subtitle}</p>
          </div>
        </div>`).join('');

const sections = [
  {
    type: 'HERO',
    order: 0,
    content: {
      eyebrow: 'Lernzirkel Ludwigshafen e.V. · Seit 2002',
      title: 'Über uns – Bildung, Integration & gesellschaftliche Verantwortung',
      subtitle: 'Seit über zwei Jahrzehnten engagieren wir uns im Herzen von Ludwigshafen für Chancengleichheit, qualifizierte Sprachausbildung (BAMF & telc), gezielte Lernförderung (BuT) und ein solidarisches Miteinander aller Kulturen.',
    },
    design: { backgroundColor: '#0F4761', textColor: '#ffffff', padding: 'py-20', textAlign: 'text-center' },
  },
  {
    type: 'STATS',
    order: 1,
    content: {
      items: [
        { number: '2002', label: 'Gegründet als gemeinnütziger Verein' },
        { number: '25+', suffix: '', label: 'Nationen & Kulturen vereint' },
        { number: '12', label: 'Moderne Räume auf 2 Etagen' },
        { number: '100', suffix: '%', label: 'Gemeinnützig & unabhängig' },
      ],
    },
    design: { padding: 'py-12', backgroundColor: 'bg-white' },
  },
  {
    type: 'CARD_GRID',
    order: 2,
    content: {
      eyebrow: 'Bereiche & Themen im Überblick',
      title: 'Unsere Angebote & Struktur zu „Über uns"',
      columns: 3,
      items: [
        { icon: 'Target', badge: 'Werte & Vision', title: 'Unser Leitbild & Profil', description: 'Werte, Vision, Chancengleichheit und soziale Verantwortung seit 2002 im Dienst der Menschen in Ludwigshafen.', linkUrl: '/ueber-uns/leitbild', linkText: 'Leitbild lesen' },
        { icon: 'Lightbulb', badge: 'Geschichte seit 2002', title: 'Entstehung und Intention', description: 'Von der Eltern- und Bürgerinitiative zum anerkannten Bildungsträger mit 12 Räumen und Menschen aus über 25 Nationen.', linkUrl: '/ueber-uns/philosophie', linkText: 'Geschichte entdecken' },
        { icon: 'FileText', badge: 'Rechtliche Grundlagen', title: 'Satzung & Organisation', description: 'Gemeinnützigkeit nach § 52 AO, Vereinsregister beim Amtsgericht Ludwigshafen und transparente Vereinsstruktur.', linkUrl: '/ueber-uns/satzung', linkText: 'Satzung aufrufen' },
        { icon: 'Camera', badge: 'Einblicke vor Ort', title: 'Bildergalerie & Räumlichkeiten', description: 'Erkunden Sie unsere 12 modernen Unterrichtsräume, die Bibliothek und den zentralen Standort am Ludwigsplatz 9a.', linkUrl: '/ueber-uns/galerie', linkText: 'Zur Fotogalerie' },
        { icon: 'Heart', badge: 'Zukunft schenken', title: 'Spenden & Unterstützen', description: 'Helfen Sie mit, Bildungschancen für benachteiligte Kinder zu sichern. Werden Sie Fördermitglied oder spenden Sie gezielt.', linkUrl: '/spenden', linkText: 'Jetzt unterstützen' },
        { icon: 'Building2', badge: 'Team & Struktur', title: 'Organigramm & Team', description: 'Die organisatorische Aufteilung unseres Vereins in Geschäftsführung, Pädagogik, Sprachbereich und Verwaltung.', linkUrl: '/ueber-uns/organigramm', linkText: 'Organigramm ansehen' },
      ],
    },
    design: { padding: 'py-16', backgroundColor: '#f9fafb' },
  },
  {
    type: 'HTML',
    order: 3,
    content: {
      code: `
    <div class="max-w-5xl mx-auto space-y-10">

      <section class="bg-white rounded-3xl p-8 md:p-12 border border-gray-200">
        <span class="inline-block px-3.5 py-1 bg-sky-100 text-sky-800 font-bold rounded-full text-xs uppercase tracking-wider mb-3">Unser Profil & Werte</span>
        <h2 class="text-2xl md:text-3xl font-extrabold text-gray-900 mb-3">Unser Leitbild – Chancengleichheit und Vielfalt als Auftrag</h2>
        <p class="text-gray-600 text-sm md:text-base leading-relaxed mb-6">
          Mit unseren Angeboten wollen wir unserer gesellschaftlichen Verantwortung in Ludwigshafen und in der Region gerecht werden.
          Denn nur wenn Menschen ausreichend Möglichkeiten geboten werden, ihre Stärken und Potenziale zu entfalten, können sie aktiv am gesellschaftlichen Leben teilhaben.
        </p>
        <div class="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div class="p-5 rounded-2xl bg-slate-50 border border-slate-200/80">
            <h4 class="font-bold text-gray-900 text-sm mb-1">Chancengleichheit & Vielfalt</h4>
            <p class="text-xs text-gray-600 leading-relaxed">Unsere Angebote stehen grundsätzlich allen Kindern, Jugendlichen und Erwachsenen offen – unabhängig von Herkunft, Religion, Status oder Vorbildung.</p>
          </div>
          <div class="p-5 rounded-2xl bg-slate-50 border border-slate-200/80">
            <h4 class="font-bold text-gray-900 text-sm mb-1">Qualitätssicherung</h4>
            <p class="text-xs text-gray-600 leading-relaxed">Als lernende Organisation reflektieren wir unser Handeln fortlaufend durch Qualitätsaudits, Evaluationen und Feedback unserer Kursteilnehmer.</p>
          </div>
          <div class="p-5 rounded-2xl bg-slate-50 border border-slate-200/80">
            <h4 class="font-bold text-gray-900 text-sm mb-1">Wirtschaftlichkeit</h4>
            <p class="text-xs text-gray-600 leading-relaxed">Effektiver Einsatz von Fördermitteln. Gemeinnützige Angebote werden umgesetzt, auch wenn sie betriebswirtschaftlich keine hohen Erträge erwarten lassen.</p>
          </div>
        </div>
        <div class="p-4 rounded-2xl bg-sky-50/60 border border-sky-200 text-xs text-sky-900">
          Anerkannter Träger für BAMF-Integrationskurse und lizenziertes telc Sprachprüfungszentrum. <a href="/ueber-uns/leitbild" class="font-semibold underline">Vollständiges Leitbild lesen →</a>
        </div>
      </section>

      <section class="bg-white rounded-3xl p-8 md:p-12 border border-gray-200">
        <span class="inline-block px-3.5 py-1 bg-amber-100 text-amber-800 font-bold rounded-full text-xs uppercase tracking-wider mb-3">Unsere Geschichte & Philosophie</span>
        <h2 class="text-2xl md:text-3xl font-extrabold text-gray-900 mb-3">Entstehung und Intention des Lernzirkel e.V.</h2>
        <p class="text-gray-600 text-sm leading-relaxed mb-3">
          Entstanden im <strong>Januar 2002</strong> aus einer Privatinitiative engagierter Eltern, Pädagogen, Studenten und Sozialarbeiter hat sich der Verein rasch zu einem unverzichtbaren Knotenpunkt für Bildung und Integration in Ludwigshafen entwickelt.
        </p>
        <p class="text-gray-600 text-sm leading-relaxed mb-4">
          Nach dem Umzug im Januar 2011 an den Ludwigsplatz 9a wurden aus ursprünglich 3 kleinen Räumen mittlerweile <strong>12 voll ausgestattete Unterrichtsräume</strong>. Im Jahr 2022 konnte eine komplette zweite Etage angemietet werden, um den steigenden Bedarf in der Erwachsenenbildung und bei telc Sprachprüfungen abzudecken.
        </p>
        <a href="/ueber-uns/philosophie" class="inline-flex items-center px-5 py-2.5 bg-amber-600 hover:bg-amber-700 text-white font-semibold text-xs rounded-xl transition">Vollständige Entstehungsgeschichte lesen →</a>
      </section>

      <section class="bg-white rounded-3xl p-8 md:p-12 border border-gray-200">
        <span class="inline-block px-3.5 py-1 bg-indigo-100 text-indigo-800 font-bold rounded-full text-xs uppercase tracking-wider mb-3">Satzung & Struktur</span>
        <h2 class="text-2xl md:text-3xl font-extrabold text-gray-900 mb-3">Satzung und Vereinsorganisation</h2>
        <p class="text-gray-600 text-sm leading-relaxed mb-3">
          Der Vereinszweck (§ 2) ist nicht auf wirtschaftlichen Geschäftsbetrieb ausgerichtet. Wir unterstützen Schüler und Eltern bei Bildungs-, Erziehungs- und Integrationsfragen und setzen uns für den Abbau von Vorurteilen ein.
        </p>
        <p class="text-gray-600 text-sm leading-relaxed mb-4">
          Die Vereinsorgane bestehen aus der Mitgliederversammlung und dem ehrenamtlichen Vorstand, unterstützt durch zwei gewählte Kassenprüfer zur Sicherstellung höchster Transparenz bei der Verwendung von Mitteln.
        </p>
        <div class="flex flex-wrap gap-3">
          <a href="/ueber-uns/satzung" class="inline-flex items-center px-5 py-2.5 bg-indigo-700 hover:bg-indigo-800 text-white font-semibold text-xs rounded-xl transition">Satzung (§§ 1–10) im Detail ansehen</a>
          <a href="/ueber-uns/organigramm" class="inline-flex items-center px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold text-xs rounded-xl transition">Organigramm ansehen</a>
        </div>
      </section>

      <section class="bg-white rounded-3xl p-8 md:p-12 border border-gray-200">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
          <div>
            <span class="inline-block px-3.5 py-1 bg-emerald-100 text-emerald-800 font-bold rounded-full text-xs uppercase tracking-wider mb-2">Einblicke vor Ort</span>
            <h2 class="text-2xl md:text-3xl font-extrabold text-gray-900">Bildergalerie & Räumlichkeiten</h2>
            <p class="text-gray-600 text-sm mt-1">Zentral am Ludwigsplatz 9a gelegen – moderne Ausstattung für eine angenehme Lernatmosphäre.</p>
          </div>
          <a href="/ueber-uns/galerie" class="text-xs font-bold text-emerald-700 hover:text-emerald-900 bg-emerald-50 hover:bg-emerald-100 px-4 py-2 rounded-xl transition shrink-0">Alle Fotos in der Galerie →</a>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">${galleryHtml}
        </div>
        <div class="mt-6 pt-4 border-t border-gray-100 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-gray-500">
          <span>Ludwigsplatz 9a, 67059 Ludwigshafen am Rhein (Eingang Ludwigsplatz & Bismarckstraße)</span>
          <a href="/ueber-uns/raeumlichkeiten" class="text-sky-700 font-semibold hover:underline">Detaillierte Raumübersicht & Anfahrt →</a>
        </div>
      </section>

    </div>
  `,
    },
    design: { padding: 'py-4', backgroundColor: '#f9fafb' },
  },
  {
    type: 'BANNER',
    order: 4,
    content: {
      eyebrow: 'Bildungschancen für alle',
      title: 'Spenden & Unterstützen – Werden Sie Teil unserer Mission',
      subtitle: 'Bildung darf keine Frage der sozialen Herkunft sein. Als gemeinnütziger Träger setzen wir Spenden und Mitgliedsbeiträge gezielt dafür ein, Kindern und Familien aus Ludwigshafen kostenlose Lernförderung, Prüfungsgebühren und Unterrichtsmaterialien zu ermöglichen.',
      buttonText: 'Jetzt Spenden & Fördermitglied werden',
      buttonLink: '/spenden',
      secondaryButtonText: 'Kontakt für Kooperationen',
      secondaryButtonLink: '/kontakt',
    },
    design: { backgroundColor: '#8A1C29', textColor: '#ffffff', padding: 'py-16', textAlign: 'text-left', minHeight: 'min-h-[320px]' },
  },
  {
    type: 'CARD_GRID',
    order: 5,
    content: {
      columns: 1,
      items: [
        {
          icon: 'Phone',
          title: 'Haben Sie Fragen zu unseren Angeboten oder unserem Verein?',
          description: 'Besuchen Sie uns persönlich am Ludwigsplatz 9a oder rufen Sie uns direkt an (Mo–Fr: 09:00–17:00 Uhr). Telefon: <a href="tel:062130737271">0621 30737271</a>',
          linkUrl: '/kontakt',
          linkText: 'Kontaktformular',
        },
      ],
    },
    design: { padding: 'py-10', backgroundColor: 'bg-white' },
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
