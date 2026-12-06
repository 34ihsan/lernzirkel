import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '@prisma/client';

const adapter = new PrismaPg(process.env.DATABASE_URL);
const prisma = new PrismaClient({ adapter });

const SLUG = 'beratung/mfd';

const page = await prisma.page.findUnique({ where: { slug: SLUG }, include: { sections: true } });
if (!page) throw new Error('page not found: ' + SLUG);
if (page.sections.length > 0) {
  // Mevcut DB içeriği Eylül 2026'dan kalma eski/eksik admin denemesi (iletişim kartı, obfuscated
  // email yok, bozuk HTML listeleri) — şu an canlıda görünen StaticMFDPage'den daha az kapsamlı.
  // O yüzden mevcut bölümleri silip güncel statik sayfadan birebir türetilmiş içerikle değiştiriyoruz.
  console.log(`Replacing ${page.sections.length} stale section(s) with fresh content derived from the current static page.`);
  await prisma.section.deleteMany({ where: { pageId: page.id } });
}

await prisma.page.update({
  where: { slug: SLUG },
  data: {
    title: 'Migrationsfachdienst (MFD)',
    description: 'Der Migrationsfachdienst bietet individuelle Unterstützung für Migrant*innen und Geflüchtete in Rhein-Pfalzkreis und Ludwigshafen.',
  },
});

const sections = [
  {
    type: 'HERO',
    order: 0,
    content: {
      eyebrow: 'Migrationsberatung Rhein-Pfalzkreis',
      title: 'Migrationsfachdienst (MFD)',
      subtitle: 'Der Migrationsfachdienst bietet individuelle Unterstützung für Migrant*innen und Geflüchtete: Asylsuchende, Geduldete, Menschen ohne Papier (sog. „Illegale“), Zugewanderte.',
    },
    design: { backgroundColor: '#0F4761', textColor: '#ffffff', padding: 'py-16', textAlign: 'text-center' },
  },
  {
    type: 'CARD_GRID',
    order: 1,
    content: {
      eyebrow: 'Kontakt & Sprechstunden',
      columns: 1,
      items: [
        {
          icon: 'Clock',
          title: 'Ansprechpartner/in: Frau Günay und Herr Seker',
          email: 'beratung.mfd@lernzirkel-online.de',
          description:
            '<p><strong>Telefon:</strong> <a href="tel:+4915733900681">+49 157 339 00 681</a></p>' +
            '<p><strong>Sprechstunden (NUR MIT TERMIN!):</strong><br/>Mo – Do: 9:00 – 15:00 Uhr<br/><span style="color:#dc2626;font-weight:600">Freitags geschlossen!</span></p>' +
            '<p><strong>Ort:</strong> Ludwigsplatz 9a, 67059 Ludwigshafen · Tel. 0621 307 372 71</p>' +
            '<p><strong>Beratungssprachen:</strong> Deutsch, Arabisch, Englisch und Türkisch</p>',
        },
      ],
    },
    design: { padding: 'py-8', backgroundColor: 'bg-white' },
  },
  {
    type: 'HTML',
    order: 2,
    content: {
      code: `
    <div class="grid md:grid-cols-2 gap-12 py-8">
      <div>
        <h3 class="text-2xl font-bold mb-6">Wir beraten und helfen bei:</h3>
        <ul class="space-y-3 list-disc pl-5">
          <li>Allgemeinen Fragen zum täglichen Leben in Deutschland</li>
          <li>Fragen zu Kindergarten, Vorschule, Schule und Studium</li>
          <li>Beruf und Arbeit</li>
          <li>Fragen zu medizinischer Versorgung</li>
          <li>Sprachkursvermittlung</li>
          <li>Persönlichen Konflikten und Problemen, z.B. durch Diskriminierung</li>
          <li>Weiterleitung an andere soziale Dienste und Institutionen</li>
        </ul>

        <h3 class="text-2xl font-bold mt-10 mb-6">Verfahrensberatung & Asylverfahren:</h3>
        <ul class="space-y-3 list-disc pl-5">
          <li>Fragen zum Asyl- und Aufenthaltsrecht</li>
          <li>Familienzusammenführung</li>
          <li>Rückkehrberatung</li>
        </ul>
      </div>

      <div>
        <h4 class="font-bold mb-4 flex items-center gap-2">Information in other languages</h4>
        <div class="space-y-3">
          <a href="https://lernzirkel-online.de/we-can-answer-your-questions-and-help-mfd" target="_blank" rel="noopener noreferrer" class="block p-3 rounded-lg border border-gray-100 hover:bg-gray-50">🇬🇧 English</a>
          <a href="https://lernzirkel-online.de/nous-vous-aidons-et-repondons-a-vos-questions-dans-les-domaines-suivantes" target="_blank" rel="noopener noreferrer" class="block p-3 rounded-lg border border-gray-100 hover:bg-gray-50">🇫🇷 Français</a>
          <a href="https://lernzirkel-online.de/migrationsfachdienst-arabisch" target="_blank" rel="noopener noreferrer" class="block p-3 rounded-lg border border-gray-100 hover:bg-gray-50">🇸🇦 Arabic (عربي)</a>
        </div>
      </div>
    </div>

    <div class="border-t border-gray-200 pt-10 mt-6">
      <h2 class="text-3xl font-bold mb-6">Strukturelle Integrationsförderung</h2>
      <p class="text-lg leading-relaxed mb-6">
        Des Weiteren ist es unser Ziel, Strukturen aufzubauen und Hemmnisse abzubauen, um die Lebensbedingungen für Menschen mit Migrationshintergrund in Rheinland-Pfalz zu verbessern (interkulturelle Öffnung).
      </p>
      <p class="text-lg leading-relaxed mb-8">
        Wir beraten andere Einrichtungen, Organisationen und Ehrenamtliche bei Fragen zu Migration, Integration und unterstützen bei der Antidiskriminierungsarbeit vor Ort. Netzwerkarbeit und Austausch sind ein wichtiger Bestandteil unserer Arbeit.
      </p>

      <div class="grid md:grid-cols-2 gap-10">
        <div class="bg-gray-50 p-8 rounded-xl border border-gray-100">
          <h3 class="text-xl font-bold mb-4">Für Zugewanderte ab 27 Jahren & Familien</h3>
          <p class="mb-4 italic text-gray-600">Asylsuchende mit Bleibeperspektive</p>
          <ul class="space-y-2 list-disc pl-5">
            <li>Begleitung rund um die Integrationskurse</li>
            <li>Förderung der individuellen Integration</li>
            <li>Beratung zu Fragen des Familiennachzuges</li>
            <li>Informationen zur Anerkennung ausländischer Bildungsabschlüsse</li>
            <li>Gruppenangebote und Infoveranstaltungen</li>
            <li>Vermittlung an andere soziale Dienste und Institutionen</li>
            <li>Netzwerkarbeit</li>
            <li>Interkulturelle Öffnungsprozesse</li>
          </ul>
        </div>

        <div class="bg-gray-50 p-8 rounded-xl border border-gray-100">
          <h3 class="text-xl font-bold mb-6">Beratung für Personen mit Wohnsitz in:</h3>
          <div class="mb-6">
            <h4 class="font-bold mb-2">Verbandsgemeinde Rheinauen:</h4>
            <ul class="grid grid-cols-2 gap-2 list-disc pl-5">
              <li>Altrip</li><li>Neuhofen</li><li>Waldsee</li><li>Otterstadt</li><li>Böhl-Iggelheim</li>
            </ul>
          </div>
          <div>
            <h4 class="font-bold mb-2">Verbandsgemeinde Römerberg-Dudenhofen:</h4>
            <ul class="grid grid-cols-2 gap-2 list-disc pl-5">
              <li>Dudenhofen</li><li>Hanhofen</li><li>Harthausen</li><li>Römerberg</li>
            </ul>
          </div>
        </div>
      </div>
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
