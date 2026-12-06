import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '@prisma/client';

const adapter = new PrismaPg(process.env.DATABASE_URL);
const prisma = new PrismaClient({ adapter });

const page = await prisma.page.findUnique({
  where: { slug: 'ueber-uns/leitbild' },
  include: { sections: { orderBy: { order: 'asc' } } },
});
if (!page) throw new Error('page not found');

const textSection = page.sections.find(s => s.type === 'TEXT' && s.order === 3);
if (!textSection) throw new Error('expected TEXT section (order 3) not found');

const insertBlock = `
            <div class="flex flex-col sm:flex-row items-start gap-5 mb-10">
              <img src="/images/certqua-azav-siegel.png" alt="CERTQUA-Siegel: Qualitätsmanagement, zugelassener Träger nach AZAV" width="150" height="76" class="shrink-0 mx-auto sm:mx-0" />
              <div>
                <h3 class="text-2xl font-bold mb-4 text-[#0F4761]">Unser Qualitätsversprechen</h3>
                <p class="mb-4">Der Lernzirkel Ludwigshafen e.V. ist im Besitz des CERTQUA-Zertifikats und als Bildungsträger nach AZAV (Akkreditierungs- und Zulassungsverordnung Arbeitsförderung) des Bundesministeriums für Arbeit und Soziales zugelassen. Auch unsere Bildungs- und Coachingangebote sind nach AZAV zertifiziert.</p>
                <p>Unsere Qualitätsstandards werden regelmäßig durch die Fachkundige Stelle CERTQUA überprüft.</p>
              </div>
            </div>

            <h3 class="text-2xl font-bold mb-4 text-[#0F4761]">Chancengleichheit und Vielfalt</h3>`;

const marker = '<h3 class="text-2xl font-bold mb-4 text-[#0F4761]">Chancengleichheit und Vielfalt</h3>';
const oldText = textSection.content.text;
if (!oldText.includes(marker)) throw new Error('marker not found in existing content — aborting to avoid corrupting it');
const newText = oldText.replace(marker, insertBlock.trim());

await prisma.section.update({
  where: { id: textSection.id },
  data: { content: { ...textSection.content, text: newText } },
});

console.log('Inserted missing CERTQUA/AZAV Qualitätsversprechen block into leitbild TEXT section.');
await prisma.$disconnect();
