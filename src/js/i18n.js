import { translations } from './translations.js';

const STORAGE_KEY = 'belidrim_lang';
// Keep the legacy "sr" preference and the crawlable Latin version as default.
const locales = new Map([
  ['sr', 'sr-Latn'],
  ['sr-Cyrl', 'sr-Cyrl'],
  ['en', 'en'],
]);
let active;

export function getLang() {
  if (active) return active;
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (locales.has(stored)) active = stored;
  } catch {
    // The in-memory choice still works with blocked storage.
  }
  return active || 'sr';
}

export function t(key, lang = getLang()) {
  return translations[lang]?.[key] ?? translations.sr[key] ?? key;
}

const attributes = {
  'data-i18n': 'textContent',
  'data-i18n-placeholder': 'placeholder',
  'data-i18n-aria': 'aria-label',
  'data-i18n-title': 'title',
  'data-i18n-alt': 'alt',
  'data-i18n-role': 'aria-roledescription',
};

export function applyTranslations(lang = getLang(), root = document) {
  document.documentElement.lang = locales.get(lang);
  for (const [data, attr] of Object.entries(attributes)) {
    root.querySelectorAll(`[${data}]`).forEach(el => {
      const value = t(el.getAttribute(data), lang);
      if (attr === 'textContent') {
        if (el.textContent !== value) el.textContent = value;
      } else el.setAttribute(attr, value);
    });
  }
  document.querySelectorAll('[data-lang-option]').forEach(btn => {
    const selected = btn.dataset.langOption === lang;
    btn.classList.toggle('is-active', selected);
    btn.setAttribute('aria-pressed', String(selected));
  });
  const main = document.querySelector('#main');
  if (main) {
    main.dataset.defaultTitle ||= document.title;
    document.title =
      lang === 'sr'
        ? main.dataset.defaultTitle
        : main.querySelector('h1').textContent.trim().replace(/\s+/g, ' ') +
          (lang === 'en' ? ' | Beli Drim' : ' | Бели Дрим');
    main.dispatchEvent(new Event('languagechange'));
  }
}

export function setLang(lang) {
  if (!locales.has(lang)) return;
  active = lang;
  try {
    localStorage.setItem(STORAGE_KEY, lang);
  } catch {
    // No persistent storage available.
  }
  applyTranslations(lang);
}

export function initLanguageToggle() {
  document.addEventListener('click', event => {
    const btn = event.target.closest('[data-lang-option]');
    if (btn) setLang(btn.dataset.langOption);
  });
}
