// An axonometric view and a floor plan use the same positions, in centimetres.
// All coordinates come from the validated packing model. No external assets.
import { DECK, deckPlan } from './shipment.js';

const palette = [
  ['#ffe2a1', '#f6ac3b', '#ca7423'],
  ['#b2e3ff', '#61b6ed', '#2880bd'],
  ['#abeede', '#53cfb4', '#248e7e'],
  ['#ffd4c7', '#fa9177', '#c55a45'],
  ['#ded4ff', '#b29dfc', '#7964bc'],
  ['#d4efa6', '#91c452', '#548e3b'],
  ['#ffcde2', '#f797be', '#bf537d'],
  ['#e7edf5', '#b4c6de', '#7a92b1'],
];
export function groupColor(i) {
  return palette[i][1];
}

const { length: L, width: W } = DECK;
const point = (x, y, z = 0) =>
  [120 + x * 0.54 - y * 0.4, 141 + x * 0.073 + y * 0.24 - z * 0.49].map(n =>
    Number(n.toFixed(2)),
  );
const poly = (color, ...corners) =>
  `<polygon fill="${color}" points="${corners.map(p => point(...p).join(',')).join(' ')}"/>`;
function plane(color, x, y, z, l, w) {
  return poly(
    color,
    [x, y, z],
    [x + l, y, z],
    [x + l, y + w, z],
    [x, y + w, z],
  );
}
function block(colors, x, y, z, l, w, h) {
  return (
    plane(colors[0], x, y, z + h, l, w) +
    poly(
      colors[1],
      [x, y + w, z],
      [x + l, y + w, z],
      [x + l, y + w, z + h],
      [x, y + w, z + h],
    ) +
    poly(
      colors[2],
      [x + l, y, z],
      [x + l, y + w, z],
      [x + l, y + w, z + h],
      [x + l, y, z + h],
    )
  );
}
function wheel(x, y) {
  const [a, b] = point(x, y, -65);
  return `<g transform="translate(${a} ${b}) skewY(7)">
   <ellipse cx="9" cy="-6" rx="26" ry="27" fill="#060f1b"/>
   <circle r="26.5" fill="#122133" stroke="#69809a" stroke-width="1.5"/>
   <circle r="17" fill="#081528"/><circle r="14" fill="#b5c8dc"/>
   <circle r="9" fill="#355373" stroke="#5d7593" stroke-width="5" stroke-dasharray="3 4"/>
   <circle r="4.5" fill="#e1eaf4"/>
 </g>`;
}
const steel = ['#d2dfed', '#94adcb', '#627e9f'];
function flatbed() {
  const frame = ['#345477', '#466582', '#233c57'];
  let art = plane('#020f2045', -15, -8, -123, L + 28, 260);
  for (const y of [62, 208]) {
    art +=
      block(frame, 255, y, -116, 21, 24, 90) +
      block(steel, 246, y - 5, -120, 38, 34, 6);
    for (const x of [966, 1078, 1190]) art += wheel(x, y);
  }
  art += block(frame, 30, 15, -42, L - 50, 210, 29);
  art +=
    block(steel, 398, 218, -76, 368, 8, 17) +
    block(steel, 398, 218, -50, 368, 8, 17);
  art +=
    block(frame, 1324, 10, -86, 22, 222, 70) +
    block(steel, 1324, 0, -94, 32, 240, 13);
  art += block(steel, 0, 0, -23, L, W, 23);
  art += plane('#47637f', 6, 6, 0, L - 12, W - 12);
  for (let i = 8; i < L - 6; i += 40)
    art += plane('#8eacca', i, 6, 0, 1.4, W - 12);
  for (let i = 40; i < W; i += 40)
    art += plane('#819db8', 6, i, 0, L - 12, 1.2);
  for (let x = 28; x < L - 32; x += 105) {
    art += poly(
      '#e7eef8',
      [x, W, -8],
      [x + 56, W, -8],
      [x + 56, W, -15],
      [x, W, -15],
    );
    art += poly(
      '#f7ab2f',
      [x + 64, W, -7],
      [x + 78, W, -7],
      [x + 78, W, -16],
      [x + 64, W, -16],
    );
  }
  for (const y of [7, 171])
    art += poly(
      '#ff6348',
      [L, y, -4],
      [L, y + 61, -4],
      [L, y + 61, -18],
      [L, y, -18],
    );
  return art;
}

function crate({ x, y, length: l, width: w, height, group }) {
  const h = Math.min(height, 270),
    pad = Math.min(1.7, w * 0.04, l * 0.04);
  const base = Math.min(h * 0.11, 12);
  x += pad;
  y += pad;
  l -= pad * 2;
  w -= pad * 2;
  let art = block(['#bc8952', '#a16b3a', '#764c2b'], x, y, 0, l, w, base);
  art += block(palette[group], x, y, base, l, w, h - base);
  if (l >= 35 && w >= 25 && h > 25) {
    const a = x + l * 0.46,
      b = x + l * 0.54;
    art += plane('#ffffff7a', a, y, h, b - a, w);
    art += poly(
      '#fffcdf85',
      [a, y + w, base],
      [b, y + w, base],
      [b, y + w, h],
      [a, y + w, h],
    );
    art += poly(
      '#fff9ec',
      [x + l * 0.1, y + w, h * 0.7],
      [x + l * 0.32, y + w, h * 0.7],
      [x + l * 0.32, y + w, h * 0.88],
      [x + l * 0.1, y + w, h * 0.88],
    );
    art += plane(
      '#ffffff30',
      x + l * 0.02,
      y + w * 0.94,
      h,
      l * 0.96,
      w * 0.06,
    );
  }
  return '<g data-piece>' + art + '</g>';
}

// Adjacent pieces can hide one another in projection. Draw rear pieces first.
function depthOrder(list) {
  const remaining = new Set(list);
  const result = [];
  while (remaining.size) {
    let candidate;
    for (const a of remaining) {
      candidate = a;
      if (
        ![...remaining].some(
          b =>
            a !== b &&
            ((b.x + b.length <= a.x && b.y < a.y + a.width) ||
              (b.y + b.width <= a.y && b.x < a.x + a.length)),
        )
      )
        break;
    }
    remaining.delete(candidate);
    result.push(candidate);
  }
  return result;
}

let bed;
function perspective(boxes) {
  bed ??= flatbed();
  const h = Math.min(270, Math.max(150, ...boxes.map(b => b.height)));
  const top = Math.max(0, Math.round(130 - 0.48 * h));
  return `<svg aria-hidden="true" viewBox="0 ${top} 874 ${370 - top}" preserveAspectRatio="xMidYMid meet">${bed}
  <g stroke="#0a224036" stroke-width="1" stroke-linejoin="round">${depthOrder(boxes).map(crate).join('')}</g></svg>`;
}
function overhead(boxes, numbered) {
  const lines = Array.from(
    { length: 13 },
    (_, i) => `M${100 * (i + 1)} 0v240`,
  ).join('');
  return `<svg aria-hidden="true" viewBox="-16 -32 1392 304">
  <rect x="-7" y="-7" width="1374" height="254" rx="6" fill="#324f6b" stroke="#ccdcec" stroke-width="12"/>
  <path d="${lines} M0 120h1360" fill="none" stroke="#7491ac" stroke-width="2"/>
  ${boxes
    .map(({ x, y, length: l, width: w, group }) => {
      const size = Math.min(42, l * 0.57, w * 0.57);
      const label =
        numbered && size > 15
          ? `<text x="${x + l / 2}" y="${y + w / 2}" dy=".36em" text-anchor="middle" fill="#061c35" font-size="${size}" font-weight="800">${group + 1}</text>`
          : '';
      return `<rect x="${x}" y="${y}" width="${l}" height="${w}" fill="${groupColor(group)}" stroke="#192e48" stroke-width="${Math.min(3, l / 5, w / 5)}"/>${label}`;
    })
    .join('')}
 </svg>`;
}
// Weight, language and active-tab changes should not rebuild hundreds of SVG
// elements or restart an animation. Detached diagrams can be collected.
const drawings = new WeakMap();
export function drawDeck(host, load, topView = false) {
  const shape = JSON.stringify(
    load?.lines.map(({ values: v }) => [v.units, v.length, v.width, v.height]),
  );
  const last = drawings.get(host);
  if (last && last.shape === shape && last.topView === topView)
    return last.count;
  const plan = load && deckPlan(load);
  const boxes = plan?.boxes || [];
  host.innerHTML = topView
    ? overhead(boxes, load?.lines.length > 1)
    : perspective(boxes);
  const count = plan?.boxes.length ?? null;
  drawings.set(host, { shape, topView, count });
  return count;
}

export function previewArrival(host) {
  if (
    !Element.prototype.animate ||
    matchMedia('(prefers-reduced-motion: reduce)').matches
  )
    return;
  const pieces = host.querySelectorAll('[data-piece]');
  pieces.forEach((unit, index) => {
    unit.animate(
      [
        { opacity: 0, transform: 'translate(24px, -20px)' },
        { opacity: 1, transform: 'translate(0, 0)' },
      ],
      {
        duration: 270,
        delay: index * Math.min(26, 340 / pieces.length),
        easing: 'cubic-bezier(.16,.76,.35,1)',
        fill: 'backwards',
      },
    );
  });
}
