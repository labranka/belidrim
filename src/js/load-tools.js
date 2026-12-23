import { t } from './i18n.js';
import { site } from './site.config.js';
import { number, quantity, copyFrom } from './tool-ui.js';
import { cargoValues, params, decimal, plain } from './calculations.js';
import {
  shipment,
  shipmentQuery,
  readShipment,
  MAX_GROUPS,
  defaultUnit,
  DECK,
} from './shipment.js';

const measure = { volume: 'm³', mass: 'kg', ldm: 'LDM' };
const coverage = load =>
  number((load.totals.ldm * 100) / (DECK.length / 100), 1) + ' %';
const dimensions = v =>
  [v.length, v.width, v.height].map(n => number(n, 8)).join(' × ') + ' cm';

function totalText({ totals }) {
  return [
    t('load.units') + ' ' + totals.units,
    ...Object.entries(measure).map(
      ([key, unit]) => quantity(totals[key]) + ' ' + unit,
    ),
  ].join(' · ');
}
function cargoSummary(load) {
  return [
    ...load.lines.map(
      ({ values: v }, i) =>
        (load.lines.length > 1 ? t('load.group') + ' ' + (i + 1) + ' · ' : '') +
        v.units +
        ' × ' +
        dimensions(v) +
        ' (' +
        number(v.weight, 8) +
        ' kg)',
    ),
    totalText(load),
  ].join('\n');
}

// Keep in-progress edits across soft Back/Forward, keyed separately for each
// shared calculation. All values stay in memory until a full page load.
const drafts = new Map();
let deck;
function getSketch(main, ready) {
  if (deck) ready();
  else
    import('./deck-view.js')
      .then(view => {
        deck = view;
        if (main === document.querySelector('#main')) ready();
      })
      .catch(() => {
        // Calculations, sharing and enquiries work without a drawing.
        main.querySelector('[data-deck]').hidden = true;
        main.querySelector('.deck-toggle')?.setAttribute('hidden', '');
      });
}

function initCargo(main, tool, source) {
  const find = sel => main.querySelector(sel);
  const fields = Object.fromEntries(
    Object.keys(params).map(key => [key, find('#cargo-' + key)]),
  );
  const presets = tool.querySelectorAll('[data-pallet]');
  const note = find('[data-cargo-note]');
  const link = find('[data-quote]');
  const copy = find('[data-copy]');
  const summary = find('[data-summary]');
  const share = find('[data-share]');
  const address = find('[data-shared-url]');
  const print = find('[data-print]');
  const groups = find('[data-groups]');
  const add = find('[data-add]');
  const remove = find('[data-delete]');
  const limit = find('[data-limit]');
  const alert = find('[data-invalid-load]');
  const tabs = tool.querySelectorAll('[data-view]');
  const draftKey = source ? shipmentQuery(source) : '';
  const state = drafts.get(draftKey) || {
    entries: source?.lines.map(line => line.values) || [{ ...defaultUnit }],
    active: 0,
    top: false,
  };
  drafts.set(draftKey, state);
  if (drafts.size > 6) drafts.delete(drafts.keys().next().value);
  let load;
  const drawing = find('[data-deck]');
  const shown = find('[data-shown]');
  const warning = find('[data-warning]');
  function showPlan() {
    const count = load?.totals.units;
    const displayed = deck?.drawDeck(drawing, load, state.top);
    shown.textContent =
      load && displayed != null
        ? t('load.shown') + ' ' + displayed + ' / ' + count
        : '';
    warning.hidden = !(load && deck && displayed !== count);
    warning.textContent = warning.hidden
      ? ''
      : t(displayed === null ? 'load.limited' : 'load.large');
    drawing.hidden = !!load && displayed === null;
    find('.deck-toggle').hidden = !load || displayed === null;
    tabs.forEach(b =>
      b.setAttribute('aria-pressed', (b.dataset.view === 'top') === state.top),
    );
  }
  function refreshPrint() {
    const body = find('[data-print-lines]');
    body.replaceChildren();
    find('[data-print-total]').textContent = load
      ? totalText(load)
      : t('cargo.invalid');
    find('[data-print-warning]').textContent = warning.textContent;
    find('[data-print-phone]').textContent = site.phoneDisplay;
    const sketch = find('[data-print-sketch]');
    sketch.replaceChildren();
    if (!load) return;
    for (const [index, { values: v, totals }] of load.lines.entries()) {
      const row = body.insertRow();
      for (const text of [
        index + 1,
        v.units,
        dimensions(v),
        number(v.weight, 8),
        quantity(totals.ldm),
      ])
        row.insertCell().textContent = text;
    }
    if (!drawing.hidden && drawing.firstElementChild)
      sketch.append(drawing.firstElementChild.cloneNode(true));
  }
  function renderGroups() {
    const { entries, active } = state;
    groups.hidden = remove.hidden = entries.length === 1;
    limit.hidden = entries.length < MAX_GROUPS;
    add.hidden = !limit.hidden;
    find('[data-duplicate]').hidden = entries.length === 1 || !limit.hidden;
    if (groups.children.length !== entries.length) {
      groups.replaceChildren(
        ...entries.map((_, i) => {
          const button = document.createElement('button');
          button.type = 'button';
          button.dataset.group = i;
          return button;
        }),
      );
    }
    Array.from(groups.children).forEach((btn, i) => {
      const { values } = cargoValues(entries[i]);
      const text = values
        ? values.units +
          ' × ' +
          [values.length, values.width].map(v => number(v, 8)).join('×')
        : '!';
      btn.textContent = i + 1 + ' · ' + text;
      btn.style.setProperty('--swatch', deck?.groupColor(i) || '#ffb332');
      btn.setAttribute(
        'aria-label',
        t('load.group') +
          ' ' +
          (i + 1) +
          ', ' +
          (values ? text + ' cm' : t('cargo.invalid')),
      );
      btn.setAttribute('aria-pressed', active === i);
      btn.classList.toggle('has-error', !values);
    });
  }
  function update() {
    const current = state.entries[state.active];
    const { errors } = cargoValues(current);
    load = alert.hidden ? shipment(state.entries) : null;
    const preset =
      decimal(current.length) === 120 &&
      [80, 100].includes(decimal(current.width))
        ? String(decimal(current.width))
        : 'custom';
    presets.forEach(btn =>
      btn.setAttribute('aria-pressed', btn.dataset.pallet === preset),
    );
    for (const [key, field] of Object.entries(fields))
      field.setAttribute('aria-invalid', errors.includes(key));
    for (const key of Object.keys(measure))
      find('#' + key).value = load ? quantity(load.totals[key]) : '…';
    find('.result-jump').hidden = !load;
    find('[data-subtotal]').textContent = load
      ? [
          quantity(load.totals.ldm) + ' LDM',
          quantity(load.totals.mass) + ' kg',
          quantity(load.totals.volume) + ' m³',
        ].join(' · ')
      : '';
    find('#occupancy').value = load ? coverage(load) : '…';
    copy.disabled = share.disabled = print.disabled = !load;
    add.disabled = !load;
    copy.textContent = t('cargo.copy');
    share.textContent = t('load.link');
    address.hidden = summary.hidden = true;
    summary.value = load ? cargoSummary(load) : '';
    note.textContent = t(
      load ? 'load.detail' : alert.hidden ? 'cargo.invalid' : 'load.warn',
    );
    const labels = find('[data-labels]');
    labels.setAttribute('aria-disabled', String(!load));
    if (load) {
      const query = shipmentQuery(load);
      labels.setAttribute('href', 'etikete-za-palete?' + query + '#labels');
      link.setAttribute('href', 'kontakt?' + query + '#ponuda');
      address.value = new URL(
        'kalkulator-tereta?' + query + '#cargo',
        location.href,
      ).href;
    } else {
      labels.removeAttribute('href');
      link.removeAttribute('href');
      address.value = '';
    }
    link.setAttribute('aria-disabled', String(!load));
    renderGroups();
    showPlan();
  }
  function select(index, focus = false) {
    state.active = index;
    for (const [key, field] of Object.entries(fields))
      field.value = plain(state.entries[index][key]);
    update();
    if (focus) {
      fields.units.focus();
      fields.units.select();
    }
  }
  function change() {
    state.entries[state.active] = Object.fromEntries(
      Object.entries(fields).map(([key, field]) => [key, field.value]),
    );
    alert.hidden = true;
    update();
  }
  for (const field of Object.values(fields))
    field.addEventListener('input', change);
  for (const btn of presets)
    btn.addEventListener('click', () => {
      const custom = btn.dataset.pallet === 'custom';
      fields.length.value = custom ? '' : '120';
      fields.width.value = custom ? '' : btn.dataset.pallet;
      change();
      if (custom) fields.length.focus();
    });
  tabs.forEach(btn =>
    btn.addEventListener('click', () => {
      state.top = btn.dataset.view === 'top';
      showPlan();
    }),
  );
  groups.addEventListener('click', e => {
    const button = e.target.closest('button');
    if (button) select(Number(button.dataset.group));
  });
  add.addEventListener('click', () => {
    if (!load || state.entries.length >= MAX_GROUPS) return;
    state.entries.push({ ...state.entries[state.active], units: 1 });
    select(state.entries.length - 1, true);
  });
  remove.addEventListener('click', () => {
    if (state.entries.length <= 1) return;
    state.entries.splice(state.active, 1);
    select(Math.min(state.active, state.entries.length - 1), true);
  });
  find('[data-reset]').addEventListener('click', () => {
    state.entries = [{ ...defaultUnit }];
    alert.hidden = true;
    select(0);
  });
  copy.addEventListener('click', () => copyFrom(copy, summary));
  share.addEventListener('click', () => copyFrom(share, address));
  print.addEventListener('click', () => {
    refreshPrint();
    window.print();
  });
  window.addEventListener('beforeprint', refreshPrint);
  main.addEventListener('languagechange', update);
  select(state.active);
  if (!deck)
    getSketch(main, () => {
      renderGroups();
      showPlan();
    });
  return () => window.removeEventListener('beforeprint', refreshPrint);
}

function initQuote(main, box, load) {
  if (!load) return;
  const field = box.querySelector('input');
  const form = box.closest('form');
  const calculator = form.querySelector('a[href="kalkulator-tereta"]');
  function setAttached(attached) {
    field.disabled = box.hidden = !attached;
    calculator.hidden = attached;
  }
  function refresh() {
    field.value = cargoSummary(load);
    box.querySelector('output').textContent = field.value;
    form.dispatchEvent(new Event('cargochanged'));
  }
  function remove() {
    setAttached(false);
    field.value = '';
    form.dispatchEvent(new Event('cargochanged'));
    main.removeEventListener('languagechange', refresh);
    if (!main.isConnected || main.id !== 'main') return;
    const url = new URL(location.href);
    Object.values(params).forEach(key => url.searchParams.delete(key));
    history.replaceState(history.state, '', url);
  }
  setAttached(true);
  box
    .querySelector('[data-edit-load]')
    .setAttribute(
      'href',
      'kalkulator-tereta?' + shipmentQuery(load) + '#cargo',
    );
  box.querySelector('button').addEventListener('click', remove);
  form.addEventListener('reset', remove);
  main.addEventListener('languagechange', refresh);
  refresh();
}

let observer, entrance;
let played = false;
let previousCount = 12;
function initPreview(main, preview) {
  const input = preview.querySelector('#pallet-count');
  const host = preview.querySelector('[data-deck]');
  const open = preview.querySelector('[data-open-load]');
  const buttons = preview.querySelectorAll('[data-delta]');
  let load;
  function render() {
    previousCount = Number(input.value);
    load = shipment([{ ...defaultUnit, units: previousCount }]);
    preview.querySelector('#preview-count').value = input.value;
    preview.querySelector('#preview-ldm').textContent =
      quantity(load.totals.ldm) + ' LDM';
    preview.querySelector('#preview-floor').textContent = coverage(load);
    input.style.setProperty(
      '--progress',
      ((previousCount - 1) / 32) * 100 + '%',
    );
    buttons.forEach(
      b =>
        (b.disabled =
          Number(b.dataset.delta) > 0
            ? input.value === input.max
            : input.value === input.min),
    );
    open.setAttribute(
      'href',
      'kalkulator-tereta?' + shipmentQuery(load) + '#cargo',
    );
    deck?.drawDeck(host, load);
  }
  input.value = previousCount;
  input.addEventListener('input', () => {
    played = true;
    render();
  });
  buttons.forEach(btn =>
    btn.addEventListener('click', () => {
      played = true;
      input.value = previousCount + Number(btn.dataset.delta);
      render();
    }),
  );
  main.addEventListener('languagechange', render);
  render();
  // Animate a single reveal on scroll. Editing or returning with Back always
  // shows the final state immediately.
  function arrive() {
    if (played || !deck || !main.isConnected) return;
    played = true;
    deck.previewArrival(host);
  }
  const start = () =>
    getSketch(main, () => {
      deck.drawDeck(host, load);
      if (played || !window.IntersectionObserver) return;
      entrance = new IntersectionObserver(
        entries => {
          if (entries.some(entry => entry.isIntersecting)) {
            entrance.disconnect();
            arrive();
          }
        },
        { threshold: 0.18 },
      );
      entrance.observe(host);
    });
  if (!deck && window.IntersectionObserver) {
    observer = new IntersectionObserver(
      entries => {
        if (entries.some(entry => entry.isIntersecting)) {
          observer.disconnect();
          start();
        }
      },
      { rootMargin: '280px' },
    );
    observer.observe(preview);
  } else if (!deck) start();
}

let releaseSheet;
export function initLoads(main) {
  releaseSheet?.();
  releaseSheet = undefined;
  observer?.disconnect();
  entrance?.disconnect();
  const preview = main.querySelector('#palete');
  if (preview) initPreview(main, preview);
  const examples = main.querySelectorAll('.sample-loads [data-quantity]');
  if (examples.length) {
    function formatExamples() {
      for (const cell of examples)
        cell.textContent = number(Number(cell.dataset.quantity));
    }
    main.addEventListener('languagechange', formatExamples);
    formatExamples();
  }
  const cargo = main.querySelector('#cargo');
  const quote = main.querySelector('.quote-cargo');
  if (!cargo && !quote) return;
  const load = readShipment(location.search);
  const query = new URLSearchParams(location.search);
  const warn = main.querySelector('[data-invalid-load]');
  warn.hidden = !!load || !Object.values(params).some(key => query.has(key));
  if (cargo) releaseSheet = initCargo(main, cargo, load);
  if (quote) initQuote(main, quote, load);
}
