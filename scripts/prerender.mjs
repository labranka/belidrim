// Pre-render the default Serbian copy into the static HTML so crawlers, social
// scrapers and AI bots that don't run JS still see real content. It writes each
// translations.js[sr] string as the inner text of the matching data-i18n
// element. The generated initial language script shares the runtime i18n
// functions. Re-run npm run prerender after editing either copy or language logic.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { site, mapEmbedSrc } from '../src/js/site.config.js';
import { translations } from '../src/js/translations.js';
import {
  languageForCountry,
  deviceLanguage,
  initialLanguage,
  localizePage,
} from '../src/js/i18n.js';
import { galleryMarkup, galleryPreload } from './gallery.mjs';
import { planningFields, palletExamples } from './freight.mjs';
import { toolNav } from './tool-nav.mjs';
import { headerMarkup, footerMarkup } from '../src/js/layout.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const sr = translations.sr;
const { version } = JSON.parse(
  readFileSync(join(root, 'package.json'), 'utf8'),
);
// Use the same release for imports and preloads. Otherwise a visitor who
// returns during the CDN cache window can load new HTML with old JS modules.
const imports = Object.fromEntries(
  readdirSync(join(root, 'src/js'))
    .filter(name => name.endsWith('.js') && name !== 'main.js')
    .sort()
    .map(name => {
      const url = '/src/js/' + name;
      return [url, url + '?v=' + version];
    }),
);
const importMap =
  '    <script type="importmap">' + JSON.stringify({ imports }) + '</script>';
const PAGES = readdirSync(root).filter(page => page.endsWith('.html'));

const escHtml = s =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
// Active nav slug for a page = filename without .html ('index', 'about-us', …).
// '404' matches no nav item, so the 404 navbar has no active link.
const activeSlug = page => page.replace(/\.html$/, '');

// Site contact download works even without JavaScript.
const textValue = value =>
  value.replace(/[\\,;]/g, c => '\\' + c).replace(/\r?\n/g, '\\n');
const card = [
  'BEGIN:VCARD',
  'VERSION:3.0',
  'FN:' + textValue(site.companyName),
  'N:' + textValue(site.companyName) + ';;;;',
  'ORG:' + textValue(site.companyLegal),
  'TEL;TYPE=WORK,VOICE:' + site.phoneHref,
  'EMAIL;TYPE=INTERNET,WORK:' + site.email,
  'LABEL;TYPE=WORK:' + textValue(site.address),
  'URL:' + site.siteUrl,
  'END:VCARD',
  '',
];
writeFileSync(join(root, 'beli-drim.vcf'), card.join('\r\n'));

// Localize parsed text before deferred modules arrive. The static Latin
// document remains readable with JavaScript off. Only ship keys on this page.
function firstPaint(html) {
  const keys = new Set(
    Array.from(html.matchAll(/data-i18n(?:-[a-z]+)?="([^"]+)"/g), m => m[1]),
  );
  const copy = {};
  for (const lang of ['sr-Cyrl', 'en']) {
    copy[lang] = Object.fromEntries(
      [...keys].map(key => [key, translations[lang][key]]),
    );
  }
  const dictionary = JSON.stringify(copy).replaceAll('<', '\\u003c');
  return [
    '    <script id="first-language">',
    '    (function () {',
    ...[languageForCountry, deviceLanguage, initialLanguage, localizePage].map(
      fn => fn.toString(),
    ),
    'const lang = initialLanguage(window);',
    "if (lang !== 'sr') localizePage(lang, " + dictionary + '[lang]);',
    '    })();',
    '    </script>',
  ].join('\n');
}

let total = 0;
for (const page of PAGES) {
  const path = join(root, page);
  let html = readFileSync(path, 'utf8').replace(
    /(src\/(?:js\/main\.js|css\/style\.css))\?v=[\d.]+/g,
    `$1?v=${version}`,
  );

  html = html.replace(
    /    <script id="first-language">[\s\S]*?<\/script>\n/,
    '',
  );
  // Discover shared dependencies without waiting for several sequential module
  // fetches. Preload page-specific code only on direct visits to that tool.
  const helpers = ['serbian', 'shipment', 'calculations'];
  const toolModules = {
    'etikete-za-palete.html': ['labels'],
    'kalkulator-troskova.html': ['trip-tool', 'trip'],
    'konvertor-valuta.html': ['currency', 'rates'],
    'kalkulator-tereta.html': ['deck-view'],
  };
  const hints = [...helpers, ...(toolModules[page] || [])]
    .map(
      name =>
        '    <link rel="modulepreload" href="src/js/' +
        name +
        '.js?v=' +
        version +
        '" />',
    )
    .join('\n');
  html = html
    .replace(/^    <script type="importmap">.*<\/script>\n/gm, '')
    .replace(/^    <link rel="modulepreload" href="src\/js\/[^"]+" \/>\n/gm, '')
    .replace(
      /    <script type="module" src="src\/js\/main.js[^"]+"><\/script>/,
      script => importMap + '\n' + script + '\n' + hints,
    );

  html = html.replace(
    /(<img\b[^>]*?loading="lazy")(?! fetchpriority)/g,
    '$1 fetchpriority="low"',
  );

  // Pre-render the navbar into the static <header> so the top bar paints with
  // the first frame instead of waiting for JS (layout.js skips re-injecting it).
  // Re-built fresh each run from the shared headerMarkup(), then the fill loop
  // below writes the Serbian text into its data-i18n leaves like the body copy.
  // The open-tag match tolerates attribute order / quotes / extra whitespace,
  // and we throw on a miss: a silent non-match would ship a page with NO navbar
  // (reverting to the JS late-paint this build exists to fix) behind a green log.
  const nav = headerMarkup(activeSlug(page));
  html = html
    .replace(
      /(<!-- plan:start -->)[\s\S]*?(<!-- plan:end -->)/,
      (_, start, end) =>
        start +
        '\n                  ' +
        planningFields() +
        '\n                  ' +
        end,
    )
    .replace(
      /(<!-- pallets:start -->)[\s\S]*?(<!-- pallets:end -->)/,
      (_, start, end) =>
        start + '\n' + palletExamples() + '\n              ' + end,
    );
  let navInjected = false;
  html = html.replace(
    /(<header\b[^>]*\bid=["']site-header["'][^>]*>)[\s\S]*?(<\/header>)/i,
    (_m, open, close) => {
      navInjected = true;
      return `${open}${nav}${close}`;
    },
  );
  if (!navInjected) {
    throw new Error(
      `${page}: <header id="site-header"> not found — navbar NOT pre-rendered. Check the placeholder tag.`,
    );
  }

  // Company registration, address and local links are also available without JS.
  const foot = footerMarkup(new Date().getFullYear());
  let footInjected = false;
  html = html.replace(
    /(<footer\b[^>]*\bid=["']site-footer["'][^>]*>)[\s\S]*(<\/footer>)/i,
    (_m, open, close) => {
      footInjected = true;
      return `${open}${foot}${close}`;
    },
  );
  if (!footInjected) {
    throw new Error(
      `${page}: <footer id="site-footer"> not found — footer NOT pre-rendered. Check the placeholder tag.`,
    );
  }

  html = html.replace(
    /(<nav class="tool-nav"[^>]*>)[\s\S]*?<\/nav>/,
    (_, start) => start + '\n' + toolNav(activeSlug(page)) + '\n        </nav>',
  );

  if (html.includes('class="tool-nav"')) {
    const offline =
      '        <aside class="offline-kit" hidden>\n          <div class="offline-copy">\n            <h2><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7" aria-hidden="true"><path d="M7 17a5 5 0 1 1-1-9.9 6.5 6.5 0 0 1 12.6 1.6A4.2 4.2 0 0 1 18 17m-6-6v10m-4-4 4 4 4-4"/></svg><span data-i18n="net.title"></span></h2>\n            <p data-offline-state role="status" data-i18n="net.description"></p>\n          </div>\n          <div class="offline-actions">\n            <button type="button" class="btn btn--primary" data-offline-get data-i18n="net.get"></button>\n            <small data-i18n="net.size"></small>\n            <button type="button" class="text-btn" data-offline-delete data-i18n="net.delete" hidden></button>\n          </div>\n        </aside>';
    html = html
      .replace(/        <aside class="offline-kit"[\s\S]*?<\/aside>\n/, '')
      .replace(
        '        <section class="tool-help">',
        offline + '\n        <section class="tool-help">',
      );
  }

  if (page === 'gallery.html') {
    html = html.replace(
      /<link rel="preload" as="image" [^>]+>/,
      galleryPreload(),
    );
    html = html.replace(
      /(<!-- fleet:start -->)[\s\S]*?(<!-- fleet:end -->)/,
      (_, start, end) => start + '\n' + galleryMarkup() + '\n        ' + end,
    );
  }

  let count = 0;
  // A missing key must fail locally before a blank heading reaches crawlers.
  const value = key => {
    if (!sr[key] || !translations.en[key])
      throw new Error(`${page}: missing ${key}`);
    return escHtml(sr[key]);
  };
  html = html.replace(
    /(<([a-z0-9]+)\b[^>]*\sdata-i18n="([^"]+)"[^>]*>)[^<]*(<\/\2\s*>)/gi,
    (_, start, tag, key, end) => {
      count++;
      return start + value(key) + end;
    },
  );
  for (const [kind, attr] of Object.entries({
    alt: 'alt',
    placeholder: 'placeholder',
    title: 'title',
    aria: 'aria-label',
    role: 'aria-roledescription',
  })) {
    const re = new RegExp(`<[^>]* data-i18n-${kind}="([^"]+)"[^>]*>`, 'g');
    html = html.replace(re, (tag, key) => {
      const field = new RegExp(` ${attr}="[^"]*"`);
      const pair = ` ${attr}="${value(key).replaceAll('"', '&quot;')}"`;
      return field.test(tag)
        ? tag.replace(field, pair)
        : tag.replace(/(\/?>)$/, pair + '$1');
    });
  }

  html = html
    .replace(/(<b data-tax>)[^<]*/g, '$1' + escHtml(site.pib))
    .replace(/(<b data-mb>)[^<]*/g, '$1' + escHtml(site.mb))
    .replace(
      /href="[^"]+"(?=[^>]+data-open-map)/g,
      'href="https://maps.google.com/maps?q=' +
        encodeURIComponent(site.mapQuery) +
        '"',
    );

  // Keep the hero, contact details and map in sync with the shared footer.
  html = html
    .replace(/href="tel:[^"]*"/g, `href="tel:${site.phoneHref}"`)
    .replace(/\+381[\d ]+(?=<\/)/g, site.phoneDisplay)
    .replace(
      /href="mailto:[^"]*">[^<]+/g,
      `href="mailto:${site.email}">${escHtml(site.email)}`,
    )
    .replace(
      /(<iframe\s+id="contact-map"[^>]+\ssrc=")[^"]*/g,
      '$1' + escHtml(mapEmbedSrc),
    );

  html = html.replace(/<\/footer>\n/, end => end + firstPaint(html) + '\n');
  writeFileSync(path, html);
  console.log(`${page}: ${count} nodes pre-rendered`);
  total += count;
}
console.log(`Total: ${total} nodes`);
