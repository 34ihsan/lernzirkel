import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '@prisma/client';

const adapter = new PrismaPg(process.env.DATABASE_URL);
const prisma = new PrismaClient({ adapter });

const SLUG = 'impressum';

const page = await prisma.page.findUnique({ where: { slug: SLUG }, include: { sections: true } });
if (!page) throw new Error('page not found: ' + SLUG);
if (page.sections.length > 0) {
  console.log(`Replacing ${page.sections.length} stale section(s) with fresh content derived from the current LegalPage source.`);
  await prisma.section.deleteMany({ where: { pageId: page.id } });
}

await prisma.page.update({
  where: { slug: SLUG },
  data: {
    title: 'Impressum',
    description: 'Anbieterkennzeichnung und rechtliche Hinweise des Lernzirkel Ludwigshafen e.V.',
  },
});

const sections = [
  {
    type: 'HERO',
    order: 0,
    content: {
      title: 'Impressum',
      subtitle: 'Anbieterkennzeichnung gemäß § 5 DDG und Haftungshinweise.',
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
        <h2 class="text-xl md:text-2xl font-semibold mb-3"><span class="text-primary mr-2">1.</span>Angaben gemäß § 5 DDG</h2>
        <p><strong>Lernzirkel Ludwigshafen e.V.</strong><br/>Bildungszentrum<br/>Ludwigsplatz 9A<br/>67059 Ludwigshafen</p>
        <p><strong>Vertreten durch den Vorstandsvorsitzenden:</strong> Dr. Mustafa Degirmenci</p>
        <p><strong>Vereinsregister:</strong> Amtsgericht Ludwigshafen, VR 2429 LU<br/><strong>Steuernummer:</strong> 27/662/1175/9</p>
      </section>

      <section>
        <h2 class="text-xl md:text-2xl font-semibold mb-3"><span class="text-primary mr-2">2.</span>Kontakt</h2>
        <p>
          <strong>Telefon:</strong> <a href="tel:062130737271" class="text-primary underline">0621 / 307 37 271</a><br/>
          <strong>Telefax:</strong> 0621 / 307 37 272<br/>
          <strong>E-Mail:</strong> info@lernzirkel-online.de<br/>
          <strong>Web:</strong> www.lernzirkel-online.de
        </p>
      </section>

      <section>
        <h2 class="text-xl md:text-2xl font-semibold mb-3"><span class="text-primary mr-2">3.</span>Verantwortlich für den Inhalt (§ 18 Abs. 2 MStV)</h2>
        <p>Dr. Mustafa Degirmenci, Lernzirkel Ludwigshafen e.V., Ludwigsplatz 9A, 67059 Ludwigshafen</p>
      </section>

      <section>
        <h2 class="text-xl md:text-2xl font-semibold mb-3"><span class="text-primary mr-2">4.</span>Verbraucherstreitbeilegung</h2>
        <p>Wir sind weder bereit noch verpflichtet, an Streitbeilegungsverfahren vor einer Verbraucherschlichtungsstelle teilzunehmen (§ 36 VSBG).</p>
      </section>

      <section>
        <h2 class="text-xl md:text-2xl font-semibold mb-3"><span class="text-primary mr-2">5.</span>Haftung für Inhalte</h2>
        <p>Die Inhalte unserer Seiten wurden mit größter Sorgfalt erstellt. Für die Richtigkeit, Vollständigkeit und Aktualität der Inhalte können wir jedoch keine Gewähr übernehmen. Als Diensteanbieter sind wir gemäß § 7 Abs. 1 DDG für eigene Inhalte auf diesen Seiten nach den allgemeinen Gesetzen verantwortlich.</p>
        <p>Nach §§ 8 bis 10 DDG sind wir als Diensteanbieter jedoch nicht verpflichtet, übermittelte oder gespeicherte fremde Informationen zu überwachen oder nach Umständen zu forschen, die auf eine rechtswidrige Tätigkeit hinweisen. Verpflichtungen zur Entfernung oder Sperrung der Nutzung von Informationen nach den allgemeinen Gesetzen bleiben hiervon unberührt. Eine diesbezügliche Haftung ist erst ab dem Zeitpunkt der Kenntnis einer konkreten Rechtsverletzung möglich. Bei Bekanntwerden entsprechender Rechtsverletzungen werden wir diese Inhalte umgehend entfernen.</p>
      </section>

      <section>
        <h2 class="text-xl md:text-2xl font-semibold mb-3"><span class="text-primary mr-2">6.</span>Haftung für Links</h2>
        <p>Unser Angebot enthält Links zu externen Webseiten Dritter, auf deren Inhalte wir keinen Einfluss haben. Für die Inhalte der verlinkten Seiten ist stets der jeweilige Anbieter oder Betreiber verantwortlich. Die verlinkten Seiten wurden zum Zeitpunkt der Verlinkung auf mögliche Rechtsverstöße überprüft; rechtswidrige Inhalte waren nicht erkennbar. Eine permanente inhaltliche Kontrolle ohne konkrete Anhaltspunkte einer Rechtsverletzung ist nicht zumutbar. Bei Bekanntwerden von Rechtsverletzungen werden wir derartige Links umgehend entfernen.</p>
      </section>

      <section>
        <h2 class="text-xl md:text-2xl font-semibold mb-3"><span class="text-primary mr-2">7.</span>Urheberrecht</h2>
        <p>Die durch die Seitenbetreiber erstellten Inhalte und Werke auf diesen Seiten unterliegen dem deutschen Urheberrecht. Vervielfältigung, Bearbeitung, Verbreitung und jede Art der Verwertung außerhalb der Grenzen des Urheberrechtes bedürfen der schriftlichen Zustimmung des jeweiligen Autors bzw. Erstellers. Downloads und Kopien dieser Seite sind nur für den privaten, nicht kommerziellen Gebrauch gestattet. Soweit Inhalte auf dieser Seite nicht vom Betreiber erstellt wurden, werden die Urheberrechte Dritter beachtet. Sollten Sie dennoch auf eine Urheberrechtsverletzung aufmerksam werden, bitten wir um einen entsprechenden Hinweis.</p>
      </section>

      <section>
        <h2 class="text-xl md:text-2xl font-semibold mb-3"><span class="text-primary mr-2">8.</span>Widerspruch gegen Werbe-Mails</h2>
        <p>Der Nutzung von im Rahmen der Impressumspflicht veröffentlichten Kontaktdaten zur Übersendung von nicht ausdrücklich angeforderter Werbung und Informationsmaterialien wird hiermit widersprochen. Die Betreiber der Seiten behalten sich ausdrücklich rechtliche Schritte im Falle der unverlangten Zusendung von Werbeinformationen, etwa durch Spam-Mails, vor.</p>
      </section>

      <section>
        <h2 class="text-xl md:text-2xl font-semibold mb-3"><span class="text-primary mr-2">9.</span>Rechtswirksamkeit dieses Haftungsausschlusses</h2>
        <p>Sollten einzelne Regelungen oder Formulierungen dieses Haftungsausschlusses unwirksam sein oder werden, bleiben die übrigen Regelungen in ihrem Inhalt und ihrer Gültigkeit hiervon unberührt.</p>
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
