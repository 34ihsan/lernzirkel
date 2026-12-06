import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '@prisma/client';

const adapter = new PrismaPg(process.env.DATABASE_URL);
const prisma = new PrismaClient({ adapter });

const SLUG = 'projekte/sprach-cafe';

const page = await prisma.page.findUnique({ where: { slug: SLUG }, include: { sections: true } });
if (!page) throw new Error('page not found: ' + SLUG);
if (page.sections.length > 0) {
  await prisma.section.deleteMany({ where: { pageId: page.id } });
}

await prisma.page.update({
  where: { slug: SLUG },
  data: {
    title: 'Sprach Café – Deutsch sprechen, begegnen & austauschen',
    description: 'In entspannter Atmosphäre bei Kaffee und Kuchen Deutschkenntnisse üben und neue Leute kennenlernen. Immer montags von 15:00 bis 16:30 Uhr im Lernzirkel Ludwigshafen e.V. Kostenlos!',
  },
});

const topics = [
  ['Land, Leute & Region', ['Ludwigshafen und die Metropolregion – Vom Odenwald in die Pfalz', 'Geschichtliches, Sehenswürdigkeiten & Ausflugsmöglichkeiten', 'Besonderheiten von Stadt- und Landleben in der Region']],
  ['Politik, Freiheit & Demokratie', ['Einbürgerungstest als Weg, sich mit Deutschland vertraut zu machen', 'Demokratie, Rechtsstaat und das Wahlsystem verstehen', '„Frei sein oder Frei haben?"']],
  ['Familie, Sitten & Bräuche', ['Feste und Feiertage im Jahreskreis (Weihnachten, Ostern, Advent etc.)', 'Bedeutung von Bräuchen und wie sie gefeiert werden', 'Interkultureller Austausch über Traditionen der Herkunftsländer']],
  ['Alltagsleben & Soziales Miteinander', ['Familie, Kindererziehung und Generationendialog', 'Freunde, Nachbarschaft & Gemeinschaftsleben in Ludwigshafen', 'Haustiere und das Zusammenleben im Wohnumfeld']],
  ['Rollenbilder: Mann & Frau', ['Erwartungen, Hoffnungen und Rollenverständnis im Wandel', 'Frauen im Alltag und Beruf', 'Konstruktiver Umgang mit Missverständnissen und Konflikten']],
  ['Gesundheit & Versorgung', ['Das deutsche Gesundheitssystem und Krankenversicherung', 'Der richtige Ablauf beim Arztbesuch und in der Apotheke', 'Notfallkontakte, Vorsorgeuntersuchungen und Medikamente']],
  ['Wohnen & Mietkultur', ['Mietverträge, Rechte und Pflichten als Mieter:in', 'Hausordnungen, Ruhezeiten und gutes Nachbarschaftsverhältnis', 'Wohnungssuche, Mülltrennung und Recycling']],
  ['Essen & Trinken', ['Einkäufe: Supermarkt, Wochenmärkte und Hofläden', 'Regionale Spezialitäten der Pfalz und internationale Küche', 'Ernährungsgewohnheiten und kulinarischer Austausch']],
  ['Kommunikation & Digitale Welt', ['Umgangsformen, Höflichkeit und alltägliche Sprachgewohnheiten', 'Digitalisierung im Alltag, Internetnutzung & E-Mails', 'Datenschutz und sicheres Verhalten im Netz']],
  ['Bildung, Kita & Schule', ['Das Schulsystem in Rheinland-Pfalz und individuelle Förderung', 'Ausbildungsmöglichkeiten und weiterführende Bildungswege', 'Kindertagesstätte (Kita), Vorschule und Frühförderung']],
  ['Beruf, Arbeitswelt & Karriere', ['Arbeitsmarkt, Berufseinstieg und Arbeitsplatzkultur', 'Eigene Talente, Begabungen und berufliche Qualifikationen', 'Karrierechancen, Weiterbildung und Zertifizierungen']],
  ['Umwelt, Natur & Mobilität', ['Mülltrennung, Umweltschutz und Energiesparen im Haushalt', 'ÖPNV (Bus & Bahn in Ludwigshafen/Mannheim) und Fernreisen', 'Fahrradfahren, Verkehrsregeln und umweltfreundliche Fortbewegung']],
  ['Freizeit, Kultur & Reisen', ['Sport, Vereine, Theater, Konzerte, Kino und Ausstellungen', 'Lokale Feste und Kulturangebote in Ludwigshafen', 'Reisen, Urlaubsziele und der Austausch schöner Erinnerungen']],
  ['Prävention & Sicherheit', ['Suchtprävention und gesunder Umgang mit Smartphone & Internet', 'Schutz vor Kostenfallen, Abofallen und Überschuldung', 'Wichtige Beratungsstellen und Unterstützung in Notlagen']],
];
const topicsHtml = topics.map(([cat, items]) => `
        <div class="p-5 rounded-2xl border border-amber-100 bg-amber-50/40">
          <h3 class="font-bold text-sm text-gray-900 mb-2">${cat}</h3>
          <ul class="space-y-1 text-xs text-gray-700 list-disc pl-4">
            ${items.map(i => `<li>${i}</li>`).join('\n            ')}
          </ul>
        </div>`).join('');

const benefits = [
  'Lockere, freundliche Atmosphäre bei Kaffee, Tee und Gebäck',
  'Kein Notendruck, keine Prüfungen – freies Sprechen ohne Angst vor Fehlern',
  'Neue Kontakte zu Menschen aus über 25 verschiedenen Nationen',
  'Erweiterung des Alltagswortschatzes und interkulturelle Wissensvermittlung',
  'Erfahrene Moderator:innen leiten die Gesprächsrunden an',
  'Vollständig kostenlos – barrierefreier Zugang für alle',
];
const benefitsHtml = benefits.map(b => `<div class="flex items-start gap-2"><span class="text-emerald-600">✓</span><span>${b}</span></div>`).join('');

const sections = [
  {
    type: 'HERO',
    order: 0,
    content: {
      eyebrow: 'Offener Begegnungsort · Montags 15:00–16:30 Uhr · Kostenlos · Ab Niveau A2',
      title: 'Sprach Café Ludwigshafen',
      subtitle: 'Deutschkenntnisse im Alltag vertiefen, neue Leute kennenlernen und Erfahrungen austauschen – bei Kaffee und Kuchen.',
      imageUrl: 'https://lernzirkel-online.de/wp-content/uploads/2021/11/Design-ohne-Titel-3.png',
    },
    design: { backgroundColor: '#0F4761', textColor: '#ffffff', padding: 'py-16', textAlign: 'text-center' },
  },
  {
    type: 'HTML',
    order: 1,
    content: {
      code: `
    <div class="max-w-4xl mx-auto space-y-8">
      <div class="p-6 rounded-2xl bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200">
        <div class="flex items-center gap-2 text-amber-900 font-bold text-base sm:text-lg mb-2">
          <span>Das Sprach Café findet immer montags von 15:00 bis 16:30 Uhr statt!</span>
        </div>
        <p class="text-sm text-slate-700 leading-relaxed">
          Sie haben die Möglichkeit, in gemütlicher Runde bei Kaffee und Kuchen neue Menschen aus der Region kennenzulernen und Ihre Deutschkenntnisse aktiv im Alltag zu üben und zu verbessern.
        </p>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        <div class="p-4 rounded-xl bg-slate-50 border border-slate-200/80 text-center">
          <span class="text-[11px] font-bold uppercase tracking-wider text-emerald-700 block">Teilnahme</span>
          <p class="text-sm font-bold text-gray-900">Vollständig kostenlos</p>
        </div>
        <div class="p-4 rounded-xl bg-slate-50 border border-slate-200/80 text-center">
          <span class="text-[11px] font-bold uppercase tracking-wider text-sky-700 block">Voraussetzung</span>
          <p class="text-sm font-bold text-gray-900">Mindestens Niveau A2</p>
        </div>
        <div class="p-4 rounded-xl bg-slate-50 border border-slate-200/80 text-center">
          <span class="text-[11px] font-bold uppercase tracking-wider text-amber-700 block">Teilnahmeform</span>
          <p class="text-sm font-bold text-gray-900">Anmeldung erbeten</p>
        </div>
      </div>

      <div class="p-5 rounded-2xl bg-white border border-gray-200 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <h4 class="font-bold text-sm text-gray-900">Offizieller SprachCafé Flyer</h4>
          <p class="text-xs text-gray-500">Alle Informationen und Termine auf einen Blick</p>
        </div>
        <a href="https://lernzirkel-online.de/wp-content/uploads/2024/12/Sprach-Cafe-flyer.jpg" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-2 px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white font-semibold text-xs rounded-xl transition">Flyer ansehen / herunterladen</a>
      </div>

      <section>
        <span class="text-xs font-bold uppercase tracking-wider text-amber-800 block mb-1">Inhalte & Gesprächsthemen</span>
        <h2 class="text-xl sm:text-2xl font-bold text-gray-900 mb-2">Vielfältige Themenschwerpunkte im Sprach Café</h2>
        <p class="text-sm text-gray-600 mb-4">In jeder Sitzung widmen wir uns alltagsnahen, spannenden Themen, die Sie unmittelbar in Ihrem Leben in Deutschland unterstützen:</p>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">${topicsHtml}
        </div>
      </section>

      <div class="bg-slate-50 rounded-2xl p-6 sm:p-8 border border-slate-200/80 space-y-4">
        <h3 class="text-lg font-bold text-gray-900">Warum sich der Besuch im Sprach Café lohnt</h3>
        <p class="text-sm text-gray-700 leading-relaxed">
          Sprache lernt man am nachhaltigsten durch aktives Sprechen und Zuhören! Im Sprach Café bieten wir Ihnen einen geschützten Raum, in dem Sie frei sprechen können, ohne Angst vor grammatikalischen Fehlern haben zu müssen. Unsere ehrenamtlichen Moderator:innen unterstützen Sie einfühlsam und helfen bei Wortschatzfragen.
        </p>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-gray-700 pt-2">${benefitsHtml}</div>
      </div>

      <div class="p-6 rounded-2xl bg-amber-900 text-white">
        <h3 class="text-lg font-bold text-amber-100 mb-2">Wir freuen uns auf Sie!</h3>
        <p class="text-sm text-amber-200/90 leading-relaxed">
          Egal ob Sie neu in Ludwigshafen angekommen sind oder schon länger hier leben und Ihr Deutsch für Alltag und Beruf auffrischen möchten: Bei uns sind Sie herzlich willkommen. Kommen Sie vorbei und bringen Sie gute Laune mit!
        </p>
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
      eyebrow: 'Anmeldung & Fragen',
      title: 'Machen Sie mit!',
      subtitle: 'Wir bitten um kurze vorherige Anmeldung per E-Mail oder Telefon, damit wir Kaffee und Plätze vorbereiten können.',
      columns: 2,
      items: [
        {
          icon: 'MapPin',
          title: 'Treffpunkt & Zeit',
          description: 'Lernzirkel Ludwigshafen e.V.<br/>Ludwigsplatz 9a, 67059 Ludwigshafen<br/>Jeden Montag, 15:00–16:30 Uhr<br/>Telefon: 0621 30737271',
          email: 'info@lernzirkel-online.de',
        },
        {
          icon: 'ArrowRight',
          title: 'Jetzt anmelden',
          description: 'Melden Sie sich vorab per Kontaktformular oder Telefon an.',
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
