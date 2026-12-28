// The flags, drawn simply: the right colours and shapes, and coats of arms that can be told apart but are not copied line by line.
// All of them are 60 x 40, but for the two square ones.

import { boxOf } from './shapes.js';
import { SHAPES } from './map.js';

const r = (x, y, w, h, fill) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"/>`;
const c = (x, y, rad, fill, more = '') => `<circle cx="${x}" cy="${y}" r="${rad}" fill="${fill}"${more}/>`;
const d = (path, fill, more = '') => `<path d="${path}" fill="${fill}"${more}/>`;
const line = (path, stroke, w = 1) => `<path d="${path}" fill="none" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const at = (x, y, s, inner) => `<g transform="translate(${x} ${y}) scale(${s})">${inner}</g>`;

// Stripes across (h) or side by side (v): 'red', or ['red', 2] for one twice as wide.
const stripes = across => (...colours) => {
  const sizes = colours.map(x => Array.isArray(x) ? x[1] : 1), all = sizes.reduce((a, b) => a + b), long = across ? 40 : 60;
  let from = 0;
  return colours.map((x, i) => {
    const size = sizes[i] / all * long, fill = Array.isArray(x) ? x[0] : x, piece = across ? r(0, +from.toFixed(2), 60, +size.toFixed(2), fill) : r(+from.toFixed(2), 0, +size.toFixed(2), 40, fill);
    from += size;
    return piece;
  }).join('');
};
const h = stripes(true), v = stripes(false);
const nordic = (field, cross, inner) => r(0, 0, 60, 40, field) + d('M17 0h8v16h35v8H25v16h-8V24H0v-8h17z', cross) + (inner ? d('M19 0h4v18h37v4H23v18h-4V22H0v-4h19z', inner) : '');
const star = (x, y, size, fill, turn = 0) => `<path transform="translate(${x} ${y}) rotate(${turn}) scale(${size})" d="M0 -1L.225 -.309 .951 -.309 .363 .118 .588 .809 0 .382 -.588 .809 -.363 .118 -.951 -.309 -.225 -.309z" fill="${fill}"/>`;
const shield = (x, y, s, fill, inner = '', edge = '') => at(x, y, s, d('M-8 -9H8V2Q8 8 0 11Q-8 8 -8 2Z', fill, edge && ` stroke="${edge}" stroke-width="1.4"`) + inner);

// An eagle with two heads, 28 high.
const wing = 'L0 -9L1.5 -13 4.5 -14.5 7 -13 5 -11.5 5.5 -9 8 -8.5 15 -13 14.5 -9.5 17.5 -9 15.5 -6 17.5 -4 14.5 -2.5 16 .5 12.5 .5 13 4 9 2.5 6 5 9 8.5 5.5 8.5 3.5 11.5 0 15';
const eagle = (x, y, s, fill) => at(x, y, s, `<path d="M0 -9${wing}z" fill="${fill}"/><path d="M0 -9${wing}z" fill="${fill}" transform="scale(-1 1)"/>`);
const crown = (x, y, s, fill = '#f2c230') => at(x, y, s, d('M-7 4V-2L-4 0-2.5 -4.5 0 -1 2.5 -4.5 4 0 7 -2V4Z', fill) + c(0, -5.5, 1.3, fill));
const olive = side => at(0, 0, 1, `<g transform="scale(${side} 1)">${line('M1 9Q8 8 11 0', '#4e7a3a', 1)}${[[4, 7], [7, 5.5], [9, 3], [10.5, .5]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="1.9" ry=".9" fill="#4e7a3a" transform="rotate(-50 ${x} ${y})"/>`).join('')}</g>`);
// A country drawn on its own flag.
const country = (id, x, y, width, fill) => { const [left, top, w, hh] = boxOf(id), s = width / w; return `<path d="${SHAPES[id]}" fill="${fill}" transform="translate(${+(x - (left + w / 2) * s).toFixed(2)} ${+(y - (top + hh / 2) * s).toFixed(2)}) scale(${+s.toFixed(4)})"/>`; };

const W = '#ffffff', K = '#1d1d1f', RED = '#d62635', BLUE = '#1f4fa3', GOLD = '#f7c62f';
const FLAGS = {
  al: () => r(0, 0, 60, 40, '#d81f2a') + eagle(30, 20, 1, K),
  ad: () => v('#10069f', '#fedd00', '#d50032') + shield(30, 20, .85, W, r(-8, -9, 8, 10, '#d50032') + r(0, -9, 8, 10, '#fedd00') + line('M2 -9V1M4.5 -9V1M7 -9V1', '#d50032', 1) + d('M-8 1H0V10.800Q-8 8 -8 2Z', '#fedd00') + line('M-6 1V8M-3.5 1V9.500M-1 1V10', '#d50032', 1) + d('M0 1H8V2Q8 8 0 10.800Z', '#fedd00') + d('M1.5 3.500h4v1.500h-4zM1.5 6.500h4v1.300h-4z', '#d50032'), '#c8a03c'),
  at: () => h('#e8112d', W, '#e8112d'),
  by: () => h(['#ce1720', 2], '#007c30') + r(0, 0, 7, 40, W) + [2, 10, 18, 26, 34].map(y => d(`M3.5 ${y - 2}l3 4-3 4-3-4z`, '#ce1720') + d(`M3.5 ${y + .3}l1.2 1.7-1.2 1.7-1.2-1.700z`, W)).join(''),
  be: () => v(K, '#fdda24', '#ef3340'),
  ba: () => r(0, 0, 60, 40, '#001489') + d('M16 0H56V40Z', '#fecb00') + [-1, 5, 11, 17, 23, 29, 35, 41].map(y => star(8 + y, y, 3.4, W)).join(''),
  bg: () => h(W, '#00966e', '#d62612'),
  hr: () => h('#ff1f1f', W, '#171796') + shield(30, 21, 1.05, W, Array.from({ length: 25 }, (_, i) => i % 2 ? '' : r(-8 + (i % 5) * 3.2, -9 + Math.floor(i / 5) * 3.6, 3.2, 3.6, '#ff1f1f')).join(''), '#ff1f1f') + d('M22 9.500l2.5 2.5 2.7-3.5 2.8 3.5 2.8-3.5 2.7 3.5 2.5-2.500v3H22z', '#5aa5e0'),
  cy: () => r(0, 0, 60, 40, W) + country('cy', 30, 16, 30, '#d57800') + at(30, 25, 1, olive(1) + olive(-1)),
  cz: () => h(W, '#d7141a') + d('M0 0L30 20 0 40z', '#11457e'),
  dk: () => nordic('#c8102e', W),
  ee: () => h('#0072ce', K, W),
  fi: () => nordic(W, '#002f6c'),
  fr: () => v('#000091', W, '#e1000f'),
  de: () => h(K, '#dd0000', '#ffce00'),
  gr: () => h(...Array.from({ length: 9 }, (_, i) => i % 2 ? W : '#0d5eaf')) + r(0, 0, 22.2, 22.2, '#0d5eaf') + r(8.9, 0, 4.4, 22.2, W) + r(0, 8.9, 22.2, 4.4, W),
  hu: () => h('#ce2939', W, '#477050'),
  is: () => nordic('#02529c', W, '#dc1e35'),
  ie: () => v('#169b62', W, '#ff883e'),
  it: () => v('#009246', W, '#ce2b37'),
  xk: () => r(0, 0, 60, 40, '#244aa5') + country('xk', 30, 23, 20, '#d0a650') + [[-15, 11], [-9.5, 8.3], [-3.2, 7], [3.2, 7], [9.5, 8.3], [15, 11]].map(([x, y]) => star(30 + x, y, 2.6, W)).join(''),
  lv: () => h(['#9d2235', 2], W, ['#9d2235', 2]),
  li: () => h('#002b7f', '#ce1126') + crown(15, 11, 1.15),
  lt: () => h('#fdb913', '#006a44', '#c1272d'),
  lu: () => h('#ef3340', W, '#00a3e0'),
  mt: () => v(W, '#cf142b') + d('M9 5.500h4.500l-1 4.5 4.5-1V13.500l-4.5-1 1 4.500H9l1-4.5-4.5 1V9l4.5 1z', '#a9afb5', ' stroke="#cf142b" stroke-width=".8"'),
  md: () => v('#0046ae', '#ffd200', '#cc092f') + eagle(30, 20, .62, '#8a5a2b') + shield(30, 20.5, .5, '#cc092f', d('M-8 1H8V2Q8 8 0 11Q-8 8 -8 2Z', '#0046ae') + c(0, 0, 3.2, '#ffd200')),
  mc: () => h('#ce1126', W),
  me: () => r(0, 0, 60, 40, '#d3ae3b') + r(2, 2, 56, 36, '#c40308') + eagle(30, 20.5, .95, '#d3ae3b') + crown(30, 6.2, .5, '#d3ae3b') + shield(30, 20, .42, '#1d5e91', d('M-5 4h10l-2-6-3 2-3-2z', '#d3ae3b')),
  nl: () => h('#c8102e', W, '#003da5'),
  mk: () => r(0, 0, 60, 40, '#d20000') + d('M0 0H9L30 20zM51 0h9L30 20zM0 40h9L30 20zM51 40h9L30 20zM0 16v8L30 20zM60 16v8L30 20zM26 0h8L30 20zM26 40h8L30 20z', '#ffe600') + c(30, 20, 8, '#ffe600', ' stroke="#d20000" stroke-width="1.8"'),
  no: () => nordic('#ba0c2f', W, '#00205b'),
  pl: () => h(W, '#dc143c'),
  pt: () => v(['#006600', 2], ['#ff0000', 3]) + c(24, 20, 9, 'none', ' stroke="#ffe000" stroke-width="2.2"') + line('M15 20h18M24 11v18M17.5 14Q24 20 30.5 26M30.5 14Q24 20 17.5 26', '#ffe000', 1.1) + shield(24, 19.5, .62, '#ff0000', shield(0, 0, .62, W, [[0, -4.5], [0, 1], [0, 6], [-4.5, 1], [4.5, 1]].map(([x, y]) => c(x, y, 1.9, '#003399')).join('')), W),
  ro: () => v('#002b7f', '#fcd116', '#ce1126'),
  ru: () => h(W, '#0039a6', '#d52b1e'),
  sm: () => h(W, '#5eb6e4') + line('M22 26Q30 35 38 26M22 26Q19 19 23 14M38 26Q41 19 37 14', '#4c8a3c', 2) + shield(30, 21, .72, '#5eb6e4', d('M-6 5V-2h3v7zM-1.5 4V-5h3v9zM3 5V-2h3v7z', W) + d('M-8 5Q0 1 8 5Q5 9 0 11Q-5 9 -8 5z', '#4c8a3c'), '#d9a520') + crown(30, 9.5, .75, '#d9a520'),
  rs: () => h('#c6363c', '#0c4076', W) + shield(22, 21, 1, '#c6363c', eagle(0, .5, .55, W) + shield(0, 0, .3, '#c6363c')) + crown(22, 7.5, .7),
  sk: () => h(W, '#0b4ea2', '#ee1c25') + shield(21, 20, 1.15, '#ee1c25', d('M-8 6Q-5 3 -2.5 5Q0 2 2.5 5Q5 3 8 6Q5 9.5 0 11Q-5 9.5 -8 6z', '#0b4ea2') + d('M-1 -7h2v2.500h3v2h-3V-.500h4.500v2H1V5h-2V1.500h-4.500v-2H-1v-2h-3v-2h3z', W), W),
  si: () => h(W, '#005da4', '#ed1c24') + shield(16, 13.5, .8, '#005da4', d('M-8 4L-4.5 0-3 1.5 0 -3.5 3 1.5 4.5 0 8 4Q6 9 0 11Q-6 9 -8 4z', W) + [[-3, -5], [3, -5], [0, -7.3]].map(([x, y]) => star(x, y, 1.6, '#fcd000')).join(''), '#ed1c24'),
  es: () => h('#aa151b', ['#f1bf00', 2], '#aa151b') + shield(19, 20.5, .72, '#aa151b', r(0, -9, 8, 9, W) + d('M0 0H8V2Q8 8 0 11Z', '#aa151b') + d('M-8 0H0V11Q-8 8 -8 2Z', '#f1bf00') + line('M-6 0V7M-3.5 0V9M-1 0V10', '#aa151b', 1.2) + d('M-6.5 -2V-7h1.200v1.200h1V-7h1.200v1.200h1V-7h1.200v5z', '#f1bf00'), '#aa151b') + crown(19, 10.5, .62, '#aa151b') + r(10.3, 14.5, 1.7, 11, '#b9bfc6') + r(26, 14.5, 1.7, 11, '#b9bfc6'),
  se: () => nordic('#006aa7', '#fecc02'),
  ch: () => r(0, 0, 40, 40, '#da291c') + d('M16.5 8h7v8.500H32v7h-8.500V32h-7v-8.500H8v-7h8.500z', W),
  tr: () => r(0, 0, 60, 40, '#e30a17') + c(22, 20, 10, W) + c(24.6, 20, 8, '#e30a17') + star(35, 20, 5, W, -90),
  ua: () => h('#0057b7', '#ffd700'),
  gb: () => r(0, 0, 60, 40, '#012169') + line('M0 0L60 40M60 0L0 40', W, 8) + d('M0 0L30 20 28 22 -2 1.500zM60 40L30 20 32 18 62 38.500zM60 0L30 20 32 22 62 2zM0 40L30 20 28 18 -2 38z', '#c8102e') + d('M23.5 0h13v13.500H60v13H36.500V40h-13V26.500H0v-13h23.500z', W) + d('M26 0h8v16h26v8H34v16h-8V24H0v-8h26z', '#c8102e'),
  va: () => r(0, 0, 20, 40, '#ffe000') + r(20, 0, 20, 40, W) + line('M25 27L35 13', '#d9a520', 2) + line('M35 27L25 13', '#aab0b6', 2) + c(25, 27.5, 2.2, 'none', ' stroke="#d9a520" stroke-width="1.3"') + c(35, 27.5, 2.2, 'none', ' stroke="#aab0b6" stroke-width="1.3"') + d('M27 13Q27 7 30 5.500Q33 7 33 13z', '#d9dde1', ' stroke="#d9a520" stroke-width=".9"') + c(30, 5, .9, '#d9a520'),
};

// text: what it looks like, for those who cannot see it.
export const flag = (id, text = '') => {
  const wide = id === 'ch' || id === 'va' ? 40 : 60;
  return `<svg class="flag-of" viewBox="0 0 ${wide} 40" ${text ? `role="img" aria-label="${text}"` : 'aria-hidden="true"'}><g>${FLAGS[id]()}</g></svg>`;
};
