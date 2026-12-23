import artwork from '../img/actros.svg';
import backdrop from './delivery.html';
import { t } from './i18n.js';

export function initDelivery(scene, pinPage) {
  // Both parts are static assets bundled with this module.
  scene.innerHTML = backdrop.replace('<!--truck-->', () => artwork);
  for (const control of scene.querySelectorAll('[data-i18n-aria]'))
    control.setAttribute('aria-label', t(control.dataset.i18nAria));
  const part = s => scene.querySelector(s);
  const rig = part('.run__rig');
  const box = part('.run__delivery');
  const cab = part('[data-kv-cab]');
  const rims = Array.from(rig.querySelectorAll('[data-kv-rim]'), el => [
    el,
    Number(el.dataset.kvRim),
  ]);
  const arrow = part('.run__arrow');
  const glow = part('.run__glow');
  const lift = part('.run__lift');
  const strut = part('.run__lift i');
  const brake = part('[data-kv-brake]');
  const beam = part('.run__light');
  const pool = part('.run__pool');
  const cargo = part('.run__cargo');
  const replay = part('.run__again');
  const sign = part('.run__sign div');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  // Geometry is recalculated only on resize and at the start of each trip.
  let travel, scale, size, floor, pull, speed, duration, exit, signX;
  let frame = 0;
  let lastFrame, elapsed;
  let complete = false;
  let inView = false;
  let departing = false;
  const exitTime = 500;

  function dimensions() {
    const w = rig.getBoundingClientRect().width;
    size = box.getBoundingClientRect().width;
    pull = Math.min(w * 0.148, scene.clientWidth * 0.063);
    travel = rig.offsetLeft + w * 1.26 - pull;
    floor = w * 0.0835;
    scale = Math.max(1, w) / 960;
    speed = scene.clientWidth < 740 ? 1720 : 2030;
    duration = speed + 2440;
    exit = scene.clientWidth - rig.offsetLeft + w * 0.09;
    signX = sign.parentElement.offsetLeft + sign.offsetWidth / 2;
    box.style.marginLeft = -pull + 'px';
  }
  const detail = part('.run__detail');
  if (typeof detail.showModal === 'function') {
    let restoreScroll;
    function closeDetail() {
      if (detail.open) detail.close();
      restoreScroll?.();
      restoreScroll = null;
    }
    rig.setAttribute('aria-haspopup', 'dialog');
    rig.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
        return;
      event.preventDefault();
      if (!complete || detail.open) return;
      rig.focus({ preventScroll: true });
      restoreScroll = pinPage();
      try {
        detail.showModal();
      } finally {
        if (!detail.open) closeDetail();
      }
    });
    detail.addEventListener('click', event => {
      if (event.target === detail || event.target.closest('button'))
        closeDetail();
    });
    detail.addEventListener('cancel', closeDetail);
    detail.addEventListener('close', () => {
      if (!detail.open) closeDetail();
    });
    window.addEventListener('popstate', closeDetail, true);
    window.addEventListener('pagehide', closeDetail, true);
  }
  const clamp = n => Math.max(0, Math.min(1, n));
  const ease = n => {
    const t = clamp(n);
    return t * t * (3 - 2 * t);
  };
  const place = (el, x, y) =>
    (el.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0)');
  function roll(distance) {
    for (const [el, r] of rims) {
      el.setAttribute(
        'transform',
        'rotate(' + ((distance / (r * scale)) * 180) / Math.PI + ')',
      );
    }
  }
  function depart(time) {
    const u = clamp(time / exitTime);
    const advance = exit * u * u;
    place(rig, advance, 0);
    roll(travel + pull + advance);
    cab.setAttribute(
      'transform',
      'rotate(' + -0.88 * Math.sin(u * Math.PI) + ' 806 239)',
    );
    box.style.opacity = 1 - ease(u * 1.6);
  }
  function paint(time) {
    const t = time - speed;
    const u = clamp(time / speed);
    // Keep rolling until the last third of the approach. The derivative
    // reaches zero at the delivery point, including when a frame is skipped.
    const arrival = (4 * u - u * u * u * u) / 3;
    const clear = ease((t - 1740) / 690);
    const distance = travel * arrival + pull * clear;
    const x = distance - travel - pull;
    const dip = ease((t + 480) / 480) * (1 - ease(t / 235));
    const rebound =
      t > 0 && t < 440 ? Math.sin(t * 0.024) * Math.exp(-t / 122) : 0;
    const pitch =
      dip * 0.9 - rebound * 1.3 - 0.5 * Math.sin(clear * 2 * Math.PI);
    place(rig, x, u < 1 ? 0.29 * Math.sin(x * 0.056) * (1 - u) : 0);
    if (u < 1 || t < 30 || clear > 0) roll(distance);
    const headlight = distance - scale * 960 * 0.28;
    sign.style.setProperty(
      '--beam',
      ease(1 - Math.abs((signX - headlight) / (scale * 960) - 0.16) / 0.27),
    );
    cab.setAttribute('transform', 'rotate(' + pitch + ' 806 239)');
    const stop = ease((t + 540) / 200) * (1 - ease((t - 1520) / 270));
    brake.style.opacity = 0.12 + stop * 0.83;
    beam.style.opacity = 0.9 - 0.46 * stop - 0.28 * clear;
    pool.style.opacity = 1 - 0.34 * stop;
    // The lift extends at bed height. The pallet slides out from behind
    // the side curtain, drops with the bed, then stays on the road.
    const extend = ease((t - 30) / 290);
    const slide = ease((t - 310) / 495);
    const lower = ease((t - 825) / 495);
    const retract = ease((t - 1400) / 310);
    const rest =
      t > 1320 && t < 1575
        ? Math.abs(Math.sin((t - 1320) * 0.023)) * Math.exp(-(t - 1320) / 85)
        : 0;
    lift.style.transform =
      'translateY(' +
      (floor - 3) * lower +
      'px) scaleX(' +
      extend * (1 - retract) +
      ')';
    const jack = floor * 0.51 - (floor - 3) * lower;
    strut.style.transform =
      'translateY(' +
      jack +
      'px) rotate(' +
      Math.atan2(jack, size * 0.84) +
      'rad)';
    place(
      box,
      (1 - slide) * size * 1.14,
      -(floor + 4) * (1 - lower) - rest * 2.7,
    );
    box.style.visibility = slide > 0 ? 'visible' : 'hidden';
    box.style.clipPath =
      slide === 1 ? 'none' : 'inset(-5px ' + (1 - slide) * 100 + '% -5px 0)';
    const up = ease((t - 1530) / 182) * (1 - ease((t - 1712) / 210));
    arrow.setAttribute('transform', 'translate(0 ' + -up * 9 + ')');
    glow.style.opacity =
      ease((t - 1330) / 110) * (1 - 0.66 * ease((t - 1440) / 540));
  }
  function settled() {
    cancelAnimationFrame(frame);
    frame = 0;
    complete = true;
    departing = false;
    box.style.removeProperty('opacity');
    paint(duration);
    scene.removeAttribute('data-moving');
    cargo.disabled = false;
    rig.removeAttribute('tabindex');
    replay.removeAttribute('aria-disabled');
  }
  function tick(now) {
    // A long main-thread stall must not skip the entire unload sequence.
    elapsed += Math.max(0, Math.min(100, now - lastFrame));
    lastFrame = now;
    if (elapsed >= duration) return settled();
    if (departing && elapsed < 0) depart(elapsed + exitTime);
    else {
      if (departing) {
        departing = false;
        box.style.removeProperty('opacity');
      }
      paint(Math.max(0, elapsed));
    }
    frame = requestAnimationFrame(tick);
  }
  function play() {
    if (frame || reduce.matches || document.hidden) return;
    departing = complete;
    complete = false;
    dimensions();
    replay.setAttribute('aria-disabled', 'true');
    cargo.disabled = true;
    rig.tabIndex = -1;
    scene.setAttribute('data-moving', '');
    lastFrame = performance.now();
    elapsed = departing ? -exitTime : 0;
    if (!departing) paint(0);
    frame = requestAnimationFrame(tick);
  }
  replay.addEventListener('click', play);
  cargo.addEventListener('click', () => {
    const main = document.querySelector('main');
    main.setAttribute('tabindex', '-1');
    main.focus({ preventScroll: true });
    window.scrollTo({
      top: 0,
      behavior: reduce.matches ? 'instant' : 'smooth',
    });
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && frame) settled();
    else if (inView && !complete) play();
  });
  window.addEventListener('pagehide', () => {
    if (frame) settled();
  });
  dimensions();
  if (typeof ResizeObserver !== 'undefined')
    new ResizeObserver(() => {
      dimensions();
      if (complete) paint(duration);
    }).observe(scene);
  reduce.addEventListener?.('change', () => {
    replay.hidden = reduce.matches;
    if (reduce.matches) settled();
  });
  replay.hidden = reduce.matches;
  if (reduce.matches || !('IntersectionObserver' in window)) return settled();
  paint(0);
  cargo.disabled = true;
  rig.tabIndex = -1;
  const observer = new IntersectionObserver(
    ([entry]) => {
      inView = entry.intersectionRatio >= 0.56;
      if (inView && !complete) play();
      else if (!entry.isIntersecting && frame) settled();
    },
    { threshold: [0, 0.56] },
  );
  observer.observe(scene);
}
