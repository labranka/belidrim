import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import {
  cargoValues,
  cargoQuery,
  decimal,
  crossRate,
} from '../src/js/calculations.js';
import { readShipment } from '../src/js/shipment.js';
import { cyrillic } from '../src/js/serbian.js';
import { translations } from '../src/js/translations.js';
import { languages, languageCodes, prefix } from '../src/js/languages.js';
import { site } from '../src/js/site.config.js';

const example = { units: 4, weight: 300, length: 120, width: 80, height: 150 };

test('one Euro pallet is 0.4 loading metres, height affects volume only', () => {
  const { totals } = cargoValues(example);
  assert.deepEqual(totals, { volume: 5.76, mass: 1200, ldm: 1.6 });
  const taller = cargoValues({ ...example, height: 300 }).totals;
  assert.equal(taller.ldm, totals.ldm);
  assert.equal(taller.volume, 2 * totals.volume);
  assert.equal(cargoValues({ ...example, width: 100 }).totals.ldm, 2);
});

test('accepts decimals on both keyboards and rejects invalid quantities', () => {
  for (const value of ['1.234,56', '1,234.56', '1234.56', '1234,56']) {
    assert.equal(decimal(value), 1234.56);
  }
  for (const value of [
    '',
    -2,
    0,
    '5,2',
    '1e3',
    '1.2.3',
    '2 kg',
    'Infinity',
    '100000',
  ]) {
    assert.deepEqual(cargoValues({ ...example, units: value }).errors, [
      'units',
    ]);
  }
  assert.deepEqual(
    cargoValues({ ...example, height: -10, weight: '' }).errors,
    ['weight', 'height'],
  );
});

test('quote includes only validated numbers, totals are recalculated', () => {
  const cargo = cargoValues({ ...example, weight: '103,5', name: 'Private' });
  const query = cargoQuery(cargo.values);
  assert.equal(query, 'komada=4&kg=103.5&duzina=120&sirina=80&visina=150');
  assert.deepEqual(readShipment(query + '&mass=10').lines[0], cargo);
  assert.equal(readShipment(query.replace('120', 'abc')), null);
  assert.equal(readShipment('komada=10'), null);
});

const today = Date.parse('2026-03-05T12:00Z');
const rows = [
  { code: 'EUR', parity: 1, exchange_middle: 117, date_from: '2026-03-04' },
  { code: 'HUF', parity: 100, exchange_middle: 30, date_from: '2026-03-04' },
];

test('converts via RSD and respects NBS parity and effective date', () => {
  assert.deepEqual(crossRate(rows, 'EUR', 'RSD', today), {
    rate: 117,
    date: '2026-03-04',
  });
  assert.equal(crossRate(rows, 'RSD', 'EUR', today).rate, 1 / 117);
  assert.equal(crossRate(rows, 'EUR', 'HUF', today).rate, 390);
  assert.equal(crossRate(null, 'EUR', 'EUR', today).rate, 1);
});

test('missing, old, inconsistent and malformed rates cannot yield a conversion', () => {
  for (const bad of [
    null,
    {},
    { parity: 0 },
    { date_from: '2023-07-14' },
    { date_from: 'x' },
    { date_from: '2034-01-15' },
    { date_from: '2026-03-05' },
    { exchange_middle: -1 },
  ]) {
    const row = bad && Object.keys(bad).length ? { ...rows[1], ...bad } : bad;
    assert.equal(crossRate([rows[0], row], 'EUR', 'HUF', today), null);
  }
  assert.equal(crossRate(rows, 'CHF', 'RSD', today), null);
});

test('Serbian digraphs, upper case, categories, units and ISO codes', () => {
  assert.equal(
    cyrillic('Kraljevo, Čačak, Banja, Džak, Đurić'),
    'Краљево, Чачак, Бања, Џак, Ђурић',
  );
  assert.equal(cyrillic('BELI DRIM 2014 DOO'), 'БЕЛИ ДРИМ 2014 ДОО');
  assert.equal(
    cyrillic('C/CE, kg, m³, cm, LDM, EUR, RSD'),
    'C/CE, kg, m³, cm, LDM, EUR, RSD',
  );
  assert.equal(translations['sr-Cyrl']['company.legal'], 'Бели Дрим 2014 ДОО');
});

const read = file => readFileSync(file, 'utf8');
const pages = readdirSync('.').filter(path => path.endsWith('.html'));
const canonical = file =>
  site.siteUrl + '/' + (file === 'index.html' ? '' : file.slice(0, -5));

test('all pages have translated copy, a single main heading and working internal links', () => {
  assert.match(translations['sr-Cyrl']['fx.backup'], /kurs\.resenje\.org/);
  const logo = read('src/img/logoBD.svg');
  assert.match(logo, /БЕЛИ ДРИМ/);
  assert.doesNotMatch(logo, /BELI DRIM/i);
  const version = JSON.parse(read('package.json')).version;
  for (const page of pages) {
    const html = read(page);
    const runtime = '/src/runtime/';
    assert.ok(html.includes('src="' + runtime + 'main.js?v=' + version + '"'));
    assert.ok(
      html.includes('href="' + runtime + 'style.css?v=' + version + '"'),
    );
    const hints = new Set(
      [...html.matchAll(/rel="modulepreload" href="([^"]+)"/g)].map(m => m[1]),
    );
    for (const url of hints) {
      assert.match(url, /^\/src\/runtime\/[a-z-]+-[A-Z0-9]{8}\.js$/);
      assert.ok(existsSync(url.slice(1)), page + ' → ' + url);
    }
    const main = read(runtime.slice(1) + 'main.js');
    for (const [, name] of main.matchAll(/from\s*"\.\/([^"]+\.js)"/g))
      assert.ok(hints.has(runtime + name), page + ' → ' + name);
    assert.equal(html.match(/<h1\b/g)?.length, 1, page);
    assert.equal(html.match(/alt="Бели Дрим"/g)?.length, 2, page);
    assert.doesNotMatch(html, /undefined|data-i18n="[^"]+">\s*<\//);
    for (const [, key] of html.matchAll(/data-i18n(?:-[a-z]+)?="([^"]+)"/g)) {
      for (const dict of Object.values(translations))
        assert.ok(dict[key], page + ' ' + key);
    }
    for (const [, value] of html.matchAll(/\s(?:href|src)="([^"]+)"/g)) {
      const url = new URL(value, canonical(page));
      if (url.origin !== site.siteUrl) continue;
      const path = url.pathname.slice(1) || 'index.html';
      const target = path.endsWith('/')
        ? path + 'index.html'
        : path.includes('.')
          ? path
          : path + '.html';
      assert.ok(existsSync(target), page + ' → ' + value);
      if (url.hash)
        assert.ok(
          read(target).includes('id="' + url.hash.slice(1) + '"'),
          value,
        );
    }
  }
});

test('the delivery artwork stays off the initial load and works in each language', () => {
  const lazy = read('src/runtime/main.js').match(
    /import\("\.\/(delivery-[A-Z0-9]{8}\.js)"\)/,
  );
  assert.ok(lazy, 'expected a separate delivery module');
  assert.ok(
    JSON.parse(read('offline-assets.json')).includes('/src/runtime/' + lazy[1]),
  );
  for (const page of pages) {
    const html = read(page);
    assert.equal(html.match(/id="voznja"/g)?.length, 1, page);
    assert.ok(
      html.indexOf('id="voznja"') < html.indexOf('class="footer__bottom"'),
      page,
    );
    assert.ok(!html.includes(lazy[1]), page);
    assert.doesNotMatch(html, /data-kv-cab|run__model/, page);
  }
  const backdrop = read('src/js/delivery.html');
  assert.equal(backdrop.match(/<!--truck-->/g)?.length, 1);
  for (const [, key] of backdrop.matchAll(/data-i18n-aria="([^"]+)"/g))
    for (const dict of Object.values(translations)) assert.ok(dict[key], key);
});

test('customers choose the route independently of the company address', () => {
  for (const [language, copy] of Object.entries(translations)) {
    for (const [key, value] of Object.entries(copy)) {
      if (/^(hero|home|services|guide|form|cta)\./.test(key))
        assert.doesNotMatch(value, /kraljev|краљев/iu, language + ' ' + key);
    }
    assert.match(copy['company.address'], /Kraljevo|Краљево/);
    assert.match(
      copy['contact.addressLabel'],
      /sedište|седиште|head office|sjedište|sedež|firmensitz|siège social|selia|^sede(?: central)?$/iu,
    );
  }
  for (const name of ['Utovar', 'Istovar']) {
    const tag = read('kontakt.html').match(
      new RegExp('<input[^>]*name="' + name + '"[^>]*>'),
    );
    assert.ok(tag, name);
    assert.doesNotMatch(tag[0], /\b(?:readonly|disabled|value="[^"]+")/i);
  }
});

test('static SEO includes every public route exactly once, with both brand spellings', () => {
  const sitemap = Array.from(
    read('sitemap.xml').matchAll(/<loc>(.*?)<\/loc>/g),
    m => m[1],
  );
  assert.deepEqual(
    sitemap.sort(),
    pages
      .filter(p => p !== '404.html')
      .flatMap(file =>
        languageCodes.map(lang =>
          canonical(file).replace(site.siteUrl, site.siteUrl + prefix(lang)),
        ),
      )
      .sort(),
  );
  const titles = new Set();
  for (const file of pages.filter(p => p !== '404.html')) {
    const html = read(file);
    const url = canonical(file);
    assert.ok(html.includes('rel="canonical" href="' + url + '"'), file);
    assert.ok(html.includes('property="og:url" content="' + url + '"'), file);
    const graph = JSON.parse(
      html.match(/id="ld-localbusiness">(.*?)<\/script>/)[1],
    )['@graph'];
    const doc = graph.find(row => row.url === url && row.isPartOf);
    assert.ok(doc, file);
    assert.equal(doc.name, html.match(/<title>(.+?)<\/title>/)[1]);
    assert.equal(
      doc.description,
      html.match(/name="description"\s+content="([^"]+)"/)[1],
    );
    assert.equal(doc.isPartOf['@id'], site.siteUrl + '/#website');
    assert.equal(doc.about['@id'], graph[0]['@id']);
    if (file !== 'index.html') {
      const trail = graph.find(row => row['@type'] === 'BreadcrumbList');
      assert.equal(doc.breadcrumb['@id'], trail['@id']);
      assert.equal(trail.itemListElement.at(-1).item, url);
    }
    assert.equal(graph[0].name, 'Beli Drim');
    assert.ok(graph[0].alternateName.includes('Бели Дрим'));
    assert.equal(graph[0].telephone, site.phoneDisplay);
    assert.equal(graph[0].address.addressLocality, 'Kraljevo');
    assert.deepEqual(
      graph[0].areaServed.map(place => place.name),
      [
        'Srbija',
        'Kosovo',
        'Crna Gora',
        'Bosna i Hercegovina',
        'Albanija',
        'Severna Makedonija',
        'Bugarska',
      ],
    );
    for (const service of graph.filter(row => row['@type'] === 'Service')) {
      assert.ok(service.areaServed);
      assert.doesNotMatch(JSON.stringify(service.areaServed), /kraljev/i);
    }
    assert.doesNotMatch(
      html,
      /(?:\b(?:iz|od|from) kraljev|(?:из|од) краљев)/iu,
      file,
    );
    for (const [, value] of html.matchAll(
      /(?:<title>|(?:og|twitter):(?:title|image:alt)"\s+content=")([^"<]+)/g,
    ))
      assert.doesNotMatch(value, /kraljev|краљев/iu, file);
    titles.add(html.match(/<title>(.+?)<\/title>/)[1]);
  }
  assert.equal(titles.size * languageCodes.length, sitemap.length);
  assert.match(read('404.html'), /content="noindex"/);
});

test('offline kit contains the indexed pages and all runtime modules only under local public paths', () => {
  const keys = JSON.parse(read('offline-assets.json'));
  assert.ok(keys.length <= 80);
  assert.equal(new Set(keys).size, keys.length);
  const documents = new Map(
    pages
      .filter(p => p !== '404.html')
      .map(p => [new URL(canonical(p)).pathname, p]),
  );
  for (const route of documents.keys()) assert.ok(keys.includes(route), route);
  for (const file of readdirSync('src/runtime')) {
    if (!/\.(?:css|js)$/.test(file)) continue;
    assert.ok(keys.includes('/src/runtime/' + file), file);
    for (const [, child] of read('src/runtime/' + file).matchAll(
      /"\.\/([^"]+\.js)"/g,
    ))
      assert.ok(keys.includes('/src/runtime/' + child), child);
  }
  let bytes = 0;
  for (const key of keys) {
    assert.ok(
      documents.has(key) ||
        /^\/(?:site\.webmanifest|beli-drim\.vcf|src\/(?:runtime|img|fonts|lang)\/[a-zA-Z0-9._-]+\.(?:js|css|woff2|svg|png|avif))$/.test(
          key,
        ),
      key,
    );
    bytes += readFileSync(documents.get(key) || key.slice(1)).length;
  }
  assert.ok(keys.includes('/src/lang/sr.js'));
  assert.ok(keys.length + 1 <= 80);
  for (const lang of languageCodes) {
    const extra =
      lang === 'sr' ? 0 : readFileSync('src/lang/' + lang + '.js').length;
    assert.ok(bytes + extra < 2000000, lang);
  }
  assert.ok(!keys.includes('/offline-worker.js'));
  assert.ok(!keys.includes('/offline-assets.json'));
});

test('phone contact uses the public company records and vCard line endings', () => {
  const card = read('beli-drim.vcf');
  assert.match(card, /^BEGIN:VCARD\r\nVERSION:3\.0\r\n/);
  assert.ok(card.endsWith('END:VCARD\r\n'));
  assert.ok(!card.replaceAll('\r\n', '').includes('\n'));
  for (const field of [
    'companyName',
    'phoneHref',
    'email',
    'companyLegal',
    'siteUrl',
  ])
    assert.ok(card.includes(':' + site[field] + '\r\n'), field);
  assert.ok(read('kontakt.html').includes('href="/beli-drim.vcf"'));
});

test('keyboard destinations and language names match the visible controls', () => {
  for (const page of pages) {
    const html = read(page);
    assert.match(html, /href="#main" class="skip-link"/);
    assert.match(html, /<main id="main" tabindex="-1"/);
    const picker = html.match(
      /<details class="lang-switch" data-no-instant>(.*?)<\/details>/s,
    )[0];
    assert.match(
      picker,
      /<summary id="language".*aria-describedby="lang-current".*aria-label="Izaberite pismo ili jezik"/,
    );
    assert.doesNotMatch(picker, /<select/);
    const options = [
      ...picker.matchAll(
        /<a lang="([^"]+)" data-code="([^"]+)" [^>]+>([^<]+)<\/a>/g,
      ),
    ];
    assert.equal(options.length, languageCodes.length, page);
    for (const [i, code] of languageCodes.entries()) {
      const [label, short, tag] = languages[code];
      assert.deepEqual(options[i].slice(1), [tag, short, label]);
    }
    assert.match(html, /<h2 class="footer__heading"/);
  }
});

test('the map waits for intent and an ordinary link works without scripts', () => {
  const html = read('kontakt.html');
  assert.match(html, /<details class="map">\s*<summary>/);
  const frame = html.match(/<iframe\s+id="contact-map"[^>]+>/)[0];
  assert.doesNotMatch(frame, /\ssrc=/);
  assert.match(frame, /title="[^"]+"/);
  assert.ok(
    html.includes(
      'href="https://maps.google.com/maps?q=' +
        encodeURIComponent(site.mapQuery) +
        '"',
    ),
  );
});

test('mobile image preloads match their pictures and all AVIF candidates work offline', () => {
  const offline = new Set(JSON.parse(read('offline-assets.json')));
  for (const page of pages) {
    const html = read(page);
    for (const [, path] of html.matchAll(/(src\/img\/[\w-]+\.avif)\b/g)) {
      assert.ok(offline.has('/' + path), page + ' ' + path);
      assert.ok(existsSync(path), path);
    }
  }
  for (const [file, photo] of [
    ['about-us', 'bd2'],
    ['transport-robe', 'bd9'],
  ]) {
    const html = read(file + '.html');
    const phone = 'src/img/' + photo + '-phone.avif';
    assert.ok(
      html.includes('media="(max-width: 760px)" href="/' + phone + '"'),
    );
    assert.ok(
      html.includes(
        'media="(max-width: 760px)" type="image/avif" srcset="/' + phone + '"',
      ),
    );
    assert.ok(
      html.includes(
        'media="(min-width: 761px)" href="/src/img/' + photo + '.avif',
      ),
    );
    assert.ok(
      readFileSync(phone).length <
        readFileSync('src/img/' + photo + '.avif').length,
    );
  }
});

test('mobile service photos stay in one grid cell in every translation', () => {
  // With display:contents on the picture, source elements used to take up
  // extra cells and push the description into the thumbnail column.
  const css = read('src/runtime/style.css');
  assert.match(css, /picture>source\{[^}]*display:none/);
  assert.match(css, /\.service-card>picture\{[^}]*display:block/);
  assert.match(css, /\.service-card p\{[^}]*grid-column:1\s*\/\s*-1/);
  for (const lang of languageCodes) {
    const home = read('.' + prefix(lang) + '/index.html');
    const cards = [
      ...home.matchAll(/<a class="service-card"[^>]*>([\s\S]*?)<\/a>/g),
    ];
    assert.equal(cards.length, 3, lang);
    for (const [, card] of cards) {
      assert.match(
        card,
        /^\s*<picture>[\s\S]*?<\/picture>\s*<div>\s*<h3>/,
        lang,
      );
      assert.match(card, /<\/h3>\s*<p [^>]+>[^<]+<\/p>\s*<\/div>\s*$/, lang);
    }
  }
});

test('homepage preloads the blue truck at the sizes used by the hero', () => {
  const html = read('index.html');
  const picture = html.match(/<picture>[\s\S]*?<\/picture>/)[0];
  const sources = picture.match(/<source [^>]+>/g);
  const hints = html.match(/<link rel="preload" as="image" [^>]+>/g);
  assert.equal(sources.length, 2);
  assert.equal(hints.length, 2);
  assert.match(
    picture,
    /class="hero__bg" src="\/src\/img\/transport\.jpg\?v=2"/,
  );
  assert.ok(picture.includes('alt="' + translations.sr['hero.truckAlt'] + '"'));
  for (const [i, widths] of [
    [0, [900, 1280]],
    [1, [1280, 1440, 1860]],
  ]) {
    const media = i ? '(min-width: 761px)' : '(max-width: 760px)';
    assert.ok(hints[i].includes('media="' + media + '"'));
    if (!i) assert.ok(sources[i].includes('media="' + media + '"'));
    const set = widths
      .map(w => '/src/img/transport-' + w + '.avif?v=2 ' + w + 'w')
      .join(', ');
    assert.ok(sources[i].includes('srcset="' + set + '"'));
    assert.ok(hints[i].includes('imagesrcset="' + set + '"'));
    const sizes = sources[i].match(/ sizes="([^"]+)"/)[1];
    assert.ok(hints[i].includes('imagesizes="' + sizes + '"'));
  }
});
