import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const origin = 'https://belidrim.rs';
const script = readFileSync('offline-worker.js', 'utf8');

// Exercise the actual service worker entry point with a local fetch stand-in.
// Each request records the cache key it would read. There is no network I/O.
function worker(network) {
  const events = {},
    keys = [];
  const caches = {
    async match(url, options) {
      assert.equal(options.cacheName, 'belidrim:public:v1');
      keys.push(url.href);
      if (url.pathname !== '/missing') return 'offline';
    },
  };
  runInNewContext(script, {
    self: {
      location: { origin },
      addEventListener: (name, fn) => (events[name] = fn),
    },
    URL,
    caches,
    fetch: network,
  });
  return {
    keys,
    read(path, init) {
      let result;
      events.fetch({
        request: new Request(new URL(path, origin), init),
        respondWith: value => (result = value),
      });
      return result;
    },
  };
}
const unavailable = async () => {
  throw new Error('offline');
};

test('offline cache is a fallback and never overrides a real HTTP response', async () => {
  for (const response of [
    new Response('fresh'),
    new Response('not found', { status: 404 }),
  ]) {
    const { read, keys } = worker(async () => response);
    assert.equal(await read('/kalkulator-tereta'), response);
    assert.deepEqual(keys, []);
  }
});

test('offline recovery uses public paths without query strings and handles old links', async () => {
  const { read, keys } = worker(unavailable);
  for (const [path, key] of [
    ['/index.html', '/'],
    ['/sq/', '/'],
    ['/mk/kontakt?private=value', '/kontakt'],
    ['/fr/index.html', '/'],
    ['/es/prevoz-robe-iz-albanije', '/prevoz-robe-iz-albanije'],
    ['/it/kalkulator-tereta?komada=12', '/kalkulator-tereta'],
    ['/sr-cyrl/prevoz-robe-iz-albanije', '/prevoz-robe-iz-albanije'],
    ['/src/lang/mk.js?v=3.8.0', '/src/lang/mk.js'],
    ['/kontakt.html?kg=100&komada=12#ponuda', '/kontakt'],
    ['/kalkulator-tereta?komada=20', '/kalkulator-tereta'],
    ['/src/js/main.js?v=3.1.0', '/src/js/main.js'],
    ['/beli-drim.vcf', '/beli-drim.vcf'],
  ]) {
    assert.equal(await read(path), 'offline');
    assert.equal(keys.at(-1), origin + key);
  }
  await assert.rejects(read('/missing'), /offline/);
});
test('offline worker leaves forms, external APIs, downloads and byte ranges to the browser', () => {
  const { read, keys } = worker(unavailable);
  assert.equal(read('/kontakt', { method: 'POST' }), undefined);
  assert.equal(
    read('/src/js/main.js', { headers: { 'X-BeliDrim-Download': '1' } }),
    undefined,
  );
  assert.equal(
    read('/src/img/bd1.avif', { headers: { range: 'bytes=0-5' } }),
    undefined,
  );
  for (const path of [
    '/offline-assets.json',
    '/robots.txt',
    'https://kurs.resenje.org/api/v1/rates/today',
    'https://api.web3forms.com/submit',
  ])
    assert.equal(read(path), undefined);
  assert.deepEqual(keys, []);
});
