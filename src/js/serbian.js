// Only for curated Serbian copy. Never transform names and addresses typed by visitors.
const letters = Object.fromEntries(
  [...'abcčćdđefghijklmnoprsštuvzž'].map((c, i) => [
    c,
    'абцчћдђефгхијклмнопрсштувзж'[i],
  ]),
);
Object.assign(letters, { lj: 'љ', nj: 'њ', dž: 'џ' });

// ISO currency codes, driver's licence categories and units are script-independent.
const tokens =
  /\b(EUR|RSD|USD|BAM|CHF|GBP|HUF|PLN|LDM|EPAL|C|CE|IV|cm|kg|km|l|m|A4|MB|PDF|JavaScript|AMSS|NBS|kurs\.resenje\.org|3D)\b|dž|lj|nj|[a-zčćđšž]/giu;
export function cyrillic(text) {
  return text.replace(tokens, (part, fixed, offset) => {
    if (/^[AB]$/.test(part) && /rut[ai] $/i.test(text.slice(0, offset)))
      return part;
    if (fixed) return part;
    const letter = letters[part.toLowerCase()];
    if (!letter) return part;
    return part[0] === part[0].toUpperCase() ? letter.toUpperCase() : letter;
  });
}

// Build a comparison key only. Never change the visitor's actual input.
const latin = Object.fromEntries(
  Object.entries(letters).map(([a, b]) => [b, a]),
);
export function searchText(raw) {
  return raw
    .toLowerCase()
    .replaceAll('ѓ', 'gj')
    .replaceAll('ќ', 'kj')
    .replaceAll('ѕ', 'dz')
    .replaceAll('ß', 'ss')
    .replace(/[а-яђјљњћџ]/g, c => latin[c] ?? c)
    .replaceAll('đ', 'dj')
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}
