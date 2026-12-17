// One shared switcher for the static freight tools.
const links = [
  [
    'kalkulator-tereta',
    'tools.cargo',
    'M12 2 2 7v10l10 5 10-5V7ZM2 7l10 5 10-5M12 12v10M7 4.5l10 5V13',
  ],
  [
    'kalkulator-troskova',
    'tools.trip',
    'M3 21h12m-10 0V5a2 2 0 0 1 2-2h5a2 2 0 0 1 2 2v16M5 10h9m0 3h1a2 2 0 0 1 2 2v2a2 2 0 0 0 4 0V8l-4-4m1 1v3a2 2 0 0 0 2 2h1',
  ],
  [
    'konvertor-valuta',
    'tools.currency',
    'M3 8h18m-4-4 4 4-4 4M21 16H3m4-4-4 4 4 4',
  ],
  [
    'etikete-za-palete',
    'tools.labels',
    'M3 3h8l10 10-8 8L3 11V3Zm5 3a2 2 0 1 0 0 4 2 2 0 0 0 0-4Z',
  ],
];

export function toolNav(active) {
  return links
    .map(([href, key, path]) => {
      const current = active === href ? ' aria-current="page"' : '';
      return (
        '          <a href="' +
        href +
        '"' +
        current +
        '><svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="' +
        path +
        '"/></svg><span data-i18n="' +
        key +
        '"></span></a>'
      );
    })
    .join('\n');
}
