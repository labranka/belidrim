import { transformSync } from 'esbuild';
import { translate } from './translate.mjs';
// Pre-render the default Serbian copy into the static HTML so crawlers, social
// scrapers and AI bots that don't run JS still see real content. It writes each
// translations.js[sr] string as the inner text of the matching data-i18n
// element. The generated initial language script shares the runtime i18n
// functions. Re-run npm run prerender after editing either copy or language logic.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { site } from '../src/js/site.config.js';
import { translations } from '../src/js/translations.js';
import {
  languageForCountry,
  deviceLanguage,
  initialLanguage,
  localizePage,
} from '../src/js/i18n.js';
import { languageCodes, pathLanguage, prefix } from '../src/js/languages.js';
import { galleryMarkup, galleryPreload } from './gallery.mjs';
import { planningFields, palletExamples } from './freight.mjs';
import { buildRuntime } from './runtime.mjs';
import { toolNav } from './tool-nav.mjs';
import { headerMarkup, footerMarkup } from '../src/js/layout.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const sr = translations.sr;
const { version } = JSON.parse(
  readFileSync(join(root, 'package.json'), 'utf8'),
);
const preloads = await buildRuntime(root);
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

// Request a single language as soon as the head is parsed. On automatic
// entry the dictionary can be ready before the rest of the app. Apply it as
// soon as the body is available, without hiding content or blocking a paint.
function earlyLanguage(version, intro) {
  const lang = initialLanguage(window);
  const hint = document.createElement('link');
  hint.rel = 'modulepreload';
  hint.href = '/src/lang/' + lang + '.js?v=' + version;
  document.head.append(hint);
  if (
    document.readyState !== 'loading' ||
    lang === 'sr' ||
    document.documentElement.lang !== 'sr-Latn'
  )
    return;
  let copy = intro?.[lang];
  function paint() {
    if (copy && !document.querySelector('.page-progress'))
      localizePage(lang, copy);
  }
  document.addEventListener('readystatechange', paint, { once: true });
  import(hint.href)
    .then(module => {
      copy = module.default;
      if (document.readyState !== 'loading') paint();
    })
    .catch(() => {
      /* The app handles unavailable dictionaries. */
    });
}

// The unprefixed homepage also has the navigation and hero text on hand for
// a slow connection. All prefixed pages are already in the requested language.
function firstPaint(homepage) {
  let intro = null;
  if (homepage) {
    const top = homepage.slice(0, homepage.indexOf('</section>'));
    const keys = new Set(
      [...top.matchAll(/data-i18n="([^"]+)"/g)].map(m => m[1]),
    );
    intro = {};
    for (const [lang, copy] of Object.entries(translations))
      if (lang !== 'sr')
        intro[lang] = Object.fromEntries(
          [...keys].map(key => [key, copy[key]]),
        );
  }
  const program = [
    'const languageCodes=' + JSON.stringify(languageCodes) + ';',
    ...[
      prefix,
      pathLanguage,
      languageForCountry,
      deviceLanguage,
      initialLanguage,
      localizePage,
      earlyLanguage,
    ].map(fn => fn.toString()),
    'earlyLanguage(' +
      JSON.stringify(version) +
      ',' +
      JSON.stringify(intro) +
      ');',
  ].join('\n');
  return transformSync(program, {
    format: 'iife',
    minify: true,
    charset: 'utf8',
    target: 'es2020',
  }).code.trim();
}
const sharedHint = firstPaint();

// Drop template indentation repeated in every offline page. Keep newlines
// between elements so inline links and text retain their word spacing.
const compactChrome = markup => markup.replace(/\n +</g, '\n<');

let total = 0;
for (const page of PAGES) {
  const path = join(root, page);
  const source = readFileSync(path, 'utf8');
  // Give the leading photo first use of the connection while still
  // discovering scripts in parallel. Interactive tools retain normal priority.
  const priority = source.includes('rel="preload" as="image"')
    ? ' fetchpriority="low"'
    : '';
  let html = source
    .replace(/    <script id="first-language">[\s\S]*?<\/script>\n/, '')
    .replace(/<main id="main"(?! tabindex)/, '<main id="main" tabindex="-1"')
    .replace(
      /^    <link rel="modulepreload" href="\/?src\/[^"]+"[^>]*>\n/gm,
      '',
    )
    .replace(
      /src\/runtime\/style\.css\?v=[\d.]+/,
      'src/runtime/style.css?v=' + version,
    )
    .replace(
      /    <script type="module" src="\/?src\/runtime\/main\.js[^"]+"[^>]*><\/script>/,
      '    <script type="module" src="src/runtime/main.js?v=' +
        version +
        '"' +
        priority +
        '></script>\n' +
        preloads(page, priority),
    );

  html = html.replace(
    /(<img\b[^>]*?loading="lazy")(?! fetchpriority)/g,
    '$1 fetchpriority="low"',
  );

  // Pre-render the navbar into the static <header> so the top bar paints with
  // the first frame without copying the markup into the JS payload.
  // Re-built fresh each run from the shared headerMarkup(), then the fill loop
  // below writes the Serbian text into its data-i18n leaves like the body copy.
  // The open-tag match tolerates attribute order / quotes / extra whitespace,
  // and we throw on a miss: a silent non-match would ship a page with NO navbar
  // (reverting to the JS late-paint this build exists to fix) behind a green log.
  const nav = compactChrome(headerMarkup(activeSlug(page)));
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
  const foot = compactChrome(footerMarkup(new Date().getFullYear()));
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

  html = translate(html, sr, page);
  const count = (html.match(/data-i18n=/g) || []).length;
  html = html
    .replace(/(<b data-tax>)[^<]*/g, '$1' + escHtml(site.pib))
    .replace(/(<b data-mb>)[^<]*/g, '$1' + escHtml(site.mb))
    .replace(
      /href="[^"]+"(?=[^>]+data-open-map)/g,
      'href="https://maps.google.com/maps?q=' +
        encodeURIComponent(site.mapQuery) +
        '"',
    );

  // Keep the hero and contact details in sync with the shared footer.
  html = html
    .replace(/href="tel:[^"]*"/g, `href="tel:${site.phoneHref}"`)
    .replace(/\+381[\d ]+(?=<\/)/g, site.phoneDisplay)
    .replace(
      /href="mailto:[^"]*">[^<]+/g,
      `href="mailto:${site.email}">${escHtml(site.email)}`,
    );

  const hint = page === 'index.html' ? firstPaint(html) : sharedHint;
  html = html
    .replace(
      /<html lang="sr-Latn"[^>]*>/,
      '<html lang="sr-Latn" data-version="' + version + '">',
    )
    .replace(
      '    <link rel="stylesheet"',
      () =>
        '    <script id="first-language">' +
        hint +
        '</script>\n    <link rel="stylesheet"',
    );
  // Asset URLs must survive an in-place change of language directory.
  html = html
    .replace(/([" ])src\/(img|fonts|runtime)\//g, '$1/src/$2/')
    .replace('href="site.webmanifest"', 'href="/site.webmanifest"')
    .replaceAll('href="beli-drim.vcf"', 'href="/beli-drim.vcf"')
    .replaceAll('href="/" class=', 'href="./" class=');
  writeFileSync(path, html);
  console.log(`${page}: ${count} nodes pre-rendered`);
  total += count;
}
console.log(`Total: ${total} nodes`);
