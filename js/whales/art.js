// The drawings of Times Table Ahoy: the whales, what is seen in a square, and the boat of the first screen.
// The chart is drawn in units: a square has 100, and there are 8 between two of them.

import { at, person } from '../street/art.js';

export const CELL = 100, GAP = 8, STEP = CELL + GAP;
export const long = size => size * STEP - GAP;

const LOOKS = [ // colour, belly and shape: the blue whale, the sperm whale, the humpback whale and the calf
  { fill: '#2d6db5', belly: '#bcd9f0', grooves: true },
  { fill: '#5d6b7e', belly: '#8d9bab', square: true },
  { fill: '#24466f', belly: '#dfeaf3', wing: '#eef4f8' },
  { fill: '#5b8fd0', belly: '#dcebf8' },
];
const f = n => +n.toFixed(1);

// Lying down, with the head to the left. spout: breathing, which only makes sense at the top of the water.
export function whale(which, size, spout = true) {
  const { fill, belly, grooves, square, wing } = LOOKS[which], w = long(size), eye = square ? w * .3 : 24 + w * .06, mid = w * .4;
  const head = square ? `M7 52C5 25 13 20 34 19L${f(w * .34)} 21` : `M6 60C6 35 30 22 ${f(mid)} 22`;
  const jaw = square ? `C${f(w * .5)} 86 ${f(w * .38)} 90 ${f(w * .3)} 88L40 78C18 76 8 72 7 52Z` : `C${f(w * .6)} 80 ${f(w * .5)} 90 ${f(mid * .8)} 90C24 90 6 84 6 60Z`;
  const tail = `M${f(w - 40)} 52C${f(w - 37)} 37 ${f(w - 29)} 21 ${f(w - 11)} 16C${f(w - 3)} 26 ${f(w - 8)} 39 ${f(w - 21)} 47C${f(w - 9)} 50 ${f(w - 3)} 61 ${f(w - 7)} 73C${f(w - 25)} 73 ${f(w - 36)} 64 ${f(w - 41)} 57Z`;
  return (spout ? `<g class="spout"><path d="M${f(w * .22)} 16V2M${f(w * .22)} 4C${f(w * .22 - 3)} -10 ${f(w * .22 - 13)} -12 ${f(w * .22 - 18)} -5M${f(w * .22)} 4C${f(w * .22 + 3)} -10 ${f(w * .22 + 13)} -12 ${f(w * .22 + 18)} -5" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/></g>` : '')
    + `<path d="${tail}" fill="${fill}"/><path d="${head}C${f(w * .66)} 22 ${f(w * .78)} 45 ${f(w - 32)} 47L${f(w - 32)} 58${jaw}" fill="${fill}"/>`
    + (square ? `<path d="M12 70L${f(w * .27)} 76" stroke="#39424f" stroke-width="3" stroke-linecap="round"/>` : `<path d="M7 66C${f(eye)} 77 ${f(mid * .8)} 76 ${f(mid * 1.15)} 82C${f(mid)} 90 ${f(mid * .8)} 90 ${f(mid * .8)} 90C24 90 9 85 7 66Z" fill="${belly}"/>`)
    + (grooves ? [0, 1, 2].map(i => `<path d="M${22 + i * 16} ${f(75 + i * 1.5)}q14 7 ${34} 7" fill="none" stroke="#7fa9d2" stroke-width="2.4" stroke-linecap="round"/>`).join('') : '')
    + `<path d="M${f(mid * (square ? 1.1 : .95))} 72q${f(w * .03)} ${wing ? 26 : 18} ${f(w * (wing ? .19 : .13))} ${wing ? 24 : 16}q${f(-w * .02)} -16 ${f(-w * .05)} -22Z" fill="${wing ?? fill}" stroke="rgba(10,30,60,.25)" stroke-width="1.5"/>`
    + `<circle cx="${f(eye)}" cy="${square ? 62 : 57}" r="6" fill="#fff"/><circle cx="${f(eye - 1)}" cy="${square ? 62 : 57}" r="3.6" fill="#16202c"/>`;
}

const corner = square => [square % 6 * STEP, Math.floor(square / 6) * STEP];
const wave = '<path d="M20 54q15 -14 30 0t30 0" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/>';
const bubble = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#eaf7fd" stroke="#1f6f9c" stroke-width="4"/><path d="M${x - r * .4} ${y - r * .1}q0 -${f(r * .4)} ${f(r * .4)} -${f(r * .4)}" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`;
const cloud = '<path d="M26 72a17 17 0 0 1 0 -34a22 22 0 0 1 41 -5a19 19 0 0 1 8 39Z" fill="#fff" stroke="#8fa3b3" stroke-width="4"/><path d="M34 84H66" stroke="#fff" stroke-width="6" stroke-linecap="round"/>';
const ASK = '<text x="50" y="72" text-anchor="middle" font-size="62" font-weight="800" fill="#8a4500">?</text>';

const RING = '<circle cx="50" cy="50" r="40" fill="none" stroke="#fff" stroke-width="15"/><circle cx="50" cy="50" r="40" fill="none" stroke="#c9402f" stroke-width="8"/>';

export const SIGNS = { wave, cloud, ask: ASK, spotted: RING, bubbles: `<g class="rising">${bubble(34, 62, 15)}${bubble(65, 70, 10)}${bubble(58, 33, 12)}</g>` };

export const inSquare = (square, what) => at(...corner(square), `<g class="appearing">${SIGNS[what]}</g>`);

// seen: the squares of the whale already looked at. Only those pieces show, until it is whole.
export function hidden(which, { at: first, down, size }, seen, whole, id) {
  const [x, y] = corner(first), w = long(size), all = Array.from({ length: size }, (_, i) => first + i * (down ? 6 : 1));
  const turned = down ? `translate(${x} ${y + w}) rotate(-90)` : `translate(${x} ${y})`, body = whale(which, size, whole && !down);
  if (whole) return `<g class="found"><rect x="${x}" y="${y}" width="${down ? CELL : w}" height="${down ? w : CELL}" rx="12" fill="#8fd0ec"/><g transform="${turned}">${body}</g></g>`;
  const pieces = all.filter(s => seen.includes(s)).map(s => { const [a, b] = corner(s); return `<rect x="${a}" y="${b}" width="${CELL}" height="${CELL}" rx="12"/>`; }).join('');
  return pieces && `<clipPath id="${id}">${pieces}</clipPath><g clip-path="url(#${id})"><g transform="${turned}">${body}</g></g>`;
}

// A small boat, with somebody looking through a spyglass. It floats at 0. who: the seat of a friend, or the one of the first screen.
export const boat = (who = 0) => `<g class="rocking"><path d="M14 -10V-92" stroke="#7d5133" stroke-width="5" stroke-linecap="round"/><path d="M19 -88C48 -72 54 -48 50 -26H19Z" fill="#fff6df"/><path d="M19 -70C33 -66 44 -58 48 -48" stroke="#e5553f" stroke-width="7" fill="none"/>
  <g transform="translate(-22 -11) scale(1.35)">${person(who, 'boat')}</g><path d="M-26 -38L-58 -47" stroke="#d3950d" stroke-width="7" stroke-linecap="round"/><path d="M-26 -38L-42 -42.500" stroke="#8a5a34" stroke-width="7" stroke-linecap="round"/>
  <path d="M-58 -16H60C56 4 44 12 26 12H-32C-46 12 -56 2 -58 -16Z" fill="#d9483b"/><path d="M-57 -8H58" stroke="#fff" stroke-width="4"/></g>`;
