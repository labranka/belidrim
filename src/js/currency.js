import { t } from './i18n.js';
import { crossRate, convertCents, decimal } from './calculations.js';
import { number, locale, copyFrom } from './tool-ui.js';
import { expiresAt, fetchRates } from './rates.js';

let lastConversion, list, request;
function rates() {
  if (list && Date.now() < list.expires) return Promise.resolve(list);
  if (!request)
    request = fetchRates()
      .then(data => {
        const time = Date.now();
        list = { ...data, time, expires: expiresAt(time) };
        return list;
      })
      .finally(() => {
        request = null;
      });
  return request;
}

// A large converted amount may not fit in a JS number down to its last cent.
function formatCents(value) {
  const units = (value / 100n).toLocaleString(locale());
  return (
    units +
    (locale() === 'en-GB' ? '.' : ',') +
    String(value % 100n).padStart(2, '0')
  );
}

export function initCurrency(main, tool, transfer) {
  const byId = id => tool.querySelector('#fx-' + id);
  const from = byId('from'),
    to = byId('to'),
    amount = byId('amount');
  const manual = byId('manual'),
    input = byId('rate');
  const output = byId('output'),
    status = byId('status'),
    retry = byId('retry');
  const copy = byId('copy'),
    summary = byId('summary');
  const more = byId('list');
  const options = Array.from(to.options, ({ value: code }) => {
    const button = document.createElement('button');
    button.type = 'button';
    const name = document.createElement('span');
    name.textContent = code;
    const total = document.createElement('strong');
    button.append(name, total);
    byId('options').append(button);
    button.addEventListener('click', () => {
      to.value = code;
      changePair();
    });
    return { button, total, code };
  });
  copy.addEventListener('click', () => copyFrom(copy, summary));
  let rows;
  let loading = false;
  let expiry = 0,
    timer,
    source;
  let inverse = false;
  const previous = transfer || lastConversion;
  if (previous) {
    amount.value = previous.amount;
    from.value = previous.from;
    to.value = previous.to;
    manual.checked = !!previous.manual;
    input.value = previous.rate || '';
    inverse = !!previous.inverse;
  }
  function refreshIfNeeded() {
    if (!document.hidden && !loading && !manual.checked && Date.now() >= expiry)
      load();
  }
  function reconnect() {
    if (!rows && !manual.checked && !loading && !document.hidden) load();
  }
  document.addEventListener('visibilitychange', refreshIfNeeded);
  window.addEventListener('pageshow', refreshIfNeeded);
  window.addEventListener('online', reconnect);
  const release = () => {
    clearTimeout(timer);
    document.removeEventListener('visibilitychange', refreshIfNeeded);
    window.removeEventListener('pageshow', refreshIfNeeded);
    window.removeEventListener('online', reconnect);
  };

  function update() {
    lastConversion = {
      from: from.value,
      to: to.value,
      amount: amount.value,
      manual: manual.checked,
      rate: input.value,
      inverse,
    };
    if (
      !loading &&
      expiry &&
      !manual.checked &&
      !document.hidden &&
      Date.now() >= expiry
    ) {
      load();
      return;
    }
    const same = from.value === to.value;
    const now = Date.now();
    const pair = crossRate(rows, from.value, to.value, now);
    const custom = manual.checked && !same;
    const inputRate = decimal(input.value);
    const value = decimal(amount.value);
    const result = convertCents(value, from.value, to.value, rows, {
      now,
      manual: custom ? input.value : undefined,
      inverse,
    });
    const valid = result !== null;
    manual.disabled = same;
    byId('edit').hidden = !custom;
    const [base, quote] = inverse
      ? [to.value, from.value]
      : [from.value, to.value];
    byId('pair').textContent = '1 ' + base + ' (' + quote + ')';
    input.setAttribute('aria-invalid', custom && !(inputRate > 0));
    amount.setAttribute('aria-invalid', !Number.isFinite(value));
    output.value = valid ? formatCents(result) + ' ' + to.value : '…';
    retry.hidden = loading || !!pair;
    byId('source').textContent = '';
    if (!pair && !custom) {
      status.textContent = t(loading ? 'fx.loading' : 'fx.wait');
    } else if (!valid) {
      status.textContent = t('fx.invalid');
    } else if (same) {
      status.textContent = t('fx.equal');
    } else {
      status.textContent =
        '1 ' +
        (custom ? base : from.value) +
        ' = ' +
        number(custom ? inputRate : pair.rate, 8) +
        ' ' +
        (custom ? quote : to.value);
      byId('source').textContent = custom
        ? t('fx.manualSource')
        : t(source === 'backup' ? 'fx.backup' : 'fx.source') +
          ' · ' +
          new Date(pair.date).toLocaleDateString(locale(), { timeZone: 'UTC' });
    }
    copy.disabled = !valid;
    copy.textContent = t('cargo.copy');
    summary.hidden = true;
    summary.value = valid
      ? [
          number(value, 8) + ' ' + from.value + ' = ' + output.value,
          byId('source').textContent,
        ]
          .filter(Boolean)
          .join('\n')
      : '';
    // Show one coherent, dated list. A manual rate never affects other pairs.
    more.hidden = true;
    if (!valid || custom || !pair?.date) return;
    let count = 0;
    for (const { button, total, code } of options) {
      const other = crossRate(rows, from.value, code, now);
      const cents =
        other?.date === pair.date
          ? convertCents(value, from.value, code, rows, { now })
          : null;
      button.hidden = cents === null;
      if (button.hidden) continue;
      button.setAttribute('aria-pressed', code === to.value);
      total.textContent = formatCents(cents);
      count++;
    }
    more.hidden = count < 2;
  }
  async function load() {
    clearTimeout(timer);
    loading = true;
    rows = undefined;
    update();
    try {
      const feed = await rates();
      rows = feed.rows;
      source = feed.source;
      expiry = feed.expires;
    } catch {
      rows = null;
      expiry = expiresAt(Date.now());
    }
    loading = false;
    if (main !== document.querySelector('#main')) return;
    if (rows)
      timer = setTimeout(
        refreshIfNeeded,
        Math.max(1, expiry - Date.now() + 10),
      );
    update();
  }
  function changePair() {
    inverse = false;
    input.value = '';
    update();
  }
  for (const select of [from, to])
    select.addEventListener('change', changePair);
  byId('swap').addEventListener('click', () => {
    [from.value, to.value] = [to.value, from.value];
    // Preserve the exact agreed rate and its original direction on swap.
    // Repeatedly inverting its rounded display loses money on large amounts.
    if (input.value) inverse = !inverse;
    update();
  });
  retry.addEventListener('click', () => {
    list = null;
    load();
  });
  manual.addEventListener('change', () => {
    const pair = crossRate(rows, from.value, to.value);
    if (manual.checked && !input.value && pair) {
      inverse = false;
      input.value = pair.rate.toFixed(8);
    }
    update();
    if (manual.checked) input.focus();
  });
  for (const field of [input, amount]) field.addEventListener('input', update);
  main.addEventListener('languagechange', update);
  load();
  return release;
}
