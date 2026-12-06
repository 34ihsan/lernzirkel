import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '@prisma/client';

const adapter = new PrismaPg(process.env.DATABASE_URL);
const prisma = new PrismaClient({ adapter });

const SLUG = 'projekte/wettbewerbe/bildungsmesse';

const page = await prisma.page.findUnique({ where: { slug: SLUG }, include: { sections: true } });
if (!page) throw new Error('page not found: ' + SLUG);
if (page.sections.length > 0) {
  await prisma.section.deleteMany({ where: { pageId: page.id } });
}

await prisma.page.update({
  where: { slug: SLUG },
  data: {
    title: 'Bildungsmesse – Jährliche Messe für Schüler-Experimente & Projekte',
    description: 'Die Bildungsmesse des Lernzirkel Ludwigshafen e.V. findet einmal im Jahr statt: Schülerteams präsentieren eigene Experimente an Messeständen und forschen gemeinsam mit anschließender Prämierung.',
  },
});

const pillars = [
  ['Experimentieren & Forschen', 'Naturwissenschaftliche Phänomene und technische Zusammenhänge werden durch anschauliche Versuche begreifbar gemacht.'],
  ['Teamarbeit in Kleingruppen', 'Schülerinnen und Schüler erarbeiten ihre Projekte gemeinsam in Teams, verteilen Aufgaben und stärken ihre Kooperationsfähigkeit.'],
  ['Eigene Messestände', 'Jede Gruppe gestaltet einen eigenen Stand, präsentiert ihre Versuche live vor Publikum und beantwortet neugierige Fragen.'],
  ['Würdigung & Prämierung', 'Eine Jury bewertet alle Einreichungen. Zum Abschluss wird die Gruppe mit dem besten Projekt feierlich als Gewinner gekürt.'],
];
const pillarsHtml = pillars.map(([t, d]) => `
        <div class="p-5 rounded-2xl border border-amber-200/70 bg-amber-50/40">
          <h3 class="font-bold text-base text-gray-900 mb-2">${t}</h3>
          <p class="text-xs text-gray-600 leading-relaxed">${d}</p>
        </div>`).join('');

const steps = [
  ['01', 'Themenfindung & Projektentwicklung', 'Schüler:innen wählen ein spannendes Thema aus Naturwissenschaft, Technik oder Umwelt und planen in Kleingruppen ihren Versuchsaufbau.'],
  ['02', 'Vorbereitung & Versuchsaufbau', 'Mit Unterstützung von Lehrkräften und Betreuern werden Experimente getestet, Anschauungsmaterialien erstellt und Messestände vorbereitet.'],
  ['03', 'Der Messetag & Live-Vorführungen', 'Die Stände öffnen für Besucher:innen, Familien, Mitschüler:innen und Gäste. Die Gruppen führen ihre Experimente live vor.'],
  ['04', 'Jurybewertung & Feierliche Siegerehrung', 'Eine unabhängige Jury begutachtet jedes Projekt. Das überzeugendste Team gewinnt den Hauptpreis, und alle Teilnehmenden erhalten eine Urkunde.'],
];
const stepsHtml = steps.map(([n, t, d]) => `
        <div class="p-4 rounded-xl bg-white border border-gray-200 flex items-start gap-3.5">
          <span class="text-lg font-extrabold text-amber-600 font-mono shrink-0">${n}</span>
          <div>
            <h4 class="font-bold text-xs text-gray-900">${t}</h4>
            <p class="text-[11px] text-gray-500 mt-0.5 leading-relaxed">${d}</p>
          </div>
        </div>`).join('');

const topicAreas = ['Naturwissenschaften & Chemie', 'Physik & Mechanik', 'Biologie & Ökologie', 'Umweltschutz & Nachhaltigkeit', 'Technik, Elektronik & Robotik', 'Kreative Erfindungen im Alltag'];
const topicsHtml = topicAreas.map(t => `<span class="px-3 py-1.5 rounded-lg bg-white border border-gray-200 text-xs font-medium text-slate-700">${t}</span>`).join('\n          ');

const highlights = [
  'Einmal im Jahr stattfindende Leistungsschau und Bildungsfest',
  'Aktive Förderung der Freude am Lernen, Forschen und Experimentieren',
  'Praktische Erfahrung im Präsentieren vor Publikum und Jury',
  'Stärkung von Selbstvertrauen, Teamgeist und Sprachkompetenz',
  'Feierliche Kür des besten Projekts mit Auszeichnungen und Urkunden',
  '100% kostenfreie Teilnahme für alle Schülerinnen und Schüler',
];
const highlightsHtml = highlights.map(h => `<div class="flex items-start gap-3"><span class="text-emerald-600">✓</span><span>${h}</span></div>`).join('');

const sections = [
  {
    type: 'HERO',
    order: 0,
    content: {
      eyebrow: 'Bildungsmesse & Wettbewerb · 1x jährlich · Kostenlos',
      title: 'Bildungsmesse',
      subtitle: 'Begeisterung für Lernen, Forschen und Experimentieren – Schülerteams präsentieren eigene Entdeckungen an interaktiven Messeständen.',
      imageUrl: 'https://lernzirkel-online.de/wp-content/uploads/2016/08/Download-2-1.jpg',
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
        <p class="text-base sm:text-lg font-medium leading-relaxed">
          Unsere <strong>Bildungsmesse</strong> findet <strong>einmal im Jahr</strong> statt. Ziel dieser Veranstaltung ist es, die <strong>Motivation am Lernen und Experimentieren</strong> nachhaltig zu fördern.
        </p>
        <p class="text-sm text-slate-600 mt-2">
          Schüler und Schülerinnen bereiten in kleinen Gruppen Experimente und Projekte vor, die sie dann auf der Bildungsmesse an eigenen Ständen präsentieren.
        </p>
      </div>

      <section>
        <h2 class="text-xl font-bold text-gray-900 mb-3">Lernen durch Erleben und Ausprobieren</h2>
        <p class="mb-3">Auf der Bildungsmesse stehen die Kinder und Jugendlichen im Mittelpunkt: Sie werden selbst zu Forscherinnen und Forschern. Statt reiner Theorie lernen sie wissenschaftliche Zusammenhänge durch eigene Versuche kennen und erfahren, wie spannend und alltagsnah Bildung sein kann.</p>
        <p>Dafür werden einzelne Messestände aufgebaut, die von den Besucherinnen und Besuchern bestaunt und interaktiv erkundet werden können. Mitschüler:innen, Eltern, Lehrkräfte und Interessierte aus der Stadtgesellschaft sind herzlich eingeladen, mitzumachen und sich inspirieren zu lassen.</p>
      </section>

      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">${pillarsHtml}
      </div>

      <section>
        <h3 class="text-lg font-bold text-gray-900 mb-1">Der Ablauf: Vom Einfall zur Auszeichnung</h3>
        <p class="text-sm text-gray-600 mb-3">So entsteht ein erfolgreicher Beitrag für die Bildungsmesse:</p>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3.5">${stepsHtml}
        </div>
      </section>

      <div class="p-6 rounded-2xl bg-amber-900 text-white">
        <span class="text-xs font-bold uppercase tracking-wider text-amber-300 block mb-2">Höhepunkt der Bildungsmesse</span>
        <h3 class="text-lg font-bold text-white mb-2">Feierliche Prämierung des Siegerprojekts</h3>
        <p class="text-sm sm:text-base leading-relaxed text-amber-100">
          Zum krönenden Abschluss der Messe wird <strong>die Gruppe mit dem besten Projekt zum Gewinner gekürt</strong>. Neben dem begehrten Siegerpreis erhalten alle beteiligten Kinder und Jugendlichen Anerkennung und Urkunden für ihren engagierten Einsatz.
        </p>
      </div>

      <div class="bg-slate-50 rounded-2xl p-6 sm:p-8 border border-slate-200/80 space-y-4">
        <h3 class="text-lg font-bold text-gray-900">Vielfältige Themenwelten auf der Messe</h3>
        <p class="text-sm text-gray-700 leading-relaxed">Die Experimente und Projekte umfassen ein breites Spektrum an alltagsnahen und naturwissenschaftlichen Fachgebieten:</p>
        <div class="flex flex-wrap gap-2 pt-1">
          ${topicsHtml}
        </div>
      </div>

      <section>
        <h3 class="text-lg font-bold text-gray-900 mb-3">Die Bildungsmesse auf einen Blick</h3>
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
      eyebrow: 'Mitmachen & Besuchen',
      title: 'Fragen zur Bildungsmesse?',
      subtitle: 'Möchten Sie mit einer Schülergruppe teilnehmen oder als Besucher dabei sein? Unser Team berät Sie gerne.',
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
          title: 'Jetzt anmelden',
          description: 'Kontaktieren Sie uns für weitere Informationen zur Teilnahme.',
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
