// The drawings of Sum Street: shops, plots, people, the die, and the street itself. Everything stands on (0, 0).

const INK = '#23303d';
const c = (x, y, r, fill, more = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"${more && ` ${more}`}/>`;
export const at = (x, y, inner, scale = 1) => `<g transform="translate(${+x.toFixed(1)} ${+y.toFixed(1)})${scale === 1 ? '' : ` scale(${+scale.toFixed(3)})`}">${inner}</g>`;
const ring = (n, r, art) => Array.from({ length: n }, (_, i) => { const a = i * 2 * Math.PI / n; return art(+(r * Math.sin(a)).toFixed(1), +(-r * Math.cos(a)).toFixed(1)); }).join('');

// Whose shop it is: yours, Ana's, Rui's, or nobody's yet. With friends, the colour is the one of the seat, and there can be four.
export const COLOURS = ['#ff8f5c', '#4f9fd8', '#a77bd0', '#1f7f72'], NOBODY = '#c9d2da';
const COATS = [['#c7533a', '#fff'], [COLOURS[1], '#1d5a7d'], [COLOURS[2], '#5b3f86'], [COLOURS[3], '#0e4b43']];

// What each shop sells, inside a circle of 10.
const ICONS = {
  bakery: '<ellipse rx="8" ry="5" fill="#d99a4e"/><path d="M-4 -3l2 5M0 -4l2 6M4 -3l1 4" stroke="#a96a2a" stroke-width="1.4"/>',
  fish: `<path d="M-7 0Q0 -7 6 0Q0 7 -7 0Z" fill="#5fa8d8"/><path d="M5 0l5 -4v8Z" fill="#5fa8d8"/>${c(-3, -1, 1, INK)}`,
  flowers: `${ring(5, 5, (x, y) => c(x, y, 3.4, '#e86a92'))}${c(0, 0, 3, '#ffc531')}`,
  books: '<path d="M-8 -5Q-4 -7 0 -4Q4 -7 8 -5V5Q4 3 0 6Q-4 3 -8 5Z" fill="#7a5bb0"/><path d="M0 -4V6" stroke="#fff" stroke-width="1.2"/>',
  fruit: `${c(-2.5, 1, 5, '#d8382f')}${c(2.5, 1, 5, '#d8382f')}<path d="M0 -4Q2 -9 6 -8Q5 -4 0 -4Z" fill="#4b8052"/>`,
  music: `<path d="M-4 5V-6L6 -8V3" fill="none" stroke="${INK}" stroke-width="2.2"/><ellipse cx="-6" cy="5" rx="3" ry="2.4" fill="${INK}"/><ellipse cx="4" cy="3" rx="3" ry="2.4" fill="${INK}"/>`,
  cheese: `<path d="M-8 4L6 -6L8 4Z" fill="#ffc531"/>${c(1, 1, 1.5, '#d3950d')}${c(5, 2, 1, '#d3950d')}`,
  toys: `<rect x="-8" y="-1" width="8" height="8" rx="1.5" fill="#3f9be8"/><rect x="1" y="-1" width="8" height="8" rx="1.5" fill="#3fae6b"/><rect x="-3.5" y="-9" width="8" height="8" rx="1.5" fill="#d9382f"/>`,
  icecream: `<path d="M-4 0H4L0 9Z" fill="#d99a4e"/>${c(0, -3.5, 5, '#f39ab8')}${c(0, -8, 1.6, '#d8382f')}`,
  hats: '<path d="M-5 3V-5Q0 -8 5 -5V3Z" fill="#5b3f86"/><path d="M-5 0H5V3H-5Z" fill="#ffc531"/><ellipse cy="4" rx="9" ry="2.2" fill="#5b3f86"/>',
  cafe: '<path d="M-7 -3H4V2Q4 7 -1.5 7Q-7 7 -7 2Z" fill="#c7533a"/><path d="M4 -1Q8 -1 8 1.5T4 4" fill="none" stroke="#c7533a" stroke-width="1.8"/><path d="M-4 -5q-1.500 -2 0 -4M0 -5q-1.500 -2 0 -4" fill="none" stroke="#8a97a3" stroke-width="1.4" stroke-linecap="round"/>',
  pottery: '<path d="M-3 -8H3L2 -5Q7 -2 5 3Q4 7 2 8H-2Q-4 7 -5 3Q-7 -2 -2 -5Z" fill="#2f7fc1"/><path d="M-5.500 0H5.500" stroke="#fff" stroke-width="2"/>',
  bikes: `${c(-5.2, 3, 3.6, 'none', `stroke="${INK}" stroke-width="1.5"`)}${c(5.2, 3, 3.6, 'none', `stroke="${INK}" stroke-width="1.5"`)}<path d="M-5.200 3L-1.500 -3.500H3.500L5.200 3M-5.200 3H0L3.500 -3.500M0 3L-2.500 -5M3.500 -3.500L3 -6H5.500M-4 -5.200H-1" fill="none" stroke="#d9382f" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round"/>`,
  clocks: `${c(0, 0, 8, '#fff', `stroke="#a8642f" stroke-width="2.4"`)}<path d="M0 -5V0L3.500 2" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/>`,
  tools: '<path d="M-1.500 -2H1.500V9H-1.500Z" fill="#a8642f"/><path d="M-7 -7H4Q7 -7 8 -4L4 -2H-7Z" fill="#6b7a88"/>',
  chocolate: '<rect x="-6" y="-8" width="12" height="16" rx="1.500" fill="#7d4a2b"/><path d="M0 -8V8M-6 -2.700H6M-6 2.700H6" stroke="#a8713f" stroke-width="1.300"/>',
  sports: `${c(0, 0, 7.5, '#c5dc3a')}<path d="M-5.500 -5Q-1 0 -5.500 5M5.500 -5Q1 0 5.500 5" fill="none" stroke="#fff" stroke-width="1.6"/>`,
  kiosk: `<path d="M-8.500 0Q-8 -8 0 -8.500Q8 -8 8.500 0Q6.300 -2 4.200 0Q2.100 -2 0 0Q-2.100 -2 -4.200 0Q-6.300 -2 -8.500 0Z" fill="#3f9b62"/><path d="M0 -1V6Q0 8.500 2.500 8.500T4.500 6" fill="none" stroke="${INK}" stroke-width="1.6" stroke-linecap="round"/>`,
};
export const icon = id => ICONS[id];

export const shop = (id, colour) => `<ellipse cy="1" rx="25" ry="5" fill="rgba(20,40,60,.2)"/><rect x="-21" y="-32" width="42" height="33" rx="2" fill="#fff4dc"/><rect x="-16" y="-17" width="16" height="11" rx="1.500" fill="#bfe6f7"/><rect x="5" y="-18" width="11" height="19" rx="1.500" fill="#8a5a34"/>${
  [0, 1, 2, 3, 4, 5].map(i => `<path d="M${-24 + i * 8} -34h8v9a4 4 0 0 1 -8 0Z" fill="${i % 2 ? '#fff' : colour}"/>`).join('')}${c(0, -44, 12, '#fff', `stroke="${colour}" stroke-width="2.500"`)}${at(0, -44, ICONS[id], .95)}`;

const label = (x, y, size, text) => `<text x="${x}" y="${y}" font-size="${size}" font-weight="800" text-anchor="middle" fill="${INK}">${text}</text>`;
export const lot = price => { const w = Math.max(28, 9 + String(price).length * 7.5); return `<ellipse cy="-4" rx="23" ry="11" fill="#cfae76" stroke="#a9834b" stroke-width="1.500" stroke-dasharray="5 4"/><rect x="-1.500" y="-22" width="3" height="19" fill="#7d5133"/><rect x="${-w / 2}" y="-37" width="${w}" height="18" rx="3" fill="#fff" stroke="#7d5133" stroke-width="1.500"/>${label(0, -23.5, 12.5, price)}`; };

// A shop half built, for the sums of the builders.
const brick = (x, y, i) => `<rect x="${x}" y="${y}" width="9" height="5" rx=".8" fill="${i % 3 ? '#d9764f' : '#c7603a'}"/>`;
export const site = `<ellipse cy="1" rx="27" ry="6" fill="rgba(20,40,60,.2)"/><path d="M-22 0H22V-2H-22Z" fill="#a9834b"/>${
  [[-21, 4], [-16.5, 3], [-21, 3], [-16.5, 2], [-21, 1]].map(([x, n], row) => Array.from({ length: n + (row < 1 ? 1 : 0) }, (_, i) => brick(x + i * 9.5, -7 - row * 5.5, i + row)).join('')).join('')
}<path d="M18 0V-40M26 0V-40M18 -8H26M18 -16H26M18 -24H26M18 -32H26" fill="none" stroke="#a96a2a" stroke-width="2" stroke-linecap="round"/>`;
export const pile = `<ellipse cx="0" cy="1" rx="17" ry="3.500" fill="rgba(20,40,60,.2)"/>${[-14.5, -5, 4.5].map((x, i) => brick(x, -5, i)).join('')}${[-10, -.5].map((x, i) => brick(x, -10.5, i + 1)).join('')}${brick(-5, -16, 0)}`;
export const scaffold = '<path d="M-27 1V-56M-12 -30V-36M27 1V-56M12 -30V-36M-29 -30H29M-29 -15H29" fill="none" stroke="#a96a2a" stroke-width="2.200" stroke-linecap="round"/>';

// who: the number of the colour. 0, with an apron, is you when you play alone. The builder has a yellow helmet.
const body = (coat, hat, extra = '') => `<ellipse cy="1" rx="13" ry="4" fill="rgba(20,40,60,.25)"/><path d="M-9 0L-7 -20Q0 -25 7 -20L9 0Z" fill="${coat}"/>${extra}${c(0, -27, 8, '#e6b98a')}${c(-2.8, -26.5, 1.2, INK)}${c(2.8, -26.5, 1.2, INK)}<path d="M-2.500 -22.800q2.500 2 5 0" fill="none" stroke="${INK}" stroke-width="1.200" stroke-linecap="round"/><path d="M-10 -31Q0 -34 10 -31L8 -33Q7 -40 0 -40T-8 -33Z" fill="${hat}"/>`;
export const person = who => body(...COATS[who], who ? '' : '<path d="M-5 -17H5L6 -3H-6Z" fill="#fff"/>');
export const builder = body('#e07a2f', '#ffc531', '<path d="M-8 -12H8L8.400 -8H-8.400Z" fill="#fff"/>');

export const tree = (s = 1, fill = '#3f8d4d') => `<g transform="scale(${s})"><ellipse cy="1" rx="11" ry="3.500" fill="rgba(20,40,60,.18)"/><rect x="-2" y="-9" width="4" height="10" fill="#7d5133"/>${c(0, -18, 11, fill)}${c(-4, -21, 4, 'rgba(255,255,255,.16)')}</g>`;
export const coin = `${c(0, 0, 9, '#ffc531', 'stroke="#d3950d" stroke-width="2"')}${c(0, 0, 4.5, 'none', 'stroke="#d3950d" stroke-width="1.500"')}`;

const DOTS = [[], [[0, 0]], [[-8, -8], [8, 8]], [[-8, -8], [0, 0], [8, 8]], [[-8, -8], [8, -8], [-8, 8], [8, 8]], [[-8, -8], [8, -8], [0, 0], [-8, 8], [8, 8]], [[-8, -9], [8, -9], [-8, 0], [8, 0], [-8, 9], [8, 9]]];
export const dots = n => DOTS[n].map(([x, y]) => c(x, y, 3.4, INK)).join('');
export const die = n => `<rect x="-17" y="-17" width="34" height="34" rx="8" fill="#fff" stroke="#c9d2da" stroke-width="2"/><g>${dots(n)}</g>`;

/* The street seen from above */

const OUT = 56; // from the middle of the road to the middle of a plot
const around = (rx, ry) => { // points all along an oval, from the top, with the way walked so far
  const list = [[0, -ry, 0]], N = 240;
  for (let i = 1; i <= N; i++) { const a = i * 2 * Math.PI / N, x = rx * Math.sin(a), y = -ry * Math.cos(a), [px, py, d] = list.at(-1); list.push([x, y, d + Math.hypot(x - px, y - py)]); }
  return list;
};

// Where everything goes for n plots in a space of w by h: the shape that fills it best.
export function layout(n, w, h) {
  const GAP = n > 12 ? 74 : 80;
  let best = null;
  for (let r = 0.42; r <= 2.6; r *= 1.04) {
    const py = n * GAP / around(r, 1).at(-1)[2], px = r * py; // the size that gives each plot its room
    if (Math.min(px, py) < 118) continue;
    const box = { left: -px - 30, top: -py - 50, width: 2 * px + 60, height: 2 * py + 76 }, scale = Math.min(w / box.width, h / box.height);
    if (!best || scale > best.scale) best = { px, py, box, scale };
  }
  const { px, py, box, scale } = best, rim = around(px, py), all = rim.at(-1)[2];
  const spots = Array.from({ length: n }, (_, i) => {
    const [x, y] = rim.find(p => p[2] >= i * all / n), away = Math.hypot(x / px / px, y / py / py), k = OUT / away;
    return { plot: [x, y + 18], stone: [x - x / px / px * k, y - y / py / py * k] };
  });
  return { spots, box, scale, rx: px - OUT, ry: py - OUT };
}

// The road, the plots and the shops. The people and the die go on top. fresh: the plot of a shop that has just opened.
export function board({ shops, prices, owners, at: here }, { spots, rx, ry }, fresh = null) {
  const oval = (dx, fill, more = '') => `<ellipse rx="${(rx + dx).toFixed(1)}" ry="${(ry + dx).toFixed(1)}" fill="${fill}" ${more}/>`;
  const items = spots.map(({ plot }, i) => [plot, owners[i] === null ? lot(prices[i]) : `<g class="${i === fresh ? 'new' : ''}">${shop(shops[i], COLOURS[owners[i]])}</g>`]).sort((a, b) => a[0][1] - b[0][1]);
  const wood = [[-.62, -.42, 1, '#3f8d4d'], [.6, -.5, .9, '#56a75c'], [.62, .58, 1.05, '#3f8d4d'], [-.6, .6, .85, '#56a75c']];
  return `${oval(26, '#dfc896')}${oval(-26, '#88be5e')}${oval(0, 'none', 'stroke="#fff" stroke-width="2" stroke-dasharray="3 9" opacity=".7"')}${
    spots.map(({ stone: [x, y] }, i) => `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="14" ry="11" fill="${i === here ? '#ffc531' : '#f6e8c6'}" stroke="#b99a62" stroke-width="1.500"/>`).join('')}${
    wood.map(([x, y, s, f]) => at(x * (rx - 26) * .8, y * (ry - 26) * .8 + 8, tree(s, f))).join('')}${
    items.map(([[x, y], art]) => at(x, y, art, .98)).join('')}`;
}
