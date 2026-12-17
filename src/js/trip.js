// Input amounts are the visitor's own costs, all in one currency.
// Round each component to cents before summing and comparing routes.
import { decimal, fixed, roundRatio, SCALE } from './calculations.js';

export function trip(values) {
  const required = ['loaded', 'consumption', 'price'];
  const errors = [];
  const data = {};
  for (const key of [...required, 'empty', 'tolls', 'other']) {
    const raw = values[key];
    const blank = raw == null || (typeof raw === 'string' && !raw.trim());
    const n = blank && !required.includes(key) ? 0 : decimal(raw);
    const max =
      key === 'consumption'
        ? 1000
        : key === 'price'
          ? 100000
          : key === 'loaded' || key === 'empty'
            ? 1000000
            : 1000000000;
    if (!Number.isFinite(n) || n > max || (required.includes(key) && n <= 0))
      errors.push(key);
    data[key] = n;
  }
  if (errors.length) return { errors };
  const loaded = fixed(data.loaded),
    distance = loaded + fixed(data.empty);
  const fuelVolume = distance * fixed(data.consumption);
  // Litres/100 km and 100 minor units per currency unit cancel out.
  const fuel = roundRatio(fuelVolume * fixed(data.price), SCALE ** 3n);
  const tolls = roundRatio(fixed(data.tolls) * 100n, SCALE);
  const other = roundRatio(fixed(data.other) * 100n, SCALE);
  const total = fuel + tolls + other;
  const perKm = roundRatio(total * SCALE, distance);
  const perLoadedKm = roundRatio(total * SCALE, loaded);
  // Reject distances too small to express a precise cost per km in cents.
  if (perLoadedKm >= 2n ** 52n) return { errors: ['loaded'] };
  const money = cents => Number(cents) / 100;
  return {
    errors,
    km: Number(distance) / Number(SCALE),
    litres: Number(fuelVolume + 'e-18'),
    fuel: money(fuel),
    tolls: money(tolls),
    other: money(other),
    total: money(total),
    perKm: money(perKm),
    perLoadedKm: money(perLoadedKm),
  };
}
