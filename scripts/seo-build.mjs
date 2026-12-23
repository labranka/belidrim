// Build static SEO into each page <head>: service titles + descriptions,
// a static JSON-LD @graph (LocalBusiness + WebSite + BreadcrumbList) so the
// LocalBusiness signal is crawlable on the first non-rendering pass, and a few
// completeness meta tags. Re-run after editing page meta:  npm run seo
import { photos } from './gallery.mjs';
import { translations } from '../src/js/translations.js';
import { site } from '../src/js/site.config.js';
import { writeOfflineIndex } from './offline-pack.mjs';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const ORIGIN = site.siteUrl;
const OG_IMG = `${ORIGIN}/src/img/og-default.jpg?v=7`;
const OG_ALT = translations.sr['gallery.alt8'];

// ---- Per-page title / description / OG title (services + brand)   ----------
const PAGES = {
  'index.html': {
    title: 'Prevoz robe za firme u Srbiji i regionu | Beli Drim',
    desc: 'Kamionski prevoz robe za firme. ' + translations.sr['areas.list'],
    ogTitle: 'Beli Drim | Prevoz robe za firme u Srbiji i regionu',
    crumb: null,
  },
  'transport-robe.html': {
    title: 'Domaći i međunarodni transport robe | Beli Drim',
    desc: 'Prevoz robe u Srbiji, na Kosovu, u Crnoj Gori, Bosni i Hercegovini, Albaniji, Severnoj Makedoniji i Bugarskoj. Za druge lokacije pošaljite upit.',
    ogTitle: 'Drumski transport robe u Srbiji i regionu | Beli Drim',
    crumb: { name: 'Transport robe', path: '/transport-robe' },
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

// ---- Static JSON-LD @graph --------------------------------------------------
// Kraljevo is the head office. Customers specify both ends of each route.
const serviceArea = 'Srbija i region';
const areas = ['rs', 'kosovo', 'me', 'ba', 'al', 'mk', 'bg'].map(code => ({
  '@type': 'Place',
  name: translations.sr['areas.' + code],
}));
const localBusiness = {
  '@type': 'LocalBusiness',
  '@id': `${ORIGIN}/#localbusiness`,
  name: site.companyName,
  alternateName: ['Бели Дрим', site.companyLegal],
  legalName: site.companyLegal,
  url: `${ORIGIN}/`,
  logo: `${ORIGIN}/src/img/icon-512.png`,
  image: `${ORIGIN}/src/img/bd7.jpg`,
  telephone: site.phoneDisplay,
  email: site.email,
  taxID: site.pib,
  foundingDate: site.foundingYear,
  address: {
    '@type': 'PostalAddress',
    streetAddress: 'IV Crnogorska 30g',
    addressLocality: 'Kraljevo',
    addressRegion: 'Raški okrug',
    postalCode: '36000',
    addressCountry: 'RS',
  },
  hasMap: 'https://maps.google.com/maps?q=' + encodeURIComponent(site.mapQuery),
  areaServed: serviceArea,
  openingHoursSpecification: {
    '@type': 'OpeningHoursSpecification',
    dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
    opens: '08:00',
    closes: '20:00',
  },
  contactPoint: {
    '@type': 'ContactPoint',
    telephone: site.phoneHref,
    contactType: 'customer service',
    availableLanguage: ['Serbian', 'English'],
  },
};

const website = {
  '@type': 'WebSite',
  '@id': `${ORIGIN}/#website`,
  url: `${ORIGIN}/`,
  name: site.companyName,
  alternateName: ['Бели Дрим', site.companyLegal],
  inLanguage: ['sr-Latn', 'sr-Cyrl', 'en'],
  publisher: { '@id': `${ORIGIN}/#localbusiness` },
};

function jsonLd({ crumb, title, desc }) {
  const page = crumb?.path;
  const url = ORIGIN + (page || '/');
  const types = {
    '/about-us': 'AboutPage',
    '/kontakt': 'ContactPage',
    '/gallery': 'ImageGallery',
  };
  const doc = {
    '@type': types[page] || 'WebPage',
    '@id': url + (page === '/gallery' ? '#fleet' : '#webpage'),
    url,
    name: title,
    description: desc,
    inLanguage: website.inLanguage,
    isPartOf: { '@id': website['@id'] },
    about: { '@id': localBusiness['@id'] },
  };
  const graph = [localBusiness, website, doc];
  for (const [path, key] of [
    ['/redovne-ture', 'business.title'],
    ['/prevoz-paleta', 'pallets.title'],
    ['/prevoz-paleta#ceo-kamion', 'pallets.full'],
  ]) {
    if (page && page !== '/transport-robe' && path.split('#')[0] !== page)
      continue;
    graph.push({
      '@type': 'Service',
      '@id': ORIGIN + path + (path.includes('#') ? '' : '#service'),
      name: translations.sr[key],
      serviceType: 'Drumski prevoz robe',
      areaServed: areas,
      provider: { '@id': localBusiness['@id'] },
      url: ORIGIN + path,
    });
  }
  if (!crumb || page === '/transport-robe') {
    for (const [id, name] of [
      ['srbija', 'Domaći transport robe'],
      ['region', 'Međunarodni transport robe'],
    ]) {
      graph.push({
        '@type': 'Service',
        '@id': `${ORIGIN}/transport-robe#${id}`,
        name,
        serviceType: 'Drumski prevoz robe',
        areaServed: id === 'srbija' ? translations.sr['areas.rs'] : serviceArea,
        provider: { '@id': localBusiness['@id'] },
        url: `${ORIGIN}/transport-robe#${id}`,
      });
    }
  }
  if (page === '/gallery') {
    doc.image = photos.map(({ file, id, width, height }) => ({
      '@type': 'ImageObject',
      contentUrl: ORIGIN + '/src/img/' + file + '.jpg',
      caption: translations.sr['gallery.alt' + id],
      width,
      height,
    }));
  }
  if (crumb) {
    doc.breadcrumb = { '@id': url + '#breadcrumb' };
    graph.push({
      '@type': 'BreadcrumbList',
      '@id': doc.breadcrumb['@id'],
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: 'Početna',
          item: `${ORIGIN}/`,
        },
        {
          '@type': 'ListItem',
          position: 2,
          name: crumb.name,
          item: `${ORIGIN}${crumb.path}`,
        },
      ],
    });
  }
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': graph });
}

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

// ---- Build ------------------------------------------------------------------
for (const [page, cfg] of Object.entries(PAGES)) {
  const path = join(root, page);
  let html = readFileSync(path, 'utf8');
  console.log(page);

  const url = ORIGIN + (cfg.crumb?.path || '/');
  html = html.replace(
    /<link rel="canonical" [^>]+>/,
    `<link rel="canonical" href="${url}" />`,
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
  html = insertAfter(
    html,
    /<meta property="og:locale"[^>]*>/i,
    '    <meta property="og:locale:alternate" content="en_US" />',
    'og:locale:alternate',
  );

  // Static JSON-LD before </head> (id matches layout.js guard so the JS
  // injection becomes a no-op and never duplicates).
  const ld = `    <script type="application/ld+json" id="ld-localbusiness">${jsonLd(cfg)}</script>`;
  if (html.includes('id="ld-localbusiness"')) {
    html = html.replace(
      /<script type="application\/ld\+json" id="ld-localbusiness">[\s\S]*?<\/script>/i,
      ld.trim(),
    );
  } else {
    html = html.replace(/<\/head>/i, `${ld}\n  </head>`);
  }

  writeFileSync(path, html);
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
for (const page of [...Object.keys(PAGES), '404.html']) {
  const path = join(root, page);
  const html = readFileSync(path, 'utf8').replace(
    /[ \t]*<!-- Cloudflare Web Analytics -->[\s\S]*?<!-- End Cloudflare Web Analytics -->\s*/,
    '',
  );
  writeFileSync(path, html.replace(/[ \t]*<\/body>/i, '    ' + BEACON + '\n  </body>'));
}

console.log('SEO head build done.');

const entries = Object.values(PAGES).map(
  ({ crumb }) => `  <url><loc>${ORIGIN}${crumb?.path || '/'}</loc></url>`,
);
writeFileSync(
  join(root, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries.join('\n')}
</urlset>
`,
);

writeOfflineIndex(root, PAGES);
