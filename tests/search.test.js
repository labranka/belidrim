import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { closeFinder, initFinder, searchSite } from '../src/js/finder.js';
import { searchText } from '../src/js/serbian.js';
import { readShipment } from '../src/js/shipment.js';
import { site } from '../src/js/site.config.js';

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
    '12 palés',
    '12 europalés',
    '12 palets',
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

test('empty search leads with a quote and direct phone, then the four shortcuts', () => {
  const actions = searchSite('  ');
  assert.deepEqual(
    actions.map(action => action.href),
    [
      'kontakt#ponuda',
      `tel:${site.phoneHref}`,
      'kalkulator-tereta#cargo',
      'gallery',
      'transport-robe#relacije',
      'konvertor-valuta#fx',
    ],
  );
  assert.deepEqual(actions[1], {
    href: `tel:${site.phoneHref}`,
    title: 'Pozovite nas',
    hint: site.phoneDisplay,
  });
  assert.deepEqual(searchSite('?!'), []);
});

test('search ranks delivery, pricing and contact queries at word boundaries', () => {
  for (const [result, ...variants] of [
    ['transport-robe', 'isporuka', 'испорука', 'delivery'],
    ['kontakt#ponuda', 'cene', 'цене превоза', 'cene transporta', 'cena'],
    [
      'kontakt#contact-info',
      'broj telefona',
      'број телефона',
      'phone number',
      'mejl',
    ],
    ['transport-robe#relacije', 'gde vozite', 'релација'],
    ['zaposlenje', 'konkurs', 'CE', 'C i CE', 'CE kategorije'],
  ]) {
    for (const query of variants)
      assert.equal(searchSite(query)[0]?.href, result, query);
  }
  assert.ok(
    searchSite('kur').some(result => result.href === 'konvertor-valuta#fx'),
  );
  assert.ok(searchSite('kurs').every(result => result.href !== 'zaposlenje'));
});

test('finder restores scroll before link handling and guards Enter from the field', t => {
  const listeners = () => {
    const handlers = new Map();
    return {
      addEventListener: (type, handler) => handlers.set(type, handler),
      removeEventListener: type => handlers.delete(type),
      fire: (type, detail = {}) =>
        handlers.get(type)?.({ preventDefault() {}, ...detail }),
    };
  };
  const style = () => {
    const values = new Map();
    return Object.assign(values, {
      setProperty: (key, value) => values.set(key, value),
      removeProperty: key => values.delete(key),
    });
  };
  const list = {
    replaceChildren(...children) {
      this.children = children;
    },
    get firstElementChild() {
      return this.children[0];
    },
    contains(target) {
      return this.children.includes(target);
    },
  };
  const field = {
    ...listeners(),
    focus() {
      document.activeElement = this;
    },
  };
  const button = { ...field, ...listeners(), closest: () => ({}) };
  const closeButton = listeners();
  const status = {};
  const dialog = {
    ...listeners(),
    style: style(),
    classList: { toggle() {}, remove() {} },
    closest: () => null,
    getBoundingClientRect: () => ({
      left: 16,
      top: 16,
      right: 359,
      bottom: 320,
    }),
    contains: target => target === field,
    querySelector: key =>
      ({
        input: field,
        '.finder__list': list,
        '.finder__status': status,
        '.finder__close': closeButton,
      })[key],
    showModal() {
      this.open = true;
    },
    close() {
      this.fire('beforetoggle', { newState: 'closed' });
      this.open = false;
    },
  };
  const rootStyle = style();
  const rootClasses = new Set();
  const scrolls = [];
  const activated = [];
  const visualViewport = {
    ...listeners(),
    height: 215,
    offsetTop: 27,
    scale: 1,
  };
  const page = {
    ...listeners(),
    scrollX: 0,
    scrollY: 1461,
    innerWidth: 375,
    visualViewport,
    localStorage: { getItem: () => 'en' },
    scrollTo(position) {
      scrolls.push(position);
      this.scrollY = position.top;
    },
  };
  const doc = {
    ...listeners(),
    querySelector: key => (key === '#finder' ? dialog : button),
    body: { getBoundingClientRect: () => ({ width: 375 }) },
    documentElement: {
      clientWidth: 375,
      style: rootStyle,
      classList: {
        add: name => rootClasses.add(name),
        remove: (...names) => names.forEach(name => rootClasses.delete(name)),
      },
    },
    createElement(tag) {
      return {
        append() {},
        focus: field.focus,
        closest() {
          return tag === 'a' ? this : null;
        },
        click() {
          dialog.fire('click', { target: this });
          activated.push([this.href, page.scrollY]);
        },
      };
    },
  };
  Object.assign(globalThis, {
    document: doc,
    window: page,
  });
  t.after(() => {
    delete globalThis.document;
    delete globalThis.window;
  });

  initFinder();
  button.fire('click');
  assert.equal(rootClasses.has('finder-lock'), true);
  assert.equal(rootStyle.get('--finder-lock-y'), '-1461px');
  assert.equal(dialog.style.get('--finder-height'), '215px');
  assert.equal(dialog.style.get('--finder-top'), '27px');
  visualViewport.height = 310;
  visualViewport.fire('resize');
  assert.equal(dialog.style.get('--finder-height'), '310px');
  visualViewport.scale = 1.5;
  visualViewport.fire('scroll');
  assert.equal(dialog.style.size, 0);
  visualViewport.scale = 1;
  dialog.fire('keydown', { key: 'ArrowDown', target: field });
  assert.equal(doc.activeElement, list.firstElementChild);
  dialog.fire('keydown', { key: 'ArrowUp', target: list.firstElementChild });
  assert.equal(doc.activeElement, field);
  const enter = () => dialog.fire('keydown', { key: 'Enter', target: field });
  const type = value => {
    field.value = value;
    field.fire('input');
  };
  enter();
  type('noresultsatall');
  assert.equal(
    status.textContent,
    'No results. Try a shorter search or send an enquiry.',
  );
  assert.deepEqual(
    list.children.map(link => link.href),
    ['kontakt#ponuda', `tel:${site.phoneHref}`],
  );
  enter();
  assert.deepEqual(activated, []);
  type('broj telefona');
  enter();
  assert.deepEqual(activated, [['kontakt#contact-info', 1461]]);
  assert.deepEqual(
    scrolls,
    [0, 1461].map(top => ({ top, left: 0, behavior: 'instant' })),
  );
  assert.equal(doc.activeElement, button);

  for (const dismiss of [
    () => closeButton.fire('click'),
    () => dialog.fire('click', { target: dialog, clientX: 0, clientY: 0 }),
    () => dialog.fire('keydown', { key: 'Escape' }),
    () => dialog.fire('cancel'),
    () => dialog.close(),
    () => {
      dialog.open = false;
      dialog.fire('close');
    },
    () => page.fire('popstate'),
    () => page.fire('pagehide'),
    closeFinder,
  ]) {
    button.fire('click');
    const before = scrolls.length;
    dismiss();
    assert.equal(page.scrollY, 1461);
    assert.equal(scrolls.length, before + 1);
    assert.equal(rootClasses.size, 0);
    assert.equal(rootStyle.size, 0);
    visualViewport.fire('resize');
    assert.equal(dialog.style.size, 0);
  }
});
