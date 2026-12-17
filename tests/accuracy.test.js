import test from 'node:test';
import assert from 'node:assert/strict';
import {
  decimal,
  rateDay,
  convertCents,
  crossRate,
} from '../src/js/calculations.js';
import { readNBS, readBackup, expiresAt } from '../src/js/rates.js';
import {
  shipment,
  deckPlan,
  shipmentQuery,
  readShipment,
} from '../src/js/shipment.js';
import { trip } from '../src/js/trip.js';

test('reject invalid, truncated or ambiguous counts and preserve decimal inputs', () => {
  for (const raw of [
    '1.234,56',
    '1,234.56',
    '1 234,56',
    '1\u202f234.56',
    '1234,56',
  ]) {
    assert.equal(decimal(raw), 1234.56);
  }
  for (const raw of [
    '1.23.4',
    '3,5.0',
    '1e6',
    '1 23',
    'NaN',
    '-1',
    '+5',
    '0.000000009',
    '9999999999999.00001',
    true,
    [],
  ]) {
    assert.ok(Number.isNaN(decimal(raw)));
  }
  const item = { units: 1, length: 120, width: 80, height: 150, weight: '0,1' };
  for (const units of ['1.000', '2,5', '1e2', '100000'])
    assert.equal(shipment([{ ...item, units }]), null);
  const load = shipment([item, { ...item, weight: '0.2' }]);
  assert.deepEqual(load.totals, {
    units: 2,
    volume: 2.88,
    mass: 0.3,
    ldm: 0.8,
  });
  const light = shipment([{ ...item, weight: '0,00000001' }]);
  assert.deepEqual(readShipment(shipmentQuery(light)), light);
});

test('fractional widths fill the deck exactly without losing the last package', () => {
  const panel = { units: 25, length: 1360, width: '9,6', height: 1, weight: 1 };
  const load = shipment([panel]);
  assert.equal(load.totals.ldm, 13.6);
  assert.equal(deckPlan(load).boxes.length, 25);
  assert.equal(
    deckPlan(shipment([{ ...panel, width: '9,60000001' }])).boxes.length,
    24,
  );
});

test('round a half cent up per charge and only once for km costs', () => {
  const journey = { loaded: 45, consumption: 42, price: '2,05' };
  const a = trip(journey);
  assert.equal(a.litres, 18.9);
  assert.equal(a.fuel, 38.75);
  const b = trip({ ...journey, tolls: '1,005', other: '0.005' });
  assert.equal(b.total, 39.77);
  assert.equal(b.perLoadedKm, 0.88);
  assert.equal(trip({ loaded: 8, consumption: 25, price: 1.5 }).perKm, 0.38);
  assert.deepEqual(trip({ ...journey, price: '2,050000001' }).errors, [
    'price',
  ]);
  assert.deepEqual(
    trip({ ...journey, loaded: '0,00000001', other: 1000000000 }).errors,
    ['loaded'],
  );
});

test('10,000 independent checks with integer km, tenths of a litre and cents', () => {
  let seed = 327;
  function roll(n) {
    seed = (seed * 48271) % 2147483647;
    return (seed % n) + 1;
  }
  for (let i = 0; i < 10000; i++) {
    const loaded = roll(5000),
      empty = roll(500),
      litres10 = roll(700),
      price100 = roll(30000);
    const cost = trip({
      loaded,
      empty,
      consumption: litres10 / 10,
      price: price100 / 100,
    });
    const cents = Math.floor(
      ((loaded + empty) * litres10 * price100 + 500) / 1000,
    );
    assert.equal(cost.total, cents / 100);
    assert.equal(cost.perKm, Math.round(cents / (loaded + empty)) / 100);
    assert.equal(cost.perLoadedKm, Math.round(cents / loaded) / 100);
  }
});

test('effective day and cache switch at 08:00 Belgrade in both time zones and after a weekend', () => {
  for (const [timestamp, before, after] of [
    ['2026-03-05T07:00:00Z', '2026-03-04', '2026-03-05'],
    ['2026-07-06T06:00:00Z', '2026-07-03', '2026-07-06'],
    ['2026-10-26T07:00:00Z', '2026-10-23', '2026-10-26'],
  ]) {
    const t = Date.parse(timestamp);
    assert.equal(rateDay(t - 1), before);
    assert.equal(rateDay(t), after);
    assert.equal(expiresAt(t - 123456), t);
    assert.equal(expiresAt(t), t + 900000);
  }
  assert.equal(rateDay(Date.parse('2026-07-05T15:00Z')), '2026-07-03');
});

const now = Date.parse('2026-03-05T10:00:00Z');
// Prices in millionths of a dinar per single unit. The table quotes 100 HUF.
const price = {
  RSD: 1000000,
  EUR: 117786000,
  USD: 101150000,
  CHF: 132875000,
  GBP: 135631000,
  BAM: 59850000,
  HUF: 319958,
  PLN: 27990000,
};
function table() {
  return (
    '<h6>od 5.3.2026. godine</h6><table>' +
    Object.entries(price)
      .slice(1)
      .map(([code, n]) => {
        const parity = code === 'HUF' ? 100 : 1;
        const value = ((n * parity) / 1e6).toFixed(4).replace('.', ',');
        return (
          '<tr><td>' +
          code +
          '</td><td>123</td><td>Valuta</td><td>' +
          parity +
          '</td><td>' +
          value +
          '</td></tr>'
        );
      })
      .join('') +
    '</table>'
  );
}

test('official format, parity, backup and all 64 currency pairs agree to the cent', () => {
  const rows = readNBS(table(), now);
  assert.deepEqual(readBackup({ rates: rows }, now), rows);
  assert.equal(convertCents(100, 'HUF', 'RSD', rows, { now }), 3200n);
  assert.equal(convertCents(100, 'EUR', 'RSD', rows, { now }), 1177860n);
  for (const [from, x] of Object.entries(price))
    for (const [to, y] of Object.entries(price)) {
      const expected = BigInt(Math.round((1234567 * x) / y));
      assert.equal(
        convertCents('12.345,67', from, to, rows, { now }),
        expected,
        from + ' to ' + to,
      );
    }
});

test('reject unexpected HTML, future, stale, conflicting and malformed rate lists', () => {
  const rows = readNBS(table(), now);
  for (const bad of [
    '',
    '<html>Unavailable</html>',
    table().replace('HUF', 'ABC'),
    table().replace('>100<', '>1<'),
    table().replace('117,7860', '117.7860'),
    table().replace('5.3.', '6.3.'),
    table() + table(),
  ]) {
    assert.throws(() => readNBS(bad, now));
  }
  assert.throws(() => readNBS(table(), Date.parse('2026-03-05T06:59:59Z')));
  for (const patch of [
    { date_from: '2026-03-06' },
    { date_from: '2026-03-01' },
    { date_from: '2026-02-31' },
    { date_from: '2026-02-26' },
    { exchange_middle: 117.12345 },
    { exchange_middle: 0 },
    { parity: 100 },
  ]) {
    const bad = [{ ...rows[0], ...patch }];
    assert.equal(crossRate(bad, 'EUR', 'RSD', now), null);
    assert.throws(() => readBackup({ rates: bad }, now));
  }
  assert.equal(
    convertCents('10', 'EUR', 'RSD', [...rows, rows[0]], { now }),
    null,
  );
  assert.throws(() =>
    readBackup({ rates: [{ ...rows[0], date_from: '2026-03-04' }] }, now),
  );
  assert.equal(
    readNBS(table().replace('5.3.', '4.3.'), now)[0].date_from,
    '2026-03-04',
  );
});

test('manual reciprocal swaps retain the original rate and work offline', () => {
  assert.equal(
    convertCents('117786', 'RSD', 'EUR', null, {
      manual: '117,786',
      inverse: true,
    }),
    100000n,
  );
  assert.equal(
    convertCents('1000', 'EUR', 'RSD', null, { manual: '117,786' }),
    11778600n,
  );
  assert.equal(convertCents('1.005', 'EUR', 'EUR', null), 101n);
  assert.equal(convertCents('0.005', 'USD', 'RSD', null, { manual: 1 }), 1n);
  assert.equal(convertCents('1', 'EUR', 'RSD', null, { manual: 0 }), null);
  assert.equal(convertCents('1', 'EUR', 'GBP', null), null);
  assert.equal(
    convertCents('9999999999999', 'EUR', 'RSD', null, { manual: '117.786' }),
    117785999999988221n,
  );
});
