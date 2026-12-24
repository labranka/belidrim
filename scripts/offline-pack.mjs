import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

// Public documents and their local dependencies only. No caches, test files,
// user-specific URLs, analytics, maps, live rates or forms.
export function writeOfflineIndex(root, pages) {
  const assets = (dir, pattern) =>
    readdirSync(join(root, dir))
      .filter(name => pattern.test(name))
      .sort()
      .map(name => dir + '/' + name);
  // Cache the responsive candidates the published pages actually use.
  // Older crops can remain on the server for visitors with cached HTML.
  const photos = new Set();
  for (const page of Object.keys(pages)) {
    const html = readFileSync(join(root, page), 'utf8');
    for (const path of html.match(/src\/img\/[\w-]+\.avif\b/g) ?? [])
      photos.add(path);
  }
  const icons = assets(
    'src/img',
    /^(?:logoBD\.svg|apple-touch-icon\.png|favicon-\d+\.png|icon-\d+\.png)$/,
  );
  const entries = [
    ...Object.keys(pages),
    'src/lang/sr.js',
    'site.webmanifest',
    'beli-drim.vcf',
    ...assets('src/runtime', /\.(?:js|css)$/),
    ...assets('src/fonts', /\.woff2$/),
    ...[...icons, ...photos].sort(),
  ];
  const size = entries.reduce(
    (bytes, name) => bytes + statSync(join(root, name)).size,
    0,
  );
  const largest = Math.max(
    ...assets('src/lang', /\.js$/)
      .filter(f => f !== 'src/lang/sr.js')
      .map(f => statSync(join(root, f)).size),
  );
  if (size + largest > 2000000 || entries.length + 1 > 80)
    throw Error(
      'Offline kit is larger than advertised. Review the asset list.',
    );
  const urls = entries.map(file =>
    file in pages ? pages[file].crumb?.path || '/' : '/' + file,
  );
  writeFileSync(
    join(root, 'offline-assets.json'),
    JSON.stringify(urls, null, 2) + '\n',
  );
  console.log(
    'Offline kit · ' +
      (entries.length + 1) +
      ' public files at most · ' +
      Math.ceil((size + largest) / 1024) +
      ' KiB',
  );
}
