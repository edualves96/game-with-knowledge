// The outlines of the countries, on their own: for the passport, for questions and to know what to show of the map.

import { CENTRES, SHAPES } from './map.js';

const ISLES = ['cv', 'st', 'km', 'gq']; // no island is the mainland of the others

// Each outline is written as "M x y l dx dy dx dy ... z", once for each piece.
const boxes = {};
export function boxOf(id) {
  if (boxes[id]) return boxes[id];
  if (!SHAPES[id]) { const [x, y] = CENTRES[id]; return boxes[id] = [x - 3, y - 3, 6, 6]; }
  const all = [];
  for (const piece of SHAPES[id].split('z')) {
    const n = piece.match(/-?\d+/g)?.map(Number);
    if (!n) continue;
    let [x, y] = n, [left, top, right, bottom] = [x, y, x, y];
    for (let i = 2; i < n.length; i += 2) {
      x += n[i]; y += n[i + 1];
      left = Math.min(left, x); right = Math.max(right, x); top = Math.min(top, y); bottom = Math.max(bottom, y);
    }
    all.push([left, top, right, bottom]);
  }
  const size = ([left, top, right, bottom]) => (right - left) * (bottom - top);
  const [left, top, right, bottom] = ISLES.includes(id) ? [0, 1, 2, 3].map(i => Math[i < 2 ? 'min' : 'max'](...all.map(box => box[i])))
    : all.reduce((a, b) => size(b) > size(a) ? b : a); // the mainland, without the islands far from it
  return boxes[id] = [left, top, right - left, bottom - top];
}

// The country alone, as large as fits. What is far from the mainland stays out of the picture.
export function outline(id, fill = 'currentColor') {
  const [x, y, w, h] = boxOf(id), edge = Math.max(w, h) * 0.12;
  const art = SHAPES[id] ? `<path d="${SHAPES[id]}" fill="${fill}"/>` : `<circle cx="${CENTRES[id][0]}" cy="${CENTRES[id][1]}" r="2.5" fill="${fill}"/>`;
  return `<svg class="outline" viewBox="${[x - edge, y - edge, w + 2 * edge, h + 2 * edge].map(Math.round).join(' ')}" aria-hidden="true">${art}</svg>`;
}
