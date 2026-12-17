import { t } from './i18n.js';
import { number, copyFrom } from './tool-ui.js';
import { trip } from './trip.js';

// Keep prices in memory for the detour to the converter. Never forward costs
// to the quote form, rates service or server logs.
let code = 'RSD';
let compare = false;
const prices = { RSD: {}, EUR: { price: '1.65', atolls: '40', btolls: '18' } };
const itinerary = {};
const money = n => number(n, 2, 2) + ' ' + code;
const components = ['fuel', 'tolls', 'other'];
const perRoute = ['loaded', 'empty', 'tolls', 'other'];

export function initTrip(main, tool, convert) {
  const find = sel => tool.querySelector(sel);
  const fields = Object.fromEntries(
    Array.from(tool.querySelectorAll('[data-trip]'), el => [
      el.dataset.trip,
      el,
    ]),
  );
  const currencies = tool.querySelectorAll('[data-currency]');
  const toggle = find('#trip-compare');
  const comparison = find('[data-comparison]');
  const copy = find('[data-copy]');
  const summary = find('[data-summary]');
  const bucket = key =>
    /(price|tolls|other)$/.test(key) ? prices[code] : itinerary;
  const cards = Array.from(tool.querySelectorAll('[data-route]'));
  function fill() {
    for (const [key, el] of Object.entries(fields))
      el.value = bucket(key)[key] ?? el.defaultValue;
    toggle.checked = compare;
    currencies.forEach(btn =>
      btn.setAttribute('aria-pressed', String(btn.dataset.currency === code)),
    );
    tool
      .querySelectorAll('[data-code]')
      .forEach(span => (span.textContent = code));
    render();
  }
  function render() {
    compare = toggle.checked;
    find('[data-leg="b"]').hidden = cards[1].hidden = !compare;
    const invalid = new Set();
    const text = [];
    const totals = [];
    const routes = compare ? cards : cards.slice(0, 1);
    for (const card of routes) {
      const id = card.dataset.route;
      const data = {
        consumption: fields.consumption.value,
        price: fields.price.value,
      };
      for (const field of perRoute) data[field] = fields[id + field].value;
      const cost = trip(data);
      for (const key of cost.errors)
        invalid.add(perRoute.includes(key) ? id + key : key);
      const valid = !cost.errors.length;
      const sum = card.querySelector('[data-sum]');
      const length = card.querySelector('[data-length]');
      const link = card.querySelector('[data-convert]');
      const bar = card.querySelector('.trip-bar');
      card.querySelector('h3').hidden = !compare;
      card.querySelector('dl').hidden = bar.hidden = link.hidden = !valid;
      sum.value = valid ? money(cost.total) : '…';
      length.textContent = valid
        ? number(cost.km) + ' km · ' + number(cost.litres) + ' l'
        : t('trip.invalid');
      if (!valid) continue;
      link.dataset.amount = cost.total.toFixed(2);
      totals.push(cost.total);
      const report = [
        t(id === 'a' ? 'trip.first' : 'trip.second') +
          ' · ' +
          sum.value +
          ' · ' +
          length.textContent,
        t('trip.loaded') +
          ' ' +
          data.loaded +
          ' · ' +
          t('trip.empty') +
          ' ' +
          (data.empty.trim() || '0'),
      ];
      for (const [i, segment] of Array.from(bar.children).entries()) {
        segment.style.flexGrow = cost.total
          ? cost[components[i]] / cost.total
          : 0;
      }
      card.querySelectorAll('dd').forEach(cell => {
        const key = cell.dataset.value;
        cell.textContent = money(cost[key]);
        report.push(t('trip.' + key) + ' ' + cell.textContent);
      });
      text.push(report.join('\n'));
    }
    for (const [field, el] of Object.entries(fields))
      el.setAttribute('aria-invalid', invalid.has(field));
    comparison.hidden = !compare || invalid.size > 0;
    if (!comparison.hidden) {
      const delta = totals[0] - totals[1];
      comparison.textContent =
        delta === 0
          ? t('trip.same')
          : t(delta < 0 ? 'trip.saveA' : 'trip.saveB') +
            ' · ' +
            money(Math.abs(delta));
      text.push(comparison.textContent);
    }
    find('.result-jump').hidden = !!invalid.size;
    find('[data-subtotal]').textContent = invalid.size
      ? ''
      : compare
        ? comparison.textContent
        : money(totals[0]);
    copy.disabled = !!invalid.size;
    copy.textContent = t('cargo.copy');
    summary.hidden = true;
    summary.value = invalid.size ? '' : text.join('\n\n');
  }
  for (const [key, el] of Object.entries(fields))
    el.addEventListener('input', () => {
      bucket(key)[key] = el.value;
      render();
    });
  toggle.addEventListener('change', render);
  currencies.forEach(btn =>
    btn.addEventListener('click', () => {
      code = btn.dataset.currency;
      fill();
    }),
  );
  find('[data-reset]').addEventListener('click', () => {
    for (const key of Object.keys(fields)) delete bucket(key)[key];
    if (code === 'EUR')
      Object.assign(prices.EUR, { price: '1.65', atolls: '40', btolls: '18' });
    compare = false;
    fill();
  });
  copy.addEventListener('click', () => copyFrom(copy, summary));
  for (const link of tool.querySelectorAll('[data-convert]')) {
    link.addEventListener('click', event => {
      if (
        event.ctrlKey ||
        event.metaKey ||
        event.shiftKey ||
        event.altKey ||
        event.defaultPrevented
      )
        return;
      convert({
        amount: link.dataset.amount,
        from: code,
        to: code === 'RSD' ? 'EUR' : 'RSD',
      });
    });
  }
  main.addEventListener('languagechange', render);
  fill();
}
