// Renders the shared navbar + footer into the #site-header / #site-footer
// placeholders present on every page, so they live in one place only.
import { site } from './site.config.js';

// Clean, extension-less URLs (GitHub Pages serves about-us.html at /about-us).
// `href` is what we link to; `match` is the page slug used to flag the active
// link (compared against the normalised current path). Home links to `/`.
const NAV_ITEMS = [
  { href: '/', match: 'index', key: 'nav.home' },
  { href: 'transport-robe', key: 'nav.transport' },
  { href: 'redovne-ture', key: 'nav.business' },
  { href: 'about-us', key: 'nav.about' },
  { href: 'gallery', key: 'nav.gallery' },
  { href: 'kalkulator-tereta', key: 'nav.tools' },
  { href: 'zaposlenje', key: 'nav.careers' },
];

function matches(item, slug) {
  return (
    (item.match || item.href) === slug ||
    (item.key === 'nav.transport' && slug === 'prevoz-paleta') ||
    (item.key === 'nav.tools' &&
      ['konvertor-valuta', 'kalkulator-troskova', 'etikete-za-palete'].includes(
        slug,
      ))
  );
}

const LOGO_SRC = 'src/img/logoBD.svg?v=4';

const ICONS = {
  phone:
    '<svg viewBox="0 0 24 24" aria-hidden="true" width="20" height="20"><path fill="currentColor" d="M6.6 10.8a15.5 15.5 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25c1.1.37 2.3.57 3.6.57a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.2.2 2.4.57 3.5a1 1 0 0 1-.25 1l-2.22 2.3Z"/></svg>',
  mail: '<svg viewBox="0 0 24 24" aria-hidden="true" width="20" height="20"><path fill="currentColor" d="M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Zm8 7L4.5 6.3 4 6v.7l8 5 8-5V6l-.5-.3L12 11Z"/></svg>',
  pin: '<svg viewBox="0 0 24 24" aria-hidden="true" width="20" height="20"><path fill="currentColor" d="M12 2a7 7 0 0 1 7 7c0 5-7 13-7 13S5 14 5 9a7 7 0 0 1 7-7Zm0 4.5A2.5 2.5 0 1 0 12 11a2.5 2.5 0 0 0 0-4.5Z"/></svg>',
  facebook:
    '<svg viewBox="0 0 24 24" aria-hidden="true" width="22" height="22"><path fill="currentColor" d="M22 12a10 10 0 1 0-11.6 9.9v-7H7.9V12h2.5V9.8c0-2.5 1.5-3.9 3.8-3.9 1.1 0 2.2.2 2.2.2v2.5h-1.2c-1.2 0-1.6.75-1.6 1.5V12h2.7l-.43 2.9h-2.3v7A10 10 0 0 0 22 12Z"/></svg>',
  instagram:
    '<svg viewBox="0 0 24 24" aria-hidden="true" width="22" height="22"><path fill="currentColor" d="M12 2.2c3.2 0 3.6 0 4.8.07 1.2.05 1.8.25 2.2.42.6.2 1 .5 1.4 1 .5.4.8.8 1 1.4.2.4.4 1 .4 2.2.1 1.2.1 1.6.1 4.7s0 3.6-.1 4.8c0 1.2-.2 1.8-.4 2.2-.2.6-.5 1-1 1.4-.4.5-.8.8-1.4 1-.4.2-1 .4-2.2.4-1.2.1-1.6.1-4.8.1s-3.6 0-4.8-.1c-1.2 0-1.8-.2-2.2-.4-.6-.2-1-.5-1.4-1-.5-.4-.8-.8-1-1.4-.2-.4-.4-1-.4-2.2C2.2 15.6 2.2 15.2 2.2 12s0-3.6.1-4.8c0-1.2.2-1.8.4-2.2.2-.6.5-1 1-1.4.4-.5.8-.8 1.4-1 .4-.2 1-.4 2.2-.4C8.4 2.2 8.8 2.2 12 2.2Zm0 1.8c-3.1 0-3.5 0-4.7.07-1.1.05-1.7.24-2.1.4-.5.2-.9.44-1.3.84-.4.4-.64.8-.84 1.3-.16.4-.35 1-.4 2.1C2.6 9.5 2.6 9.9 2.6 13s0 3.5.07 4.7c.05 1.1.24 1.7.4 2.1.2.5.44.9.84 1.3.4.4.8.64 1.3.84.4.16 1 .35 2.1.4 1.2.07 1.6.07 4.7.07s3.5 0 4.7-.07c1.1-.05 1.7-.24 2.1-.4.5-.2.9-.44 1.3-.84.4-.4.64-.8.84-1.3.16-.4.35-1 .4-2.1.07-1.2.07-1.6.07-4.7s0-3.5-.07-4.7c-.05-1.1-.24-1.7-.4-2.1a3.5 3.5 0 0 0-.84-1.3 3.5 3.5 0 0 0-1.3-.84c-.4-.16-1-.35-2.1-.4C15.5 4 15.1 4 12 4Zm0 3.1a4.9 4.9 0 1 1 0 9.8 4.9 4.9 0 0 1 0-9.8Zm0 8.1a3.2 3.2 0 1 0 0-6.4 3.2 3.2 0 0 0 0 6.4Zm6.2-8.3a1.15 1.15 0 1 1-2.3 0 1.15 1.15 0 0 1 2.3 0Z"/></svg>',
};

// Normalise a path to a page slug: strip any .html so /about-us and
// /about-us.html both match, and treat the root '/' as 'index'.
export function slugFromPath(pathname) {
  const file = pathname
    .split('/')
    .pop()
    .replace(/\.html$/, '');
  return file && file.length ? file : 'index';
}

function currentFile() {
  return slugFromPath(location.pathname);
}

// Flag the navbar link for `active` (a page slug) and clear the others. Used
// after a soft navigation, when the navbar stays in the DOM but the page
// underneath it changed.
export function setActiveNav(active) {
  document.querySelectorAll('.navbar__link, .navbar__cta').forEach(link => {
    const item = NAV_ITEMS.find(i => i.href === link.getAttribute('href'));
    const isActive = item ? matches(item, active) : active === 'kontakt';
    link.classList.toggle('is-active', isActive);
    if (isActive) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
}

// Pure builder for the navbar markup given the active page slug. Shared by the
// browser (renderHeader) AND the prerender build, so the static HTML and the
// runtime fallback never drift. data-i18n leaves are left empty here: the build
// fills the Serbian text into the static document, i18n.js fills them at runtime
// (identical for SR, translated for EN).
export function headerMarkup(active) {
  const links = NAV_ITEMS.map(
    item =>
      `<li class="navbar__item">
        <a href="${item.href}" class="navbar__link${
          matches(item, active) ? ' is-active' : ''
        }" data-i18n="${item.key}"${
          matches(item, active) ? ' aria-current="page"' : ''
        }></a>
      </li>`,
  ).join('');

  return `
  <a href="#main" class="skip-link" data-i18n="a11y.skip">Pređi na sadržaj</a>
  <nav class="navbar" aria-label="Beli Drim">
    <div class="navbar__container">
      <a href="/" class="navbar__logo" aria-label="Бели Дрим" lang="sr-Cyrl">
        <img src="${LOGO_SRC}" alt="Бели Дрим" width="895" height="468" />
      </a>

      <div class="lang-switch" role="group" data-i18n-aria="lang.toggleLabel" aria-label="Izaberite pismo ili jezik">
        <button type="button" lang="sr-Latn" data-lang-option="sr" aria-label="Latinica" aria-pressed="true">LAT</button>
        <button type="button" lang="sr-Cyrl" data-lang-option="sr-Cyrl" aria-label="Ћирилица" aria-pressed="false">ЋИР</button>
        <button type="button" lang="en" data-lang-option="en" aria-label="English" aria-pressed="false">EN</button>
      </div>
      <button class="navbar__find" type="button" aria-controls="finder" aria-haspopup="dialog" data-i18n-aria="find.label" aria-label="Pretraži sajt" data-i18n-title="find.label" title="Pretraži sajt" disabled>
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="10.5" cy="10.5" r="7"/><path d="m16 16 5 5"/></svg>
      </button>
      <button data-i18n-aria="nav.menu" class="navbar__toggle" id="mobile-menu" aria-label="Meni" aria-expanded="false" aria-controls="primary-menu">
        <span class="bar"></span><span class="bar"></span><span class="bar"></span>
      </button>

      <div class="navbar__menu" id="primary-menu" tabindex="-1">
        <ul class="navbar__nav">${links}</ul>
        <div class="navbar__actions">
          <a href="kontakt" class="btn btn--accent navbar__cta${active === 'kontakt' ? ' is-active' : ''}"${active === 'kontakt' ? ' aria-current="page"' : ''}>
            <span data-i18n="nav.contact"></span>
            <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M5 19 19 5M6 5h13v13"/></svg>
          </a>
        </div>
      </div>
    </div>
  </nav>
  <dialog class="finder" id="finder" aria-labelledby="finder-title">
    <div class="finder__head">
      <label id="finder-title" for="find-input" data-i18n="find.label"></label>
      <button type="button" class="finder__close" data-i18n-aria="find.close" aria-label="Zatvori pretragu">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg>
      </button>
    </div>
    <div class="finder__input">
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="10.5" cy="10.5" r="7"/><path d="m16 16 5 5"/></svg>
      <input id="find-input" type="search" maxlength="80" enterkeyhint="search" autocomplete="off" spellcheck="false" data-i18n-placeholder="find.example" placeholder="Pretraži sajt" />
    </div>
    <p class="finder__status" role="status" aria-atomic="true"></p>
    <div class="finder__list"></div>
  </dialog>`;
}

function renderHeader() {
  return headerMarkup(currentFile());
}

// Author credit shown in the footer corner. Renders a link only when a URL is
// set in site.config (credit.url), so we never publish a broken/placeholder
// link; until then the name shows as styled plain text.
function renderCredit() {
  const credit = site.credit || {};
  const name = credit.name || 'labranka';
  return credit.url
    ? `<a href="${credit.url}" class="footer__credit-link" target="_blank" rel="noopener">${name}</a>`
    : `<span class="footer__credit-link">${name}</span>`;
}

// Pure builder for the footer markup, shared by the browser (renderFooter) AND
// the prerender build — same reasoning as headerMarkup(). Pre-rendering it puts
// the full legal name (Beli Drim 2014 DOO), NAP and company IDs into the static
// HTML, so crawlers that don't run JS still see them. `year` is passed in so the
// function stays pure (no Date) and reusable from the Node build.
export function footerMarkup(year) {
  const quickLinks = [
    ...NAV_ITEMS,
    { href: 'transport-robe#relacije', key: 'areas.title' },
    { href: 'prevoz-paleta', key: 'pallets.short' },
    { href: 'kalkulator-troskova', key: 'tools.trip' },
    { href: 'konvertor-valuta', key: 'tools.currency' },
    { href: 'etikete-za-palete', key: 'labels.title' },
    { href: 'kontakt', key: 'nav.contact' },
  ]
    .map(item => `<li><a href="${item.href}" data-i18n="${item.key}"></a></li>`)
    .join('');

  const socials = [];
  if (site.social.facebook)
    socials.push(
      `<a href="${site.social.facebook}" class="footer__social" aria-label="Facebook" target="_blank" rel="noopener">${ICONS.facebook}</a>`,
    );
  if (site.social.instagram)
    socials.push(
      `<a href="${site.social.instagram}" class="footer__social" aria-label="Instagram" target="_blank" rel="noopener">${ICONS.instagram}</a>`,
    );
  const socialBlock = socials.length
    ? `<div class="footer__col">
        <h3 class="footer__heading" data-i18n="footer.followTitle"></h3>
        <div class="footer__socials">${socials.join('')}</div>
      </div>`
    : '';

  return `
  <div class="footer">
    <div class="footer__container">
      <div class="footer__col footer__brand">
        <a href="/" class="footer__logo-link" aria-label="Бели Дрим" lang="sr-Cyrl">
          <img src="${LOGO_SRC}" alt="Бели Дрим" class="footer__logo" width="895" height="468" />
        </a>
        <p class="footer__tagline" data-i18n="footer.tagline"></p>
      </div>

      <div class="footer__col">
        <h3 class="footer__heading" data-i18n="footer.quicklinks"></h3>
        <ul class="footer__links">${quickLinks}</ul>
      </div>

      <div class="footer__col">
        <h3 class="footer__heading" data-i18n="footer.contactTitle"></h3>
        <ul class="footer__contact">
          <li>${ICONS.phone}<a href="tel:${site.phoneHref}">${site.phoneDisplay}</a></li>
          <li>${ICONS.mail}<a href="mailto:${site.email}">${site.email}</a></li>
          <li>${ICONS.pin}<span data-i18n="company.address">${site.address}</span></li>
        </ul>
      </div>

      <div class="footer__col">
        <h3 class="footer__heading" data-i18n="footer.legalTitle"></h3>
        <p class="footer__legal">
          <span data-i18n="company.legal">${site.companyLegal}</span><br />
          <span data-i18n="company.tax"></span> ${site.pib}<br />
          <span data-i18n="company.id"></span> ${site.mb}
        </p>
      </div>
${socialBlock}
    </div>

    <div class="footer__bottom">
      <p>© <span data-year>${year}</span> <span data-i18n="company.legal">${site.companyLegal}</span>. <span data-i18n="footer.rights"></span></p>
      <p class="footer__credit">
        <span data-i18n="footer.madeBy"></span> ${renderCredit()}
      </p>
    </div>
  </div>`;
}

function renderFooter() {
  return footerMarkup(new Date().getFullYear());
}

// The mobile menu, driven from here and (for navigation) from navigation.js.
// On a soft navigation the open menu doubles as the transition: the page is
// swapped underneath it and it then fades away to reveal the new page, so
// navigation.js decides when it closes (see claimMenuClose below).
let menuControls = null; // { isOpen, close } once initMobileMenu has run
let navigationClosesMenu = false;

export function isMenuOpen() {
  return !!menuControls && menuControls.isOpen();
}

// Close the mobile menu. `restoreFocus: false` leaves focus alone (a soft
// navigation moves it to the new page content instead of back to the toggle).
export function closeMenu({ restoreFocus = true } = {}) {
  if (menuControls) menuControls.close(restoreFocus);
}

// Let the page scroll again while the menu is still covering the screen, so
// the next page can be positioned underneath it before it is revealed.
export function unlockMenuScroll() {
  document.documentElement.classList.remove('menu-lock');
}

// Called by navigation.js once soft navigation is live: from then on it closes
// the menu itself, timed with the page swap. Without it (very old browser, or
// a stale cached navigation.js) links close the menu right away, as before.
export function claimMenuClose() {
  navigationClosesMenu = true;
}

function initMobileMenu() {
  const navbar = document.querySelector('.navbar');
  const toggle = document.querySelector('#mobile-menu');
  const menu = document.querySelector('#primary-menu');
  if (!navbar || !toggle || !menu) return;

  const setOpen = (open, restoreFocus = true) => {
    if (open === menu.classList.contains('is-open')) return;
    menu.classList.toggle('is-open', open);
    toggle.classList.toggle('is-active', open);
    navbar.classList.toggle('is-menu-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    document.documentElement.classList.toggle('menu-lock', open);

    if (open) {
      window.scrollTo({ top: window.scrollY, behavior: 'instant' });
      menu.scrollTop = 0;
      // Focus the menu panel itself (not the first link) so opening on touch
      // doesn't draw a focus ring around the first item; keyboard users still
      // Tab into the links from here.
      menu.focus({ preventScroll: true });
    } else if (restoreFocus) {
      toggle.focus({ preventScroll: true });
    }
  };

  menuControls = {
    isOpen: () => menu.classList.contains('is-open'),
    close: restoreFocus => setOpen(false, restoreFocus),
  };

  toggle.addEventListener('click', () =>
    setOpen(!menu.classList.contains('is-open')),
  );

  // The logo, language switcher, search and close button remain visible.
  navbar.addEventListener('keydown', e => {
    if (!menu.classList.contains('is-open')) return;
    if (e.key === 'Escape') {
      setOpen(false);
      return;
    }
    if (e.key !== 'Tab') return;
    // Mobile WebKit can skip links and buttons entirely when leaving the
    // panel with Tab. Include the visible controls above it in both directions.
    const items = [...navbar.querySelectorAll('a[href], button:enabled')];
    const current = items.indexOf(document.activeElement);
    const step = e.shiftKey ? -1 : 1;
    const next =
      current === -1
        ? e.shiftKey
          ? toggle
          : menu.querySelector('a[href]')
        : items[(current + step + items.length) % items.length];
    e.preventDefault();
    next?.focus();
  });

  // Close the menu after navigating (unless navigation.js times that itself)
  // or resizing to desktop.
  menu.querySelectorAll('a[href]').forEach(l =>
    l.addEventListener('click', () => {
      if (!navigationClosesMenu) setOpen(false);
    }),
  );
  window.addEventListener('resize', () => {
    if (window.innerWidth >= 1100) setOpen(false);
  });
  window.addEventListener('pagehide', () => setOpen(false, false));
}

// Make the transparent navbar turn solid once the user scrolls past the top.
let navScrollUpdate = null;
function initNavScroll() {
  const navbar = document.querySelector('.navbar');
  if (!navbar) return;
  navScrollUpdate = () => {
    if (!document.documentElement.classList.contains('finder-lock'))
      navbar.classList.toggle('is-scrolled', window.scrollY > 30);
  };
  navScrollUpdate();
  window.addEventListener('scroll', navScrollUpdate, { passive: true });
}

// Re-evaluate the solid/transparent state right now (a soft navigation jumps
// the scroll position without waiting for the next scroll event).
export function syncNavScroll() {
  if (navScrollUpdate) navScrollUpdate();
}

// Injects header + footer and wires the mobile menu. Translation is applied
// afterwards by initI18n() in main.js (covers injected + static content).
export function renderLayout() {
  const header = document.querySelector('#site-header');
  const footer = document.querySelector('#site-footer');
  // The navbar is pre-rendered into the static <header> by the build, so it
  // paints with the first frame instead of waiting for JS. Only inject it as a
  // fallback when the placeholder is empty (e.g. running in dev before the
  // prerender step). Behavior (mobile menu, scroll state) is wired below either
  // way. Both stay in the DOM across soft navigations.
  if (header && !header.children.length) header.innerHTML = renderHeader();
  if (footer && !footer.children.length) footer.innerHTML = renderFooter();
  const year = footer?.querySelector('[data-year]');
  if (year) year.textContent = new Date().getFullYear();
  initMobileMenu();
  initNavScroll();
}
