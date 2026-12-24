// Soft navigation: the "one page" feel between our pages.
//
// Clicking an internal link no longer reloads the document. The next page is
// fetched in the background (usually already prefetched on hover / touch),
// only <main> is swapped, the <head> essentials are synced (title, description,
// canonical, JSON-LD) and the URL is pushed. The navbar and footer are never
// re-rendered, so there is no white flash, no navbar blink and no reflow.
//
// The swap is animated by hand, with nothing but opacity / transform (the only
// things every phone composites smoothly, iOS Safari included):
//   - from the open mobile menu, the menu itself is the transition: the page is
//     swapped underneath it, then it fades away and reveals the new page;
//   - from any other link, a frozen copy of the old view ("ghost") is laid over
//     the new page and faded out, a true crossfade with no flash in between;
//   - no second entrance animation on the destination.
// Under prefers-reduced-motion the swap is instant. Anything unexpected
// (offline, 404, non-HTML, redirect off-site, missing <main>) falls back to a
// normal full navigation, so the site can never get stuck.
//
// Left to the browser: external links, mailto:/tel:, downloads, target=_blank,
// modifier / middle clicks, same-page #anchors and anything with data-no-swap.
import {
  setActiveNav,
  slugFromPath,
  syncNavScroll,
  isMenuOpen,
  closeMenu,
  unlockMenuScroll,
  claimMenuClose,
} from './layout.js';
import { closeFinder } from './finder.js';
import { initReveal } from './reveal.js';
import { t, localPath } from './i18n.js';

const PAGE_CACHE_MAX = 12;
const GHOST_FADE_MS = 180;
const IMAGE_WAIT_MS = 100;
const PROGRESS_DELAY_MS = 280; // top progress bar shows only past this
const SCROLL_KEY = 'belidrim_scroll:'; // sessionStorage, for reload restore

const pages = new Map(); // clean path -> Promise<string> (HTML text)
const warmed = new Map(); // at most four responsive image sets
const scrollPositions = new Map(); // history entry id -> scrollY

let onPageReady = () => {};
let entryId = 0; // last history entry id handed out
let currentId = 0; // id of the entry we are on
let currentPath = ''; // clean path + search of the page we are on
let navSeq = 0; // bumps on every navigation; superseded ones bail out
let navStarted = 0; // performance.now() when the current navigation began
let progressEl = null;

const reducedMotion = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));

// iOS / iPadOS (every browser there is WebKit). Its edge-swipe Back/Forward
// gesture already slides the pages itself, so animating again afterwards would
// play the change twice; those navigations are swapped instantly.
const IS_IOS =
  /iP(hone|ad|od)/.test(navigator.userAgent) ||
  (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

// '/about-us.html' -> '/about-us', '/index.html' -> '/'. The 404 page keeps its
// extension (GitHub Pages serves it for any unknown path).
export function cleanPath(pathname) {
  if (pathname.endsWith('/index.html'))
    return pathname.slice(0, -'index.html'.length);
  if (pathname.endsWith('.html') && !pathname.endsWith('/404.html'))
    return pathname.slice(0, -'.html'.length);
  return pathname;
}

const pathKey = url => cleanPath(url.pathname) + url.search;

// One of our HTML pages? (not an image, PDF, sitemap, …)
function isPageUrl(url) {
  if (url.origin !== location.origin) return false;
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return false;
  const last = url.pathname.split('/').pop();
  return !/\.[a-z0-9]+$/i.test(last) || /\.html?$/i.test(last);
}

// The page URL a click / hover on `target` points at, or null if the browser
// should handle it natively.
function pageLink(target) {
  const a = target instanceof Element ? target.closest('a[href]') : null;
  if (!a || a.closest('[data-no-instant]')) return null;
  if (a.hasAttribute('download') || a.hasAttribute('data-no-swap')) return null;
  if (a.target && a.target !== '_self') return null;
  const url = new URL(a.href, location.href);
  return isPageUrl(url) ? url : null;
}

function dataSaver() {
  const c = navigator.connection;
  return (
    document.hidden ||
    !navigator.onLine ||
    c?.saveData ||
    ['slow-2g', '2g', '3g'].includes(c?.effectiveType)
  );
}

/* ---------- fetching & prefetching ---------- */

function fetchPage(url) {
  const key = pathKey(url);
  if (pages.has(key)) return pages.get(key);
  const request = fetch(url.href, { headers: { Accept: 'text/html' } }).then(
    res => {
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const type = res.headers.get('content-type') || '';
      if (!type.includes('text/html')) throw new Error('not an HTML page');
      if (new URL(res.url).origin !== location.origin)
        throw new Error('redirected off-site');
      return res.text();
    },
  );
  // Failures are not kept: the next attempt (or the fallback) refetches.
  request.catch(() => pages.delete(key));
  pages.set(key, request);
  if (pages.size > PAGE_CACHE_MAX) pages.delete(pages.keys().next().value);
  return request;
}

// Let the browser select the same format, size and density as the page.
// Detached pictures don't execute destination code or load the whole gallery.
function warmImages(html) {
  if (dataSaver()) return;
  const doc = new DOMParser().parseFromString(html, 'text/html');
  const first = doc.querySelector('main picture img[fetchpriority="high"]');
  if (!first) return;
  const key = first.parentNode.innerHTML;
  if (warmed.has(key)) return;
  const picture = document.createElement('picture');
  for (const source of first.parentNode.querySelectorAll('source')) {
    picture.appendChild(document.importNode(source, true));
  }
  const image = new Image();
  image.decoding = 'async';
  image.fetchPriority = 'low';
  picture.appendChild(image);
  if (first.sizes) image.sizes = first.sizes;
  if (first.srcset) image.srcset = first.srcset;
  image.src = first.getAttribute('src');
  warmed.set(key, picture);
  if (warmed.size > 4) warmed.delete(warmed.keys().next().value);
}

function prefetch(url) {
  // Only public static links. Never speculate about cargo data or other queries.
  if (!url || dataSaver() || url.search || pathKey(url) === currentPath) return;
  if (
    url.pathname !== localPath(url.pathname) ||
    !/^\/(?:[a-z-]+)?$/.test(localPath(url.pathname, 'sr'))
  )
    return;
  fetchPage(url)
    .then(warmImages)
    .catch(() => {});
}

let hoverTimer;
let viewportTimer;
let observer;
const timers = new Map();
function stopHints() {
  clearTimeout(hoverTimer);
  clearTimeout(viewportTimer);
  observer?.disconnect();
  for (const timer of timers.values()) clearTimeout(timer);
  timers.clear();
}
function idlePrefetch() {
  stopHints();
  if (dataSaver() || !window.IntersectionObserver) return;
  viewportTimer = setTimeout(() => {
    let count = 0;
    observer = new IntersectionObserver(
      entries => {
        for (const { target, intersectionRatio } of entries) {
          clearTimeout(timers.get(target));
          timers.delete(target);
          if (intersectionRatio < 0.5 || count >= 2) continue;
          timers.set(
            target,
            setTimeout(() => {
              timers.delete(target);
              observer.unobserve(target);
              if (count++ < 2) prefetch(pageLink(target));
            }, 350),
          );
        }
      },
      { threshold: 0.5 },
    );
    document
      .querySelectorAll(
        'main .shortcut, main .service-card, main .tool-nav a:not([aria-current])',
      )
      .forEach(link => observer.observe(link));
  }, 1200);
}

/* ---------- scrolling ---------- */

// The site scrolls smoothly (CSS scroll-behavior); these jumps must be instant
// so they happen under the fade, not as a visible scroll.
function instantly(fn) {
  const style = document.documentElement.style;
  style.scrollBehavior = 'auto';
  fn();
  style.scrollBehavior = '';
}

function jumpTo(top) {
  instantly(() => window.scrollTo({ top, left: 0, behavior: 'instant' }));
}

function jumpToHash(hash) {
  if (!hash) return false;
  let target = null;
  try {
    target = document.getElementById(decodeURIComponent(hash.slice(1)));
  } catch {
    /* malformed hash */
  }
  if (!target) return false;
  instantly(() =>
    target.scrollIntoView({ block: 'start', behavior: 'instant' }),
  );
  return target;
}

// history.scrollRestoration is "manual" (Back/Forward are ours), which would
// also drop the scroll position on a reload or a hard Back/Forward (bfcache
// miss). Keep that behaviour by hand: the position is saved on pagehide under
// the history entry's id + path, and restored when a document loads with that
// same entry state (history.state survives reloads; a fresh visit has none).
const storageKey = () => `${SCROLL_KEY}${currentId}:${currentPath}`;

function saveScrollForReload() {
  try {
    sessionStorage.setItem(storageKey(), String(window.scrollY));
  } catch {
    /* storage unavailable */
  }
}

function restoreSavedScroll() {
  try {
    const y = Number(sessionStorage.getItem(storageKey()));
    if (y > 0) jumpTo(y);
  } catch {
    /* storage unavailable */
  }
}

/* ---------- progress bar (slow navigations only) ---------- */

function progressStart() {
  navStarted = performance.now();
  document.documentElement.classList.add('is-navigating');
}

function progressEnd() {
  document.documentElement.classList.remove('is-navigating');
  // The bar only became visible if the fetch outlived its delay; then let it
  // complete and fade instead of vanishing mid-way.
  if (progressEl && performance.now() - navStarted > PROGRESS_DELAY_MS) {
    progressEl.classList.add('is-done');
    setTimeout(() => progressEl.classList.remove('is-done'), 400);
  }
}

/* ---------- the swap ---------- */

function syncHead(doc) {
  document.title = doc.title;
  const copy = (selector, attr) => {
    const from = doc.querySelector(selector);
    const to = document.querySelector(selector);
    if (from && to) to.setAttribute(attr, from.getAttribute(attr) || '');
  };
  copy('meta[name="description"]', 'content');
  copy('link[rel="canonical"]', 'href');
  for (const tag of doc.querySelectorAll(
    'meta[property^="og:"], meta[name^="twitter:"]',
  )) {
    const attr = tag.hasAttribute('property') ? 'property' : 'name';
    copy(`meta[${attr}="${tag.getAttribute(attr)}"]`, 'content');
  }
  for (const tag of doc.querySelectorAll('link[hreflang]'))
    copy('link[hreflang="' + tag.hreflang + '"]', 'href');
  const ldFrom = doc.querySelector('#ld-localbusiness');
  const ldTo = document.querySelector('#ld-localbusiness');
  if (ldFrom && ldTo) ldTo.textContent = ldFrom.textContent;
}

// Give the new page's eager hero image (fetchpriority="high") a moment to
// decode so it doesn't pop in mid-fade — but never hold the swap for long.
function settleImages(main) {
  const pending = Array.from(
    main.querySelectorAll('img[fetchpriority="high"]'),
  ).filter(img => !img.complete);
  if (!pending.length) return Promise.resolve();
  return Promise.race([
    Promise.all(pending.map(img => img.decode().catch(() => {}))),
    wait(IMAGE_WAIT_MS),
  ]);
}

// A frozen copy of what was on screen: the old <main> (plus a copy of the
// footer, in case it was in view) pinned over the viewport at the scroll
// offset it had. It sits above the new page and below the navbar.
function buildGhost(oldMain, top, visibleFooter) {
  const ghost = document.createElement('div');
  ghost.className = 'page-ghost';
  ghost.setAttribute('aria-hidden', 'true');
  ghost.inert = true;
  const inner = document.createElement('div');
  inner.className = 'page-ghost__inner';
  inner.style.transform = `translate3d(0, ${top}px, 0)`;
  oldMain.removeAttribute('id');
  oldMain.removeAttribute('tabindex');
  oldMain.classList.add('arrived');
  inner.appendChild(oldMain);
  if (visibleFooter) {
    const copy = visibleFooter.cloneNode(true);
    copy.removeAttribute('id');
    // Keep references to the original SVG definitions during the short fade.
    copy.querySelectorAll('[id]').forEach(el => el.removeAttribute('id'));
    inner.appendChild(copy);
  }
  ghost.appendChild(inner);
  return ghost;
}

function clearGhosts() {
  document.querySelectorAll('.page-ghost').forEach(g => g.remove());
}

async function fadeGhost(ghost) {
  const anim = ghost.animate([{ opacity: 1 }, { opacity: 0 }], {
    duration: GHOST_FADE_MS,
    easing: 'cubic-bezier(0.4, 0, 0.2, 1)',
    fill: 'forwards',
  });
  await anim.finished.catch(() => {});
  ghost.remove();
}

// Replace <main>, sync the head/URL/nav state, position the viewport and
// re-run the page modules. Synchronous on purpose: everything lands in one
// frame, so nothing can flash in half-done. With `ghost`, the old view is put
// back on top as a frozen layer in that same frame and returned for fading.
function commit(doc, url, { push, entry, ghost = false }) {
  // Search may have opened while the destination was still downloading.
  closeFinder();
  const old = document.querySelector('main');
  const oldTop = ghost ? old.getBoundingClientRect().top : 0;
  const footer = ghost && document.querySelector('#site-footer');
  const visibleFooter =
    footer && footer.getBoundingClientRect().top < window.innerHeight
      ? footer
      : null;
  const next = document.adoptNode(doc.querySelector('main'));
  // The old <main> leaves the document before the page modules run, so they
  // only ever see the new content.
  next.classList.add('arrived');
  old.replaceWith(next);
  syncHead(doc);
  setActiveNav(slugFromPath(url.pathname));

  let savedScroll = null;
  if (push) {
    const href = cleanPath(url.pathname) + url.search + url.hash;
    history.pushState({ id: ++entryId }, '', href);
    currentId = entryId;
  } else {
    currentId = entry;
    if (location.pathname !== url.pathname)
      history.replaceState(history.state, '', url);
    savedScroll = scrollPositions.get(entry);
  }
  currentPath = pathKey(url);

  // Build the ghost before scrolling: it copies the footer as it stands.
  const ghostEl = ghost ? buildGhost(old, oldTop, visibleFooter) : null;

  try {
    onPageReady(next);
  } catch (err) {
    console.error('[navigation] page init failed', err);
  }

  // Back/Forward restore where the visitor was; a #hash scrolls to its
  // target; everything else starts at the top.
  let destination;
  if (typeof savedScroll === 'number') jumpTo(savedScroll);
  else {
    destination = jumpToHash(url.hash);
    if (!destination) jumpTo(0);
  }
  syncNavScroll();
  // Measure visibility only once the destination has its final scroll offset.
  initReveal();

  idlePrefetch();
  if (ghostEl) document.body.appendChild(ghostEl);

  // Focus the new content so keyboard / screen-reader users continue from
  // the page, not from the navbar.
  // A calculator can be inert until its module arrives. Place focus just
  // outside it so the next Tab reaches the form without a delayed focus jump.
  const target = destination && next.contains(destination) ? destination : next;
  const focus = target.closest('[inert]')?.parentElement || target;
  if (!focus.hasAttribute('tabindex') && focus.tabIndex < 0)
    focus.setAttribute('tabindex', '-1');
  // A photo deep link can open its own modal. Keep its focus inside.
  if (!next.querySelector('dialog[open]')) focus.focus({ preventScroll: true });
  return { next, ghost: ghostEl };
}

async function navigate(url, { push = true, entry = 0 } = {}) {
  url.pathname = localPath(url.pathname);
  const seq = ++navSeq;
  scrollPositions.set(currentId, window.scrollY); // remember for Back
  progressStart();

  const viaMenu = isMenuOpen();
  const motion =
    !!Element.prototype.animate && !reducedMotion() && (push || !IS_IOS);
  // Light up the tapped item right away; the menu stays put while we load.
  if (viaMenu && push) setActiveNav(slugFromPath(url.pathname));

  let doc;
  try {
    const html = await fetchPage(url);
    doc = new DOMParser().parseFromString(html, 'text/html');
    if (!doc.querySelector('main')) throw new Error('no <main> in response');
  } catch (err) {
    if (seq !== navSeq) return;
    if (push && navigator.onLine === false) {
      progressEnd();
      closeMenu();
      setActiveNav(slugFromPath(location.pathname));
      document.querySelector('.network-note')?.remove();
      const note = document.createElement('p');
      note.setAttribute('role', 'status');
      note.className = 'network-note';
      note.textContent = t('net.missing');
      document.body.append(note);
      setTimeout(() => note.remove(), 5000);
      return;
    }
    // Let the browser do a full navigation: it shows the real page / error.
    if (push) location.href = url.href;
    else location.reload();
    return;
  }
  if (seq !== navSeq) return; // a newer click took over
  progressEnd();
  clearGhosts(); // a previous transition still fading: drop it

  if (viaMenu) {
    // The open menu covers the whole screen: swap the page underneath it,
    // give the hero image a moment, then lift the menu off the new page.
    unlockMenuScroll();
    const { next } = commit(doc, url, { push, entry });
    if (motion) await settleImages(next);
    if (seq !== navSeq) return;
    closeMenu({ restoreFocus: false });
    return;
  }

  const { next, ghost } = commit(doc, url, { push, entry, ghost: motion });
  if (!ghost) return;
  await settleImages(next); // the ghost still shows the old view meanwhile
  if (!ghost.isConnected) return; // superseded
  await fadeGhost(ghost);
}

/* ---------- events ---------- */

function onClick(e) {
  if (e.defaultPrevented || e.button !== 0) return;
  currentPath = pathKey(location);
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  const url = pageLink(e.target);
  if (!url) return;
  if (pathKey(url) === currentPath) {
    ++navSeq;
    progressEnd();
    // A previous tap in the menu may have highlighted a pending destination.
    setActiveNav(slugFromPath(location.pathname));
    if (url.hash) {
      closeMenu();
      return; // let the browser scroll to the in-page anchor
    }
    // Same page again (e.g. the logo on Home): back to top, no reload.
    e.preventDefault();
    closeMenu();
    if (location.hash) history.replaceState(history.state, '', currentPath);
    window.scrollTo({
      top: 0,
      behavior: reducedMotion() ? 'instant' : 'smooth',
    });
    return;
  }
  e.preventDefault();
  navigate(url, { push: true });
}

function onPopState(e) {
  const url = new URL(location.href);
  const id = e.state && typeof e.state.id === 'number' ? e.state.id : null;
  if (pathKey(url) === currentPath) {
    // Native fragment jumps may create entries without an id.
    closeMenu({ restoreFocus: false });
    ++navSeq;
    progressEnd();
    setActiveNav(slugFromPath(location.pathname));
    scrollPositions.set(currentId, window.scrollY);
    currentId = id ?? ++entryId;
    if (id === null) history.replaceState({ id: currentId }, '', url);
    else if (scrollPositions.has(id)) jumpTo(scrollPositions.get(id));
    else if (!jumpToHash(url.hash)) jumpTo(0);
    return;
  }
  navigate(url, { push: false, entry: id === null ? ++entryId : id });
}

function onIntent(e) {
  if (!(e.metaKey || e.ctrlKey || e.shiftKey || e.altKey))
    prefetch(pageLink(e.target));
}

export function initNavigation(onReady) {
  onPageReady = onReady;
  if (!window.fetch || !window.DOMParser || !history.pushState) return;
  // A 404 response has its own base URL and noindex tag. Leave it natively.
  if (document.querySelector('meta[name="robots"][content="noindex"]')) return;

  history.scrollRestoration = 'manual';
  // Keep the address bar on the clean, extension-less URL even when someone
  // opens a .html path directly (typed, old bookmark, external link), and tag
  // this entry so Back can find its way home. An entry that already carries
  // our state is a reload / hard Back-Forward of a page from this session.
  const prior = history.state;
  const revisit = !!prior && typeof prior.id === 'number';
  entryId = currentId = revisit ? prior.id : 0;
  const { pathname, search, hash } = location;
  const clean = cleanPath(pathname);
  history.replaceState({ id: currentId }, '', clean + search + hash);
  currentPath = clean + search;
  if (revisit) restoreSavedScroll();

  claimMenuClose(); // we close the mobile menu, timed with the swap

  progressEl = document.createElement('div');
  progressEl.className = 'page-progress';
  progressEl.setAttribute('aria-hidden', 'true');
  document.body.appendChild(progressEl);

  document.addEventListener('site-language', () => {
    ++navSeq;
    progressEnd();
    clearGhosts();
    currentPath = pathKey(location);
    setActiveNav(slugFromPath(location.pathname));
    idlePrefetch();
  });
  document.addEventListener('click', onClick);
  window.addEventListener('popstate', onPopState);
  window.addEventListener('pagehide', saveScrollForReload);
  document.addEventListener('pointerover', e => {
    if (e.pointerType !== 'mouse') return;
    clearTimeout(hoverTimer);
    const url = pageLink(e.target);
    if (url) hoverTimer = setTimeout(() => prefetch(url), 80);
  });
  document.addEventListener('pointerout', () => clearTimeout(hoverTimer));
  document.addEventListener('pointerdown', e => {
    if (e.pointerType === 'mouse' && e.button === 0) onIntent(e);
  });
  document.addEventListener('focusin', onIntent);
  document.addEventListener('visibilitychange', idlePrefetch);
  window.addEventListener('pagehide', stopHints);
  window.addEventListener('pageshow', event => {
    if (event.persisted) idlePrefetch();
  });
  idlePrefetch();
}
