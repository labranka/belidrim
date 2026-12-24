import { t, getLang } from './i18n.js';

const CACHE = 'belidrim:public:v1';
const workerUrl = new URL('/offline-worker.js', location.origin).href;
let pending = false;
let visible;
let feedback;

function isOurs(registration) {
  const worker =
    registration?.active || registration?.installing || registration?.waiting;
  return worker?.scriptURL === workerUrl;
}
async function inspect() {
  const registration = await navigator.serviceWorker.getRegistration('/');
  // Don't overwrite a different application's registration.
  if (registration && !isOurs(registration)) return null;
  const saved =
    registration?.active &&
    (await caches.match('/src/lang/' + getLang() + '.js', {
      cacheName: CACHE,
      ignoreVary: true,
    })) &&
    (await caches.match('/kalkulator-tereta', {
      cacheName: CACHE,
      ignoreVary: true,
    }));
  return {
    registration,
    saved: !!saved,
    removable: !!registration || (await caches.has(CACHE)),
  };
}

async function render() {
  const box = visible;
  if (!box?.isConnected) return;
  try {
    const state = await inspect();
    if (!state || box !== visible) return;
    const { saved, removable } = state;
    const save = box.querySelector('[data-offline-get]');
    const remove = box.querySelector('[data-offline-delete]');
    const note = box.querySelector('[data-offline-state]');
    const title = saved ? 'net.refresh' : 'net.get';
    const message = pending
      ? 'net.busy'
      : feedback ||
        (!navigator.onLine && !saved
          ? 'net.offline'
          : saved
            ? 'net.saved'
            : 'net.description');
    save.dataset.i18n = title;
    save.textContent = t(title);
    save.disabled = pending || !navigator.onLine;
    remove.hidden = !removable;
    remove.disabled = pending;
    note.dataset.i18n = message;
    note.textContent = t(message);
    box.hidden = false;
  } catch {
    // Private browsing can expose these APIs but block use of them.
    box.hidden = true;
  }
}

async function download() {
  const response = await fetch('/offline-assets.json', {
    cache: 'reload',
    referrerPolicy: 'no-referrer',
  });
  if (!response.ok) throw Error('Missing offline kit');
  const paths = await response.json();
  if (
    !Array.isArray(paths) ||
    !paths.includes('/kalkulator-tereta') ||
    paths.length > 80 ||
    paths.some(
      path =>
        typeof path !== 'string' ||
        !/^\/[a-z0-9._/-]*$/i.test(path) ||
        path.includes('..') ||
        path.includes('//'),
    )
  )
    throw Error('Invalid offline list');
  const language = '/src/lang/' + getLang() + '.js';
  if (!paths.includes(language)) paths.push(language);
  const cache = await caches.open(CACHE);
  // addAll is atomic. An interrupted update leaves the last working copy intact.
  try {
    await cache.addAll(
      paths.map(
        path =>
          new Request(path, {
            cache: 'reload',
            headers: { 'X-BeliDrim-Download': '1' },
            referrerPolicy: 'no-referrer',
            credentials: 'omit',
            mode: 'same-origin',
          }),
      ),
    );
  } catch (error) {
    if (!(await cache.keys()).length) await caches.delete(CACHE);
    throw error;
  }
  // An upgrade can retire an asset. Prune only after a complete download.
  const current = new Set(
    paths.map(path => new URL(path, location.origin).href),
  );
  for (const key of await cache.keys()) {
    if (!current.has(key.url)) await cache.delete(key);
  }
  if (!(await inspect())) throw Error('Scope unavailable');
  const registration = await navigator.serviceWorker.register(workerUrl, {
    scope: '/',
  });
  if (registration.active) return;
  const worker = registration.installing || registration.waiting;
  if (!worker) throw Error('Installation failed');
  await new Promise((resolve, reject) => {
    const timer = setTimeout(() => finish(false), 15000);
    function finish(ok) {
      clearTimeout(timer);
      worker.removeEventListener('statechange', changed);
      if (ok) resolve();
      else reject(Error('Worker unavailable'));
    }
    function changed() {
      if (worker.state === 'activated') finish(true);
      else if (worker.state === 'redundant') finish(false);
    }
    worker.addEventListener('statechange', changed);
    changed();
  });
}

async function change(remove) {
  if (pending) return;
  pending = true;
  feedback = null;
  render();
  try {
    const state = await inspect();
    if (!state) return;
    if (remove) {
      await state.registration?.unregister();
      await caches.delete(CACHE);
    } else {
      await download();
    }
  } catch {
    feedback = remove ? 'net.removeError' : 'net.error';
  } finally {
    pending = false;
    render();
  }
}

function connectionChanged() {
  feedback = null;
  render();
}
export function initOffline(box) {
  visible = box;
  feedback = null;
  if (
    !box ||
    !window.isSecureContext ||
    !('serviceWorker' in navigator) ||
    !('caches' in window)
  )
    return;
  box
    .querySelector('[data-offline-get]')
    .addEventListener('click', () => change(false));
  box
    .querySelector('[data-offline-delete]')
    .addEventListener('click', () => change(true));
  document.addEventListener('site-language', connectionChanged);
  window.addEventListener('online', connectionChanged);
  window.addEventListener('offline', connectionChanged);
  render();
  return () => {
    visible = null;
    document.removeEventListener('site-language', connectionChanged);
    window.removeEventListener('online', connectionChanged);
    window.removeEventListener('offline', connectionChanged);
  };
}
