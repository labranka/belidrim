import { getLang, t } from './i18n.js';

const locales = { sr: 'sr-Latn-RS', 'sr-Cyrl': 'sr-Cyrl-RS', en: 'en-GB' };
export const locale = () => locales[getLang()] || getLang();
export function number(value, digits = 3, minDigits = 0) {
  return value.toLocaleString(locale(), {
    minimumFractionDigits: minDigits,
    maximumFractionDigits: digits,
  });
}
export const quantity = n =>
  n > 0 && n < 0.001 ? '<' + number(0.001) : number(n);

// If clipboard access is blocked (some mobile browsers, HTTP), let the visitor
// select and copy the same content without losing their calculation.
export async function copyFrom(button, field) {
  const text = field.value;
  if (!text) return;
  try {
    await navigator.clipboard.writeText(text);
    if (field.value === text) button.textContent = t('cargo.copied');
  } catch {
    field.hidden = false;
    field.focus();
    field.select();
  }
}
