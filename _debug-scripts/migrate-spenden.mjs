import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '@prisma/client';

const adapter = new PrismaPg(process.env.DATABASE_URL);
const prisma = new PrismaClient({ adapter });

const SLUG = 'spenden';

let page = await prisma.page.findUnique({ where: { slug: SLUG }, include: { sections: true } });
if (!page) {
  page = await prisma.page.create({ data: { slug: SLUG, title: 'Spenden & Mitgliedschaft', isPublished: true }, include: { sections: true } });
} else if (page.sections.length > 0) {
  await prisma.section.deleteMany({ where: { pageId: page.id } });
}

await prisma.page.update({
  where: { slug: SLUG },
  data: {
    title: 'Spenden & Mitgliedschaft',
    description: 'Unterstützen Sie den Lernzirkel Ludwigshafen e.V. durch eine Spende oder werden Sie Mitglied unseres gemeinnützigen Vereins.',
  },
});

const sections = [
  {
    type: 'HERO',
    order: 0,
    content: {
      eyebrow: 'Unterstützen Sie uns',
      title: 'Werden Sie Teil unserer Mission',
      subtitle: 'Wir, die Mitglieder des Lernzirkel Ludwigshafen e.V., fördern die Integration und Bildung.',
    },
    design: { backgroundColor: '#0F4761', textColor: '#ffffff', padding: 'py-16', textAlign: 'text-center' },
  },
  {
    type: 'TEXT',
    order: 1,
    content: {
      title: 'Mitgliedschaft im Lernzirkel',
      text:
        '<p>Unser Verein hat im Moment in der Region Rheinland-Pfalz viele Mitglieder und Fördermitglieder, die sich alle ehrenamtlich und unbezahlt für dieses Ziel einsetzen.</p>' +
        '<p>Wenn wir uns die Arbeit anschauen, die noch zu leisten ist, dann finden wir: <strong>Es müssen mehr Mitglieder werden.</strong> Deshalb fordern wir Sie auf: Unterstützen Sie unsere Idee einer Integration und Bildung durch Ihre Zugehörigkeit zu unserem Verein.</p>' +
        '<div class="bg-blue-50 p-6 rounded-lg border border-blue-100 my-6"><h3 class="text-xl font-bold mb-3">Wie Sie uns unterstützen können:</h3><ul class="list-disc pl-6 space-y-1"><li>Durch Ihre ehrenamtliche Mitarbeit an unseren Veranstaltungen und Projekten</li><li>Als Sponsor</li><li>Durch Ihre Mitgliedschaft in unserem Verein</li></ul></div>' +
        '<p class="font-medium bg-gray-50 p-4 rounded-lg border border-gray-200">Das geht ganz einfach und kostet Sie nur <strong>60 Euro jährlich</strong>, die Sie von Ihrer Steuer absetzen können.</p>',
    },
    design: { padding: 'py-12', backgroundColor: 'bg-white' },
  },
  {
    type: 'CARD_GRID',
    order: 2,
    content: {
      columns: 2,
      items: [
        {
          icon: 'Phone',
          title: 'Jetzt mitmachen!',
          description: 'Sie möchten Mitglied werden oder uns unterstützen? Rufen Sie uns an: <a href="tel:062130737271">0621 30 73 72 71</a>',
          email: 'info@lernzirkel-online.de',
        },
        {
          icon: 'CreditCard',
          title: 'Spendenkonto',
          description: 'Kontoinhaber: Lernzirkel Ludwigshafen e.V.<br/>Bankinstitut: wird auf Anfrage mitgeteilt<br/>Verwendungszweck: Spende + Ihr Name<br/><br/><em>Als gemeinnütziger Verein sind wir berechtigt, Spendenbescheinigungen auszustellen. Ihre Mitgliedsbeiträge und Spenden sind steuerlich absetzbar.</em>',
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
