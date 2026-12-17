import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import {
  languageForCountry,
  deviceLanguage,
  initialLanguage,
} from '../src/js/i18n.js';
import { translations } from '../src/js/translations.js';

test('country mapping distinguishes Serbia, the region and other countries', () => {
  assert.equal(languageForCountry('rs'), 'sr-Cyrl');
  for (const code of ['HR', 'BA', 'ME', 'SI', 'MK'])
    assert.equal(languageForCountry(code), 'sr');
  for (const code of ['IT', 'HU', 'BG', 'AT', 'DE', 'US', 'AU', 'CN'])
    assert.equal(languageForCountry(code), 'en');
  for (const code of ['XX', 'ZZ', '', null, 'Serbia', 'RS ', 'SRB', '<script>'])
    assert.equal(languageForCountry(code), null);
});

test('device fallback prefers a specific time zone, then the locale', () => {
  assert.equal(deviceLanguage('Europe/Belgrade', 'en-US'), 'sr-Cyrl');
  for (const name of [
    'Zagreb',
    'Ljubljana',
    'Sarajevo',
    'Skopje',
    'Podgorica',
  ]) {
    assert.equal(deviceLanguage('Europe/' + name, 'en-US'), 'sr');
  }
  for (const name of ['Europe/Paris', 'Asia/Tokyo', 'America/New_York']) {
    assert.equal(deviceLanguage(name, 'sr-RS'), 'en');
  }
  for (const [language, expected] of [
    ['sr-RS', 'sr-Cyrl'],
    ['sr-Latn-RS', 'sr-Cyrl'],
    ['en-RS', 'sr-Cyrl'],
    ['sr-ME', 'sr'],
    ['bs-BA', 'sr'],
    ['hr-HR', 'sr'],
    ['en-DE', 'en'],
    ['de', 'en'],
    ['sr', 'sr-Cyrl'],
    ['sr-Latn', 'sr'],
    ['', 'en'],
  ])
    assert.equal(deviceLanguage('UTC', language), expected);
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
  for (const lang of ['en', 'sr', 'sr-Cyrl'])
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
  assert.equal(initialLanguage(denied), 'en');
});

test('generated first-paint language scripts run without network or module dependencies', () => {
  for (const name of readdirSync('.').filter(path => path.endsWith('.html'))) {
    const html = readFileSync(name, 'utf8');
    const scripts = [
      ...html.matchAll(/<script id="first-language">([\s\S]*?)<\/script>/g),
    ];
    assert.equal(scripts.length, 1, name);
    assert.ok(scripts[0].index > html.indexOf('</footer>'));
    const keys = [...html.matchAll(/data-i18n="([^"]+)"/g)].map(m => m[1]);
    for (const [saved, expected] of [
      [null, 'sr-Cyrl'],
      ['sr', 'sr'],
      ['en', 'en'],
    ]) {
      const nodes = keys.map(key => ({
        getAttribute: () => key,
        textContent: translations.sr[key],
      }));
      const document = {
        documentElement: { lang: 'sr-Latn' },
        querySelectorAll: sel => (sel === '[data-i18n]' ? nodes : []),
        querySelector: () => null,
      };
      runInNewContext(scripts[0][1], { window: browser(saved), document });
      assert.equal(
        document.documentElement.lang,
        expected === 'sr' ? 'sr-Latn' : expected,
      );
      for (const [i, key] of keys.entries()) {
        assert.equal(
          nodes[i].textContent,
          translations[expected][key],
          name + ' ' + key,
        );
      }
    }
  }
});
