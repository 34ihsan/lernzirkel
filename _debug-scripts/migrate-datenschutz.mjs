import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '@prisma/client';

const adapter = new PrismaPg(process.env.DATABASE_URL);
const prisma = new PrismaClient({ adapter });

const SLUG = 'datenschutz';

const page = await prisma.page.findUnique({ where: { slug: SLUG }, include: { sections: true } });
if (!page) throw new Error('page not found: ' + SLUG);
if (page.sections.length > 0) {
  console.log(`Replacing ${page.sections.length} stale section(s) with fresh content derived from the current LegalPage source.`);
  await prisma.section.deleteMany({ where: { pageId: page.id } });
}

await prisma.page.update({
  where: { slug: SLUG },
  data: {
    title: 'Datenschutzerklärung',
    description: 'Informationen zur Verarbeitung personenbezogener Daten beim Lernzirkel Ludwigshafen e.V. gemäß DSGVO.',
  },
});

const sections = [
  {
    type: 'HERO',
    order: 0,
    content: {
      title: 'Datenschutzerklärung',
      subtitle: 'Transparente Informationen darüber, welche Daten wir verarbeiten und welche Rechte Sie haben.',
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
        <h2 class="text-xl md:text-2xl font-semibold mb-3"><span class="text-primary mr-2">1.</span>Verantwortlicher</h2>
        <p>Verantwortlich im Sinne der DSGVO ist: <strong>Lernzirkel Ludwigshafen e.V.</strong>, Ludwigsplatz 9A, 67059 Ludwigshafen, Telefon 0621 / 307 37 271, E-Mail info@lernzirkel-online.de. Vertreten durch den Vorstandsvorsitzenden Dr. Mustafa Degirmenci.</p>
      </section>

      <section>
        <h2 class="text-xl md:text-2xl font-semibold mb-3"><span class="text-primary mr-2">2.</span>Hosting und Server-Logfiles</h2>
        <p>Beim Aufruf unserer Website werden technisch notwendige Daten (IP-Adresse, Datum und Uhrzeit, aufgerufene Seite, Browsertyp, Betriebssystem, Referrer-URL) in Server-Logfiles verarbeitet, um die Website auszuliefern und die Sicherheit und Stabilität zu gewährleisten.</p>
        <p>Rechtsgrundlage ist Art. 6 Abs. 1 lit. f DSGVO (berechtigtes Interesse am sicheren und fehlerfreien Betrieb). Logfiles werden nach kurzer Zeit automatisch gelöscht.</p>
      </section>

      <section>
        <h2 class="text-xl md:text-2xl font-semibold mb-3"><span class="text-primary mr-2">3.</span>Kontaktaufnahme (Formulare, E-Mail, Telefon, WhatsApp)</h2>
        <p>Wenn Sie uns über das Kontaktformular, den Förderungs-Rechner, per E-Mail, Telefon oder WhatsApp kontaktieren, verarbeiten wir die von Ihnen mitgeteilten Daten (z. B. Name, E-Mail, Telefonnummer, Wohnort, gewünschter Kurs, Nachricht), um Ihre Anfrage zu bearbeiten und Sie zu beraten.</p>
        <p>Rechtsgrundlagen sind Art. 6 Abs. 1 lit. b DSGVO (vorvertragliche Maßnahmen) sowie Art. 6 Abs. 1 lit. a DSGVO (Einwilligung). Beim Klick auf den WhatsApp-Link wird eine Verbindung zu WhatsApp (Meta) hergestellt; es gelten deren Datenschutzhinweise.</p>
      </section>

      <section>
        <h2 class="text-xl md:text-2xl font-semibold mb-3"><span class="text-primary mr-2">4.</span>Förderungs-Rechner und Dokumenten-Upload</h2>
        <p>Im Förderungs-Rechner können Sie freiwillig Unterlagen (z. B. Bescheid, Berechtigungsschein) hochladen. Diese Dokumente und Ihre Angaben werden ausschließlich zur Prüfung Ihres Förderanspruchs und zur Antragstellung verarbeitet.</p>
        <p><strong>Alle personenbezogenen Daten und hochgeladenen Dateien werden nach spätestens 60 Tagen automatisch und unwiderruflich gelöscht.</strong> Die Verarbeitung erfolgt auf Grundlage Ihrer ausdrücklichen Einwilligung (Art. 6 Abs. 1 lit. a, ggf. Art. 9 Abs. 2 lit. a DSGVO). Sie können die Einwilligung jederzeit mit Wirkung für die Zukunft widerrufen.</p>
      </section>

      <section>
        <h2 class="text-xl md:text-2xl font-semibold mb-3"><span class="text-primary mr-2">5.</span>Kurs- und Prüfungsanmeldung, Teilnehmerverwaltung</h2>
        <p>Bei Anmeldungen zu Integrationskursen, Sprachkursen, Nachhilfe oder telc-Prüfungen verarbeiten wir die zur Durchführung erforderlichen Daten. Soweit Kurse vom Bundesamt für Migration und Flüchtlinge (BAMF), dem Jobcenter oder anderen Stellen gefördert werden, übermitteln wir die gesetzlich vorgeschriebenen Daten an diese Stellen (Art. 6 Abs. 1 lit. b, c DSGVO). Gesetzliche Aufbewahrungsfristen bleiben unberührt.</p>
      </section>

      <section>
        <h2 class="text-xl md:text-2xl font-semibold mb-3"><span class="text-primary mr-2">6.</span>Reichweitenmessung</h2>
        <p>Wir nutzen eine datenschutzfreundliche, eigene Reichweitenmessung. Dabei werden keine Cookies gesetzt und keine IP-Adressen oder andere direkt personenbezogene Daten gespeichert; es werden lediglich anonyme Ereignisse (z. B. aufgerufene Seite, Abschluss des Förderungs-Rechners) gezählt. Rechtsgrundlage ist Art. 6 Abs. 1 lit. f DSGVO. Wir setzen derzeit kein Google Analytics ein; sollte sich dies ändern, holen wir vorab Ihre Einwilligung ein und aktualisieren diese Erklärung.</p>
      </section>

      <section>
        <h2 class="text-xl md:text-2xl font-semibold mb-3"><span class="text-primary mr-2">7.</span>Cookies und lokale Speicherung</h2>
        <p>Informationen zu Cookies und Browser-Speicher finden Sie in unserer <a href="/cookies" class="text-primary underline">Cookie-Richtlinie</a>.</p>
      </section>

      <section>
        <h2 class="text-xl md:text-2xl font-semibold mb-3"><span class="text-primary mr-2">8.</span>KI-Assistent</h2>
        <p>Unser KI-Chatbot ("Elite KI-Berater") ist ein automatisiertes System und keine menschliche Beratung. Dies wird Ihnen gemäß Art. 50 Abs. 1 der KI-Verordnung (EU AI Act) im Chatfenster selbst dauerhaft angezeigt. Sofern Sie den KI-Assistenten nutzen, werden Ihre Eingaben zur Beantwortung an den jeweils konfigurierten KI-Anbieter übermittelt — aktuell Google (Gemini API); je nach Konfiguration im Adminbereich künftig ggf. auch andere Anbieter wie OpenAI. Bitte geben Sie dort keine sensiblen personenbezogenen Daten ein.</p>
        <p>Die Verarbeitung kann hierbei auch außerhalb der EU/des EWR (z. B. in den USA) erfolgen. In diesem Fall stützen wir die Übermittlung auf geeignete Garantien nach Art. 46 DSGVO, insbesondere die EU-Standardvertragsklauseln der Europäischen Kommission mit dem jeweiligen Anbieter. Rechtsgrundlage der Verarbeitung ist Art. 6 Abs. 1 lit. f DSGVO bzw. Ihre Einwilligung durch die Nutzung.</p>
      </section>

      <section>
        <h2 class="text-xl md:text-2xl font-semibold mb-3"><span class="text-primary mr-2">9.</span>Empfänger und Drittlandübermittlung</h2>
        <p>Empfänger Ihrer Daten sind unsere IT-Dienstleister (Hosting, Datenbank, E-Mail) als Auftragsverarbeiter nach Art. 28 DSGVO sowie, soweit erforderlich, Fördergeber und Behörden. Eine Übermittlung in Drittländer erfolgt nur, wenn ein Angemessenheitsbeschluss oder geeignete Garantien (z. B. Standardvertragsklauseln) vorliegen.</p>
      </section>

      <section>
        <h2 class="text-xl md:text-2xl font-semibold mb-3"><span class="text-primary mr-2">10.</span>Speicherdauer</h2>
        <ul class="list-disc pl-6 space-y-1">
          <li>Anfragen und Förderrechner-Daten: höchstens 60 Tage.</li>
          <li>Teilnehmerdaten: bis zum Ablauf gesetzlicher bzw. förderrechtlicher Aufbewahrungsfristen.</li>
          <li>Server-Logfiles: kurzzeitig, danach automatische Löschung.</li>
        </ul>
      </section>

      <section>
        <h2 class="text-xl md:text-2xl font-semibold mb-3"><span class="text-primary mr-2">11.</span>Ihre Rechte</h2>
        <p>Sie haben gegenüber uns folgende Rechte hinsichtlich Ihrer personenbezogenen Daten:</p>
        <ul class="list-disc pl-6 space-y-1">
          <li>Auskunft (Art. 15 DSGVO)</li>
          <li>Berichtigung (Art. 16 DSGVO)</li>
          <li>Löschung (Art. 17 DSGVO)</li>
          <li>Einschränkung der Verarbeitung (Art. 18 DSGVO)</li>
          <li>Datenübertragbarkeit (Art. 20 DSGVO)</li>
          <li>Widerspruch gegen die Verarbeitung (Art. 21 DSGVO)</li>
          <li>Widerruf erteilter Einwilligungen (Art. 7 Abs. 3 DSGVO)</li>
        </ul>
        <p>Zur Ausübung Ihrer Rechte genügt eine E-Mail an info@lernzirkel-online.de.</p>
      </section>

      <section>
        <h2 class="text-xl md:text-2xl font-semibold mb-3"><span class="text-primary mr-2">12.</span>Beschwerderecht bei der Aufsichtsbehörde</h2>
        <p>Sie haben das Recht, sich bei einer Datenschutzaufsichtsbehörde zu beschweren. Zuständig ist der Landesbeauftragte für den Datenschutz und die Informationsfreiheit Rheinland-Pfalz, Hintere Bleiche 34, 55116 Mainz, <a href="https://www.datenschutz.rlp.de" target="_blank" rel="noreferrer" class="text-primary underline">www.datenschutz.rlp.de</a>.</p>
      </section>

      <section>
        <h2 class="text-xl md:text-2xl font-semibold mb-3"><span class="text-primary mr-2">13.</span>Datensicherheit und Änderungen</h2>
        <p>Diese Website nutzt aus Sicherheitsgründen eine SSL/TLS-Verschlüsselung. Wir passen diese Datenschutzerklärung an, sobald Änderungen der Datenverarbeitung dies erforderlich machen.</p>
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
