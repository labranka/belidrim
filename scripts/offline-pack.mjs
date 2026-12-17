import { readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

// Public documents and their local dependencies only. No caches, test files,
// user-specific URLs, analytics, maps, live rates or forms.
export function writeOfflineIndex(root, pages) {
  const assets = (dir, pattern) =>
    readdirSync(join(root, dir))
      .filter(name => pattern.test(name))
      .sort()
      .map(name => dir + '/' + name);
  const entries = [
    ...Object.keys(pages),
    'site.webmanifest',
    'beli-drim.vcf',
    'src/css/style.css',
    ...assets('src/js', /^[a-z0-9.-]+\.js$/),
    ...assets('src/fonts', /\.woff2$/),
    ...assets(
      'src/img',
      /^(?:logoBD\.svg|apple-touch-icon\.png|favicon-\d+\.png|icon-\d+\.png|(?:(?:bd\d+|truck1)(?:-small)?|transport-\d+)\.avif)$/,
    ),
  ];
  const size = entries.reduce(
    (bytes, name) => bytes + statSync(join(root, name)).size,
    0,
  );
  if (size > 2000000 || entries.length > 80)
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
      entries.length +
      ' public files · ' +
      Math.ceil(size / 1024) +
      ' KiB',
  );
}
