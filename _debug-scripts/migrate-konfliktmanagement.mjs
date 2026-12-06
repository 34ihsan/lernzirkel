import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '@prisma/client';

const adapter = new PrismaPg(process.env.DATABASE_URL);
const prisma = new PrismaClient({ adapter });

const SLUG = 'projekte/konfliktmanagement';

const page = await prisma.page.findUnique({ where: { slug: SLUG }, include: { sections: true } });
if (!page) throw new Error('page not found: ' + SLUG);
if (page.sections.length > 0) {
  await prisma.section.deleteMany({ where: { pageId: page.id } });
}

await prisma.page.update({
  where: { slug: SLUG },
  data: {
    title: 'Projekt: „Stark im Umgang mit Konflikten und Krisen – Kompetenzen für Engagierte“',
    description: 'Qualifizierungsworkshops in Ludwigshafen: Resilienz, Gewaltfreie Kommunikation, Deeskalation und Krisenkompetenz für ehrenamtlich Engagierte – gefördert durch die Deutsche Postcode Lotterie.',
  },
});

const modules = [
  ['Modul 1', '05.09.2026', '12:00 – 15:30 Uhr', 'Konflikte verstehen & konstruktiv lösen', 'Konfliktdynamiken analysieren, Ursachen und Eskalationsstufen frühzeitig erkennen sowie deeskalierende Handlungsmethoden erarbeiten.'],
  ['Modul 2', '18.09.2026', '16:00 – 19:30 Uhr', 'Resilienz & Selbstfürsorge stärken', 'Wahrnehmung eigener Belastungsgrenzen, Burnout-Prävention, emotionale Stabilität und gesunde Grenzziehung im anspruchsvollen Ehrenamt.'],
  ['Modul 3', '26.09.2026', '12:00 – 15:30 Uhr', 'Gewaltfreie Kommunikation (GFK)', 'Bedürfnisorientierte Gesprächsführung nach Marshall Rosenberg: Beobachten ohne zu bewerten, Gefühle klären und lösungsorientierte Bitten formulieren.'],
  ['Modul 4', '10.10.2026', '12:00 – 15:30 Uhr', 'Krisenbewältigung & Handlungssicherheit', 'Souveränes, klares Handeln in akuten Not- und Krisensituationen, emotionale Erste Hilfe und Kooperation mit professionellen Unterstützungsstrukturen.'],
  ['Modul 5', '17.10.2026', '12:00 – 15:30 Uhr', 'Praxisorientiertes Lernen durch Interaktion', 'Praxisnahe Rollenspiele, Simulation realer Alltagssituationen und die Bearbeitung konkreter Fallbeispiele direkt aus dem Engagement der Teilnehmenden.'],
  ['Modul 6', '24.10.2026', '12:00 – 15:30 Uhr', 'Peer-Coaching, Vernetzung & Engagement', 'Kollegiale Beratung unter Engagierten, nachhaltiger Netzwerkaufbau zwischen Initiativen und Weitergabe von Kompetenzen als Multiplikator:innen.'],
];
const modulesHtml = modules.map(([nr, date, time, title, desc]) => `
        <div class="p-5 rounded-2xl border border-l-4 border-l-purple-500 bg-purple-50/40">
          <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 mb-2">
            <div class="flex items-center gap-2">
              <span class="text-xs font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-md bg-white">${nr}</span>
              <h4 class="font-bold text-base text-gray-900">${title}</h4>
            </div>
            <div class="text-xs font-semibold text-slate-600">${date} · ${time}</div>
          </div>
          <p class="text-sm text-gray-600 leading-relaxed mt-1">${desc}</p>
        </div>`).join('');

const highlights = [
  'Praxisnahe Workshops statt trockener Theorie (Rollenspiele, Fallbeispiele & Reflexion)',
  'Vermittlung konkreter Deeskalations- und Kommunikationsstrategien',
  'Stärkung der mentalen Widerstandskraft und Burnout-Prävention im Ehrenamt',
  'Interkultureller Austausch auf Augenhöhe zwischen Aktiven unterschiedlicher Initiativen',
  'Nachhaltiger Multiplikationseffekt durch kollegiales Peer-Coaching',
  'Vollständig kostenlose Teilnahme durch die Förderung der Postcode Lotterie',
];
const highlightsHtml = highlights.map(h => `<li class="flex items-start gap-3"><span class="text-emerald-600">✓</span><span>${h}</span></li>`).join('');

const sections = [
  {
    type: 'HERO',
    order: 0,
    content: {
      eyebrow: 'Qualifizierung & Resilienz · Workshop-Reihe Herbst 2026 · Kostenlos',
      title: 'Projekt: „Stark im Umgang mit Konflikten und Krisen – Kompetenzen für Engagierte“',
      subtitle: 'Psychosoziale Kompetenzen, Deeskalation und Resilienz für ehrenamtlich Engagierte in Ludwigshafen.',
      imageUrl: 'https://lernzirkel-online.de/wp-content/uploads/2026/05/KI-generiertes-Symbolbild-750x458.jpg',
    },
    design: { backgroundColor: '#0F4761', textColor: '#ffffff', padding: 'py-16', textAlign: 'text-center' },
  },
  {
    type: 'HTML',
    order: 1,
    content: {
      code: `
    <div class="max-w-4xl mx-auto space-y-8">
      <div class="p-6 rounded-2xl bg-gradient-to-r from-purple-50 to-sky-50 border border-purple-100">
        <p class="text-base sm:text-lg font-medium leading-relaxed">
          Der <strong>Lernzirkel Ludwigshafen e.V.</strong> setzt gemeinsam mit dem <strong>Ela Frauennetzwerk e.V.</strong> das
          Projekt <em>„Stark im Umgang mit Konflikten und Krisen – Kompetenzen für Engagierte"</em> um.
        </p>
        <p class="mt-2 text-sm text-slate-600">
          Das Projekt richtet sich an ehrenamtlich engagierte Menschen, die sich aktiv für Integration, Bildung,
          gesellschaftliche Teilhabe und sozialen Zusammenhalt einsetzen – insbesondere an Menschen mit eigener
          Migrationsgeschichte in Vereinen, Initiativen und Nachbarschaftsprojekten.
        </p>
      </div>

      <section>
        <h2 class="text-xl font-bold text-gray-900 mb-3">Herausforderungen im ehrenamtlichen Alltag begegnen</h2>
        <p class="mb-3">
          Ehrenamtliches Engagement ist eine tragende Säule unserer Gesellschaft. Viele engagierte Menschen unterstützen
          Geflüchtete, begleiten Kinder und Jugendliche, organisieren Bildungsangebote oder schaffen Begegnungsräume für
          unterschiedliche Kulturen und Generationen. Gleichzeitig steigen die Herausforderungen im sozialen Alltag stetig an.
          Konflikte innerhalb von Gruppen, emotionale Belastungen, Kommunikationsprobleme oder der Umgang mit Menschen in
          Krisensituationen gehören mittlerweile häufig zum Alltag vieler Engagierter.
        </p>
        <p>
          Gerade Menschen, die sich langfristig ehrenamtlich einsetzen, stoßen dabei oft an persönliche Grenzen. Fehlende
          Strategien im Umgang mit Konflikten, Stress oder psychischer Belastung führen nicht selten zu Überforderung,
          Unsicherheit oder Rückzug aus dem Engagement. Das Projekt möchte deshalb gezielt psychosoziale Kompetenzen stärken
          und ehrenamtlich Engagierte nachhaltig unterstützen.
        </p>
      </section>

      <section class="space-y-3">
        <span class="text-xs font-bold uppercase tracking-wider text-purple-700 block">Qualifizierungsprogramm</span>
        <h3 class="text-xl font-bold text-gray-900">6 interaktive Module unter fachkundiger Leitung</h3>
        <p class="text-sm text-gray-600">In 6 praxisnahen Workshops lernen Sie, Konflikte frühzeitig zu erkennen, Gelassenheit in Krisen zu bewahren und Ihre persönliche Resilienz zu stärken:</p>
        <div class="grid grid-cols-1 gap-3.5">${modulesHtml}
        </div>
      </section>

      <div class="bg-slate-50 rounded-2xl p-6 sm:p-8 border border-slate-200/80 space-y-4">
        <h3 class="text-lg font-bold text-gray-900">Praxisorientiertes Lernen statt trockener Theorie</h3>
        <p class="text-sm text-gray-700 leading-relaxed">
          Die Workshops orientieren sich stark an den Erfahrungen und Herausforderungen der Teilnehmenden. Statt rein theoretischer
          Wissensvermittlung setzt das Projekt bewusst auf interaktive Methoden: Durch Rollenspiele, Gruppenarbeiten,
          reale Fallbeispiele und gemeinsame Reflexionsphasen werden alltägliche Situationen bearbeitet und konkrete Handlungsoptionen entwickelt.
        </p>
        <p class="text-sm text-gray-700 leading-relaxed">
          Ein besonderer Schwerpunkt liegt auf der Förderung einer <strong>wertschätzenden Kommunikationskultur</strong> und der Stärkung
          sozialer Handlungssicherheit. Die Teilnehmenden lernen, Konflikte frühzeitig zu erkennen, Eskalationen vorzubeugen und schwierige
          Gespräche respektvoll und lösungsorientiert zu führen.
        </p>
      </div>

      <div class="p-6 rounded-2xl bg-sky-900 text-white">
        <span class="text-xs font-bold uppercase tracking-wider text-sky-300 block mb-2">Nachhaltiger Ansatz & Multiplikation</span>
        <p class="text-sm sm:text-base leading-relaxed text-sky-100">
          Die Teilnehmenden sollen die erworbenen Kompetenzen nicht nur für sich persönlich nutzen, sondern diese auch in ihre Vereine,
          Initiativen und Netzwerke weitertragen. Durch den Aufbau von <strong>Peer-Coaching-Strukturen</strong> und regelmäßigen Austauschformaten
          entsteht ein nachhaltiger Multiplikationseffekt, der weit über die eigentliche Projektlaufzeit hinauswirkt.
        </p>
      </div>

      <section>
        <h3 class="text-lg font-bold text-gray-900 mb-3">Ziele und Nutzen für Teilnehmende</h3>
        <ul class="space-y-2 text-sm text-gray-700">${highlightsHtml}</ul>
      </section>

      <div class="pt-6 border-t border-gray-100">
        <span class="text-xs font-bold uppercase tracking-wider text-gray-500 block mb-2">Förderung & Unterstützung</span>
        <div class="p-6 rounded-2xl bg-white border border-gray-200 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div>
            <h4 class="font-bold text-sm text-gray-900">Diese Maßnahme wird mit Unterstützung der Deutschen Postcode Lotterie durchgeführt</h4>
            <p class="text-xs text-gray-500 mt-0.5">Förderung von sozialem Zusammenhalt, Chancengleichheit, Demokratieförderung und interkulturellem Dialog.</p>
          </div>
          <img src="https://lernzirkel-online.de/wp-content/uploads/2026/05/PL_Foerderlogo_rot-1024x337.png" alt="Förderlogo Deutsche Postcode Lotterie" class="h-14 w-auto object-contain shrink-0" />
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
      eyebrow: 'Eckdaten & Anmeldung',
      title: 'Workshop-Details',
      columns: 2,
      items: [
        {
          icon: 'Calendar',
          title: 'Umfang, Ort & Kosten',
          description: '6 Module von September bis Oktober 2026 · 100% kostenlos (vollständig gefördert)<br/>Bad-Aussee-Straße 51, 67069 Oppau / Ludwigshafen<br/>Zielgruppe: Ehrenamtlich Engagierte, Multiplikatoren & Aktive<br/>Telefon: 0621 30737271',
          email: 'projekt@lernzirkel-online.de',
        },
        {
          icon: 'ArrowRight',
          title: 'Jetzt Platz sichern',
          description: 'Da die Teilnehmerzahl begrenzt ist, bitten wir um vorherige Anmeldung per E-Mail oder Kontaktformular.',
          linkUrl: '/kontakt',
          linkText: 'Zur Anmeldung / Kontakt',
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
