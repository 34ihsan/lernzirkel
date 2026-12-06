import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '@prisma/client';

const adapter = new PrismaPg(process.env.DATABASE_URL);
const prisma = new PrismaClient({ adapter });

async function upsertPage(slug, title, description, parentSlug) {
  let page = await prisma.page.findUnique({ where: { slug }, include: { sections: true } });
  const parentId = parentSlug ? (await prisma.page.findUnique({ where: { slug: parentSlug } }))?.id : null;
  if (!page) {
    page = await prisma.page.create({ data: { slug, title, description, isPublished: true, parentId }, include: { sections: true } });
  } else {
    if (page.sections.length > 0) await prisma.section.deleteMany({ where: { pageId: page.id } });
    await prisma.page.update({ where: { slug }, data: { title, description, parentId: parentId ?? page.parentId } });
  }
  return page;
}

async function addSections(page, sections) {
  for (const s of sections) {
    const created = await prisma.section.create({
      data: { pageId: page.id, type: s.type, content: s.content, design: s.design, order: s.order },
    });
    console.log(page.slug, '-> Created section:', created.type, created.id);
  }
}

// 1. Parent hub page
const hub = await upsertPage(
  'deutsch-grundbildung',
  'Deutsch & Grundbildung',
  'Integrationskurse, ESF+ Alphabetisierung, landesgeförderte Sprachkurse und Privat-/Firmenkurse beim Lernzirkel Ludwigshafen e.V.',
  null
);
await addSections(hub, [
  {
    type: 'CARD_GRID',
    order: 0,
    content: {
      eyebrow: 'Erwachsenenbildung',
      title: 'Deutsch & Grundbildung',
      subtitle: 'Bildung ist der Schlüssel zur gesellschaftlichen Teilhabe. Wir bieten maßgeschneiderte Kurse für Anfänger und Fortgeschrittene – zertifiziert, praxisnah und flexibel.',
      columns: 2,
      items: [
        { icon: 'BookOpen', title: 'Integrationskurse', description: 'Allgemeine Integrationskurse sowie Kurse mit Alphabetisierung, gefördert durch das BAMF. Der Fokus liegt auf Sprache und Orientierung in Deutschland.', linkUrl: '/deutsch-grundbildung/integrationskurse', linkText: 'Weitere Informationen' },
        { icon: 'GraduationCap', title: 'ESF+ Alphabetisierung', description: 'Grundbildung und Alphabetisierung für Erwachsene, die Lesen und Schreiben neu erlernen möchten. Kostenfreie Teilnahme möglich.', linkUrl: '/esfplusalpha', linkText: 'Weitere Informationen' },
        { icon: 'Users', title: 'Landesgeförderte Sprachkurse', description: 'Berufsbezogene Deutschkurse und Förderprogramme des Landes Rheinland-Pfalz für spezifische Zielgruppen.', linkUrl: '/deutsch-grundbildung/sprachkurse', linkText: 'Weitere Informationen' },
        { icon: 'Briefcase', title: 'Privat- und Firmenkurse', description: 'Maßgeschneiderte Sprachkurse für Unternehmen oder Einzelpersonen. Flexible Zeiten und individuelle Lehrpläne.', linkUrl: '/deutsch-grundbildung/privatkurse', linkText: 'Weitere Informationen' },
      ],
    },
    design: { padding: 'py-16', backgroundColor: 'bg-white' },
  },
  {
    type: 'BANNER',
    order: 1,
    content: {
      title: 'Welcher Kurs ist der richtige für Sie?',
      subtitle: 'Lassen Sie sich unverbindlich von unserem Team beraten. Wir helfen Ihnen auch bei der Beantragung von Fördermitteln (z.B. BAMF).',
      buttonText: 'Beratungstermin vereinbaren',
      buttonLink: '/kontakt',
    },
    design: { backgroundColor: '#0F4761', textColor: '#ffffff', padding: 'py-16', textAlign: 'text-center', minHeight: 'min-h-[260px]', buttonBg: '#e63946', buttonColor: '#ffffff' },
  },
]);

// 2. Integrationskurse
const integ = await upsertPage(
  'deutsch-grundbildung/integrationskurse',
  'Allgemeine Integrationskurse',
  'Aufbau, Einstufungstest, Sprachkurs und Orientierungskurs der allgemeinen Integrationskurse beim Lernzirkel Ludwigshafen e.V.',
  'deutsch-grundbildung'
);
await addSections(integ, [
  {
    type: 'HERO',
    order: 0,
    content: { eyebrow: 'Integrationskurse', title: 'Allgemeine Integrationskurse' },
    design: { backgroundColor: '#0F4761', textColor: '#ffffff', padding: 'py-16', textAlign: 'text-center' },
  },
  {
    type: 'HTML',
    order: 1,
    content: {
      code: `
    <div class="max-w-3xl mx-auto space-y-8">
      <div class="bg-blue-50 border-l-4 border-blue-400 p-6 rounded-r-lg">
        <h3 class="font-bold text-blue-900 mb-2">Aufbau des Kurses</h3>
        <p class="text-blue-800 m-0">Jeder Integrationskurs besteht aus einem Sprachkurs und einem Orientierungskurs. Der allgemeine Integrationskurs dauert <strong>700 Unterrichtseinheiten (UE)</strong>.</p>
      </div>

      <section>
        <h3 class="text-2xl font-bold mb-3">Einstufungstest</h3>
        <p>Vor Beginn des Integrationskurses führen wir einen <strong>Einstufungstest</strong> durch. Das Ergebnis hilft uns, zu entscheiden, mit welchem Kursabschnitt Sie beginnen sollten und ob ein spezieller Integrationskurs sinnvoll wäre.</p>
      </section>

      <section>
        <h3 class="text-2xl font-bold mb-3">Sprachkurs (600 UE)</h3>
        <p class="mb-3">Der Sprachkurs besteht aus 6 Modulen mit jeweils 100 UE (1 UE = 45 Minuten). Die ersten 3 Module bilden den Basiskurs, die letzten 3 Module den Aufbaukurs.</p>
        <p class="font-medium mb-3">Im Sprachkurs werden wichtige Themen aus dem alltäglichen Leben behandelt, zum Beispiel:</p>
        <div class="grid sm:grid-cols-2 gap-2 mb-4">
          <div>✓ Arbeit und Beruf</div>
          <div>✓ Aus- und Weiterbildung</div>
          <div>✓ Betreuung und Erziehung von Kindern</div>
          <div>✓ Einkaufen / Handel / Konsum</div>
          <div>✓ Freizeit und soziale Kontakte</div>
          <div>✓ Gesundheit und Hygiene</div>
          <div>✓ Medien und Mediennutzung</div>
          <div>✓ Wohnen</div>
        </div>
        <p class="mb-3">Außerdem lernen Sie, auf Deutsch Briefe und E-Mails zu schreiben, Formulare auszufüllen, zu telefonieren oder sich auf eine Arbeitsstelle zu bewerben.</p>
        <div class="bg-gray-50 p-4 rounded-lg font-medium border border-gray-100">Der Sprachkurs schließt mit der telc Prüfung <strong>„Deutsch-Test für Zuwanderer" (DTZ)</strong> ab.</div>
      </section>

      <section>
        <h3 class="text-2xl font-bold mb-3">Orientierungskurs (100 UE)</h3>
        <p class="mb-3">Im Anschluss an den Sprachkurs besuchen Sie den Orientierungskurs. Er umfasst 100 Unterrichtseinheiten (UE).</p>
        <p class="font-medium mb-2">Im Orientierungskurs sprechen Sie zum Beispiel über:</p>
        <ul class="list-disc pl-6 space-y-1 mb-4">
          <li>die deutsche Rechtsordnung, Geschichte und Kultur</li>
          <li>Rechte und Pflichten in Deutschland</li>
          <li>Formen des Zusammenlebens in der Gesellschaft</li>
          <li>Werte, die in Deutschland wichtig sind, zum Beispiel Religionsfreiheit, Toleranz und Gleichberechtigung von Frauen und Männern.</li>
        </ul>
        <div class="bg-gray-50 p-4 rounded-lg font-medium border border-gray-100">Den Orientierungskurs schließen Sie mit dem Abschlusstest <strong>„Leben in Deutschland" (LiD)</strong> ab.</div>
      </section>
    </div>
  `,
    },
    design: { padding: 'py-12', backgroundColor: 'bg-white' },
  },
  {
    type: 'BANNER',
    order: 2,
    content: { title: 'Möchten Sie sich anmelden?', subtitle: 'Vereinbaren Sie einen Termin für den Einstufungstest.', buttonText: 'Kontakt aufnehmen', buttonLink: '/kontakt' },
    design: { backgroundColor: '#0F4761', textColor: '#ffffff', padding: 'py-16', textAlign: 'text-center', minHeight: 'min-h-[240px]', buttonBg: '#e63946', buttonColor: '#ffffff' },
  },
]);

// 3. Privatkurse
const priv = await upsertPage(
  'deutsch-grundbildung/privatkurse',
  'Sprachtraining Deutsch für den Beruf',
  'Individuelles Sprachcoaching für Beruf und Alltag — Einzel- und Gruppentraining beim Lernzirkel Ludwigshafen e.V.',
  'deutsch-grundbildung'
);
await addSections(priv, [
  {
    type: 'HERO',
    order: 0,
    content: { eyebrow: 'Privat & Firmen', title: 'Sprachtraining Deutsch für den Beruf' },
    design: { backgroundColor: '#0F4761', textColor: '#ffffff', padding: 'py-16', textAlign: 'text-center' },
  },
  {
    type: 'HTML',
    order: 1,
    content: {
      code: `
    <div class="max-w-3xl mx-auto space-y-8">
      <section>
        <h3 class="text-2xl font-bold mb-3">Sprachcoaching</h3>
        <p class="mb-3">Im Sprachcoaching liegt der Schwerpunkt auf der Kommunikation und der praktischen Anwendung der deutschen Sprache. Sie werden dabei nicht nur sprachlich, sondern auch inhaltlich und persönlich fit gemacht.</p>
        <p>Der Lernzirkel Ludwigshafen e.V. setzt Sprachcoaches ein, die einen Hochschulabschluss und langjährige Lehrerfahrung im Bereich Deutsch als Zweitsprache besitzen. Die Sprachtrainer gehen auf die individuellen Wünsche und Bedürfnisse der Teilnehmenden ein und unterstützen diese gezielt bei der Erreichung ihrer Lernziele.</p>
      </section>

      <div class="grid md:grid-cols-2 gap-6">
        <div class="bg-gray-50 p-6 rounded-xl border border-gray-200">
          <h4 class="font-bold text-primary mb-3">Einzeltraining</h4>
          <ul class="space-y-1 text-sm">
            <li>✓ Individuelle Betreuung</li>
            <li>✓ Maßgeschneiderte Inhalte</li>
            <li>✓ Flexible Terminabsprache</li>
            <li>✓ Intensives Sprachtraining</li>
          </ul>
        </div>
        <div class="bg-gray-50 p-6 rounded-xl border border-gray-200">
          <h4 class="font-bold text-primary mb-3">Gruppentraining</h4>
          <ul class="space-y-1 text-sm">
            <li>✓ Lernen im Team</li>
            <li>✓ Praxisnahe Konversation</li>
            <li>✓ Austausch mit anderen</li>
            <li>✓ Kosteneffizient</li>
          </ul>
        </div>
      </div>

      <section>
        <h3 class="text-2xl font-bold mb-2">Inhalte des Coachings</h3>
        <p class="mb-3">Wir bereiten Sie gezielt auf Ihren Berufsalltag vor. Mögliche Themengebiete sind:</p>
        <ul class="space-y-2">
          <li><strong>Fachvokabular:</strong> Branchenspezifische Begriffe (z.B. für Pflegekräfte, Ingenieure, Kaufleute)</li>
          <li><strong>Kommunikation:</strong> Telefonate führen, E-Mails schreiben, Meetings und Präsentationen</li>
          <li><strong>Bewerbungstraining:</strong> Erstellung von Bewerbungsunterlagen und Vorbereitung auf Vorstellungsgespräche</li>
          <li><strong>Interkulturelle Kompetenz:</strong> Umgangsformen und Arbeitskultur in Deutschland</li>
        </ul>
      </section>
    </div>
  `,
    },
    design: { padding: 'py-12', backgroundColor: 'bg-white' },
  },
  {
    type: 'BANNER',
    order: 2,
    content: { title: 'Interessiert?', subtitle: 'Kontaktieren Sie uns für ein unverbindliches Angebot oder einen Beratungstermin.', buttonText: 'Angebot anfragen', buttonLink: '/kontakt' },
    design: { backgroundColor: '#0F4761', textColor: '#ffffff', padding: 'py-16', textAlign: 'text-center', minHeight: 'min-h-[240px]', buttonBg: '#e63946', buttonColor: '#ffffff' },
  },
]);

// 4. Sprachkurse (Landeskurse)
const sprach = await upsertPage(
  'deutsch-grundbildung/sprachkurse',
  'Landeskurse „Sprachziel: Deutsch"',
  'Landesgeförderte Sprachkurse Rheinland-Pfalz: Voraussetzungen, Niveaustufen und sozialpädagogische Beratung beim Lernzirkel Ludwigshafen e.V.',
  'deutsch-grundbildung'
);
await addSections(sprach, [
  {
    type: 'HERO',
    order: 0,
    content: { eyebrow: 'Sprachkurse', title: 'Landeskurse „Sprachziel: Deutsch"' },
    design: { backgroundColor: '#0F4761', textColor: '#ffffff', padding: 'py-16', textAlign: 'text-center' },
  },
  {
    type: 'HTML',
    order: 1,
    content: {
      code: `
    <div class="max-w-3xl mx-auto space-y-8">
      <p class="text-lg leading-relaxed">
        Das Land Rheinland-Pfalz gewährt seit 2002 eine Förderung zur Durchführung von <strong>Sprachkursen</strong> zur sprachlichen, persönlichen, kulturellen, beruflichen und sozialen Integration für Migrantinnen und Migranten. Teilnehmen können alle erwachsenen Menschen mit Migrationshintergrund, unabhängig von Herkunft, rechtlichem Status oder bisheriger Aufenthaltsdauer.
      </p>
      <p>Sie richten sich insbesondere an diejenigen, die keinen Zugang zum Integrationskurs des Bundesamtes für Migration und Flüchtlinge (BAMF) haben und stehen auch Flüchtlingen und Asylsuchenden offen.</p>

      <div class="bg-blue-50 p-8 rounded-xl border border-blue-100">
        <h3 class="text-xl font-bold text-blue-900 mb-3">Förderung & Landeszuwendungen</h3>
        <p class="text-blue-800 mb-3">Die Landeszuwendungen für die Kurse werden vom Ministerium für Familie, Frauen, Kultur und Integration (MFFKI) durch die Aufsichts- und Dienstleistungsdirektion (ADD) gewährt. Auf folgendes wird hingewiesen:</p>
        <div class="bg-white p-4 rounded-lg border border-blue-200">
          <p class="text-blue-900 m-0">Personen mit einer Teilnahmeberechtigung für einen Bundeskurs (Bestätigung nach dem Zuwanderungsgesetz) dürfen auch ergänzend an vom Land geförderten Kursen teilnehmen. Die Anzahl dieser Personen darf maximal die Hälfte der Kursteilnehmer und nicht mehr als 8 Personen pro Kurs umfassen.</p>
          <a href="https://add.rlp.de/de/themen/foerderungen/im-sozialen-bereich/integrations-und-migrationsfoerderung/landeskurse-sprachziel-deutsch/" target="_blank" rel="noopener noreferrer" class="text-sm text-accent hover:underline mt-2 inline-block">Weitere Informationen bei der ADD</a>
        </div>
      </div>

      <div class="grid md:grid-cols-2 gap-6">
        <div class="bg-white p-6 rounded-lg border border-gray-200">
          <h4 class="font-bold text-primary mb-2">Niveaustufen</h4>
          <p class="text-sm m-0">Angeboten werden Kurse in den Niveaustufen <strong>A1, A2, B1, B2</strong>.</p>
        </div>
        <div class="bg-white p-6 rounded-lg border border-gray-200">
          <h4 class="font-bold text-primary mb-2">Zusatzangebote</h4>
          <p class="text-sm m-0">Neben den Kursen haben die Teilnehmer auch die Chance auf eine <strong>kostenlose sozialpädagogische Beratung</strong>.</p>
        </div>
      </div>

      <section>
        <h3 class="text-2xl font-bold mb-3">Voraussetzungen</h3>
        <ul class="space-y-2">
          <li>Die Landeskurse werden vom Land Rheinland-Pfalz gefördert. Die Kurse sind daher vorrangig für Teilnehmer mit <strong>Wohnsitz in Rheinland-Pfalz</strong>.</li>
          <li>Teilnehmer, die einen A2, B1 oder B2 Kurs besuchen möchten, müssen entweder ein <strong>Zertifikat des Vorgänger Kurses</strong> vorzeigen oder einen <strong>Einstufungstest</strong> ablegen.</li>
        </ul>
      </section>
    </div>
  `,
    },
    design: { padding: 'py-12', backgroundColor: 'bg-white' },
  },
  {
    type: 'BANNER',
    order: 2,
    content: { title: 'Aktuelle Deutschkurse A1-B2', subtitle: 'Informieren Sie sich über unsere aktuell laufenden und geplanten Kurse.', buttonText: 'Zu den aktuellen Kursen', buttonLink: '/kurse' },
    design: { backgroundColor: '#0F4761', textColor: '#ffffff', padding: 'py-16', textAlign: 'text-center', minHeight: 'min-h-[240px]', buttonBg: '#e63946', buttonColor: '#ffffff' },
  },
]);

console.log('All deutsch-grundbildung pages migrated.');
await prisma.$disconnect();
