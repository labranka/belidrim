import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { photos, thumbnailWidth } from '../scripts/gallery.mjs';
import { translations } from '../src/js/translations.js';
import { searchSite } from '../src/js/finder.js';

const html = readFileSync('gallery.html', 'utf8');
const grid = html
  .split('<!-- fleet:start -->')[1]
  .split('<!-- fleet:end -->')[0];
const entries = [...grid.matchAll(/<figure\b[\s\S]*?<\/figure>/g)].map(
  m => m[0],
);

test('fleet previews, originals, translated captions and offline assets agree', () => {
  const offline = JSON.parse(readFileSync('offline-assets.json'));
  assert.equal(entries.length, photos.length);
  assert.equal(new Set(photos.map(photo => photo.file)).size, photos.length);
  const preload = html.match(/<link rel="preload" as="image" [^>]*>/)[0];
  for (const attr of ['srcset', 'sizes']) {
    const value = preload.match(new RegExp('image' + attr + '="([^"]+)"'))[1];
    assert.ok(entries[0].includes(attr + '="' + value + '"'));
  }
  assert.equal(grid.match(/fetchpriority="high"/g).length, 1);
  assert.equal(grid.match(/loading="lazy"/g).length, photos.length - 1);
  for (const [i, photo] of photos.entries()) {
    const { file, width, height, id, groups, version } = photo;
    const src = 'src/img/' + file;
    for (const suffix of ['.jpg', '.webp', '.avif', '-small.avif']) {
      assert.ok(existsSync(src + suffix), src + suffix);
      if (suffix.endsWith('avif'))
        assert.ok(offline.includes('/' + src + suffix));
    }
    const block = entries[i];
    assert.ok(block.includes(`href="/${src}.jpg${version}" data-no-swap`));
    assert.ok(block.includes(`src="/${src}.jpg${version}"`));
    assert.ok(block.includes(`srcset="/${src}.webp${version}"`));
    assert.ok(
      block.includes(`${src}-small.avif${version} ${thumbnailWidth(file)}w`),
    );
    assert.ok(block.includes(`${src}.avif${version} ${width}w`));
    const extraWidth = { bd7: 760, bd1: 384 }[file];
    if (extraWidth) {
      assert.ok(block.includes(`${src}-grid.avif${version} ${extraWidth}w`));
      assert.ok(offline.includes('/' + src + '-grid.avif'));
    }
    assert.ok(block.includes('width="' + width + '" height="' + height + '"'));
    assert.ok(block.includes('data-groups="' + groups.join(' ') + '"'));
    assert.ok(block.includes('data-i18n-alt="gallery.alt' + id + '"'));
    for (const dict of Object.values(translations))
      assert.ok(dict['gallery.alt' + id]);
  }
});

test('shared photo anchors stay unique and independent of list order', () => {
  const hashes = entries.map(shot => shot.match(/id="(foto-[a-z-]+)"/)?.[1]);
  assert.ok(hashes.every(Boolean));
  assert.equal(new Set(hashes).size, photos.length);
  assert.ok(entries[hashes.indexOf('foto-kombi')].includes('bd8.jpg'));
  assert.ok(entries[hashes.indexOf('foto-flota')].includes('bd7.jpg'));
  assert.ok(entries[hashes.indexOf('foto-kabina')].includes('truck1.jpg'));
  assert.match(html, /href="kalkulator-tereta#cargo"/);
  assert.match(html, /href="kontakt#ponuda"/);
});

test('each gallery filter has matching photos and search works in both scripts', () => {
  const tabs = [...grid.matchAll(/data-filter="([^"]+)"/g)].map(m => m[1]);
  assert.ok(tabs.includes('all'));
  for (const key of tabs.filter(key => key !== 'all')) {
    assert.ok(photos.some(photo => photo.groups.includes(key)));
  }
  for (const { groups } of photos)
    assert.ok(groups.length && groups.every(g => tabs.includes(g)));
  for (const phrase of [
    'фотографије',
    'Galerija',
    'возни парк',
    'trucks',
    'vans',
    'prikolice',
  ]) {
    assert.equal(searchSite(phrase)[0]?.href, 'gallery', phrase);
  }
});

test('search metadata lists the original photos in their gallery order', () => {
  const { '@graph': graph } = JSON.parse(
    html.match(/id="ld-localbusiness">(.*?)<\/script>/)[1],
  );
  const gallery = graph.find(item => item['@type'] === 'ImageGallery');
  assert.equal(gallery.image.length, photos.length);
  for (const [i, photo] of photos.entries()) {
    const entry = gallery.image[i];
    assert.equal(
      new URL(entry.contentUrl).pathname,
      '/src/img/' + photo.file + '.jpg',
    );
    assert.equal(entry.caption, translations.sr['gallery.alt' + photo.id]);
    assert.equal(entry.width, photo.width);
    assert.equal(entry.height, photo.height);
  }
});
