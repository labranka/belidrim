import { translations } from './translations.js';

// These functions are also used by the build for the first paint. Keep them
// independent of module state. Only an explicit visitor choice is persistent.
export function languageForCountry(code) {
  if (typeof code !== 'string' || !/^[a-z]{2}$/i.test(code)) return null;
  const country = code.toUpperCase();
  if (['XX', 'ZZ'].includes(country)) return null;
  if (country === 'RS') return 'sr-Cyrl';
  if (['BA', 'ME', 'HR', 'SI', 'MK'].includes(country)) return 'sr';
  return 'en';
}

export function deviceLanguage(zone, tag) {
  const regions = {
    'Europe/Belgrade': 'RS',
    'Europe/Sarajevo': 'BA',
    'Europe/Podgorica': 'ME',
    'Europe/Zagreb': 'HR',
    'Europe/Ljubljana': 'SI',
    'Europe/Skopje': 'MK',
  };
  if (Object.prototype.hasOwnProperty.call(regions, zone))
    return languageForCountry(regions[zone]);
  // Fixed offsets and UTC cannot distinguish countries. In that case prefer
  // an explicit locale region, then the visitor's language and script.
  if (
    /^(Europe|Asia|Africa|America|Australia|Pacific|Atlantic|Indian|Antarctica)\//.test(
      zone,
    )
  )
    return 'en';
  try {
    const locale = new Intl.Locale(tag);
    if (locale.region) return languageForCountry(locale.region) || 'en';
    if (locale.language === 'sr')
      return locale.script === 'Latn' ? 'sr' : 'sr-Cyrl';
    if (['hr', 'bs', 'sl', 'mk', 'cnr'].includes(locale.language)) return 'sr';
  } catch {
    // Older and privacy-restricted browsers may omit locale information.
  }
  return 'en';
}

export function initialLanguage(browser) {
  try {
    const saved = browser.localStorage.getItem('belidrim_lang');
    if (['sr', 'sr-Cyrl', 'en'].includes(saved)) return saved;
  } catch {
    // Storage is optional.
  }
  let zone;
  try {
    zone = browser.Intl.DateTimeFormat().resolvedOptions().timeZone;
  } catch {
    // Locale-only fallback.
  }
  return deviceLanguage(zone, browser.navigator.language);
}

let active;
export function getLang() {
  if (typeof window === 'undefined') return 'sr';
  return (active ??= initialLanguage(window));
}

export function t(key, lang = getLang()) {
  return translations[lang]?.[key] ?? translations.sr[key] ?? key;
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
  document.querySelectorAll('[data-lang-option]').forEach(btn => {
    const selected = btn.dataset.langOption === lang;
    btn.classList.toggle('is-active', selected);
    btn.setAttribute('aria-pressed', String(selected));
  });
  const main = document.querySelector('#main');
  if (main) {
    main.dataset.defaultTitle ||= document.title;
    const heading = main.querySelector('h1');
    // About uses the brand as its H1. Use the section name in the tab.
    const topic =
      heading.dataset.i18n === 'about.title'
        ? dictionary['about.eyebrow']
        : heading.textContent;
    document.title =
      lang === 'sr'
        ? main.dataset.defaultTitle
        : topic.trim().replace(/\s+/g, ' ').replace(/\.$/, '') +
          (lang === 'en' ? ' | Beli Drim' : ' | Бели Дрим');
  }
}

export function applyTranslations(lang = getLang(), root = document) {
  localizePage(lang, translations[lang], root);
  document.querySelector('#main')?.dispatchEvent(new Event('languagechange'));
}

export function setLang(lang) {
  if (!Object.prototype.hasOwnProperty.call(translations, lang)) return;
  active = lang;
  try {
    localStorage.setItem('belidrim_lang', lang);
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
