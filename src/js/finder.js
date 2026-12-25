import { getLang, t } from './i18n.js';
import { searchText } from './serbian.js';
import { number } from './tool-ui.js';
import { defaultUnit, shipment, shipmentQuery } from './shipment.js';
import { closeMenu } from './layout.js';
import { pinPage } from './page-lock.js';
import { site } from './site.config.js';

const quoteHref = 'kontakt#ponuda';
const shortcuts = [
  ['kalkulator-tereta#cargo', 'tools.cargo'],
  ['gallery', 'nav.gallery'],
  ['transport-robe#relacije', 'areas.title'],
  ['konvertor-valuta#fx', 'tools.currency'],
];

function contactActions() {
  return [
    { href: quoteHref, title: t('contact.quote') },
    {
      href: `tel:${site.phoneHref}`,
      title: t('plan.call'),
      hint: site.phoneDisplay,
    },
  ];
}

// Curated anchors let a dispatcher go straight to a tool or section.
// Results use normal links, so one router owns navigation and history.
const pages = [
  [
    'kalkulator-tereta#cargo',
    'tools.cargo',
    'tools.cargoHint',
    'palete paleta evro euro epal ldm kg m3 kubik kubikaza dimenzije tezina roba transport pallet space volume pale pales palets europale europales calculadora carga volumen',
    'paleta|palete|epal|pallet|pallets|pales|palets|ldm',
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
    quoteHref,
    'contact.quote',
    'tools.guideHint',
    'ponuda cenu prevoza posalji upit obrazac koliko kosta cena cene cenovnik tarifa transporta kontakt relacija quote price prices presupuesto solicitar pedir precio',
    'cena prevoza|cene prevoza|cena transporta|cene transporta|cena|cene|ponuda|upit',
  ],
  [
    'transport-robe',
    'guide.title',
    'nav.transport',
    'prevoz robe kamionski drumski transport srbija region logistika freight serbia utovar istovar preuzimanje dostava isporuka pickup delivery',
    'prevoz robe|transport robe|transport|prevoz|isporuka|dostava|delivery',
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
    'broj telefona telefon adresa mejl mail email e posta kontakti radno vreme pib mb lokacija mapa presupuesto contacto como llegar kako do vas poslovni podaci phone number address sediste firme kraljevo head office',
    'broj telefona|telefon|phone number',
  ],
  [
    'redovne-ture',
    'business.title',
    'business.hint',
    'redovne redovan ture nedeljno zakazivanje dogovor ugovorni prevoz transport robe firme saradnja dugorocna stalni stalne redovni povratna tura utovari business freight regular recurring weekly pickup scheduled contract',
    'redovne ture|redovan prevoz|ugovorni prevoz|za firme|prevoz za firme|regular freight',
  ],
  [
    'redovne-ture#plan',
    'business.plan',
    'business.short',
    'kalendar utovara raspored termin planiranje rezervacija izaberi datum calendar dates schedule',
    'plan utovara|utovar|kalendar|raspored',
  ],
  [
    'prevoz-paleta',
    'pallets.title',
    'pallets.example',
    'prevoz paleta palete paletne paletirana paletirane robe transport pallets pallet transport shipping',
    'prevoz paleta|prevoz paletirane robe|transport paleta|pallet transport',
  ],
  [
    'prevoz-paleta#ceo-kamion',
    'pallets.full',
    'pallets.short',
    'ceo kamion kamionski prevoz sleper pun utovar kompletan tovar ftl full truckload',
    'ceo kamion|ftl|full truckload',
  ],
  [
    'prevoz-robe-iz-albanije',
    'al.title',
    'areas.al',
    'prevoz robe iz albanije albanija srbija za srbiju ka srbiji preuzimanje utovar povratni teret albania shqiperia shqiperise freight road from to serbia transport mallrash nga shqiperia ne serbi transport albanie albanien aus trasporto merci dall albania da spedizione ritiro transporte mercancias desde de albania envio recogida',
    'iz albanije|prevoz iz albanije|albanija|shqiperia|freight from albania',
  ],
  [
    'transport-robe#relacije',
    'areas.title',
    'areas.list',
    [
      'balkan balkanu balkana ballkan balkans balkanot regiona regionu regije svih zemalja',
      'relacije relacija gde vozimo vozite pravci rute drugim lokacijama ostale destinacije',
      'prevoz prijevoz robe blaga stoka za po u na iz sa s do od transport preuzimanje utovar povratni teret',
      'srbije srbiju srbiji crnu goru crne gore crnoj gori bih bosnu bosne bosni hercegovinu hercegovine hercegovini',
      'kosova kosovu albanije albaniju albaniji severnu severne severnoj sjeverne makedoniju makedonije makedoniji bugarsku bugarske bugarskoj bolgarije',
      'service areas routes pickup collection return load freight from to other locations by arrangement',
      'serbia bosnia and herzegovina albania montenegro bulgaria north macedonia kosovo',
      'mallrash nga serbia serbise kosova mali i zi bullgaria transporte aus depuis du de la',
      'trasporto merci nei balcani dal dalla da transporte mercancias en los balcanes desde',
    ].join(' '),
    'relacije|relacija|gde vozimo|gde vozite|routes|srbija|serbia',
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
    'medjunarodni prevoz|medunarodni prevoz|international freight',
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
    'posao prijava vozac vozaci radna mesta konkurs karijera zaposlenje c i ce kategorija driver jobs',
    'ce|c i ce',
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

let index, indexedLanguage;
function catalog() {
  if (indexedLanguage === getLang()) return index;
  indexedLanguage = getLang();
  return (index = pages.map(([href, key, hint, aliases, priority = '']) => {
    const title = searchText(t(key));
    const extra =
      key === 'areas.title' ? [t('areas.balkans'), t('areas.pickup')] : [];
    const words = searchText([title, t(hint), aliases, ...extra].join(' '));
    return {
      href,
      key,
      hint,
      title,
      titleWords: title.split(' '),
      words: words.split(' '),
      priority: priority.split('|'),
    };
  }));
}
function pallets(raw) {
  // Read only a complete integer expression. Never silently round 1.5 pallets.
  if (/[.,+\-]/.test(raw)) return;
  const match = searchText(raw).match(
    /^([1-9]\d{0,4})\s*(?:(?:euro|evro|eur|epal)\s*)?(?:pales?|palet[aeius]?|pallets?|paletten?|palettes?)$/,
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
  if (!raw.trim())
    return [
      ...contactActions(),
      ...shortcuts.map(([href, key]) => ({ href, title: t(key) })),
    ];
  const query = searchText(raw);
  if (!query) return [];
  const preset = pallets(raw);
  if (preset) return [preset];
  const terms = query.split(' ');
  return catalog()
    .map(row => {
      // Generic freight terms also occur in the country guide's title.
      if (row.key === 'al.title' && !/\b(?:alban|shqiper)/.test(query))
        return null;
      let score = 0;
      for (const term of terms) {
        if (row.titleWords.includes(term)) score += 4;
        else if (row.words.includes(term)) score += 2;
        else if (
          term.length > 1 &&
          row.words.some(word => word.startsWith(term))
        )
          score++;
        else return null;
      }
      if (row.title.startsWith(query)) score += 5;
      if (row.priority.includes(query)) score += 20;
      return { href: row.href, title: t(row.key), hint: t(row.hint), score };
    })
    .filter(Boolean)
    .sort((a, b) => b.score - a.score)
    .slice(0, 7);
}

let closeDialog;
export function closeFinder() {
  closeDialog?.();
}

export function initFinder() {
  const button = document.querySelector('.navbar__find');
  const dialog = document.querySelector('#finder');
  if (!button || !dialog?.showModal) return;
  const field = dialog.querySelector('input');
  const list = dialog.querySelector('.finder__list');
  const status = dialog.querySelector('.finder__status');
  const viewport = window.visualViewport;
  let restoreScroll;
  let matchedQuery;

  function render() {
    const query = field.value.trim();
    const results = searchSite(query);
    matchedQuery = results.length ? query : '';
    status.textContent = !query
      ? t('find.popular')
      : results.length
        ? t('find.results') + ' · ' + results.length
        : t('find.empty');
    const links = results.length ? results : contactActions();
    list.replaceChildren(
      ...links.map(({ href, title, hint }) => {
        const link = document.createElement('a');
        link.href = href === '/' ? './' : href;
        if (href === quoteHref && !matchedQuery)
          link.className = 'finder__quote';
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

  function fitViewport() {
    // Let pinch zoom use the browser's normal pan and zoom behavior.
    const unzoomed = viewport && Math.abs(viewport.scale - 1) < 0.01;
    dialog.classList.toggle(
      'finder--short',
      Boolean(unzoomed && viewport.height < 300),
    );
    if (unzoomed) {
      dialog.style.setProperty('--finder-height', `${viewport.height}px`);
      dialog.style.setProperty('--finder-top', `${viewport.offsetTop}px`);
    } else {
      dialog.style.removeProperty('--finder-height');
      dialog.style.removeProperty('--finder-top');
    }
  }

  function unlock() {
    if (!restoreScroll) return;
    viewport?.removeEventListener('resize', fitViewport);
    viewport?.removeEventListener('scroll', fitViewport);
    dialog.classList.remove('finder--short');
    dialog.style.removeProperty('--finder-height');
    dialog.style.removeProperty('--finder-top');
    restoreScroll();
    restoreScroll = null;
  }

  function open() {
    if (dialog.open) return;
    // Capture the position before closing the menu. Releasing root overflow
    // can temporarily report scrollY = 0 in Firefox.
    restoreScroll = pinPage();
    closeMenu({ restoreFocus: false });
    field.value = '';
    render();
    // Safari can leave focus inside a closed dialog after a pointer click.
    // Give native focus restoration an explicit return target.
    button.focus({ preventScroll: true });
    fitViewport();
    try {
      dialog.showModal();
    } finally {
      if (!dialog.open) unlock();
    }
    viewport?.addEventListener('resize', fitViewport);
    viewport?.addEventListener('scroll', fitViewport);
    field.focus({ preventScroll: true });
  }
  function close() {
    if (dialog.open) dialog.close();
    unlock();
    if (dialog.contains(document.activeElement))
      button.focus({ preventScroll: true });
  }
  closeDialog = close;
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
  dialog.addEventListener('cancel', e => {
    e.preventDefault();
    close();
  });
  // Native close events are queued. Clean up during the close where supported.
  dialog.addEventListener('beforetoggle', e => {
    if (e.newState === 'closed') unlock();
  });
  dialog.addEventListener('close', () => {
    if (!dialog.open) {
      close();
      field.value = '';
      list.replaceChildren();
    }
  });
  window.addEventListener('popstate', close, true);
  window.addEventListener('pagehide', close, true);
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
      const first = list.firstElementChild;
      if (
        first &&
        matchedQuery &&
        matchedQuery === field.value.trim() &&
        first.protocol !== 'tel:'
      )
        first.click();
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
