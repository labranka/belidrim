import { t } from './i18n.js';
import { number } from './tool-ui.js';
import { readShipment, shipmentQuery } from './shipment.js';
import { params } from './calculations.js';

const BATCH = 100;
const count = value =>
  /^[1-9]\d{0,5}$/.test(String(value)) ? Number(value) : 0;
export function labelRange(fields) {
  const units = count(fields.units),
    from = count(fields.from),
    to = count(fields.to);
  if (!units) return { error: 'labels.valid' };
  if (!from || from > to || to > units || to - from >= BATCH)
    return { error: 'labels.error' };
  return {
    units,
    from,
    to,
    quantity: to - from + 1,
    pages: Math.ceil((to - from + 1) / 4),
  };
}

// Keep the original groups in their entered order, regardless of how the
// illustrative 3D packing was sorted. Never allocate one row per item.
export function packageAt(load, serial) {
  if (!load || !Number.isInteger(serial) || serial < 1) return null;
  for (const { values } of load.lines) {
    if (serial <= values.units) return values;
    serial -= values.units;
  }
  return null;
}

let last;
export function initLabels(main, tool) {
  const fields = Object.fromEntries(
    Array.from(tool.querySelectorAll('[data-tag]'), el => [el.dataset.tag, el]),
  );
  const load = readShipment(location.search);
  const key = load ? shipmentQuery(load) : '';
  const find = attr => tool.querySelector('[' + attr + ']');
  const attached = find('data-attached');
  const error = find('data-label-error');
  const detach = find('data-detach');
  const warning = find('data-broken');
  const next = find('data-next-batch');
  const print = find('data-print');
  const preview = find('data-label-preview');
  const area = main.querySelector('.print-tags');
  const shift = tool.querySelectorAll('[data-shift]');
  const query = new URLSearchParams(location.search);
  const broken = !load && Object.values(params).some(k => query.has(k));
  let index = 1;
  let range;
  warning.hidden = !broken;
  detach.hidden = !key && !broken;
  fields.units.readOnly = !!key;
  attached.hidden = !key;
  if (load)
    find('data-return-load').href = 'kalkulator-tereta?' + key + '#cargo';
  const values = () =>
    Object.fromEntries(
      Object.entries(fields).map(([k, el]) => [k, el.value.trim()]),
    );
  function show(label, v, serial) {
    label.querySelector('[data-out="city"]').dataset.hint = t('labels.city');
    label.classList.toggle(
      'compact-tag',
      v.receiver.length > 23 ||
        v.city.length > 18 ||
        v.address.length > 40 ||
        v.code.length > 12 ||
        v.sender.length > 24 ||
        v.note.length > 24,
    );
    label.querySelectorAll('[data-out]').forEach(node => {
      const name = node.dataset.out;
      node.textContent =
        name === 'serial'
          ? serial
            ? serial + ' / ' + range.units
            : '…'
          : v[name] || '';
      if (name !== 'serial' && !['receiver', 'city'].includes(name)) {
        (node.parentNode.classList.contains('tag-main')
          ? node
          : node.parentNode
        ).hidden = !v[name];
      }
    });
    label.querySelector('.tag-foot').hidden = !v.sender && !v.note;
    const details = packageAt(load, serial);
    const meta = label.querySelector('[data-weight]');
    meta.hidden = !details;
    if (details)
      meta.textContent =
        [details.length, details.width, details.height]
          .map(n => number(n, 8))
          .join(' × ') +
        ' cm · ' +
        number(details.weight, 8) +
        ' kg';
  }
  function render() {
    const v = values();
    range = labelRange(v);
    const valid = !range.error && !broken;
    const missing = t('labels.noPrint');
    for (const field of ['receiver', 'city'])
      fields[field].setCustomValidity(v[field] ? '' : missing);
    for (const field of ['units', 'from', 'to']) {
      const invalid =
        range.error === 'labels.valid'
          ? field === 'units'
          : !!range.error && field !== 'units';
      fields[field].setAttribute('aria-invalid', invalid);
    }
    error.hidden = !range.error;
    error.textContent = error.hidden ? '' : t(range.error);
    index = valid ? Math.max(range.from, Math.min(index, range.to)) : 0;
    for (const btn of shift)
      btn.disabled =
        !valid ||
        (btn.dataset.shift === '1' ? index === range.to : index === range.from);
    next.hidden = !valid || range.to === range.units;
    print.disabled = !valid;
    find('data-qty').textContent = valid ? range.quantity : '…';
    find('data-pages').textContent = valid ? range.pages : '…';
    show(preview, v, index);
    last = {
      key,
      fields: Object.fromEntries(
        Object.entries(fields).map(([k, el]) => [k, el.value]),
      ),
      index,
    };
  }
  function start() {
    for (const [k, field] of Object.entries(fields))
      field.value = last?.key === key ? last.fields[k] : field.defaultValue;
    if (load) {
      fields.units.value = load.totals.units;
      if (last?.key !== key)
        fields.to.value = Math.min(BATCH, load.totals.units);
    }
    index = last?.key === key ? last.index : 1;
    render();
  }
  for (const field of Object.values(fields))
    field.addEventListener('input', () => {
      if (field === fields.units) {
        fields.from.value = 1;
        fields.to.value = Math.min(BATCH, count(field.value)) || '';
      }
      if ([fields.units, fields.from, fields.to].includes(field))
        index = count(fields.from.value);
      render();
    });
  next.addEventListener('click', () => {
    fields.from.value = range.to + 1;
    fields.to.value = Math.min(range.units, range.to + BATCH);
    render();
  });
  for (const btn of shift)
    btn.addEventListener('click', () => {
      index += Number(btn.dataset.shift);
      render();
    });
  find('data-wipe').addEventListener('click', () => {
    last = null;
    area.replaceChildren();
    start();
    fields.receiver.focus();
  });
  function buildSheets() {
    const v = values();
    area.replaceChildren();
    if (range.error || broken || !v.receiver || !v.city) {
      area.textContent = t('labels.noPrint');
      return;
    }
    let sheet;
    for (let serial = range.from; serial <= range.to; serial++) {
      if ((serial - range.from) % 4 === 0) {
        sheet = document.createElement('div');
        sheet.className = 'tag-sheet';
        area.append(sheet);
      }
      const label = preview.cloneNode(true);
      label.removeAttribute('data-label-preview');
      show(label, v, serial);
      sheet.append(label);
    }
  }
  const clear = () => area.replaceChildren();
  print.addEventListener('click', () => {
    for (const el of [fields.receiver, fields.city]) {
      if (!el.reportValidity()) return;
    }
    buildSheets();
    window.print();
  });
  main.addEventListener('languagechange', render);
  window.addEventListener('beforeprint', buildSheets);
  window.addEventListener('afterprint', clear);
  start();
  return () => {
    window.removeEventListener('beforeprint', buildSheets);
    window.removeEventListener('afterprint', clear);
  };
}
