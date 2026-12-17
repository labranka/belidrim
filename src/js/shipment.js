// One shipment may contain several different types of packages. Keep one
// set of field names for single items and for previously shared links.
import {
  cargoValues,
  cargoQuery,
  params,
  cargoTotals,
  fixed,
  SCALE,
} from './calculations.js';

export const defaultUnit = {
  units: 4,
  weight: 300,
  length: 120,
  width: 80,
  height: 150,
};
export const MAX_GROUPS = 8;
export const DECK = { length: 1360, width: 240 };
export const DRAW_LIMIT = 120;

export function shipment(inputs) {
  if (!Array.isArray(inputs) || !inputs.length || inputs.length > MAX_GROUPS)
    return null;
  const lines = inputs.map(cargoValues);
  if (lines.some(line => line.errors.length)) return null;
  const groups = lines.map(line => line.values);
  const totals = {
    units: groups.reduce((sum, g) => sum + g.units, 0),
    ...cargoTotals(groups),
  };
  return { lines, totals };
}

// Use one complete five-number record per group. No untrusted text, totals or
// contact fields are ever included in the generated URL or the drawing.
export function shipmentQuery({ lines }) {
  return lines.map(({ values }) => cargoQuery(values)).join('&');
}
export function readShipment(search) {
  const query = new URLSearchParams(search);
  const fields = Object.entries(params).map(([name, key]) => [
    name,
    query.getAll(key),
  ]);
  const count = fields[0][1].length;
  if (
    !count ||
    count > MAX_GROUPS ||
    fields.some(([, values]) => values.length !== count)
  )
    return null;
  return shipment(
    Array.from({ length: count }, (_, i) =>
      Object.fromEntries(fields.map(([name, values]) => [name, values[i]])),
    ),
  );
}

// A schematic only. Look for an empty rectangle at the end of each already
// placed piece, in either orientation, sliding across the floor to the first
// free gap. Try both orientations for regular rows and keep the better fit.
// The visual is bounded even when someone enters 99,999 cartons.
// Coordinates stay exact even for a run of fractional widths (e.g. 25 × 9.6).
// The largest accepted dimension in scaled units is 10^14, below 2^53.
const scale = Number(SCALE);
const floorWidth = DECK.width * scale;
const floorLength = DECK.length * scale;
function place(items, preference) {
  const boxes = [];
  let length = 0;
  let area = 0;
  for (const item of items) {
    const { length: l, width: w } = item;
    let best;
    const sizes = [
      [l, w],
      [w, l],
    ];
    if (preference === 'wide') sizes.sort((a, b) => b[1] - a[1]);
    if (preference === 'narrow') sizes.sort((a, b) => a[1] - b[1]);
    const edges = new Set([0, ...boxes.map(b => b.x + b.length)]);
    for (const [length, width] of sizes) {
      if (width > floorWidth || length > floorLength) continue;
      for (const x of edges) {
        if (x + length > floorLength || (best && x > best.x)) continue;
        let y = 0;
        // The list is ordered from the far rail to the near rail.
        for (const b of boxes) {
          if (y + width <= b.y) break;
          if (x < b.x + b.length && x + length > b.x)
            y = Math.max(y, b.y + b.width);
        }
        if (y + width > floorWidth) continue;
        if (!best || x < best.x || (x === best.x && y < best.y))
          best = { ...item, x, y, length, width };
      }
      if (l === w) break;
    }
    if (!best) continue;
    length = Math.max(length, best.x + best.length);
    area += l * w;
    boxes.push(best);
    boxes.sort((a, b) => a.y - b.y);
  }
  for (const box of boxes) {
    for (const key of ['x', 'y', 'length', 'width']) box[key] /= scale;
  }
  return { boxes, length: length / scale, area: area / (scale * scale) };
}

export function deckPlan({ lines, totals }) {
  if (totals.units > DRAW_LIMIT) return null;
  const items = lines.flatMap(({ values }, group) =>
    Array.from({ length: values.units }, () => ({
      length: Number(fixed(values.length)),
      width: Number(fixed(values.width)),
      height: values.height,
      group,
    })),
  );
  items.sort((a, b) => b.length * b.width - a.length * a.width);
  const candidates = ['wide', 'narrow'].map(preference =>
    place(items, preference),
  );
  return candidates.sort(
    (a, b) =>
      b.boxes.length - a.boxes.length || b.area - a.area || a.length - b.length,
  )[0];
}
