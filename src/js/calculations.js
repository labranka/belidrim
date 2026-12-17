// Parse input without rounding it to a different decimal. A lone comma or
// point is a decimal mark. Spaces can be used as thousands separators.
export const SCALE = 100000000n;
export function plain(value) {
  return typeof value === 'number' && value > 0 && value < 0.000001
    ? value.toFixed(8).replace(/0+$/, '')
    : String(value);
}

export function fixed(value) {
  const [whole, fraction = ''] = plain(value).split('.');
  return BigInt(whole + fraction.padEnd(8, '0'));
}

// All calculator inputs are non-negative. Round half up only at the
// requested boundary (e.g. cents), with no binary floating point epsilon.
export function roundRatio(numerator, denominator) {
  return (numerator + denominator / 2n) / denominator;
}

export function decimal(value) {
  if (typeof value !== 'string' && typeof value !== 'number') return NaN;
  let text = typeof value === 'number' ? plain(value) : value.trim();
  if (text.length > 32) return NaN;
  if (/^\d{1,3}([ \u00a0\u202f]\d{3})+([.,]\d+)?$/.test(text))
    text = text.replace(/[ \u00a0\u202f]/g, '');
  if (/^\d{1,3}(\.\d{3})+,\d+$/.test(text)) text = text.replaceAll('.', '');
  if (/^\d{1,3}(,\d{3})+\.\d+$/.test(text)) text = text.replaceAll(',', '');
  if (!/^\d{1,13}([.,]\d{1,8})?$/.test(text)) return NaN;
  const normalized = text.replace(',', '.');
  const number = Number(normalized);
  if (typeof value === 'number' && value !== number) return NaN;
  return fixed(number) === fixed(normalized) ? number : NaN;
}

export const params = {
  units: 'komada',
  weight: 'kg',
  length: 'duzina',
  width: 'sirina',
  height: 'visina',
};

export function cargoValues(values) {
  const valid = {};
  const errors = [];
  for (const key of Object.keys(params)) {
    const isCount = key === 'units';
    const raw = values?.[key];
    const n =
      isCount && typeof raw === 'string' && !/^\d+$/.test(raw.trim())
        ? NaN
        : decimal(raw);
    if (
      !(n > 0) ||
      n > (isCount ? 99999 : 1000000) ||
      (isCount && !Number.isInteger(n))
    ) {
      errors.push(key);
    }
    valid[key] = n;
  }
  if (errors.length) return { errors };
  return { errors, values: valid, totals: cargoTotals([valid]) };
}

// Sum the unrounded centimetre measurements before converting to metres.
export function cargoTotals(groups) {
  let area = 0n,
    volume = 0n,
    mass = 0n;
  for (const entry of groups) {
    const count = BigInt(entry.units);
    const footprint = count * fixed(entry.length) * fixed(entry.width);
    area += footprint;
    volume += footprint * fixed(entry.height);
    mass += count * fixed(entry.weight);
  }
  // m³ and kg are terminating decimals. Parsing once avoids double rounding.
  return {
    volume: Number(volume + 'e-30'),
    mass: Number(mass + 'e-8'),
    ldm: Number(area + 'e-16') / 24000,
  };
}

export function cargoQuery(values) {
  const search = new URLSearchParams();
  for (const [key, param] of Object.entries(params))
    search.set(param, plain(values[key]));
  return search.toString();
}

// Amounts are converted from an exact ratio. The displayed rate is only a
// preview. In particular, never multiply by a rounded RSD or HUF cross-rate.
const parityByCode = new Map([
  ['EUR', 1],
  ['USD', 1],
  ['CHF', 1],
  ['BAM', 1],
  ['GBP', 1],
  ['PLN', 1],
  ['HUF', 100],
]);
const calendar = new Intl.DateTimeFormat('sv-SE', {
  timeZone: 'Europe/Belgrade',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  hourCycle: 'h23',
});

// The new list applies at 08:00 Belgrade time. The previous working day
// remains current during the weekend. NBS also publishes holiday carry-overs.
export function rateDay(now = Date.now()) {
  const parts = Object.fromEntries(
    calendar.formatToParts(now).map(p => [p.type, p.value]),
  );
  const day = new Date(Date.UTC(+parts.year, +parts.month - 1, +parts.day));
  if (+parts.hour < 8) day.setUTCDate(day.getUTCDate() - 1);
  while (day.getUTCDay() === 0 || day.getUTCDay() === 6)
    day.setUTCDate(day.getUTCDate() - 1);
  return day.toISOString().slice(0, 10);
}

function rateRatio(rows, from, to, now) {
  if (from === to && (from === 'RSD' || parityByCode.has(from)))
    return { numerator: 1n, denominator: 1n };
  if (!Array.isArray(rows) || !Number.isFinite(now)) return null;
  let date;
  function quote(code) {
    if (code === 'RSD') return SCALE * 100n;
    const matches = rows.filter(row => row?.code === code);
    if (matches.length !== 1 || !parityByCode.has(code)) return null;
    const { date_from: stamp, exchange_middle: value, parity } = matches[0];
    if (typeof stamp !== 'string') return null;
    const epoch = Date.parse(stamp);
    if (
      [0, 6].includes(new Date(epoch).getUTCDay()) ||
      !/^\d{4}-\d{2}-\d{2}$/.test(stamp) ||
      !Number.isFinite(epoch) ||
      new Date(epoch).toISOString().slice(0, 10) !== stamp ||
      stamp > rateDay(now) ||
      now - epoch >= 7 * 86400000 ||
      (date && stamp !== date) ||
      parity !== parityByCode.get(code) ||
      !Number.isFinite(value) ||
      value <= 0 ||
      !Number.isFinite(decimal(value)) ||
      fixed(value) % 10000n !== 0n
    )
      return null;
    date = stamp;
    return fixed(value) * (100n / BigInt(parity));
  }
  const numerator = quote(from),
    denominator = quote(to);
  return numerator && denominator ? { numerator, denominator, date } : null;
}

export function crossRate(rows, from, to, today = Date.now()) {
  const ratio = rateRatio(rows, from, to, today);
  if (!ratio) return null;
  const rate = Number(ratio.numerator) / Number(ratio.denominator);
  return ratio.date ? { rate, date: ratio.date } : { rate };
}

export function convertCents(
  amount,
  from,
  to,
  rows,
  { manual, inverse = false, now = Date.now() } = {},
) {
  if (![from, to].every(code => code === 'RSD' || parityByCode.has(code)))
    return null;
  const n = decimal(amount);
  if (!Number.isFinite(n)) return null;
  let ratio;
  if (manual !== undefined && from !== to) {
    const rate = decimal(manual);
    if (!(rate > 0)) return null;
    const q = fixed(rate);
    ratio = inverse
      ? { numerator: SCALE, denominator: q }
      : { numerator: q, denominator: SCALE };
  } else ratio = rateRatio(rows, from, to, now);
  if (!ratio) return null;
  return roundRatio(
    fixed(n) * ratio.numerator * 100n,
    SCALE * ratio.denominator,
  );
}
