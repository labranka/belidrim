import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { translations } from '../src/js/translations.js';
import {
  applyTranslations,
  getLang,
  prepareLanguage,
  setLang,
} from '../src/js/i18n.js';

test('a language guess keeps the original canonical, an explicit switch updates it', async t => {
  const slug = 'prevoz-robe-iz-albanije';
  const origin = 'https://belidrim.rs';
  const html = readFileSync(slug + '.html', 'utf8');
  const original = html.match(/id="ld-localbusiness">(.*?)<\/script>/)[1];
  const canonical = { href: html.match(/rel="canonical" href="([^"]+)"/)[1] };
  const description = { content: translations.sr['al.intro'] };
  const graph = { textContent: original };
  const heading = { getAttribute: () => 'al.title' };
  const location = new URL(origin + '/' + slug + '?utm_source=test#ponuda');
  const elements = {
    'link[rel="canonical"]': canonical,
    'meta[name=description]': description,
  };
  const document = {
    documentElement: {},
    getElementById: id => (id === 'ld-localbusiness' ? graph : null),
    querySelector: key => elements[key] ?? null,
    querySelectorAll: key => (key === '[data-i18n]' ? [heading] : []),
    dispatchEvent() {},
  };
  for (const lang of ['en', 'sq', 'sr']) {
    const saved = translations[lang];
    translations[lang] = (await import('../src/lang/' + lang + '.js')).default;
    t.after(() => {
      translations[lang] = saved;
    });
  }
  const window = {
    location,
    navigator: { language: 'en-US' },
    Intl: {
      DateTimeFormat: () => ({
        resolvedOptions: () => ({ timeZone: 'Europe/London' }),
      }),
    },
  };
  const history = {
    replaceState(_state, _title, url) {
      location.href = new URL(url, location);
    },
  };
  const globals = { document, location, window, history };
  for (const [key, value] of Object.entries(globals)) {
    const originalProperty = Object.getOwnPropertyDescriptor(globalThis, key);
    Object.defineProperty(globalThis, key, { configurable: true, value });
    t.after(() => {
      if (originalProperty)
        Object.defineProperty(globalThis, key, originalProperty);
      else delete globalThis[key];
    });
  }
  assert.equal(await prepareLanguage(), true);
  applyTranslations();
  assert.equal(getLang(), 'en');
  assert.equal(heading.textContent, translations.en['al.title']);
  assert.equal(document.title, translations.en.seo[slug][0]);
  assert.equal(canonical.href, origin + '/' + slug);
  assert.equal(description.content, translations.sr['al.intro']);
  assert.equal(graph.textContent, original);

  for (const code of ['sq', 'sr']) {
    await setLang(code);
    const url = origin + (code === 'sr' ? '/' : '/sq/') + slug;
    assert.equal(location.href, url + '?utm_source=test#ponuda');
    assert.equal(canonical.href, url);
    assert.equal(description.content, translations[code]['al.intro']);
    assert.equal(JSON.parse(graph.textContent)['@graph'][2].url, url);
  }
});
