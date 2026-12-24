import { t } from './i18n.js';
import { copyFrom } from './tool-ui.js';

// Filter and selection belong to an existing navigation entry. Opening a
// photo never changes a route, creates a second router or loses page scroll.
const visits = new Map();
const interval = 5000;
let dispose;

// Expand the exact cropped rectangle into its original framing without
// stretching the photo. The viewport includes the space around a portrait.
function expandPhoto(shot, viewport) {
  const tile = shot.getBoundingClientRect();
  if (!viewport.animate || tile.top >= innerHeight || tile.bottom <= 0) return;
  const stage = viewport.getBoundingClientRect();
  const img = viewport.querySelector('img').getBoundingClientRect();
  if (!img.width || !img.height) return;
  const scale = Math.max(tile.width / img.width, tile.height / img.height);
  const focus = parseFloat(shot.style.getPropertyValue('--focus')) / 100;
  const offset = (img.height * scale - tile.height) * (0.5 - focus);
  const x = tile.x + tile.width / 2 - stage.x - stage.width / 2;
  const y = tile.y + tile.height / 2 - stage.y - stage.height / 2 + offset;
  const inset = (stage.width - tile.width / scale) / 2;
  const top = stage.height / 2 - (tile.height / 2 + offset) / scale;
  const bottom = stage.height - top - tile.height / scale;
  viewport.animate(
    [
      {
        transform: `translate(${x}px,${y}px) scale(${scale})`,
        clipPath: `inset(${top}px ${inset}px ${bottom}px round 12px)`,
      },
      { transform: 'none', clipPath: 'inset(0px round 0px)' },
    ],
    { duration: 330, easing: 'cubic-bezier(.22,.78,.26,1)' },
  );
}

export function initSlider() {
  dispose?.();
  dispose = undefined;
  const root = document.querySelector('#main .slider');
  if (!root) return;

  const find = selector => root.querySelector(selector);
  const grid = find('.fleet-grid');
  const shots = [...grid.querySelectorAll('.fleet-shot')];
  const filters = find('.fleet-filters');
  const tabs = [...filters.querySelectorAll('button')];
  const start = find('.fleet-start');
  const viewer = find('.viewer');
  const viewport = find('.slider__viewport');
  const toggle = find('.slider__toggle');
  const ring = find('.viewer__progress circle');
  const copy = find('.viewer__copy');
  const url = find('.viewer__url');
  const notice = find('.viewer__notice');
  const zoom = find('.viewer__zoom');
  const strip = find('.dots');
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let entry = history.state?.id ?? 0;
  const saved = visits.get(entry);
  let group = saved?.group || 'all';
  let index = saved?.index ?? 0;
  let visible,
    timer,
    progress,
    feedback,
    drag,
    playing = false;

  function filter(key, animate = false) {
    group = key;
    grid.dataset.filtered = group;
    tabs.forEach(tab =>
      tab.setAttribute('aria-pressed', tab.dataset.filter === key),
    );
    visible = shots.filter(shot => {
      shot.hidden =
        key !== 'all' && !shot.dataset.groups.split(' ').includes(key);
      return !shot.hidden;
    });
    // Put the dedicated shot of the delivery van ahead of the group photo.
    // Keep document order, focus order and the full-screen sequence identical.
    if (key === 'vans') {
      visible.reverse();
      grid.prepend(...visible);
    } else if (grid.firstElementChild !== shots[0]) {
      grid.append(...shots);
    }
    shots.forEach(shot =>
      shot.toggleAttribute('data-lead', shot === visible[0]),
    );
    visible[0].append(start);
    if (!animate) return;
    index = 0;
    find('[data-filter-status]').textContent =
      t('gallery.count') + ' ' + visible.length;
    if (!motion.matches)
      visible.forEach((item, i) => {
        item.animate?.(
          [
            { opacity: 0.65, transform: 'translateY(7px)' },
            { opacity: 1, transform: 'none' },
          ],
          {
            duration: 230,
            delay: Math.min(i, 5) * 24,
            easing: 'ease-out',
            fill: 'backwards',
          },
        );
      });
  }

  filter(group);
  filters.hidden = false;
  filters.addEventListener('click', e => {
    const tab = e.target.closest('button');
    if (tab && tab.dataset.filter !== group) filter(tab.dataset.filter, true);
  });

  // Plain links to the originals still work with JS disabled or no dialog API.
  if (!viewer.showModal) return;
  start.hidden = false;
  const label = (button, key) => {
    button.dataset.i18nAria = key;
    button.setAttribute('aria-label', t(key));
  };
  const caption = shot => shot.querySelector('img').alt;
  const position = () =>
    String(index + 1).padStart(2, '0') +
    ' / ' +
    String(visible.length).padStart(2, '0');

  function play(enable) {
    clearInterval(timer);
    progress?.cancel();
    playing = enable && viewer.open;
    label(toggle, playing ? 'gallery.pause' : 'gallery.play');
    toggle
      .querySelector('path')
      .setAttribute('d', playing ? 'M8 5v14M16 5v14' : 'M7 4v16l13-8Z');
    if (playing && !document.hidden) {
      timer = setInterval(() => show(index + 1, true), interval);
      if (!motion.matches)
        progress = ring.animate?.(
          [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }],
          { duration: interval, iterations: Infinity },
        );
    }
  }
  function stop() {
    if (playing) play(false);
  }

  function magnify(on) {
    if (on) stop();
    viewer.classList.toggle('is-zoomed', on);
    label(zoom, on ? 'gallery.fit' : 'gallery.zoom');
    viewport.scrollLeft = (viewport.scrollWidth - viewport.clientWidth) / 2;
    viewport.scrollTop = (viewport.scrollHeight - viewport.clientHeight) / 2;
  }

  function clearCopy() {
    clearTimeout(feedback);
    notice.textContent = '';
    url.hidden = true;
    url.value = '';
  }
  copy.addEventListener('click', async () => {
    stop();
    clearCopy();
    // Share only the stable photo identifier, independent of filters or order.
    url.value = new URL('gallery#' + visible[index].id, location.href).href;
    await copyFrom(notice, url);
    if (notice.textContent) feedback = setTimeout(clearCopy, 2200);
  });

  // Reuse the grid's format fallbacks, using full resolution only for an
  // opened frame. The thumbnails reuse downloaded previews wherever possible.
  function picture(shot, thumb = false) {
    const copy = shot.querySelector('picture').cloneNode(true);
    const img = copy.querySelector('img');
    img.loading = 'eager';
    img.fetchPriority = thumb ? 'low' : 'high';
    img.draggable = false;
    img.removeAttribute('data-i18n-alt');
    const avif = copy.querySelector('[type="image/avif"]');
    avif.sizes = thumb ? '78px' : img.getAttribute('width') + 'px';
    if (thumb) img.alt = '';
    return copy;
  }
  function thumbnails() {
    strip.replaceChildren(
      ...visible.map((shot, i) => {
        const dot = document.createElement('button');
        dot.type = 'button';
        dot.className = 'dots__dot';
        dot.dataset.slide = i;
        dot.setAttribute('aria-label', t('gallery.photo') + ' ' + (i + 1));
        dot.title = caption(shot);
        dot.style.setProperty(
          '--focus',
          shot.style.getPropertyValue('--focus'),
        );
        dot.append(picture(shot, true));
        return dot;
      }),
    );
  }

  function show(next, automatic = false) {
    if (!automatic) stop();
    clearCopy();
    magnify(false);
    const direction = Math.sign(next - index);
    index = (next + visible.length) % visible.length;
    const shot = visible[index];
    const frame = document.createElement('div');
    frame.className = 'slide';
    frame.setAttribute('aria-hidden', 'false');
    const full = picture(shot);
    const image = full.querySelector('img');
    frame.style.setProperty(
      '--photo-ratio',
      image.getAttribute('width') / image.getAttribute('height'),
    );
    // Keep the existing preview on screen while the original is decoding.
    const preview =
      shot.querySelector('img').currentSrc ||
      strip.children[index].querySelector('img').currentSrc;
    if (preview) {
      const url = 'url("' + preview + '")';
      viewer.style.setProperty('--ambient', url);
      frame.style.backgroundImage = url;
      image.addEventListener(
        'load',
        () => {
          frame.style.backgroundImage = '';
        },
        { once: true },
      );
      image.addEventListener(
        'error',
        () => {
          image.hidden = true;
        },
        { once: true },
      );
    } else viewer.style.removeProperty('--ambient');
    frame.append(full);
    const switching = viewport.firstElementChild;
    viewport.replaceChildren(frame);
    if (!motion.matches && switching) {
      frame.animate?.(
        [
          { opacity: 0.4, transform: `translateX(${direction * 18}px)` },
          { opacity: 1, transform: 'none' },
        ],
        {
          duration: automatic ? 420 : 190,
          easing: 'ease-out',
        },
      );
    }
    find('[data-photo-number]').textContent = position();
    find('[data-photo-name]').textContent = caption(shot);
    if (!automatic)
      find('[data-viewer-status]').textContent =
        position() + ' ' + caption(shot);
    for (const [i, dot] of Array.from(strip.children).entries()) {
      dot.classList.toggle('dots__dot--active', i === index);
      if (i === index) dot.setAttribute('aria-current', 'true');
      else dot.removeAttribute('aria-current');
    }
    const selected = strip.children[index];
    strip.scrollLeft +=
      selected.getBoundingClientRect().left -
      strip.getBoundingClientRect().left -
      (strip.clientWidth - selected.offsetWidth) / 2;
  }
  function open(which, autoplay = false, expand = true) {
    thumbnails();
    viewer.showModal();
    show(which);
    if (expand && !motion.matches) expandPhoto(visible[index], viewport);
    if (autoplay) play(true);
  }

  grid.addEventListener('click', e => {
    const link = e.target.closest('.fleet-shot__link');
    if (
      !link ||
      e.defaultPrevented ||
      e.button !== 0 ||
      e.altKey ||
      e.ctrlKey ||
      e.metaKey ||
      e.shiftKey
    )
      return;
    const which = visible.indexOf(link.closest('.fleet-shot'));
    if (which < 0) return;
    e.preventDefault();
    open(which);
  });
  start.addEventListener('click', () => open(index, true));
  find('.viewer__close').addEventListener('click', () => viewer.close());
  function close() {
    stop();
    clearCopy();
    viewport.getAnimations?.().forEach(animation => animation.cancel());
    drag = null;
    viewport.replaceChildren();
    strip.replaceChildren();
    viewer.style.removeProperty('--ambient');
  }
  viewer.addEventListener('close', () => {
    if (!viewer.open) close();
  });
  find('.slider__btn--left').addEventListener('click', () => show(index - 1));
  find('.slider__btn--right').addEventListener('click', () => show(index + 1));
  toggle.addEventListener('click', () => {
    magnify(false);
    play(!playing);
  });
  zoom.addEventListener('click', () =>
    magnify(!viewer.classList.contains('is-zoomed')),
  );
  strip.addEventListener('click', e => {
    const button = e.target.closest('button');
    if (button) show(Number(button.dataset.slide));
  });
  viewer.addEventListener('keydown', e => {
    if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    const keys = {
      ArrowLeft: index - 1,
      ArrowRight: index + 1,
      Home: 0,
      End: visible.length - 1,
    };
    if (!Object.prototype.hasOwnProperty.call(keys, e.key)) return;
    e.preventDefault();
    show(keys[e.key]);
    if (strip.contains(e.target))
      strip.children[index].focus({ preventScroll: true });
  });
  viewer.addEventListener('click', e => {
    if (e.target === viewer || e.target.classList.contains('viewer__stage'))
      viewer.close();
  });

  // Keep the browser's native pan and pinch gestures. A horizontal drag
  // switches photos, while a tap toggles a scrollable enlarged frame.
  viewport.addEventListener('pointerdown', e => {
    if (e.button !== 0 || !e.isPrimary) {
      drag = null;
      return;
    }
    stop();
    drag = {
      x: e.clientX,
      y: e.clientY,
      id: e.pointerId,
      left: viewport.scrollLeft,
      top: viewport.scrollTop,
      enlarged: viewer.classList.contains('is-zoomed'),
      image: e.target.tagName === 'IMG',
    };
    viewport.setPointerCapture?.(e.pointerId);
  });
  viewport.addEventListener('pointermove', e => {
    if (!drag?.enlarged || drag.id !== e.pointerId || e.pointerType !== 'mouse')
      return;
    viewport.scrollLeft = drag.left + drag.x - e.clientX;
    viewport.scrollTop = drag.top + drag.y - e.clientY;
  });
  viewport.addEventListener('pointercancel', () => {
    drag = null;
  });
  viewport.addEventListener('pointerup', e => {
    if (!drag || drag.id !== e.pointerId) return;
    const { x, y, enlarged, image } = drag;
    drag = null;
    const dx = e.clientX - x,
      dy = e.clientY - y;
    if (!enlarged && Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy))
      show(index + (dx < 0 ? 1 : -1));
    else if (Math.hypot(dx, dy) < 8) {
      if (enlarged || image) magnify(!enlarged);
      else viewer.close();
    }
  });

  function visibility() {
    play(playing);
  }
  function reset() {
    if (viewer.open) viewer.close();
    close();
  }
  // A copied fragment is also a native anchor when scripts are unavailable.
  function linkedPhoto() {
    const shot = shots.find(item => '#' + item.id === location.hash);
    if (!shot) return;
    // A native fragment change can create a new entry without replacing main.
    // Remember that entry for a later return from the calculator or quote.
    entry = history.state?.id ?? entry;
    if (!visible.includes(shot)) filter('all');
    shot.querySelector('a').focus({ preventScroll: true });
    open(visible.indexOf(shot), false, false);
  }
  if (!saved) linkedPhoto();
  window.addEventListener('hashchange', linkedPhoto);
  document.addEventListener('visibilitychange', visibility);
  window.addEventListener('pagehide', reset);
  window.addEventListener('popstate', reset);
  motion.addEventListener?.('change', stop);
  dispose = () => {
    visits.set(entry, { group, index });
    if (visits.size > 12) visits.delete(visits.keys().next().value);
    reset();
    window.removeEventListener('hashchange', linkedPhoto);
    document.removeEventListener('visibilitychange', visibility);
    window.removeEventListener('pagehide', reset);
    window.removeEventListener('popstate', reset);
    motion.removeEventListener?.('change', stop);
  };
}
