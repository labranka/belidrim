import { t } from './i18n.js';
import { searchText } from './serbian.js';
import { number } from './tool-ui.js';
import { defaultUnit, shipment, shipmentQuery } from './shipment.js';
import { closeMenu } from './layout.js';

// Curated anchors let a dispatcher go straight to a tool or section.
// Results use normal links, so one router owns navigation and history.
const pages = [
  [
    'kalkulator-tereta#cargo',
    'tools.cargo',
    'tools.cargoHint',
    'palete paleta evro euro epal ldm kg m3 kubik kubikaza dimenzije tezina roba transport pallet space volume',
    'paleta|palete|epal|pallet|pallets|ldm',
  ],
  [
    'konvertor-valuta#fx',
    'tools.currency',
    'tools.currencyHint',
    'kursna lista kurs nbs menjacnica novac evro eur euro rsd usd chf bam huf gbp pln dinar dolar exchange rate',
    'kurs|euro|evro|eur|rsd|usd|chf|bam|huf|gbp|pln',
  ],
  [
    'kalkulator-troskova#trip',
    'trip.title',
    'tools.tripHint',
    'cena prevoza transport ruta trosak potrosnja goriva km kilometru gorivo dizel fuel diesel costs',
  ],
  [
    'etikete-za-palete#labels',
    'labels.title',
    'find.packing',
    'nalepnice nalepnica stampa etiketa paleta paket labels print pdf',
  ],
  [
    'kontakt#ponuda',
    'contact.quote',
    'tools.guideHint',
    'ponuda cenu prevoza posalji upit koliko kosta cena transporta kontakt relacija quote price',
    'cena prevoza|cena transporta|ponuda|upit',
  ],
  [
    'transport-robe',
    'guide.title',
    'nav.transport',
    'prevoz robe kamionski drumski transport srbija region logistika freight serbia utovar istovar preuzimanje dostava pickup delivery',
    'prevoz robe|transport robe|transport|prevoz',
  ],
  [
    'kalkulator-troskova#na-putu',
    'find.roads',
    'trip.links',
    'granicni prelazi granica radovi stanje na putu putarine putarina putevi srbije amss traffic tolls',
    'putarina|putarine|granica|granice',
  ],
  [
    'kontakt#contact-info',
    'nav.contact',
    'find.business',
    'broj telefona telefon adresa mail email radno vreme pib mb lokacija poslovni podaci phone address sediste firme kraljevo head office',
  ],
  [
    'transport-robe#srbija',
    'services.card1.title',
    'tools.guide',
    'domaci transport prevoz robe srbija srbiji domestic serbia',
  ],
  [
    'transport-robe#region',
    'services.card2.title',
    'tools.guide',
    'medjunarodni medunarodni prevoz transport robe spedicija carina granica inostranstvo region international logistics',
  ],
  [
    'transport-robe#priprema',
    'services.guide',
    'prep.title',
    'spedicija dokumentacija dokumenta sta je potrebno slanje priprema utovar lista provera checklist',
  ],
  [
    'transport-robe#pitanja',
    'guide.faq',
    'tools.guide',
    'redovne ture termin datum cena mere FAQ',
  ],
  [
    'gallery',
    'gallery.title',
    'gallery.eyebrow',
    'vozila kamioni slike fotografije galerija prikolice kombi dostavna vozila flota kamiona trucks vans trailers vehicles fleet photos gallery',
  ],
  [
    'zaposlenje',
    'nav.careers',
    'careers.title',
    'posao prijava vozac vozaci radna mesta konkurs karijera zaposlenje c ce driver jobs',
  ],
  [
    'about-us',
    'about.title',
    'nav.about',
    'beli drim 2014 firma family kraljevo',
  ],
  [
    '/',
    'nav.home',
    'home.aboutEyebrow',
    'beli drim belidrim transport prevoz robe 2014 pocetna home',
    'beli drim|belidrim',
  ],
];

let index;
function catalog() {
  return (index ??= pages.map(([href, key, hint, aliases, priority = '']) => {
    const title = searchText(t(key, 'sr') + ' ' + t(key, 'en'));
    const words = searchText(
      [title, t(hint, 'sr'), t(hint, 'en'), aliases].join(' '),
    );
    return { href, key, hint, title, words, priority: priority.split('|') };
  }));
}
function pallets(raw) {
  // Read only a complete integer expression. Never silently round 1.5 pallets.
  if (/[.,+\-]/.test(raw)) return;
  const match = searchText(raw).match(
    /^([1-9]\d{0,4})\s*(?:(?:euro|evro|eur|epal)\s*)?(?:palet[aeu]?|pallets?)$/,
  );
  if (!match) return;
  const units = Number(match[1]);
  const load = shipment([{ ...defaultUnit, units }]);
  return {
    href: 'kalkulator-tereta?' + shipmentQuery(load) + '#cargo',
    title: units + ' × 120 × 80 cm · ' + number(load.totals.ldm, 1) + ' LDM',
    hint: t('find.pallet'),
  };
}

export function searchSite(raw) {
  const query = searchText(raw);
  const preset = pallets(raw);
  if (preset) return [preset];
  const terms = query.split(' ').filter(Boolean);
  return catalog()
    .map(row => {
      let score = 0;
      for (const term of terms) {
        if (!row.words.includes(term)) return null;
        score += row.title.includes(term) ? 4 : 1;
      }
      if (query && row.title.startsWith(query)) score += 5;
      if (query && row.priority.includes(query)) score += 20;
      return { href: row.href, title: t(row.key), hint: t(row.hint), score };
    })
    .filter(Boolean)
    .sort((a, b) => b.score - a.score)
    .slice(0, query ? 7 : 5);
}

export function initFinder() {
  const button = document.querySelector('.navbar__find');
  const dialog = document.querySelector('#finder');
  if (!button || !dialog?.showModal) return;
  const field = dialog.querySelector('input');
  const list = dialog.querySelector('.finder__list');
  const status = dialog.querySelector('.finder__status');
  function render() {
    const query = field.value.trim();
    const results = searchSite(query);
    field.dataset.found = String(results.length);
    status.textContent = !query
      ? t('find.popular')
      : results.length
        ? t('find.results') + ' · ' + results.length
        : t('find.empty');
    if (!results.length)
      results.push({ title: t('contact.quote'), href: 'kontakt#ponuda' });
    list.replaceChildren(
      ...results.map(({ href, title, hint }) => {
        const link = document.createElement('a');
        link.href = href;
        const name = document.createElement('strong');
        name.textContent = title;
        link.append(name);
        if (hint) {
          const note = document.createElement('span');
          note.textContent = hint;
          link.append(note);
        }
        return link;
      }),
    );
    list.scrollTop = 0;
  }
  function open() {
    closeMenu({ restoreFocus: false });
    field.value = '';
    render();
    // Safari can leave focus inside a closed dialog after a pointer click.
    // Give native focus restoration an explicit return target.
    button.focus({ preventScroll: true });
    dialog.showModal();
    field.focus({ preventScroll: true });
  }
  function close() {
    if (!dialog.open) return;
    dialog.close();
    if (dialog.contains(document.activeElement))
      button.focus({ preventScroll: true });
  }
  button.disabled = false;
  button.addEventListener('click', open);
  field.addEventListener('input', render);
  dialog.querySelector('.finder__close').addEventListener('click', close);
  dialog.addEventListener('click', e => {
    if (e.target.closest('a')) close();
    if (e.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (
      e.clientX < rect.left ||
      e.clientX > rect.right ||
      e.clientY < rect.top ||
      e.clientY > rect.bottom
    )
      close();
  });
  dialog.addEventListener('close', () => {
    if (!dialog.open) {
      field.value = '';
      list.replaceChildren();
    }
  });
  window.addEventListener('popstate', close);
  window.addEventListener('pagehide', close);
  dialog.addEventListener('keydown', e => {
    if (e.isComposing || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey)
      return;
    if (e.key === 'Escape') {
      e.preventDefault();
      close();
      return;
    }
    if (e.target === field && e.key === 'Enter') {
      e.preventDefault();
      if (field.dataset.found !== '0') list.firstElementChild?.click();
    } else if (
      (e.target === field || list.contains(e.target)) &&
      ['ArrowDown', 'ArrowUp'].includes(e.key)
    ) {
      e.preventDefault();
      const items = [field, ...list.children];
      const next = items.indexOf(e.target) + (e.key === 'ArrowDown' ? 1 : -1);
      items[(next + items.length) % items.length].focus();
    }
  });
  document.addEventListener('keydown', e => {
    if (
      (e.key !== '/' && e.code !== 'Slash') ||
      e.defaultPrevented ||
      e.isComposing ||
      !(e.metaKey || e.ctrlKey) ||
      e.altKey ||
      e.shiftKey ||
      dialog.open
    )
      return;
    if (
      e.target.isContentEditable ||
      e.target.closest?.('input,textarea,select,dialog[open]')
    )
      return;
    e.preventDefault();
    open();
  });
}
