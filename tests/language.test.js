import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import {
  languageForCountry,
  deviceLanguage,
  initialLanguage,
  localPath,
} from '../src/js/i18n.js';
import { translations } from '../src/js/translations.js';

import { languages, languageCodes, prefix } from '../src/js/languages.js';
import { site } from '../src/js/site.config.js';
import { translate } from '../scripts/translate.mjs';

const regions = [
  ['rs', 'Belgrade', 'sr-Cyrl'],
  ['BA', 'Sarajevo', 'sr'],
  ['ME', 'Podgorica', 'sr'],
  ['AL', 'Tirane', 'sq'],
  ['MK', 'Skopje', 'mk'],
  ['SI', 'Ljubljana', 'sl'],
  ['HR', 'Zagreb', 'hr'],
  ['DE', 'Berlin', 'de'],
  ['AT', 'Vienna', 'de'],
  ['FR', 'Paris', 'fr'],
  ['IT', 'Rome', 'it'],
  ['ES', 'Madrid', 'es'],
  ['GB', 'London', 'en'],
];
test('language follows the local time zone or a regional locale', () => {
  for (const [country, zone, expected] of regions) {
    assert.equal(languageForCountry(country), expected);
    assert.equal(deviceLanguage('Europe/' + zone, 'en-US'), expected);
    assert.equal(deviceLanguage('UTC', 'en-' + country), expected);
  }
  for (const code of ['HU', 'BG', 'US', 'AU', 'CN'])
    assert.equal(languageForCountry(code), 'en');
  for (const code of ['XX', 'ZZ', '', null, 'Serbia', 'RS ', 'SRB', '<script>'])
    assert.equal(languageForCountry(code), null);
  for (const [language, expected] of [
    ['sr-RS', 'sr-Cyrl'],
    ['sr-Latn-RS', 'sr-Cyrl'],
    ['sr-ME', 'sr'],
    ['bs-BA', 'sr'],
    ['sq', 'sq'],
    ['sq-XK', 'sq'],
    ['fr-CH', 'fr'],
    ['it', 'it'],
    ['it-CH', 'it'],
    ['es', 'es'],
    ['es-MX', 'es'],
    ['de', 'de'],
    ['hr', 'hr'],
    ['sl', 'sl'],
    ['mk', 'mk'],
    ['sr', 'sr-Cyrl'],
    ['sr-Latn', 'sr'],
    ['', 'en'],
  ])
    assert.equal(deviceLanguage('UTC', language), expected);
  assert.equal(deviceLanguage('Atlantic/Canary', 'en-GB'), 'es');
  assert.equal(deviceLanguage('Africa/Ceuta', 'en-US'), 'es');
  assert.equal(deviceLanguage('Asia/Tokyo', 'sr-RS'), 'en');
  assert.equal(deviceLanguage('America/New_York', 'en-US'), 'en');
});

function browser(saved) {
  return {
    localStorage: {
      getItem(key) {
        assert.equal(key, 'belidrim_lang');
        return saved;
      },
    },
    Intl: {
      DateTimeFormat: () => ({
        resolvedOptions: () => ({ timeZone: 'Europe/Belgrade' }),
      }),
    },
    navigator: { language: 'en-US' },
  };
}

test('explicit selection prevails and unavailable storage never blocks localization', () => {
  for (const lang of languageCodes)
    assert.equal(initialLanguage(browser(lang)), lang);
  assert.equal(initialLanguage(browser('constructor')), 'sr-Cyrl');
  const denied = browser();
  Object.defineProperty(denied, 'localStorage', {
    get: () => {
      throw new Error('blocked');
    },
  });
  assert.equal(initialLanguage(denied), 'sr-Cyrl');
  denied.Intl = null;
  assert.equal(initialLanguage(denied), 'sr');
});

test('unprefixed pages stay distinct from English outside selected regions', () => {
  const path = '/prevoz-robe-iz-albanije';
  for (const zone of [
    'UTC',
    'GMT',
    'Etc/UTC',
    'Etc/GMT+2',
    'America/Los_Angeles',
    'America/New_York',
    'Europe/Zurich',
  ]) {
    const device = browser();
    device.Intl.DateTimeFormat = () => ({
      resolvedOptions: () => ({ timeZone: zone }),
    });
    device.location = { pathname: path };
    assert.equal(initialLanguage(device), 'sr');
    const script = read('prevoz-robe-iz-albanije.html').match(
      /<script id="first-language">([\s\S]*?)<\/script>/,
    )[1];
    const hints = [];
    runInNewContext(script, {
      window: device,
      document: {
        createElement: () => ({}),
        head: { append: hint => hints.push(hint.href) },
      },
    });
    assert.match(hints[0], /^\/src\/lang\/sr\.js\?v=/);
    device.location.pathname = '/en' + path;
    assert.equal(initialLanguage(device), 'en');
    device.location.pathname = path;
    device.localStorage = browser('en').localStorage;
    assert.equal(initialLanguage(device), 'en');
  }
  for (const [, zone, expected] of regions) {
    const device = browser();
    device.location = { pathname: path };
    device.Intl.DateTimeFormat = () => ({
      resolvedOptions: () => ({ timeZone: 'Europe/' + zone }),
    });
    assert.equal(initialLanguage(device), expected);
  }
});

test('explicit language links win over saved preferences without saving them', () => {
  for (const code of languageCodes) {
    const device = browser('fr');
    device.location = { pathname: prefix(code) + '/kontakt' };
    assert.equal(initialLanguage(device), code === 'sr' ? 'fr' : code);
    for (const to of languageCodes)
      assert.equal(
        localPath(device.location.pathname, to),
        prefix(to) + '/kontakt',
      );
  }
  assert.equal(localPath('/france', 'en'), '/en/france');
});

const files = readdirSync('.').filter(path => path.endsWith('.html'));
const read = f => readFileSync(f, 'utf8');
test('the early language hint only preloads the chosen same-origin dictionary', () => {
  const version = JSON.parse(read('package.json')).version;
  for (const name of files) {
    const html = read(name);
    const scripts = [
      ...html.matchAll(/<script id="first-language">([\s\S]*?)<\/script>/g),
    ];
    assert.equal(scripts.length, 1, name);
    assert.ok(scripts[0].index < html.indexOf('<body>'));
    for (const saved of [null, ...languageCodes]) {
      const window = browser(saved);
      const hints = [];
      const document = {
        createElement: () => ({}),
        head: { append: hint => hints.push(hint) },
      };
      runInNewContext(scripts[0][1], { window, document });
      assert.deepEqual(hints, [
        {
          rel: 'modulepreload',
          href: '/src/lang/' + (saved || 'sr-Cyrl') + '.js?v=' + version,
        },
      ]);
    }
  }
});

test('automatic homepage entry can render the first screen before the language module arrives', () => {
  const script = read('index.html').match(
    /<script id="first-language">([\s\S]*?)<\/script>/,
  )[1];
  for (const lang of languageCodes.filter(code => code !== 'sr')) {
    const keys = [
      'nav.transport',
      'hero.title',
      'hero.accent',
      'hero.subtitle',
      'hero.ctaPrimary',
      'stats.areas',
    ];
    const elements = keys.map(key => ({ getAttribute: () => key }));
    const [label, code, tag] = languages[lang];
    const current = {
      dataset: { code },
      textContent: label,
      setAttribute(key, value) {
        this[key] = value;
      },
    };
    const short = {};
    let ready;
    const document = {
      readyState: 'loading',
      documentElement: { lang: 'sr-Latn' },
      createElement: () => ({}),
      head: { append: () => {} },
      addEventListener: (event, fn) => {
        if (event === 'readystatechange') ready = fn;
      },
      querySelector: selector => {
        if (selector === '[data-lang-code]') return short;
        if (selector === '.lang-options a[lang="' + tag + '"]') return current;
        return null;
      },
      querySelectorAll: selector =>
        selector === '[data-i18n]' ? elements : [],
      getElementById: () => null,
    };
    runInNewContext(script, { window: browser(lang), document });
    ready();
    assert.equal(document.documentElement.lang, languages[lang][2]);
    assert.equal(current.id, 'lang-current');
    assert.equal(current['aria-current'], 'true');
    assert.equal(short.textContent, languages[lang][1]);
    for (const [i, key] of keys.entries())
      assert.equal(
        elements[i].textContent,
        translations[lang][key],
        lang + ' ' + key,
      );
  }
});

test('static text, complete dictionaries, localized metadata, links and reciprocal alternates agree', async () => {
  const keys = Object.keys(translations.sr).sort();
  const sitemap = read('sitemap.xml');
  const pages = files.filter(name => name !== '404.html');
  assert.equal(pages.length, 13);
  for (const code of languageCodes) {
    const copy = translations[code];
    const {
      default: { seo, ...live },
    } = await import('../src/lang/' + code + '.js');
    assert.deepEqual(Object.keys(copy).sort(), keys, code);
    assert.deepEqual(live, copy, code);
    for (const key of keys) assert.ok(copy[key]?.trim(), key);
    const folder = prefix(code);
    const [label, short, tag, ogLocale] = languages[code];
    const titles = new Set();
    for (const name of pages) {
      const slug = name.slice(0, -5);
      const path = '/' + (slug === 'index' ? '' : slug);
      const url = site.siteUrl + folder + path;
      const html = read('.' + folder + '/' + name);
      assert.ok(sitemap.includes('<loc>' + url + '</loc>'), url);
      assert.ok(html.includes('<html lang="' + tag + '"'), url);
      if (code !== 'sr') {
        assert.ok(!html.includes('id="first-language"'), url);
        assert.ok(
          html.includes(
            'rel="modulepreload" href="/src/lang/' +
              code +
              '.js?v=' +
              JSON.parse(read('package.json')).version +
              '"',
          ),
          url,
        );
      }
      assert.ok(html.includes('data-lang-code>' + short + '</span>'), url);
      assert.equal(html.match(/\sid="lang-current"/g)?.length, 1, url);
      assert.ok(
        html.includes(
          'id="lang-current" aria-current="true">' + label + '</a>',
        ),
        url,
      );
      assert.ok(
        html.includes(
          'data-i18n="lang.title">' + copy['lang.title'] + '</div>',
        ),
        url,
      );
      assert.equal(html, translate(html, copy, url), url);
      assert.ok(html.includes('rel="canonical" href="' + url + '"'), url);
      assert.ok(
        html.includes('property="og:locale" content="' + ogLocale + '"'),
        url,
      );
      assert.ok(html.includes('property="og:url" content="' + url + '"'), url);
      assert.equal((html.match(/<h1\b/g) || []).length, 1, url);
      assert.equal(
        (html.match(/hreflang=/g) || []).length,
        languageCodes.length + 1,
        url,
      );
      assert.ok(
        html.includes(
          'hreflang="x-default" href="' + site.siteUrl + path + '"',
        ),
      );
      for (const to of languageCodes)
        assert.ok(
          html.includes(
            'hreflang="' +
              languages[to][2] +
              '" href="' +
              site.siteUrl +
              prefix(to) +
              path +
              '"',
          ),
          url,
        );
      const graph = JSON.parse(
        html.match(/id="ld-localbusiness">(.*?)<\/script>/)[1],
      )['@graph'];
      const doc = graph.find(node => node.isPartOf);
      assert.equal(doc.inLanguage, tag);
      if (slug === 'prevoz-robe-iz-albanije') {
        const service = graph.find(node => node['@type'] === 'Service');
        assert.equal(service.name, copy['al.title']);
        assert.equal(service.description, copy['al.intro']);
        assert.equal(doc.description, service.description);
        assert.ok(
          html.includes('data-i18n="al.intro">' + service.description + '</p>'),
        );
        assert.equal(service.url, url);
        assert.equal(service.provider['@id'], graph[0]['@id']);
        assert.deepEqual(service.areaServed, {
          '@type': 'Country',
          name: copy['areas.al'],
        });
      } else {
        assert.doesNotMatch(
          html,
          /prevoz-robe-iz-albanije|data-i18n="al\.title"/,
          url,
        );
      }
      if (slug === 'index' || slug === 'transport-robe') {
        const regional = graph.find(
          node => node.url === site.siteUrl + folder + '/transport-robe#region',
        );
        assert.deepEqual(regional.areaServed, graph[0].areaServed, url);
        assert.equal(regional.description, copy['areas.pickup'], url);
        const key = slug === 'index' ? 'services.card2.text' : 'areas.pickup';
        assert.ok(
          html.includes('data-i18n="' + key + '">' + regional.description),
          url,
        );
      }
      if (['index', 'redovne-ture', 'prevoz-paleta'].includes(slug)) {
        assert.ok(
          html.includes(
            'href="transport-robe#relacije" data-i18n="areas.action"',
          ),
          url,
        );
      }
      assert.equal(doc.url, url);
      assert.equal(doc.name, seo[slug][0]);
      assert.equal(doc.description, seo[slug][1]);
      assert.ok(html.includes('<title>' + doc.name + '</title>'));
      titles.add(doc.name);
      const alternatives = html.match(
        /<details class="lang-switch" data-no-instant>([\s\S]*?)<\/details>/,
      )[1];
      assert.equal(alternatives.match(/aria-current="true"/g)?.length, 1, url);
      for (const to of languageCodes) {
        const [name, abbr, language] = languages[to];
        const marker =
          to === code ? ' id="lang-current" aria-current="true"' : '';
        assert.ok(
          alternatives.includes(
            `<a lang="${language}" data-code="${abbr}" href="${prefix(to)}${path}"${marker}>${name}</a>`,
          ),
          url,
        );
      }
      for (const [, href] of html
        .replace(alternatives, '')
        .matchAll(/<a [^>]*?href="([^"]+)"/g)) {
        const dest = new URL(href, url);
        if (
          dest.origin !== site.siteUrl ||
          dest.pathname.startsWith('/src/') ||
          dest.pathname === '/beli-drim.vcf'
        )
          continue;
        assert.ok(dest.pathname.startsWith(folder + '/'), url + ' ' + href);
        const file = dest.pathname.slice(folder.length + 1) || 'index';
        assert.ok(pages.includes(file + '.html'), url + ' ' + href);
        if (dest.hash)
          assert.ok(
            read('.' + folder + '/' + file + '.html').includes(
              'id="' + dest.hash.slice(1) + '"',
            ),
            href,
          );
      }
    }
    assert.equal(titles.size, pages.length);
  }
});
