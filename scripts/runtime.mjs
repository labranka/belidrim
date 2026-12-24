// GitHub Pages serves the committed output. The editable JS and CSS stay in
// src/js and src/css. Split only at the existing dynamic imports so a route
// swap can still initialize the main form, search and history synchronously.
import { build } from 'esbuild';
import { readdirSync, unlinkSync } from 'node:fs';
import { join } from 'node:path';

export async function buildRuntime(root) {
  const outdir = 'src/runtime';
  const { metafile } = await build({
    absWorkingDir: root,
    entryPoints: { main: 'src/js/main.js', style: 'src/css/style.css' },
    outdir,
    bundle: true,
    // Node uses the complete catalogue. The browser only needs the selected
    // language, served separately by seo-build with its page metadata.
    plugins: [
      {
        name: 'language-store',
        setup(builder) {
          builder.onLoad({ filter: /\/src\/js\/translations\.js$/ }, () => ({
            contents: 'export const translations = Object.create(null);',
          }));
        },
      },
    ],
    splitting: true,
    format: 'esm',
    charset: 'utf8',
    target: ['es2020', 'safari15'],
    loader: { '.html': 'text', '.svg': 'text' },
    external: ['*.woff2'],
    minify: true,
    metafile: true,
  });
  const files = metafile.outputs;
  // Retire only old generated chunks, never unrelated files in the tree.
  for (const name of readdirSync(join(root, outdir))) {
    if (/^[a-z-]+-[A-Z0-9]{8}\.js$/.test(name) && !files[outdir + '/' + name])
      unlinkSync(join(root, outdir, name));
  }
  // Split dependencies have a content hash in their URL. Surface the static
  // graph in the head to avoid a serial module waterfall on mobile.
  const tools = {
    'etikete-za-palete.html': 'labels',
    'kalkulator-troskova.html': 'trip-tool',
    'konvertor-valuta.html': 'currency',
    'kalkulator-tereta.html': 'deck-view',
  };
  return (page, priority) => {
    const hints = new Set();
    function include(path) {
      if (hints.has(path)) return;
      hints.add(path);
      for (const dep of files[path].imports)
        if (dep.kind === 'import-statement') include(dep.path);
    }
    const main = outdir + '/main.js';
    include(main);
    hints.delete(main);
    if (tools[page]) {
      for (const [path, file] of Object.entries(files))
        if (file.entryPoint === 'src/js/' + tools[page] + '.js') include(path);
    }
    return [...hints]
      .map(
        path =>
          '    <link rel="modulepreload" href="' +
          path +
          '"' +
          priority +
          ' />',
      )
      .join('\n');
  };
}
