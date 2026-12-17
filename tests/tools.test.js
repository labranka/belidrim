import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  shipment,
  readShipment,
  shipmentQuery,
  MAX_GROUPS,
  DRAW_LIMIT,
  deckPlan,
  DECK,
} from '../src/js/shipment.js';
import { packageAt, labelRange } from '../src/js/labels.js';
import { trip } from '../src/js/trip.js';
import { translations } from '../src/js/translations.js';

const euro = { units: 4, length: 120, width: 80, height: 150, weight: 300 };
const extra = { units: 2, length: 120, width: 100, height: 110, weight: 420 };
const mixed = shipment([euro, extra]);

test('mixed loads preserve dimensions, order, weight and loading metres', () => {
  assert.equal(mixed.totals.units, 6);
  assert.equal(mixed.totals.mass, 2040);
  assert.equal(mixed.totals.volume, 8.4);
  assert.equal(mixed.totals.ldm, 2.6);
  assert.deepEqual(readShipment(shipmentQuery(mixed)), mixed);
  assert.equal(shipment([]), null);
  assert.equal(shipment([euro, { ...extra, units: '2.5' }]), null);
  assert.equal(shipment(Array(MAX_GROUPS + 1).fill(euro)), null);
  const query = shipmentQuery(
    shipment([{ ...euro, weight: '12,345', hidden: 'private' }]),
  );
  assert.ok(query.includes('kg=12.345') && !query.includes('private'));
  assert.equal(readShipment(query + '&massa=500').totals.mass, 49.38);
  for (const bad of [
    query + '&kg=123',
    query.replace('kg=12.345', 'kg=X'),
    query.replace('visina=150', ''),
    Array(9).fill(query).join('&'),
  ]) {
    assert.equal(readShipment(bad), null);
  }
});

test('drawing respects floor boundaries, rotations and oversized pieces', () => {
  for (const [quantity, expected] of [
    [4, 4],
    [12, 12],
    [33, 33],
    [36, 34],
  ]) {
    const plan = deckPlan(shipment([{ ...euro, units: quantity }]));
    assert.equal(plan.boxes.length, expected);
  }
  assert.equal(deckPlan(mixed).boxes.length, 6);
  assert.equal(deckPlan(shipment([{ ...extra, units: 36 }])).boxes.length, 26);
  assert.equal(
    deckPlan(shipment([{ ...euro, length: 250, width: 250 }])).boxes.length,
    0,
  );
  assert.equal(deckPlan(shipment([{ ...euro, units: DRAW_LIMIT + 1 }])), null);
  assert.equal(
    deckPlan(shipment([{ ...euro, units: 1, length: 160, width: 300 }]))
      .boxes[0].length,
    300,
  );
});

test('the floor sketch never overlaps or invents packages for varied loads', () => {
  let seed = 547;
  const rand = n => {
    seed = (seed * 48271) % 2147483647;
    return 1 + (seed % n);
  };
  for (let i = 0; i < 100; i++) {
    const data = Array.from({ length: rand(7) }, () => ({
      units: rand(9),
      length: rand(300),
      width: rand(300),
      height: rand(340),
      weight: rand(500),
    }));
    const load = shipment(data);
    const { boxes } = deckPlan(load);
    const available = data.map(g => g.units);
    for (const [i, b] of boxes.entries()) {
      assert.ok(--available[b.group] >= 0);
      assert.equal(
        b.length * b.width,
        data[b.group].length * data[b.group].width,
      );
      assert.ok(
        b.x >= 0 &&
          b.x + b.length <= DECK.length &&
          b.y >= 0 &&
          b.y + b.width <= DECK.width,
      );
      for (const a of boxes.slice(0, i)) {
        assert.ok(
          a.x + a.length <= b.x ||
            b.x + b.length <= a.x ||
            a.y + a.width <= b.y ||
            b.y + b.width <= a.y,
        );
      }
    }
  }
});

test('label batches cover reprints and map serial numbers to the original groups', () => {
  assert.deepEqual(labelRange({ units: '6', from: '1', to: '6' }), {
    units: 6,
    from: 1,
    to: 6,
    quantity: 6,
    pages: 2,
  });
  assert.equal(
    labelRange({ units: '999999', from: '1000', to: '1099' }).pages,
    25,
  );
  assert.equal(labelRange({ units: 6, from: 5, to: 5 }).quantity, 1);
  for (const [units, from, to] of [
    [101, 1, 101],
    [4, 2, 1],
    [9, 0, 9],
    [9, 1, 10],
    [4, 1.2, 4],
    [0, 1, 1],
    [1000000, 1, 4],
  ]) {
    assert.ok(labelRange({ units, from, to }).error);
  }
  assert.deepEqual(packageAt(mixed, 4), euro);
  assert.deepEqual(packageAt(mixed, 5), extra);
  assert.equal(packageAt(mixed, 7), null);
  assert.equal(packageAt(mixed, 0), null);
  assert.equal(packageAt(mixed, 1.25), null);
});

test('trip costs include empty distance and optional amounts, without mixing rates', () => {
  const inputs = {
    loaded: 400,
    empty: 100,
    price: 200,
    consumption: 30,
    tolls: 5000,
  };
  assert.deepEqual(trip(inputs), {
    errors: [],
    km: 500,
    litres: 150,
    fuel: 30000,
    tolls: 5000,
    other: 0,
    total: 35000,
    perKm: 70,
    perLoadedKm: 87.5,
  });
  assert.equal(
    trip({ ...inputs, price: '1,625', tolls: '', other: 5 }).total,
    248.75,
  );
  assert.equal(
    trip({ ...inputs, price: '1.01', tolls: '0.015', other: '1.005' }).total,
    152.53,
  );
  for (const [key, value] of [
    ['price', 0],
    ['loaded', ''],
    ['loaded', '-1'],
    ['empty', '1,2,3'],
    ['tolls', -5],
    ['other', Infinity],
    ['consumption', 0],
  ]) {
    assert.deepEqual(trip({ ...inputs, [key]: value }).errors, [key]);
  }
});
test('all four tools link to one another and keep standard units in Cyrillic', () => {
  const pages = [
    'kalkulator-tereta',
    'kalkulator-troskova',
    'konvertor-valuta',
    'etikete-za-palete',
  ];
  for (const page of pages) {
    const html = readFileSync(page + '.html', 'utf8');
    const nav = html.match(/<nav class="tool-nav"[^>]*>([\s\S]*?)<\/nav>/)[1];
    for (const other of pages) assert.ok(nav.includes('href="' + other + '"'));
    assert.equal(nav.match(/aria-current="page"/g).length, 1);
    assert.ok(nav.includes('href="' + page + '" aria-current="page"'));
  }
  const cyrillic = translations['sr-Cyrl'];
  assert.equal(cyrillic['trip.first'], 'Рута A');
  assert.match(cyrillic['labels.intro'], /A4/);
  assert.equal(cyrillic['trip.consumption'], 'Потрошња (l/100 km)');
  assert.deepEqual(
    Object.keys(translations.sr).sort(),
    Object.keys(translations.en).sort(),
  );
});
