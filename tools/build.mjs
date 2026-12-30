// node tools/build.mjs: writes index.html (English), nl/index.html, sv/index.html, 404.html, sitemap.xml and robots.txt.
// This is the home page of https://bvweerd.github.io/: Google takes the name and the icon of every site below it from here.
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.join(import.meta.dirname, '..'), SITE = 'https://bvweerd.github.io/', KOFI = 'https://ko-fi.com/bvweerd', GITHUB = 'https://github.com/bvweerd';
/** The name in search results. */
const NAME = 'bvweerd';
const CODES = ['en', 'nl', 'sv'], NAMES = { en: 'English', nl: 'Nederlands', sv: 'Svenska' };
const homeOf = (l) => (l === 'en' ? '' : `${l}/`);
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

const TITLE = ['Free planners for house, garden and workshop', 'Gratis planners voor huis, tuin en klussen', 'Gratis planerare för hus, trädgård och snickeri'];
const DESCRIPTION = ['Free tools in your browser: building plans in your own size, a kitchen garden planner, timber frame house design and an electrical planner. No account.',
  'Gratis hulpmiddelen in je browser: bouwtekeningen op maat, moestuinplanner, houtskeletbouw en elektra plannen, en Zweeds leren. Zonder account.',
  'Gratis verktyg i webbläsaren: byggritningar i egna mått, planering av köksträdgård, hus med regelstomme och elritning. Utan konto.'];
const HEAD = [['Draw first,', 'saw later.'], ['Eerst tekenen,', 'dan zagen.'], ['Rita först,', 'såga sen.']];
const LEAD = ['Free planners for house, garden and workshop. I make them for my own projects; you can use them too. In your browser, without an account and without ads.',
  'Gratis planners voor huis, tuin en klussen. Ik maak ze voor mijn eigen projecten, en jij mag ze ook gebruiken. In je browser, zonder account en zonder reclame.',
  'Gratis planerare för hus, trädgård och snickeri. Jag gör dem för mina egna projekt, och du får gärna använda dem. I webbläsaren, utan konto och utan reklam.'];
/** translated: the site has a nl/ and sv/ page; only: languages in which it is shown. */
const GROUPS = [
  { look: 'tiles', title: ['Design and plan', 'Ontwerpen en plannen', 'Rita och planera'], sites: [
    { at: 'Buildplans/', translated: true, look: 'plans', img: 'Buildplans/gallery/img/picnicTable.jpg', name: ['Building plans', 'Bouwtekeningen', 'Byggritningar'],
      text: ['Garden furniture, sheds, greenhouses and indoor furniture in your own size, with drawings, a cut list and a shopping list.', 'Tuinmeubels, schuren, kassen en meubels op jouw maat, met tekeningen, zaaglijst en boodschappenlijst.', 'Trädgårdsmöbler, förråd, växthus och möbler i egna mått, med ritningar, kaplista och inköpslista.'] },
    { at: 'moestuin_planner/', translated: true, look: 'garden', img: 'img/garden.jpg', name: ['Kitchen garden planner', 'Moestuinplanner', 'Köksträdgårdsplanerare'],
      text: ['Draw your beds, choose crops and see when to sow and harvest, with crop rotation.', 'Teken je bedden, kies gewassen en zie wanneer je zaait en oogst, met vruchtwisseling.', 'Rita bäddarna, välj grödor och se när du ska så och skörda, med växtföljd.'] },
    { at: 'timber_frame_construction/', translated: true, look: 'house', img: 'timber_frame_construction/gallery/storeyhalf.jpg', name: ['Timber frame house', 'Huis van houtskeletbouw', 'Hus med regelstomme'],
      text: ['From floor plan to framing, drawings and cut list, the Swedish way.', 'Van plattegrond naar houtskelet, tekeningen en zaaglijst, op de Zweedse manier.', 'Från planritning till stomme, ritningar och kaplista, på svenskt vis.'] },
    { at: 'home_electrical_plans/', translated: true, look: 'electrical', img: 'img/electrical.png', name: ['Electrical planner', 'Elektraplanner', 'Elplanerare'],
      text: ['Outlets, circuits, consumer unit and drawings for a Swedish house, to discuss with your electrician.', 'Stopcontacten, groepen, groepenkast en tekeningen voor een huis in Zweden, om met je elektricien te bespreken.', 'Uttag, grupper, elcentral och ritningar för huset, att gå igenom med elektrikern.'] }] },
  { look: 'ha', title: ['Home Assistant', 'Home Assistant', 'Home Assistant'], sites: [
    { at: 'battery_controller/', name: ['Battery Controller', 'Battery Controller', 'Battery Controller'],
      text: ['Plans when your home battery charges and discharges, from electricity prices and forecasts.', 'Plant wanneer je thuisbatterij laadt en ontlaadt, op basis van stroomprijzen en voorspellingen. In het Engels.', 'Planerar när hembatteriet laddas och laddas ur, utifrån elpriser och prognoser. På engelska.'] },
    { at: 'heating_curve_optimizer/', name: ['Heating Curve Optimizer', 'Heating Curve Optimizer', 'Heating Curve Optimizer'],
      text: ['Plans the heating curve of a heat pump for the next 24 hours, from electricity prices and the weather.', 'Plant de stooklijn van een warmtepomp voor de komende 24 uur, op basis van stroomprijzen en het weer. In het Engels.', 'Planerar värmepumpens värmekurva för de kommande 24 timmarna, utifrån elpriser och väder. På engelska.'] }] },
  { look: 'swedish', title: ['Learn Swedish, for speakers of Dutch', 'Zweeds leren', 'Lär dig svenska, för nederländsktalande'], sites: [
    { at: 'svenska_ovningar/', name: ['Svenska övningar A1–A2', 'Svenska övningar A1–A2', 'Svenska övningar A1–A2'],
      text: ['Grammar, vocabulary and exercises for beginners, with a tip after every mistake.', 'Grammatica, woorden en oefeningen voor beginners, met een tip na elke fout.', 'Grammatik, ordförråd och övningar för nybörjare, med ett tips efter varje fel.'] },
    { at: 'svenska_ovningar_b/', name: ['Svenska övningar B1–B2', 'Svenska övningar B1–B2', 'Svenska övningar B1–B2'],
      text: ['The next level, with a theme and a writing goal in every chapter.', 'Het vervolg, met in elk hoofdstuk een thema en een schrijfdoel.', 'Nästa nivå, med ett tema och ett skrivmål i varje kapitel.'] }] },
];

const page = (lang) => {
  const i = CODES.indexOf(lang), L = (x) => esc(x[i]), up = lang === 'en' ? '' : '../', here = SITE + homeOf(lang);
  const data = lang === 'en' ? { '@context': 'https://schema.org', '@type': 'WebSite', name: NAME, alternateName: [TITLE[0], 'bvweerd.github.io'], url: SITE } : null;
  const card = (s) => `<li${s.look ? ` class="${s.look}"` : ''}>${s.img ? `<div class="pic"><img src="${up}${s.img}" alt="" width="760" height="${s.look === 'plans' ? 428 : 560}"></div>` : ''}<div class="text"><h3><a href="${up}${s.at}${s.translated ? homeOf(lang) : ''}">${L(s.name)}</a></h3><p>${L(s.text)}</p></div></li>`;
  const ruler = `<div class="ruler" aria-hidden="true">${Array.from({ length: 40 }, (_, n) => `<span>${n + 1}</span>`).join('')}</div>`;
  const group = (g) => `<section class="${g.look}"><h2>${L(g.title)}</h2><ul>${g.sites.map(card).join('\n')}</ul></section>`;
  return `<!DOCTYPE html>
<html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${L(TITLE)} – ${NAME}</title>
<meta name="description" content="${L(DESCRIPTION)}">
<link rel="canonical" href="${here}">
${CODES.map((c) => `<link rel="alternate" hreflang="${c}" href="${SITE}${homeOf(c)}">`).join('\n')}
<link rel="alternate" hreflang="x-default" href="${SITE}">
<meta property="og:type" content="website"><meta property="og:site_name" content="${NAME}"><meta property="og:title" content="${L(TITLE)}">
<meta property="og:description" content="${L(DESCRIPTION)}"><meta property="og:url" content="${here}"><meta property="og:image" content="${SITE}Buildplans/gallery/img/picnicTable.jpg">
<link rel="icon" href="/favicon.png" sizes="192x192" type="image/png"><link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="preload" href="/fonts/bricolage.woff2" as="font" type="font/woff2" crossorigin><link rel="stylesheet" href="/style.css">
${data ? `<script type="application/ld+json">${JSON.stringify(data)}</script>\n` : ''}</head><body>
<header><div><b>${NAME}</b><nav aria-label="${['Language', 'Taal', 'Språk'][i]}">${CODES.map((c) => (c === lang ? `<b aria-current="page">${NAMES[c]}</b>` : `<a href="${up}${homeOf(c) || './'}" hreflang="${c}" lang="${c}">${NAMES[c]}</a>`)).join('')}</nav></div></header>
<main><div class="hero"><h1>${HEAD[i].map((x) => `<span>${esc(x)}</span>`).join(' ')}</h1><p class="lead">${L(LEAD)}</p></div>
${ruler}
${group(GROUPS[0])}
<div class="pair">${GROUPS.slice(1).map(group).join('\n')}</div>
</main><footer><p>${['Useful? A coffee helps to keep it going:', 'Heb je er iets aan? Met een kop koffie help je mee:', 'Har du nytta av det? En kopp kaffe hjälper till:'][i]} <a href="${KOFI}">Ko-fi</a></p><p><a href="${GITHUB}">${['Source code and other projects on GitHub', 'Broncode en andere projecten op GitHub', 'Källkod och andra projekt på GitHub'][i]}</a></p></footer>
</body></html>
`;
};
const write = (f, s) => { fs.mkdirSync(path.dirname(path.join(ROOT, f)), { recursive: true }); fs.writeFileSync(path.join(ROOT, f), s); };
for (const l of CODES) write(`${homeOf(l)}index.html`, page(l));
write('404.html', `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>Page not found – ${NAME}</title><link rel="icon" href="/favicon.svg"><link rel="stylesheet" href="/style.css"></head><body><main class="hero"><h1>Page not found</h1><p class="lead">This address does not exist (any more). <a href="/">To the home page</a></p><p lang="nl">Deze pagina bestaat niet (meer). <a href="/nl/">Naar de startpagina</a></p><p lang="sv">Sidan finns inte (längre). <a href="/sv/">Till startsidan</a></p></main></body></html>
`);
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${[...CODES.map(homeOf), 'svenska_ovningar/', 'svenska_ovningar_b/'].map((u) => `<url><loc>${SITE}${u}</loc></url>`).join('\n')}
</urlset>
`);
write('robots.txt', `User-agent: *
Allow: /

${['', 'Buildplans/', 'moestuin_planner/', 'timber_frame_construction/', 'home_electrical_plans/', 'battery_controller/', 'heating_curve_optimizer/'].map((r) => `Sitemap: ${SITE}${r}sitemap.xml`).join('\n')}
`);
