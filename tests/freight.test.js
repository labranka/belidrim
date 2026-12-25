import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { leadSource } from '../src/js/forms.js';
import { pickupDates, describePlan, dateLabel } from '../src/js/pickups.js';
import { searchSite } from '../src/js/finder.js';
import { readShipment } from '../src/js/shipment.js';
import { translations } from '../src/js/translations.js';

const page = name => readFileSync(name + '.html', 'utf8');

test('four weeks use calendar dates across leap years, new years and DST', () => {
  for (const [first, last] of [
    ['2028-02-25', '2028-03-17'],
    ['2026-03-20', '2026-04-10'],
    ['2026-10-16', '2026-11-06'],
    ['2026-12-29', '2027-01-19'],
  ]) {
    const dates = pickupDates(first, 'weekly');
    assert.equal(dates.length, 4);
    assert.equal(dates[0], first);
    assert.equal(dates[3], last);
  }
  const daily = pickupDates('2028-02-29', 'daily');
  assert.equal(daily.length, 28);
  assert.equal(daily[27], '2028-03-27');
  assert.deepEqual(pickupDates('2026-01-07', 'several', [0, 3]), [
    '2026-01-08',
    '2026-01-12',
    '2026-01-15',
    '2026-01-19',
    '2026-01-22',
    '2026-01-26',
    '2026-01-29',
    '2026-02-02',
  ]);
  assert.equal(pickupDates('2026-01-11', 'several', [6])[0], '2026-01-11');
  for (const start of ['', '2027-02-29', '2027-11-31', '01-04-2027'])
    assert.deepEqual(pickupDates(start, 'weekly'), []);
  for (const mode of ['once', 'monthly', 'flexible', 'several', '', 'typo'])
    assert.deepEqual(pickupDates('2027-01-31', mode), []);
});

test('enquiries translate only the plan and never include inactive pickup days', () => {
  for (const [mode, label] of [
    ['', 'form.date'],
    ['once', 'form.date'],
    ['weekly', 'plan.first'],
    ['several', 'plan.start'],
  ]) {
    const data = new FormData();
    data.set('Utovar', 'Тест 7');
    data.set('Ucestalost', mode);
    data.set('Dani', '0,2,4');
    data.set('Datum', '2028-01-05');
    const described = describePlan(data);
    assert.equal(described.get('Utovar'), 'Тест 7');
    assert.equal(dateLabel(mode), label);
    const requested = described.get('Predlog za prve 4 nedelje');
    if (mode === 'several' || mode === 'weekly') {
      assert.equal(requested.split(', ').length, mode === 'several' ? 12 : 4);
      assert.ok(requested.startsWith('2028-01-05, '));
    } else assert.equal(requested, null);
    assert.equal(
      described.get('Ucestalost'),
      mode ? translations.sr['plan.' + mode] : null,
    );
    assert.equal(
      described.get('Dani'),
      mode === 'several' ? 'ponedeljak, sreda, petak' : null,
    );
  }
});

test('marketing attribution allows only declared sources and ignores other URL data', () => {
  for (const tag of [
    'google_maps',
    'linkedin',
    'facebook',
    'instagram',
    'prevoznici',
    'chatgpt.com',
    'perplexity.ai',
  ])
    assert.equal(leadSource('?utm_source=' + tag + '&name=PRIVATE'), tag);
  for (const query of [
    '',
    '?utm_source=someone%40example.org',
    '?utm_source=instagram%0A',
    '?utm_source=constructor',
    '?utm_source=chatgpt.com.fakesite',
    '?gclid=123',
  ])
    assert.equal(leadSource(query), '');
});

test('freight coverage and business services are crawlable and match the public offer', () => {
  const regions = [
    'Srbija',
    'Kosovo',
    'Crna Gora',
    'Bosna i Hercegovina',
    'Albanija',
    'Severna Makedonija',
    'Bugarska',
  ];
  assert.ok(
    page('index').includes(
      '<strong>' +
        regions.length +
        '</strong><span class="stat__label" data-i18n="stats.areas">',
    ),
  );
  for (const name of [
    'index',
    'transport-robe',
    'redovne-ture',
    'prevoz-paleta',
  ]) {
    const html = page(name);
    const main = html.match(/<main id="main"[^>]*>([\s\S]*?)<\/main>/)[1];
    const graph = JSON.parse(
      html.match(/id="ld-localbusiness">(.+?)<\/script>/)[1],
    )['@graph'];
    for (const region of regions)
      assert.ok(main.includes(region), name + ' ' + region);
    assert.match(main, /druge lokacije po dogovoru\./i, name);
    const services = graph.filter(
      row => row['@type'] === 'Service' && Array.isArray(row.areaServed),
    );
    assert.ok(services.length);
    for (const service of services) {
      assert.ok(service.areaServed.every(place => place['@type'] === 'Place'));
      assert.deepEqual(
        service.areaServed.map(place => place.name),
        regions,
      );
      assert.equal(service.provider['@id'], graph[0]['@id']);
    }
  }
  const fields = name =>
    page(name).match(/<!-- plan:start -->([\s\S]*?)<!-- plan:end -->/)[1];
  assert.equal(fields('redovne-ture'), fields('kontakt'));
  for (const field of ['Utovar', 'Istovar', 'Ucestalost', 'Datum', 'Dani'])
    assert.ok(fields('kontakt').includes('name="' + field + '"'));
});

test('coverage and enquiries use locations in every language', () => {
  for (const [lang, place, other] of [
    ['sr', 'Bosna i Hercegovina', 'Druge lokacije po dogovoru.'],
    ['sr-Cyrl', 'Босна и Херцеговина', 'Друге локације по договору.'],
    ['en', 'Bosnia and Herzegovina', 'Other locations by arrangement.'],
  ]) {
    const copy = translations[lang];
    assert.equal(copy['areas.ba'], place);
    assert.equal(copy['areas.other'], other);
    assert.ok(copy['areas.list'].includes(place));
    assert.ok(copy['areas.list'].includes(copy['areas.kosovo']));
    assert.ok(copy['areas.list'].endsWith(other.toLowerCase()));
    for (const key of ['form.origin', 'form.destination'])
      assert.match(copy[key], /lokacija|локација|location/iu);
    for (const key of [
      'areas.list',
      'areas.hint',
      'guide.abroad',
      'stats.areas',
    ])
      assert.doesNotMatch(copy[key], /držav|држав|countr(?:y|ies)/iu);
  }
  const data = new FormData();
  data.set('Utovar', 'Sarajevo, Bosna i Hercegovina');
  data.set('Istovar', 'Graz, Austrija');
  const plan = describePlan(data);
  for (const key of ['Utovar', 'Istovar'])
    assert.equal(plan.get(key), data.get(key));
});

test('pallet table examples lead to valid cargo calculations with consistent totals', () => {
  const html = page('prevoz-paleta');
  const links = [...html.matchAll(/href="kalkulator-tereta\?([^"]+)#cargo"/g)];
  assert.equal(links.length, 4);
  for (const [index, units] of [1, 4, 12, 24].entries()) {
    const data = readShipment(links[index][1].replaceAll('&amp;', '&'));
    assert.equal(data.totals.units, units);
    assert.equal(data.totals.mass, units * 300);
    assert.equal(data.totals.ldm, (units * 4) / 10);
  }
});

test('a country guide never displaces a general pickup or a different origin', () => {
  for (const q of [
    'prevoz robe',
    'utovar',
    'preuzimanje robe',
    'transport',
    'freight',
    'povratni teret',
    'prevoz robe iz svih zemalja regiona',
    'freight from Serbia',
  ]) {
    const results = searchSite(q);
    assert.ok(results.length, q);
    assert.ok(!results.some(row => row.href === 'prevoz-robe-iz-albanije'), q);
  }
  for (const origin of [
    'iz Srbije',
    'sa Kosova',
    'iz Crne Gore',
    'iz Bosne i Hercegovine',
    'из Северне Македоније',
    'iz Bugarske',
    'iz regiona',
  ]) {
    const query = 'prevoz robe ' + origin;
    assert.equal(searchSite(query)[0]?.href, 'transport-robe#relacije', query);
  }
});

test('business searches go to the right offer in both scripts and English', () => {
  for (const [url, ...queries] of [
    [
      'redovne-ture',
      'Редовне туре',
      'ugovorni prevoz',
      'za firme',
      'regular freight',
    ],
    [
      'prevoz-robe-iz-albanije',
      'prevoz iz Albanije',
      'из Албаније',
      'freight from Albania',
      'transport mallrash nga Shqipëria',
      'trasporto merci dall’Albania',
      'transporte de mercancías desde Albania',
    ],
    ['redovne-ture#plan', 'kalendar', 'план утовара'],
    [
      'prevoz-paleta',
      'transport paleta',
      'превоз палетиране робе',
      'pallet transport',
    ],
    ['prevoz-paleta#ceo-kamion', 'ceo kamion', 'FTL'],
    [
      'transport-robe#relacije',
      'Bugarska',
      'Косово',
      'Crna Gora',
      'prevoz za Albaniju',
      'BiH',
      'prevoz u Bosnu i Hercegovinu',
      'транспорт из БиХ',
      'из Босне и Херцеговине',
      'freight to Bosnia and Herzegovina',
      'druge lokacije',
      'друге локације',
      'other locations',
      'makedonija',
      'transport do Crne Gore',
      'Србија',
      'freight to Bulgaria',
    ],
  ])
    for (const q of queries) assert.equal(searchSite(q)[0]?.href, url, q);
});
