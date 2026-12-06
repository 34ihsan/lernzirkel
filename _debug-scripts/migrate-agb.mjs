import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '@prisma/client';

const adapter = new PrismaPg(process.env.DATABASE_URL);
const prisma = new PrismaClient({ adapter });

const SLUG = 'agb';

const page = await prisma.page.findUnique({ where: { slug: SLUG }, include: { sections: true } });
if (!page) throw new Error('page not found: ' + SLUG);
if (page.sections.length > 0) {
  console.log(`Replacing ${page.sections.length} stale section(s) with fresh content derived from the current LegalPage source.`);
  await prisma.section.deleteMany({ where: { pageId: page.id } });
}

await prisma.page.update({
  where: { slug: SLUG },
  data: {
    title: 'Allgemeine Geschäftsbedingungen (AGB)',
    description: 'Allgemeine Geschäftsbedingungen des Lernzirkel Ludwigshafen e.V. für Kurse, Nachhilfe und Prüfungen.',
  },
});

const sections = [
  {
    type: 'HERO',
    order: 0,
    content: {
      title: 'Allgemeine Geschäftsbedingungen',
      subtitle: 'Bedingungen für die Teilnahme an Kursen, Nachhilfe, Prüfungen und Beratungsangeboten.',
    },
    design: { backgroundColor: '#0F4761', textColor: '#ffffff', padding: 'py-16', textAlign: 'text-center', minHeight: 'min-h-[260px]' },
  },
  {
    type: 'HTML',
    order: 1,
    content: {
      code: `
    <div class="space-y-10 max-w-4xl mx-auto">
      <p class="text-sm text-gray-400">Stand: Oktober 2026</p>

      <section>
        <h2 class="text-xl md:text-2xl font-semibold mb-3"><span class="text-primary mr-2">1.</span>Geltungsbereich</h2>
        <p>Diese AGB gelten für alle Verträge zwischen dem Lernzirkel Ludwigshafen e.V., Ludwigsplatz 9A, 67059 Ludwigshafen (nachfolgend „Lernzirkel“) und Teilnehmenden bzw. Auftraggebern über Kurse, Nachhilfe, Prüfungen (z. B. telc) und sonstige Bildungs- und Beratungsangebote. Für staatlich geförderte Kurse (z. B. Integrationskurse des BAMF) gehen die jeweiligen gesetzlichen und förderrechtlichen Regelungen diesen AGB vor.</p>
      </section>

      <section>
        <h2 class="text-xl md:text-2xl font-semibold mb-3"><span class="text-primary mr-2">2.</span>Anmeldung und Vertragsschluss</h2>
        <p>Die Darstellung der Angebote auf der Website ist unverbindlich. Mit Ihrer Anmeldung (online, schriftlich oder persönlich) geben Sie ein Angebot zum Vertragsschluss ab. Der Vertrag kommt mit unserer Bestätigung in Textform oder mit Kursbeginn zustande. Voranmeldungen über den Förderungs-Rechner sind unverbindlich und begründen noch keinen Anspruch auf einen Kursplatz oder eine Förderung.</p>
      </section>

      <section>
        <h2 class="text-xl md:text-2xl font-semibold mb-3"><span class="text-primary mr-2">3.</span>Geförderte Angebote</h2>
        <p>Angebote wie Integrationskurse oder Nachhilfe über das Bildungs- und Teilhabepaket (BuT) sind für Berechtigte kostenfrei oder vergünstigt, sofern die zuständige Stelle (BAMF, Jobcenter, Kommune) die Förderung bewilligt. Der Lernzirkel unterstützt bei der Antragstellung, hat jedoch keinen Einfluss auf die Bewilligung.</p>
        <p>Wird eine Förderung nicht oder nicht in voller Höhe bewilligt, informieren wir Sie vor Kursbeginn; Sie können dann kostenfrei von der Anmeldung zurücktreten.</p>
      </section>

      <section>
        <h2 class="text-xl md:text-2xl font-semibold mb-3"><span class="text-primary mr-2">4.</span>Preise und Zahlung</h2>
        <p>Es gelten die zum Zeitpunkt der Anmeldung veröffentlichten bzw. schriftlich mitgeteilten Preise. Als gemeinnütziger Verein erheben wir für Selbstzahler faire Gebühren; Ratenzahlung ist nach Absprache möglich. Rechnungen sind, sofern nicht anders vereinbart, innerhalb von 14 Tagen ohne Abzug zu zahlen. Bei Zahlungsverzug gelten die gesetzlichen Regelungen.</p>
      </section>

      <section>
        <h2 class="text-xl md:text-2xl font-semibold mb-3"><span class="text-primary mr-2">5.</span>Widerrufsrecht für Verbraucher</h2>
        <p>Verbraucher haben bei Fernabsatzverträgen ein gesetzliches Widerrufsrecht von 14 Tagen ohne Angabe von Gründen. Die Frist beginnt mit Vertragsschluss. Zur Ausübung genügt eine eindeutige Erklärung (z. B. per E-Mail an info@lernzirkel-online.de).</p>
        <p>Beginnt der Kurs auf Ihren ausdrücklichen Wunsch vor Ablauf der Widerrufsfrist, haben Sie im Fall des Widerrufs den Wert der bis dahin erbrachten Leistungen anteilig zu vergüten (§ 357a BGB).</p>
      </section>

      <section>
        <h2 class="text-xl md:text-2xl font-semibold mb-3"><span class="text-primary mr-2">6.</span>Rücktritt und Kündigung</h2>
        <ul class="list-disc pl-6 space-y-1">
          <li>Ein Rücktritt vor Kursbeginn ist in Textform möglich.</li>
          <li>Bei Selbstzahlern kann bei späterem Rücktritt eine angemessene Bearbeitungsgebühr anfallen.</li>
          <li>Das Recht zur Kündigung aus wichtigem Grund bleibt unberührt.</li>
          <li>Bei unentschuldigtem Fehlen besteht kein Anspruch auf Erstattung von Kursgebühren.</li>
        </ul>
      </section>

      <section>
        <h2 class="text-xl md:text-2xl font-semibold mb-3"><span class="text-primary mr-2">7.</span>Durchführung und Ausfall</h2>
        <p>Wir behalten uns vor, Kurse bei zu geringer Teilnehmerzahl, Erkrankung der Lehrkraft oder aus anderen wichtigen Gründen zu verschieben, zusammenzulegen oder abzusagen. Bereits gezahlte Gebühren für nicht erbrachte Leistungen erstatten wir unverzüglich oder rechnen sie auf einen Ersatztermin an. Darüber hinausgehende Ansprüche bestehen nicht, soweit gesetzlich zulässig.</p>
      </section>

      <section>
        <h2 class="text-xl md:text-2xl font-semibold mb-3"><span class="text-primary mr-2">8.</span>Prüfungen (telc)</h2>
        <p>Für Prüfungen gelten zusätzlich die Prüfungsordnung und die Teilnahmebedingungen des jeweiligen Prüfungsanbieters (z. B. telc gGmbH). Die Anmeldung zur Prüfung ist verbindlich; Rücktritts- und Stornofristen werden mit der Anmeldebestätigung mitgeteilt. Ein Anspruch auf Bestehen oder ein bestimmtes Ergebnis besteht nicht.</p>
      </section>

      <section>
        <h2 class="text-xl md:text-2xl font-semibold mb-3"><span class="text-primary mr-2">9.</span>Pflichten der Teilnehmenden und Hausordnung</h2>
        <p>Teilnehmende sind zu regelmäßiger Teilnahme und rücksichtsvollem Verhalten verpflichtet. Unterrichtsmaterialien und Räumlichkeiten sind pfleglich zu behandeln. Bei erheblichen Störungen kann der Lernzirkel Teilnehmende vom Unterricht ausschließen. Unterrichtsmaterialien sind urheberrechtlich geschützt und dürfen nicht ohne Zustimmung vervielfältigt oder weitergegeben werden.</p>
      </section>

      <section>
        <h2 class="text-xl md:text-2xl font-semibold mb-3"><span class="text-primary mr-2">10.</span>KI-Berater (Chatbot)</h2>
        <p>Die Antworten des KI-Beraters sind automatisiert erstellte Informationen ohne Gewähr; sie stellen keine Rechts-, Steuer- oder verbindliche Zusage zu Förderleistungen dar. Verbindliche Auskünfte erteilt ausschließlich unser Fachpersonal.</p>
      </section>

      <section>
        <h2 class="text-xl md:text-2xl font-semibold mb-3"><span class="text-primary mr-2">11.</span>Haftung</h2>
        <p>Wir haften unbeschränkt bei Vorsatz und grober Fahrlässigkeit sowie bei Verletzung von Leben, Körper und Gesundheit. Bei leicht fahrlässiger Verletzung wesentlicher Vertragspflichten ist die Haftung auf den vorhersehbaren, vertragstypischen Schaden begrenzt. Im Übrigen ist die Haftung ausgeschlossen. Für mitgebrachte Gegenstände wird keine Haftung übernommen. Die Haftung nach dem Produkthaftungsgesetz bleibt unberührt.</p>
      </section>

      <section>
        <h2 class="text-xl md:text-2xl font-semibold mb-3"><span class="text-primary mr-2">12.</span>Datenschutz</h2>
        <p>Informationen zur Verarbeitung personenbezogener Daten finden Sie in unserer <a href="/datenschutz" class="text-primary underline">Datenschutzerklärung</a>.</p>
      </section>

      <section>
        <h2 class="text-xl md:text-2xl font-semibold mb-3"><span class="text-primary mr-2">13.</span>Schlussbestimmungen</h2>
        <p>Es gilt deutsches Recht unter Ausschluss des UN-Kaufrechts. Gerichtsstand ist, soweit zulässig, Ludwigshafen am Rhein. Sollten einzelne Bestimmungen unwirksam sein, bleibt die Wirksamkeit der übrigen Bestimmungen unberührt. Änderungen und Ergänzungen bedürfen der Textform.</p>
      </section>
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
