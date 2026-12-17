import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { searchSite } from '../src/js/finder.js';
import { searchText } from '../src/js/serbian.js';
import { readShipment } from '../src/js/shipment.js';

test('site search finds the same pages in both Serbian scripts and without accents', () => {
  for (const [result, ...variants] of [
    ['/', 'БЕЛИ ДРИМ', 'Beli Drim', 'belidrim'],
    ['transport-robe', 'транспорт', 'transport robe', 'prevoz robe', 'prevoz'],
    [
      'transport-robe#region',
      'међународни превоз',
      'medjunarodni prevoz',
      'medunarodni prevoz',
      'špedicija',
    ],
    ['transport-robe#priprema', 'документа', 'checklist'],
    ['kontakt#ponuda', 'cena prevoza', 'понуда'],
    [
      'kontakt#contact-info',
      'PIB', 'ПИБ', 'телефон', 'phone', 'Kraljevo', 'Краљево', 'sedište',
    ],
    ['zaposlenje', 'vozac', 'vozač', 'возач', 'driver'],
    ['kalkulator-tereta#cargo', 'palete', 'палете', 'LDM', 'kg', 'kubikaža'],
    ['kalkulator-troskova#na-putu', 'granica', 'putarine', 'AMSS'],
    ['konvertor-valuta#fx', 'eur', 'курс', 'RSD', 'exchange rate'],
    ['etikete-za-palete#labels', 'налепнице', 'etikete', 'labels'],
  ]) {
    for (const text of variants)
      assert.equal(searchSite(text)[0]?.href, result, text);
    const [page, fragment] = result.split('#');
    if (fragment)
      assert.ok(
        readFileSync(page + '.html', 'utf8').includes('id="' + fragment + '"'),
        fragment,
      );
  }
  assert.equal(
    searchText('Ђурић Љиљана Његош Џак'),
    'djuric ljiljana njegos dzak',
  );
  assert.equal(searchSite('nepostojecapretraga').length, 0);
});

test('pallet search prepares a complete, validated example from a whole number only', () => {
  for (const sample of [
    '12 paleta',
    '12 ПАЛЕТА',
    '12 евро палета',
    '12 Euro pallets',
    '12epal paleta',
  ]) {
    const entry = searchSite(sample)[0];
    assert.match(entry.title, /4,8 LDM/);
    const dest = new URL(entry.href, 'https://belidrim.rs');
    assert.equal(dest.pathname, '/kalkulator-tereta');
    const load = readShipment(dest.search);
    assert.deepEqual(load.lines[0].values, {
      units: 12,
      weight: 300,
      length: 120,
      width: 80,
      height: 150,
    });
  }
  for (const invalid of [
    '-2 palete',
    '1.5 pallets',
    '1,2 paleta',
    '0 paleta',
    '100000 paleta',
    'palete?ime=Test',
    '<svg>',
  ]) {
    for (const hit of searchSite(invalid)) assert.ok(!hit.href.includes('?'));
  }
});
