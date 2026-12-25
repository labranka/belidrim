import { jsonLd } from './structured-data.js';
import { translations } from './translations.js';
import {
  initialLanguage,
  languages,
  languageCodes,
  prefix,
  pathLanguage,
} from './languages.js';
export {
  initialLanguage,
  deviceLanguage,
  languageForCountry,
} from './languages.js';

// Only one dictionary is requested on arrival. Static HTML is still usable
// when scripts or storage are disabled.
let active;
export const getLang = () =>
  typeof window === 'undefined' ? 'sr' : (active ??= initialLanguage(window));
export function t(key, lang = getLang()) {
  return translations[lang]?.[key] ?? translations.sr?.[key] ?? key;
}

async function ensureLanguage(lang) {
  if (!translations[lang]) {
    const file = document.documentElement.dataset.version;
    const url = '/src/lang/' + lang + '.js?v=' + file;
    translations[lang] = (await import(url)).default;
  }
}

export async function prepareLanguage() {
  const lang = initialLanguage(window);
  try {
    await ensureLanguage(lang);
    active = lang;
  } catch {
    // When offline the downloaded copy may use another language.
    const canonical = document.querySelector('link[rel="canonical"]');
    const fallback =
      (canonical && pathLanguage(new URL(canonical.href).pathname)) || 'sr';
    if (fallback === lang) return false;
    try {
      await ensureLanguage(fallback);
    } catch {
      return false;
    }
    active = fallback;
  }
  syncLanguagePath();
  return true;
}

// The initial HTML and subsequent route changes use the same DOM operations.
// Do not translate input values or move focus when the language changes.
export function localizePage(lang, dictionary, root = document) {
  const attributes = {
    'data-i18n': 'textContent',
    'data-i18n-placeholder': 'placeholder',
    'data-i18n-aria': 'aria-label',
    'data-i18n-title': 'title',
    'data-i18n-alt': 'alt',
    'data-i18n-role': 'aria-roledescription',
  };
  document.documentElement.lang = lang === 'sr' ? 'sr-Latn' : lang;
  for (const [data, attr] of Object.entries(attributes)) {
    root.querySelectorAll('[' + data + ']').forEach(el => {
      const value = dictionary[el.getAttribute(data)];
      if (value == null) return;
      if (attr === 'textContent') {
        if (el.textContent !== value) el.textContent = value;
      } else el.setAttribute(attr, value);
    });
  }

  const selected = document.querySelector(
    '.lang-options a[lang="' + document.documentElement.lang + '"]',
  );
  if (selected) {
    const previous = document.getElementById('lang-current');
    if (previous !== selected) {
      previous?.removeAttribute('aria-current');
      previous?.removeAttribute('id');
      selected.id = 'lang-current';
      selected.setAttribute('aria-current', 'true');
    }
    document.querySelector('[data-lang-code]').textContent =
      selected.dataset.code;
  }
}

// Use a single history entry for a change of language. Relative links still
// resolve within this language, including after a Back or Forward operation.
export function localPath(path, lang = getLang()) {
  const prior = pathLanguage(path);
  return prefix(lang) + path.slice(prior ? prefix(prior).length : 0);
}

function syncLanguagePath() {
  const base = document.querySelector('base');
  if (base) {
    base.href = prefix(active) + '/';
    return;
  }
  const path = localPath(location.pathname);
  if (path !== location.pathname)
    history.replaceState(
      history.state,
      '',
      path + location.search + location.hash,
    );
}

function syncMetadata(lang, explicitSelection) {
  const path = localPath(location.pathname, 'sr')
    .replace(/\/index\.html$/, '/')
    .replace(/\.html$/, '');
  const slug = path.slice(1) || 'index';
  const meta = translations[lang].seo?.[slug];
  if (!meta) return;
  const [title, description, name, share] = meta;
  document.title = title;
  // A device preference can translate the first view of an unprefixed URL.
  // Keep the requested document's canonical, sharing tags and JSON-LD intact.
  // Navigation copies the next document's head in syncHead().
  if (!explicitSelection) return;
  const canonical = document.querySelector('link[rel="canonical"]');
  if (!canonical) return;
  const url = new URL(prefix(lang) + path, canonical.href).href;
  const ld = document.getElementById('ld-localbusiness');
  if (ld && canonical.href !== url) {
    const crumb = name ? { name, path } : null;
    ld.textContent = jsonLd(
      { title, desc: description, crumb },
      lang,
      translations[lang],
    );
  }
  canonical.href = url;
  document.querySelector('meta[name=description]').content = description;
  for (const [field, value] of Object.entries({
    title: share,
    description,
    url,
    locale: languages[lang][3],
    'image:alt': t('gallery.alt8', lang),
  })) {
    for (const tag of document.querySelectorAll(
      `meta[property="og:${field}"], meta[name="twitter:${field}"]`,
    ))
      tag.content = value;
  }
}

export function applyTranslations(
  lang = active,
  root = document,
  { explicitSelection = false } = {},
) {
  localizePage(lang, translations[lang], root);
  syncMetadata(lang, explicitSelection);
  syncLanguageLinks();
  document.querySelector('#main')?.dispatchEvent(new Event('languagechange'));
}

let change = 0;
export async function setLang(lang) {
  if (!languageCodes.includes(lang)) return;
  const request = ++change;
  try {
    await ensureLanguage(lang);
  } catch {
    if (request === change) {
      document.querySelector('.network-note')?.remove();
      const note = document.createElement('p');
      note.setAttribute('role', 'status');
      note.className = 'network-note';
      note.textContent = t('lang.retry');
      document.body.append(note);
      setTimeout(() => note.remove(), 5000);
    }
    return;
  }
  if (request !== change) return;
  try {
    localStorage.setItem('belidrim_lang', lang);
  } catch {
    /* Optional. */
  }
  active = lang;
  syncLanguagePath();
  document.dispatchEvent(new Event('site-language'));
  applyTranslations(active, document, { explicitSelection: true });
}

function linkLanguage(link) {
  return link.lang === 'sr-Latn' ? 'sr' : link.lang;
}

// The header survives page swaps. Keep native links valid for new tabs,
// including calculator quantities and the section currently being viewed.
function syncLanguageLinks() {
  if (document.querySelector('base')) return;
  const url = new URL(location.href);
  for (const link of document.querySelectorAll('.lang-options a')) {
    url.pathname = localPath(location.pathname, linkLanguage(link));
    link.href = url.href;
  }
}

export function initLanguageToggle() {
  const menu = document.querySelector('.lang-switch');
  if (!menu) return;
  const trigger = menu.querySelector('summary');
  const list = menu.querySelector('.lang-options');
  const links = [...list.querySelectorAll('a')];

  function close(restore = false) {
    if (!menu.open) return;
    menu.open = false;
    if (restore) trigger.focus({ preventScroll: true });
  }
  function reveal(link) {
    const row = link.getBoundingClientRect();
    const box = list.getBoundingClientRect();
    if (row.top < box.top) list.scrollTop += row.top - box.top;
    else if (row.bottom > box.bottom) list.scrollTop += row.bottom - box.bottom;
  }

  menu.addEventListener('toggle', () => {
    if (!menu.open) return;
    syncLanguageLinks();
    list.scrollTop = 0;
    reveal(
      list.contains(document.activeElement)
        ? document.activeElement
        : menu.querySelector('[aria-current]'),
    );
  });
  list.addEventListener('click', event => {
    const link = event.target.closest('a');
    if (
      !link ||
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.altKey ||
      event.shiftKey
    )
      return;
    event.preventDefault();
    close(true);
    setLang(linkLanguage(link));
  });
  menu.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.isComposing)
      return;
    const index = links.indexOf(event.target);
    if (event.key === ' ' && index !== -1) {
      event.preventDefault();
      event.target.click();
      return;
    }
    let next;
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      const step = event.key === 'ArrowDown' ? 1 : -1;
      next =
        index === -1
          ? menu.querySelector('[aria-current]')
          : links[(index + step + links.length) % links.length];
    } else if (menu.open && event.key === 'Home') next = links[0];
    else if (menu.open && event.key === 'End') next = links.at(-1);
    else if (menu.open && /^\p{L}$/u.test(event.key)) {
      const order = links.slice(index + 1).concat(links.slice(0, index + 1));
      next = order.find(link =>
        link.textContent.toLowerCase().startsWith(event.key.toLowerCase()),
      );
    }
    if (!next) return;
    event.preventDefault();
    menu.open = true;
    next.focus({ preventScroll: true });
    reveal(next);
  });
  // Escape dismisses only the topmost disclosure when the mobile nav is open.
  document.addEventListener(
    'keydown',
    event => {
      if (menu.open && event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        close(true);
      }
    },
    true,
  );
  function outside(event) {
    if (!menu.contains(event.target)) close();
  }
  document.addEventListener('pointerdown', outside);
  document.addEventListener('focusin', outside);
  window.addEventListener('popstate', () => close());
  window.addEventListener('pagehide', () => close());
}
