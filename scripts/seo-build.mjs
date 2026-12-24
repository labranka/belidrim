// Build static SEO into each page <head>: service titles + descriptions,
// a static JSON-LD @graph (LocalBusiness + WebSite + BreadcrumbList) so the
// LocalBusiness signal is crawlable on the first non-rendering pass, and a few
// completeness meta tags. Re-run after editing page meta:  npm run seo
import { languages, languageCodes, prefix } from '../src/js/languages.js';
import { translate } from './translate.mjs';
import { languageMenu } from '../src/js/layout.js';
import { jsonLd } from '../src/js/structured-data.js';
import { translations } from '../src/js/translations.js';
import { site } from '../src/js/site.config.js';
import { writeOfflineIndex } from './offline-pack.mjs';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const ORIGIN = site.siteUrl;
const { version } = JSON.parse(
  readFileSync(join(root, 'package.json'), 'utf8'),
);
const OG_IMG = `${ORIGIN}/src/img/og-default.jpg?v=7`;

// ---- Per-page title / description / OG title (services + brand)   ----------
const PAGES = {
  'index.html': {
    title: 'Prevoz robe za firme u Srbiji i regionu | Beli Drim',
    desc: 'Kamionski prevoz robe za firme. ' + translations.sr['areas.list'],
    ogTitle: 'Beli Drim | Prevoz robe za firme u Srbiji i regionu',
    crumb: null,
  },
  'transport-robe.html': {
    title: 'Prevoz robe po Balkanu i Srbiji | Beli Drim',
    desc: 'Prevoz robe u Srbiji, na Kosovu, u Crnoj Gori, Bosni i Hercegovini, Albaniji, Severnoj Makedoniji i Bugarskoj. Za druge lokacije pošaljite upit.',
    ogTitle: 'Drumski transport robe u Srbiji i regionu | Beli Drim',
    crumb: { name: 'Transport robe', path: '/transport-robe' },
  },
  'prevoz-robe-iz-albanije.html': {
    title: 'Prevoz robe iz Albanije | Beli Drim',
    desc: translations.sr['al.intro'],
    ogTitle: 'Prevoz robe iz Albanije | Beli Drim',
    crumb: {
      name: translations.sr['al.title'],
      path: '/prevoz-robe-iz-albanije',
    },
  },
  'redovne-ture.html': {
    title: 'Redovne ture i ugovorni prevoz robe za firme | Beli Drim',
    desc: 'Isplanirajte redovne utovare za fabriku, magacin ili prodajna mesta. Unesite relaciju i dane preuzimanja, pa zatražite ponudu direktno od prevoznika.',
    ogTitle: 'Redovan prevoz za firme | Isplanirajte utovare sa Belim Drimom',
    crumb: { name: 'Redovne ture', path: '/redovne-ture' },
  },
  'prevoz-paleta.html': {
    title: 'Prevoz paleta i kompletan utovar kamiona | Beli Drim',
    desc: 'Prevoz paletirane robe u Srbiji i regionu. Izračunajte prostor i masu za svoj broj paleta i pošaljite podatke za ponudu za palete ili ceo kamion.',
    ogTitle: 'Beli Drim | Prevoz paletirane robe i kompletni utovari',
    crumb: { name: 'Prevoz paleta', path: '/prevoz-paleta' },
  },
  'kalkulator-tereta.html': {
    title: 'Kalkulator tereta za palete, kubikažu i LDM | Beli Drim',
    desc: 'Unesite mere više vrsta paleta i paketa. Izračunajte utovarne metre (LDM), zapreminu i masu. Pogledajte skicu i sačuvajte pregled pošiljke.',
    ogTitle: 'Kalkulator tereta i utovarnih metara | Beli Drim',
    crumb: { name: 'Kalkulator tereta', path: '/kalkulator-tereta' },
  },
  'kalkulator-troskova.html': {
    title: 'Kalkulator troškova ture i potrošnje goriva | Beli Drim',
    desc: 'Uporedite dve rute za kamion. Saberite gorivo, putarine i ostale troškove, uključite prazne kilometre i izračunajte trošak po kilometru.',
    ogTitle: 'Koliko košta kilometar vožnje kamiona? | Beli Drim',
    crumb: { name: 'Kalkulator troškova ture', path: '/kalkulator-troskova' },
  },
  'etikete-za-palete.html': {
    title: 'Etikete za palete i pakete za štampu na A4 | Beli Drim',
    desc: 'Napravite numerisane etikete za pakete ili palete. Dodajte primaoca, odredište i mere tereta. Štampajte po četiri etikete na A4 ili ih sačuvajte kao PDF.',
    ogTitle: 'Etikete za palete i pakete | Beli Drim',
    crumb: { name: 'Etikete za palete i pakete', path: '/etikete-za-palete' },
  },
  'konvertor-valuta.html': {
    title:
      'Konvertor valuta za transport | EUR, RSD i druge valute | Beli Drim',
    desc: 'Preračunajte prevoz i putarine u dinare, evre i druge valute prema srednjem kursu NBS ili ručno unetom kursu. Pogledajte datum kursne liste.',
    ogTitle: 'Konvertor valuta za troškove prevoza | Beli Drim',
    crumb: { name: 'Konvertor valuta', path: '/konvertor-valuta' },
  },
  'about-us.html': {
    title: 'O nama | Porodična transportna firma Beli Drim',
    desc: 'Beli Drim je porodična firma sa sedištem u Kraljevu. Od 2014. godine sopstvenim vozilima prevozimo robu širom Srbije i regiona.',
    ogTitle: 'O nama | Beli Drim',
    crumb: { name: 'O nama', path: '/about-us' },
  },
  'gallery.html': {
    title: 'Galerija voznog parka | Kamioni za transport robe | Beli Drim',
    desc: 'Pogledajte kamione, prikolice i dostavna vozila firme Beli Drim za domaći i međunarodni prevoz robe.',
    ogTitle: 'Vozni park | Beli Drim',
    crumb: { name: 'Galerija', path: '/gallery' },
  },
  'zaposlenje.html': {
    title: 'Posao za vozače C/CE | Zaposlenje u transportu | Beli Drim',
    desc: 'Beli Drim traži vozače C i CE kategorije za domaći i međunarodni prevoz robe. Pogledajte otvorene pozicije i prijavite se.',
    ogTitle: 'Posao za vozače C i CE kategorije | Beli Drim',
    crumb: { name: 'Zaposlenje', path: '/zaposlenje' },
  },
  'kontakt.html': {
    title: 'Kontakt i ponuda za prevoz robe | Beli Drim',
    desc: 'Zatražite ponudu za prevoz robe u Srbiji i regionu. Pogledajte telefon, adresu e-pošte i mapu sedišta firme Beli Drim u Kraljevu.',
    ogTitle: 'Kontakt i ponuda za prevoz | Beli Drim',
    crumb: { name: 'Kontakt', path: '/kontakt' },
  },
};

// ---- Helpers ----------------------------------------------------------------
const enc = s => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;');

function setMeta(html, attr, name, value) {
  // Replaces the content of <meta attr="name" ... content="..."> (multi-line ok).
  const re = new RegExp(
    `(<meta\\s+${attr}="${name}"\\s+content=")[^"]*(")`,
    'i',
  );
  if (!re.test(html)) {
    console.warn(`  ! not found: ${attr}="${name}"`);
    return html;
  }
  return html.replace(re, `$1${enc(value)}$2`);
}

function insertAfter(html, anchorRe, snippet, guard) {
  if (guard && html.includes(guard)) return html; // already present
  return html.replace(anchorRe, m => `${m}\n${snippet}`);
}

// Each public URL has its own HTML, title, search snippet and share card.
const topics = {
  index: ['hero.title', 'hero.subtitle'],
  'transport-robe': ['areas.balkans', 'areas.list'],
  'prevoz-robe-iz-albanije': ['al.title', 'al.intro'],
  'redovne-ture': ['business.title', 'business.intro'],
  'prevoz-paleta': ['pallets.title', 'pallets.intro'],
  'kalkulator-tereta': ['tools.cargo', 'cargo.intro'],
  'kalkulator-troskova': ['trip.title', 'trip.intro'],
  'etikete-za-palete': ['labels.title', 'labels.intro'],
  'konvertor-valuta': ['tools.currency', 'fx.intro'],
  'about-us': ['about.eyebrow', 'about.p1'],
  gallery: ['gallery.title', 'gallery.intro'],
  zaposlenje: ['careers.title', 'careers.intro'],
  kontakt: ['contact.title', 'contact.intro'],
};

function metadata(page, lang) {
  const original = PAGES[page];
  if (lang === 'sr') return original;
  const copy = translations[lang];
  const [heading, description] = topics[page.slice(0, -5)];
  let name = copy[heading];
  if (!original.crumb) name += ' ' + copy['hero.accent'];
  const title = name + ' | ' + copy['about.title'];
  return {
    title,
    ogTitle: title,
    desc: copy[description],
    crumb: original.crumb && { ...original.crumb, name },
  };
}

function withSeo(html, page, lang, cfg) {
  const copy = translations[lang];
  const OG_ALT = copy['gallery.alt8'];
  if (lang !== 'sr')
    html = html.replace(
      /<script id="first-language">[\s\S]*?<\/script>/,
      `<link rel="modulepreload" href="/src/lang/${lang}.js?v=${version}" />`,
    );
  const path = cfg.crumb?.path || '/';
  const url = ORIGIN + prefix(lang) + path;
  const alternate = [...languageCodes, 'x-default']
    .map(code => {
      const tag = code === 'x-default' ? code : languages[code][2];
      const folder = code === 'x-default' ? '' : prefix(code);
      return `    <link rel="alternate" hreflang="${tag}" href="${ORIGIN}${folder}${path}" />`;
    })
    .join('\n');
  html = html.replace(
    /<details class="lang-switch"[^>]*>[\s\S]*?<\/details>/,
    () => languageMenu(page.slice(0, -5), lang),
  );
  html = translate(html, copy, page)
    .replace(/<html lang="[^"]+"/, '<html lang="' + languages[lang][2] + '"')
    .replace(/^    <link rel="alternate" hreflang="[^"]+" .*\n/gm, '')
    .replace(/^    <meta property="og:locale:alternate" .*\n/gm, '');
  html = setMeta(html, 'property', 'og:locale', languages[lang][3]);
  html = html.replace(
    /<link rel="canonical" [^>]+>/,
    `<link rel="canonical" href="${url}" />\n${alternate}`,
  );
  html = setMeta(html, 'property', 'og:url', url);
  // Title
  html = html.replace(
    /<title>[\s\S]*?<\/title>/i,
    `<title>${cfg.title}</title>`,
  );

  // Descriptions + OG/Twitter titles
  html = setMeta(html, 'name', 'description', cfg.desc);
  html = setMeta(html, 'property', 'og:description', cfg.desc);
  html = setMeta(html, 'name', 'twitter:description', cfg.desc);
  html = setMeta(html, 'property', 'og:title', cfg.ogTitle);
  html = setMeta(html, 'name', 'twitter:title', cfg.ogTitle);

  // Branded 1200x630 share card on every page
  html = setMeta(html, 'property', 'og:image', OG_IMG);
  html = setMeta(html, 'name', 'twitter:image', OG_IMG);
  html = setMeta(html, 'property', 'og:image:width', '1200');
  html = setMeta(html, 'property', 'og:image:height', '630');
  html = setMeta(html, 'property', 'og:image:alt', OG_ALT);
  html = insertAfter(
    html,
    /<meta property="og:image:height"[^>]*>/i,
    '    <meta property="og:image:type" content="image/jpeg" />',
    'og:image:type',
  );
  html = insertAfter(
    html,
    /<meta name="twitter:image"[^>]*>/i,
    `    <meta name="twitter:image:alt" content="${OG_ALT}" />`,
    'twitter:image:alt',
  );
  html = setMeta(html, 'name', 'twitter:image:alt', OG_ALT);

  // Completeness meta (insert once, next to existing tags)
  html = insertAfter(
    html,
    /<meta name="theme-color"[^>]*>/i,
    '    <meta name="color-scheme" content="light" />',
    'color-scheme',
  );
  // The navigation module uses this same ID to update the graph on swaps.
  const ld = `    <script type="application/ld+json" id="ld-localbusiness">${jsonLd(cfg, lang, copy)}</script>`;
  if (html.includes('id="ld-localbusiness"')) {
    html = html.replace(
      /<script type="application\/ld\+json" id="ld-localbusiness">[\s\S]*?<\/script>/i,
      ld.trim(),
    );
  } else {
    html = html.replace(/<\/head>/i, `${ld}\n  </head>`);
  }

  return html;
}
// Only the published site should send page views. Keep the local, offline and
// staging checks out of the production analytics account.
const BEACON = `<!-- Cloudflare Web Analytics -->
    <script>
      if (location.origin === '${ORIGIN}' && navigator.onLine !== false) {
        const beacon = document.createElement('script');
        beacon.src = 'https://static.cloudflareinsights.com/beacon.min.js';
        beacon.dataset.cfBeacon = '{"token": "4bbacdec2ebf44bf8f19fb2c37575831", "spa": true}';
        document.head.append(beacon);
      }
    </script>
    <!-- End Cloudflare Web Analytics -->`;
const entries = [];
const dictionaries = join(root, 'src/lang');
mkdirSync(dictionaries, { recursive: true });
for (const lang of languageCodes) {
  const target = join(root, prefix(lang));
  mkdirSync(target, { recursive: true });
  const copy = translations[lang];
  for (const key of Object.keys(translations.sr))
    if (!copy[key]) throw Error('Missing translation: ' + lang + ' ' + key);
  const seo = {};
  for (const page of [...Object.keys(PAGES), '404.html']) {
    if (page === '404.html' && lang !== 'sr') continue;
    let html = readFileSync(join(root, page), 'utf8')
      .replace(
        /[ \t]*<!-- Cloudflare Web Analytics -->[\s\S]*?<!-- End Cloudflare Web Analytics -->\s*/,
        '',
      )
      .replace(/[ \t]*<\/body>/i, '    ' + BEACON + '\n  </body>');
    if (page !== '404.html') {
      const cfg = metadata(page, lang);
      seo[page.slice(0, -5)] = [
        cfg.title,
        cfg.desc,
        cfg.crumb?.name,
        cfg.ogTitle,
      ];
      html = withSeo(html, page, lang, cfg);
      entries.push(
        `  <url><loc>${ORIGIN}${prefix(lang)}${cfg.crumb?.path || '/'}</loc></url>`,
      );
    }
    writeFileSync(join(target, page), html);
  }
  writeFileSync(
    join(dictionaries, lang + '.js'),
    'export default ' + JSON.stringify({ ...copy, seo }) + ';\n',
  );
}
console.log(entries.length + ' localized pages');
writeFileSync(
  join(root, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries.join('\n')}
</urlset>
`,
);

writeOfflineIndex(root, PAGES);
