// Stable locale prefixes. Unprefixed URLs remain valid entry points.
export const languages = {
  sr: ['Srpski (latinica)', 'LAT', 'sr-Latn', 'sr_RS'],
  'sr-Cyrl': ['Српски (ћирилица)', 'ЋИР', 'sr-Cyrl', 'sr_RS'],
  sq: ['Shqip', 'SQ', 'sq', 'sq_AL'],
  mk: ['Македонски', 'MK', 'mk', 'mk_MK'],
  hr: ['Hrvatski', 'HR', 'hr', 'hr_HR'],
  sl: ['Slovenščina', 'SL', 'sl', 'sl_SI'],
  en: ['English', 'EN', 'en', 'en_GB'],
  de: ['Deutsch', 'DE', 'de', 'de_DE'],
  fr: ['Français', 'FR', 'fr', 'fr_FR'],
  it: ['Italiano', 'IT', 'it', 'it_IT'],
  es: ['Español', 'ES', 'es', 'es_ES'],
};
export const languageCodes = Object.keys(languages);
export function prefix(lang) {
  return lang === 'sr' ? '' : '/' + lang.toLowerCase();
}

export function pathLanguage(path) {
  return languageCodes.find(
    code => code !== 'sr' && path.startsWith(prefix(code) + '/'),
  );
}

export function languageForCountry(code) {
  if (typeof code !== 'string' || !/^[a-z]{2}$/i.test(code)) return null;
  const country = code.toUpperCase();
  if (['XX', 'ZZ'].includes(country)) return null;
  return (
    {
      RS: 'sr-Cyrl',
      BA: 'sr',
      ME: 'sr',
      AL: 'sq',
      MK: 'mk',
      SI: 'sl',
      HR: 'hr',
      DE: 'de',
      AT: 'de',
      LI: 'de',
      FR: 'fr',
      MC: 'fr',
      IT: 'it',
      ES: 'es',
    }[country] || 'en'
  );
}

export function deviceLanguage(zone, tag) {
  const regions = {
    'Europe/Belgrade': 'RS',
    'Europe/Sarajevo': 'BA',
    'Europe/Podgorica': 'ME',
    'Europe/Zagreb': 'HR',
    'Europe/Ljubljana': 'SI',
    'Europe/Skopje': 'MK',
    'Europe/Tirane': 'AL',
    'Europe/Paris': 'FR',
    'Europe/Rome': 'IT',
    'Europe/Madrid': 'ES',
    'Atlantic/Canary': 'ES',
    'Africa/Ceuta': 'ES',
    'Europe/Monaco': 'MC',
    'Europe/Berlin': 'DE',
    'Europe/Busingen': 'DE',
    'Europe/Vienna': 'AT',
    'Europe/Vaduz': 'LI',
  };
  if (Object.prototype.hasOwnProperty.call(regions, zone))
    return languageForCountry(regions[zone]);
  try {
    const locale = new Intl.Locale(tag);
    const country = languageForCountry(locale.region);
    if (
      !/^(Europe|Asia|Africa|America|Australia|Pacific|Atlantic|Indian|Antarctica)\//.test(
        zone,
      ) &&
      country &&
      country !== 'en'
    )
      return country;
    if (
      ['sq', 'mk', 'hr', 'sl', 'de', 'fr', 'it', 'es'].includes(locale.language)
    )
      return locale.language;
    if (locale.language === 'sr' && !zone?.includes('/'))
      return locale.script === 'Latn' ? 'sr' : 'sr-Cyrl';
    if (['bs', 'cnr'].includes(locale.language)) return 'sr';
  } catch {
    // Older or restricted browsers may omit locale information.
  }
  return 'en';
}

export function initialLanguage(browser) {
  const direct = pathLanguage(browser.location?.pathname || '/');
  if (direct) return direct;
  try {
    const saved = browser.localStorage.getItem('belidrim_lang');
    if (languageCodes.includes(saved)) return saved;
  } catch {
    // Storage is optional.
  }
  let zone;
  try {
    zone = browser.Intl.DateTimeFormat().resolvedOptions().timeZone;
  } catch {
    // Locale-only fallback.
  }
  const detected = deviceLanguage(zone, browser.navigator.language);
  // The regional selector suggests English for every unrecognised market.
  // Only use it automatically for the English regions selected below.
  // Elsewhere keep the unprefixed Serbian document distinct from /en/.
  if (detected === 'en') {
    const englishRegions = [
      'Europe/London',
      'Europe/Dublin',
      'Europe/Isle_of_Man',
      'Europe/Jersey',
      'Europe/Guernsey',
      'Europe/Gibraltar',
      'Europe/Malta',
    ];
    if (!englishRegions.includes(zone)) return 'sr';
  }
  return detected;
}
