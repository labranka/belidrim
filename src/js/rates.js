import { crossRate, rateDay } from './calculations.js';

export const nbsURL =
  'https://webappcenter.nbs.rs/ExchangeRateWebApp/ExchangeRate/CurrentMiddleRate';
export const backupURL = 'https://kurs.resenje.org/api/v1/rates/today';
const supported = ['EUR', 'USD', 'CHF', 'BAM', 'GBP', 'HUF', 'PLN'];

// Read only numeric cells from the public middle-rate table. Never insert the
// remote document, scripts or markup in our DOM. Fail closed on layout changes.
export function readNBS(html, now = Date.now()) {
  const dates = Array.from(
    html.matchAll(
      /<h6\b[^>]*>[^<]*?\b(\d{1,2})\.(\d{1,2})\.(\d{4})\.[^<]*<\/h6>/gi,
    ),
  );
  if (dates.length !== 1) throw Error('Missing issue date');
  const [, day, month, year] = dates[0];
  const date_from = [year, month.padStart(2, '0'), day.padStart(2, '0')].join(
    '-',
  );
  const rows = [];
  for (const [, line] of html.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi)) {
    const cells = Array.from(line.matchAll(/<td\b[^>]*>([^<]*)<\/td>/gi), m =>
      m[1].trim(),
    );
    if (!supported.includes(cells[0])) continue;
    const [code, , , units, rate] = cells;
    if (cells.length !== 5 || !/^\d+$/.test(units) || !/^\d+,\d{4}$/.test(rate))
      throw Error('Unexpected quote');
    rows.push({
      code,
      parity: Number(units),
      exchange_middle: Number(rate.replace(',', '.')),
      date_from,
    });
  }
  if (!supported.every(code => crossRate(rows, code, 'RSD', now)))
    throw Error('Incomplete NBS list');
  return rows;
}

// The authoritative current list can carry over on Serbian bank holidays.
// Without that confirmation the secondary API must match the effective day.
export function readBackup(data, now = Date.now()) {
  if (!Array.isArray(data?.rates)) throw Error('Invalid rate list');
  const date = rateDay(now);
  const rows = data.rates.filter(row => supported.includes(row?.code));
  const usable = rows.filter(
    row => row.date_from === date && crossRate(rows, row.code, 'RSD', now),
  );
  if (!usable.length) throw Error('No current rates');
  return usable;
}

// Re-check at 08:00 in Serbia even if a tab loaded just before publication.
// Both CET and CEST start a new clock hour at a whole UTC hour.
export function expiresAt(now) {
  const limit = now + 15 * 60 * 1000;
  return rateDay(now) === rateDay(limit) ? limit : limit - (limit % 3600000);
}
async function download(url, timeout, decode) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeout);
  try {
    const response = await fetch(url, {
      signal: controller.signal,
      cache: 'no-store',
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
    });
    if (!response.ok) throw Error('Rates unavailable');
    const text = await response.text();
    if (text.length > 500000) throw Error('Unexpected response');
    return decode(text);
  } finally {
    clearTimeout(timer);
  }
}
export async function fetchRates() {
  try {
    return { rows: await download(nbsURL, 3800, readNBS), source: 'nbs' };
  } catch {
    return {
      rows: await download(backupURL, 3200, text =>
        readBackup(JSON.parse(text)),
      ),
      source: 'backup',
    };
  }
}
