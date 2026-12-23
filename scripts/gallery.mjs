// The same photo list supplies the grid, the photo count and structured data.
// Positions describe the focal point in the grid. The viewer preserves the
// complete original frame even when the preview is a landscape crop.
export const photos = [
  ['bd7', 8, 1000, 1250, 'trucks vans', 61, 'flota', 2],
  ['bd2', 3, 1000, 1334, 'trailers', 49, 'prikolice'],
  ['bd9', 10, 896, 1027, 'trucks', 78, 'pored-polja'],
  ['bd8', 9, 1000, 1333, 'vans', 56, 'kombi'],
  ['bd5', 6, 1000, 1333, 'trucks', 57, 'beli-kamion'],
  ['bd3', 4, 1000, 1334, 'trailers', 56, 'plava-prikolica'],
  ['bd6', 7, 768, 1376, 'trucks', 62, 'pred-polazak'],
  ['bd1', 2, 1000, 1333, 'trucks', 54, 'kamioni'],
  ['bd4', 5, 768, 1376, 'trucks', 64, 'parking'],
  ['bd10', 11, 1000, 750, 'trailers', 57, 'vrata-prikolice'],
  ['truck1', 1, 1200, 800, 'trucks', 50, 'kabina'],
].map(([file, id, width, height, groups, focus, slug, revision]) => ({
  file,
  id,
  width,
  height,
  groups: groups.split(' '),
  focus,
  slug,
  version: revision ? '?v=' + revision : '',
}));

const icons = {
  all: 'M6 3h7v7H6zM17 3h7v7h-7zM6 14h7v7H6zM17 14h7v7h-7z',
  trucks: 'M3 16V5h15v11m-9 1h11M5 17H2m16-9h5l4 5v4h-3M22 9v4h5M9 17a2.3 2.3 0 1 1-4.6 0 2.3 2.3 0 1 1 4.6 0M24.5 17a2.3 2.3 0 1 1-4.6 0 2.3 2.3 0 1 1 4.6 0',
  trailers: 'M2 5h26v10H2zM20 15v4m-2 0h4m-12-2a2.3 2.3 0 1 1-4.6 0 2.3 2.3 0 1 1 4.6 0M15.5 17a2.3 2.3 0 1 1-4.6 0 2.3 2.3 0 1 1 4.6 0',
  vans: 'M5 17H3V8q0-2 2-2h13q2 0 3 2l3 4 3 1v4h-3M9 17h11M17 7v5h7M9.5 17a2.3 2.3 0 1 1-4.6 0 2.3 2.3 0 1 1 4.6 0M24.5 17a2.3 2.3 0 1 1-4.6 0 2.3 2.3 0 1 1 4.6 0',
};

export function thumbnailWidth(file) {
  return ['bd1', 'truck1'].includes(file) ? 640 : 460;
}

const expand =
  '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 4h6v6M20 4l-7 7M10 20H4v-6m0 6 7-7"/></svg>';

const leadSize = '(max-width: 760px) 90vw, (max-width: 1440px) 60vw, 840px';
function candidates({ file, width, version }) {
  const name = 'src/img/' + file;
  const widths = [
    [thumbnailWidth(file), '-small'],
    [width, ''],
  ];
  if (file === 'bd7') widths.splice(1, 0, [760, '-grid']);
  if (file === 'bd1') widths.unshift([384, '-grid']);
  return widths
    .map(([w, suffix]) => `${name}${suffix}.avif${version} ${w}w`)
    .join(', ');
}

export function galleryPreload() {
  const first = photos[0];
  return `<link rel="preload" as="image" type="image/avif" href="src/img/${first.file}.avif${first.version}" imagesrcset="${candidates(first)}" imagesizes="${leadSize}" fetchpriority="high" />`;
}

function tile(photo, i) {
  const { file, id, width, height, groups, focus, slug, version } = photo;
  const name = 'src/img/' + file;
  const loading =
    i === 0 ? 'fetchpriority="high"' : 'loading="lazy" fetchpriority="low"';
  const sizes =
    i === 0
      ? leadSize
      : 'auto, (max-width: 760px) 44vw, (max-width: 1440px) 30vw, 416px';
  return `            <figure id="foto-${slug}" class="fleet-shot" data-groups="${groups.join(' ')}" style="--focus: ${focus}%">
              <a class="fleet-shot__link" href="${name}.jpg${version}" data-no-swap data-no-instant>
                <picture>
                  <source type="image/avif" srcset="${candidates(photo)}" sizes="${sizes}" />
                  <source type="image/webp" srcset="${name}.webp${version}" />
                  <img src="${name}.jpg${version}" width="${width}" height="${height}" data-i18n-alt="gallery.alt${id}" alt="" ${loading} />
                </picture>
                <span class="fleet-shot__expand" aria-hidden="true">${expand}</span>
                <span class="fleet-shot__caption" aria-hidden="true" data-i18n="gallery.alt${id}"></span>
              </a>
            </figure>`;
}

export function galleryMarkup() {
  const tabs = ['all', 'trucks', 'trailers', 'vans'].map(group => {
    const count = group === 'all' ? '<small>' + photos.length + '</small>' : '';
    return `            <button type="button" data-filter="${group}" aria-pressed="${group === 'all'}">
              <svg width="26" height="21" viewBox="0 0 30 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="${icons[group]}"/></svg>
              <span data-i18n="gallery.${group}"></span>${count}
            </button>`;
  });
  return `        <div class="fleet-head">
          <div>
            <span class="eyebrow" data-i18n="gallery.eyebrow"></span>
            <h1 id="fleet-title"><span data-i18n="gallery.title"></span><span aria-hidden="true">.</span></h1>
            <p class="sr-only" data-i18n="gallery.intro"></p>
          </div>
          <div class="fleet-filters" role="group" data-i18n-aria="gallery.filter" hidden>
${tabs.join('\n')}
          </div>
        </div>
        <div class="fleet-grid" data-filtered="all">
${photos.map(tile).join('\n')}
        </div>`;
}
