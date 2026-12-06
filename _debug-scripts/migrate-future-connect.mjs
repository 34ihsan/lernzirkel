import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '@prisma/client';

const adapter = new PrismaPg(process.env.DATABASE_URL);
const prisma = new PrismaClient({ adapter });

const SLUG = 'projekte/future-connect';

const page = await prisma.page.findUnique({ where: { slug: SLUG }, include: { sections: true } });
if (!page) throw new Error('page not found: ' + SLUG);
if (page.sections.length > 0) {
  console.log(`Replacing ${page.sections.length} stale section(s).`);
  await prisma.section.deleteMany({ where: { pageId: page.id } });
}

await prisma.page.update({
  where: { slug: SLUG },
  data: {
    title: 'Future Connect – Generationen vernetzen für morgen',
    description: 'Ein generationenübergreifender Lern- und Begegnungsraum in Ludwigshafen: Jugendliche und Senior:innen lernen gemeinsam digitale Alltagsthemen.',
  },
});

const galleryImages = [
  { src: 'https://lernzirkel-online.de/wp-content/uploads/2026/05/GNS_5599-Gruppe-246x246.jpg', title: 'Tandem-Gruppe', caption: 'Gemeinsames Lernen im Workshop' },
  { src: 'https://lernzirkel-online.de/wp-content/uploads/2026/05/GNS_5603-Gruppe-Jubel-246x246.jpg', title: 'Erfolgreicher Abschluss', caption: 'Begeisterung über digitale Fortschritte' },
  { src: 'https://lernzirkel-online.de/wp-content/uploads/2026/05/MS26_32_-Premierungsveranstaltung-246x246.jpg', title: 'Prämierungsveranstaltung', caption: 'Anerkennung und feierliche Übergabe' },
  { src: 'https://lernzirkel-online.de/wp-content/uploads/2026/05/MS26_Workshop_73-246x246.jpg', title: 'Digital-Workshop', caption: 'Smartphone- & Tableteinweisung' },
  { src: 'https://lernzirkel-online.de/wp-content/uploads/2026/05/MS26_Workshop_74-246x246.jpg', title: 'Austausch auf Augenhöhe', caption: 'Jugendliche begleiten Senior:innen' },
];

const galleryHtml = galleryImages.map(img => `
      <div class="rounded-2xl overflow-hidden border border-gray-200 bg-slate-100">
        <div class="aspect-square relative w-full overflow-hidden">
          <img src="${img.src}" alt="${img.title}" class="w-full h-full object-cover" />
        </div>
        <div class="p-2.5 bg-white text-center">
          <p class="text-xs font-semibold text-gray-800">${img.title}</p>
        </div>
      </div>`).join('');

const sections = [
  {
    type: 'HERO',
    order: 0,
    content: {
      eyebrow: 'Gesellschaftliches Projekt · Laufzeit 2026',
      title: 'Future Connect – Generationen vernetzen für morgen',
      subtitle: 'Mit „Future Connect" schaffen der Lernzirkel Ludwigshafen e.V., Ela Frauennetzwerk e.V., Fontäne Kulturzentrum e.V. sowie der Seniorenrat Ludwigshafen einen generationenübergreifenden Lern- und Begegnungsraum in Ludwigshafen.',
      imageUrl: 'https://lernzirkel-online.de/wp-content/uploads/2026/05/KI-generiert-750x458.jpg',
    },
    design: { backgroundColor: '#0F4761', textColor: '#ffffff', padding: 'py-16', textAlign: 'text-center' },
  },
  {
    type: 'HTML',
    order: 1,
    content: {
      code: `
    <div class="max-w-4xl mx-auto space-y-8">
      <p>
        Die Projektidee entstand aus Gesprächen mit Jugendlichen und Studierenden, die ihr digitales Wissen nicht nur privat nutzen,
        sondern aktiv gesellschaftlich einbringen möchten – als Beitrag zu Solidarität, Nachbarschaft und einer zukunftsfähigen Stadtgesellschaft.
      </p>

      <div class="bg-sky-50/70 rounded-2xl p-6 border border-sky-100 space-y-3">
        <h3 class="text-base font-bold text-sky-900">Lernen auf Augenhöhe in Tandem-Workshops</h3>
        <p class="text-sm text-sky-950/90 leading-relaxed">
          Im Mittelpunkt des Projekts stehen regelmäßige Tandem-Workshops in Kleingruppen. Jugendliche und junge Erwachsene
          unterstützen Senior:innen praxisnah bei digitalen Alltagsthemen wie Smartphone-Nutzung, Online-Kommunikation,
          digitalen Anwendungen und Sicherheit im Internet. Gleichzeitig bringen ältere Teilnehmende ihre Lebens-,
          Berufs- und Alltagserfahrungen ein. Dadurch entsteht ein gegenseitiges Lernen auf Augenhöhe.
        </p>
      </div>

      <p>
        „Future Connect" greift zudem ein aktuelles gesellschaftliches Thema auf: die zunehmende Einsamkeit sowohl älterer als auch
        jüngerer Menschen. Durch regelmäßige Begegnungen, gemeinsame Lernprozesse und persönliche Gespräche entstehen neue soziale
        Kontakte und langfristige Verbindungen.
      </p>

      <p>
        Ein weiterer Schwerpunkt des Projekts ist die <strong>interkulturelle Öffnung</strong>. Viele beteiligte junge Menschen sind mehrsprachig
        und bringen unterschiedliche kulturelle Hintergründe mit. Dadurch entstehen neue Perspektiven, gegenseitiges Verständnis und ein
        respektvoller Dialog zwischen Generationen und Kulturen.
      </p>

      <div class="bg-slate-50 rounded-2xl p-6 sm:p-8 border border-slate-200/80 space-y-4">
        <h3 class="text-lg font-bold text-gray-900">Unsere Maßnahmen</h3>
        <ul class="space-y-2 text-sm text-gray-700 list-disc pl-6">
          <li>Vorbereitung und Qualifizierung junger Lernbegleiter:innen</li>
          <li>Gewinnung und Begleitung der Senior:innen</li>
          <li>Regelmäßige Tandem-Workshops zu digitalen Alltagsthemen</li>
          <li>Reflexions- und Austauschrunden</li>
          <li>Öffentlicher „Zukunftstag der Generationen" in Ludwigshafen</li>
          <li>Evaluation, Dokumentation und nachhaltige Weiterentwicklung des Projekts</li>
        </ul>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div class="p-5 rounded-2xl bg-amber-50/60 border border-amber-200/80">
          <span class="text-xs font-bold uppercase tracking-wider text-amber-800 block mb-1">Projektdauer</span>
          <p class="text-sm font-semibold text-gray-900">Das Projekt findet im Laufe des Jahres 2026 statt.</p>
        </div>
        <div class="p-5 rounded-2xl bg-emerald-50/60 border border-emerald-200/80">
          <span class="text-xs font-bold uppercase tracking-wider text-emerald-800 block mb-1">Ziel</span>
          <p class="text-sm font-semibold text-gray-900">Digitale Teilhabe stärken, gesellschaftlichen Zusammenhalt fördern und nachhaltige Begegnungsräume schaffen.</p>
        </div>
      </div>

      <div class="pt-6 border-t border-gray-100">
        <span class="text-xs font-bold uppercase tracking-wider text-gray-500 block mb-3">Förderung & Unterstützung</span>
        <div class="p-6 rounded-2xl bg-white border border-gray-200 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div>
            <h4 class="font-bold text-gray-900 text-sm">Gefördert mit freundlicher Unterstützung durch die BASF</h4>
            <p class="text-xs text-gray-500 mt-0.5">Gemeinsam für digitale Bildung, interkulturellen Dialog und gesellschaftliche Teilhabe in Ludwigshafen.</p>
          </div>
          <img src="https://lernzirkel-online.de/wp-content/uploads/2026/05/BASF-Logo-300x78.png" alt="BASF Logo" class="h-10 w-auto object-contain shrink-0" />
        </div>
      </div>

      <div class="pt-6 border-t border-gray-100 space-y-4">
        <h3 class="text-lg font-bold text-gray-900">Impressionen aus den Future Connect Workshops</h3>
        <div class="grid grid-cols-2 sm:grid-cols-3 gap-4">${galleryHtml}
        </div>
      </div>

      <div class="pt-6 border-t border-gray-100">
        <h4 class="text-xs font-bold uppercase tracking-wider text-gray-500 mb-3">Kooperationspartner</h4>
        <ul class="grid sm:grid-cols-2 gap-3 text-sm">
          <li class="p-3 rounded-xl bg-slate-50 border border-slate-100"><strong>Lernzirkel Ludwigshafen e.V.</strong> – Projektträger & Koordination</li>
          <li class="p-3 rounded-xl bg-slate-50 border border-slate-100"><strong>Ela Frauennetzwerk e.V.</strong> – Kooperationspartner</li>
          <li class="p-3 rounded-xl bg-slate-50 border border-slate-100"><strong>Fontäne Kulturzentrum e.V.</strong> – Kooperationspartner</li>
          <li class="p-3 rounded-xl bg-slate-50 border border-slate-100"><strong>Seniorenrat Ludwigshafen</strong> – Kooperationspartner</li>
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
      eyebrow: 'Mitmachen & Fragen',
      title: 'Interesse an Future Connect?',
      subtitle: 'Ob als junger Lernbegleiter oder als teilnehmender Senior – wir freuen uns über Ihre Kontaktaufnahme!',
      columns: 2,
      items: [
        {
          icon: 'MapPin',
          title: 'Ort der Workshops',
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
