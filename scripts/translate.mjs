// Render the marked text nodes and attributes from the same dictionary as the UI.
const escHtml = s =>
  s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
export function translate(html, copy, page) {
  // A missing key must fail locally before a blank heading reaches crawlers.
  const value = key => {
    if (!copy[key]) throw new Error(`${page}: missing ${key}`);
    return escHtml(copy[key]);
  };
  html = html.replace(
    /(<([a-z0-9]+)\b[^>]*\sdata-i18n="([^"]+)"[^>]*>)[^<]*(<\/\2\s*>)/gi,
    (_, start, tag, key, end) => {
      return start + value(key) + end;
    },
  );
  for (const [kind, attr] of Object.entries({
    alt: 'alt',
    placeholder: 'placeholder',
    title: 'title',
    aria: 'aria-label',
    role: 'aria-roledescription',
  })) {
    const re = new RegExp(`<[^>]* data-i18n-${kind}="([^"]+)"[^>]*>`, 'g');
    html = html.replace(re, (tag, key) => {
      const field = new RegExp(` ${attr}="[^"]*"`);
      const pair = ` ${attr}="${value(key).replaceAll('"', '&quot;')}"`;
      return field.test(tag)
        ? tag.replace(field, pair)
        : tag.replace(/(\/?>)$/, pair + '$1');
    });
  }

  return html;
}
