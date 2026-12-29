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

// For Africa: a moon open to the right, a star of lines, a band from the lower corner beside the pole to the opposite one, and a triangle beside the pole.
const moon = (x, y, size, fill, bite = .8, shift = .32, turn = 0) => {
  const px = (1 - bite * bite + shift * shift) / (2 * shift), py = Math.sqrt(1 - px * px), at = [px, py].map(n => +n.toFixed(3));
  return `<path transform="translate(${x} ${y}) rotate(${turn}) scale(${size})" d="M${at[0]} ${-at[1]}A1 1 0 1 0 ${at[0]} ${at[1]}A${bite} ${bite} 0 1 1 ${at[0]} ${-at[1]}z" fill="${fill}"/>`;
};
const drawnStar = (x, y, size, stroke, w) => at(x, y, size, `<path d="M0 -1L.588 .809 -.951 -.309 .951 -.309 -.588 .809z" fill="none" stroke="${stroke}" stroke-width="${w}" stroke-linejoin="miter"/>`);
const across = (fill, w) => { const x = w * 60 / 72.1, y = w * 40 / 72.1; return d(`M0 ${40 - y}L${60 - x} 0H60V${y}L${x} 40H0z`, fill); };
const hoist = (fill, long = 30) => d(`M0 0L${long} 20 0 40z`, fill);
const spear = (x, y, long, turn, fill) => `<g transform="translate(${x} ${y}) rotate(${turn})">${r(-.5, -long / 2, 1, long, fill)}${d(`M0 ${-long / 2 - 4}l1.6 4.500h-3.200z`, fill)}</g>`;
const bird = (x, y, s, fill) => at(x, y, s, d('M0 -3Q-4 -9 -11 -7Q-7 -5 -8 -3Q-5 -3 -5 0L-2 2 -3 6H3L2 2 5 0Q5 -3 8 -3Q7 -5 11 -7Q4 -9 0 -3Z', fill) + c(0, -5, 1.7, fill));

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

  ao: () => h('#cc092f', K) + d('M26 11.500A10 10 0 1 1 31 29.500L30 27A7.300 7.300 0 1 0 26.500 14Z', GOLD) + [[28, 10], [33, 9.500], [38, 11.500], [41.500, 15.500], [42.500, 20.500], [41, 25.500], [37.500, 29], [32.500, 30.500]].map(([x, y]) => c(x, y, 1.500, GOLD)).join('') + line('M21 17Q27 27 39 29.500', GOLD, 2) + star(30, 18.500, 3.600, GOLD),
  bf: () => h('#ef2b2d', '#009e49') + star(30, 20, 9, '#fcd116'),
  bi: () => r(0, 0, 60, 40, '#ce1126') + d('M0 0L30 20 0 40zM60 0L30 20 60 40z', '#1eb53a') + line('M0 0L60 40M0 40L60 0', W, 6) + c(30, 20, 11, W) + [[30, 14.500], [25, 23], [35, 23]].map(([x, y]) => at(x, y, 1, d('M0 -3.600L3.100 1.800H-3.100ZM0 3.600L3.100 -1.800H-3.100Z', '#1eb53a') + d('M0 -2.700L2.300 1.350H-2.300ZM0 2.700L2.300 -1.350H-2.300Z', '#ce1126'))).join(''),
  bj: () => h('#fcd116', '#e8112d') + r(0, 0, 24, 40, '#008751'),
  bw: () => r(0, 0, 60, 40, '#75aadb') + r(0, 14, 60, 12, W) + r(0, 15.700, 60, 8.600, K),
  cd: () => r(0, 0, 60, 40, '#007fff') + across('#f7d618', 9.500) + across('#ce1021', 6.500) + star(11, 11, 7.500, '#f7d618'),
  cf: () => h('#003082', W, '#289728', '#ffce00') + r(25, 0, 10, 40, '#d21034') + star(9, 5.500, 4, '#ffce00'),
  cg: () => d('M0 0H60L0 40z', '#009543') + d('M60 0V40H0z', '#dc241f') + d('M0 40L40 0H60L20 40z', '#fbde4a'),
  ci: () => v('#ff8200', W, '#009a44'),
  cm: () => v('#007a5e', '#ce1126', '#fcd116') + star(30, 20, 6, '#fcd116'),
  cv: () => h(['#003893', 6], W, '#cf2027', W, ['#003893', 3]) + Array.from({ length: 10 }, (_, i) => star(22.500 + 9.500 * Math.sin(i * Math.PI / 5), 25 - 9.500 * Math.cos(i * Math.PI / 5), 2.200, '#f7d116')).join(''),
  dj: () => h('#6ab2e7', '#12ad2b') + hoist(W, 34.600) + star(11.500, 20, 5.500, '#d7141a'),
  dz: () => v('#006233', W) + moon(29.500, 20, 10, '#d21034', .8, .25) + star(33.500, 20, 4.500, '#d21034', -18),
  eg: () => h('#ce1126', W, K) + at(30, 20, .5, d('M0 -9Q-3 -9 -3 -6L-5 -5 -11 -10V3L-6 8 -4 4 -3 8H-6V10H6V8H3L4 4 6 8 11 3V-10L5 -5 3 -6Q3 -9 0 -9Z', '#c09300')),
  er: () => h('#12ad2b', '#4189dd') + d('M0 0L60 20 0 40z', '#ea0437') + at(17, 20, 1, `<circle r="8" fill="none" stroke="#ffc726" stroke-width="1.500"/>` + line('M0 6V-4M0 2L-3 -1M0 2L3 -1M0 -2L-2.500 -4.500M0 -2L2.500 -4.500', '#ffc726', 1.300)),
  et: () => h('#078930', '#fcdd09', '#da121a') + c(30, 20, 11, '#0f47af') + drawnStar(30, 20.500, 8, '#fcdd09', .12) + [0, 72, 144, 216, 288].map(a => `<path d="M0 -4.500V-8" stroke="#fcdd09" stroke-width=".9" transform="translate(30 20.500) rotate(${a + 36})"/>`).join(''),
  ga: () => h('#009e60', '#fcd116', '#3a75c4'),
  gh: () => h('#cf0921', '#fcd20f', '#006b3d') + star(30, 20, 7, K),
  gm: () => h(['#ce1126', 6], W, ['#0c1c8c', 4], W, ['#3a7728', 6]),
  gn: () => v('#ce1126', '#fcd116', '#009460'),
  gq: () => h('#3e9a00', W, '#e32118') + hoist('#0073ce', 15) + shield(33, 20, .62, '#e4e7e9', c(0, -3.500, 4.300, '#3e9a00') + r(-1, -1, 2, 8, '#7d5133'), '#9aa3aa'),
  gw: () => h('#fcd116', '#009e49') + r(0, 0, 20, 40, '#ce1126') + star(10, 20, 7, K),
  ke: () => h([K, 6], W, ['#bb0000', 6], W, ['#006600', 6]) + spear(30, 20, 28, 32, W) + spear(30, 20, 28, -32, W) + d('M30 7Q38 20 30 33Q22 20 30 7Z', '#bb0000') + d('M25.800 14Q28.500 20 25.800 26Q24.500 20 25.800 14ZM34.200 14Q31.500 20 34.200 26Q35.500 20 34.200 14Z', K) + d('M30 12Q32 16 30 18Q28 16 30 12ZM30 22Q32 24 30 28Q28 24 30 22Z', W) + c(30, 20, 1.500, W),
  km: () => h('#ffc61e', W, '#ce1126', '#3a75c4') + hoist('#3d8e33', 30) + moon(10.500, 20, 7.500, W, .86, .3) + [13.500, 17.800, 22.200, 26.500].map(y => star(13, y, 1.800, W)).join(''),
  lr: () => h(...Array.from({ length: 11 }, (_, i) => i % 2 ? W : '#bf0a30')) + r(0, 0, 18.200, 18.200, '#002868') + star(9.100, 9.500, 6, W),
  ls: () => h(['#00209f', 3], [W, 4], ['#009543', 3]) + at(30, 20.500, 1, d('M-9 5.500Q-3 1 -1.500 -4H1.500Q3 1 9 5.500Q0 8 -9 5.500Z', K) + d('M-1.200 -4.500Q-3 -7 0 -8.500Q3 -7 1.200 -4.500Z', K)),
  ly: () => h('#e70013', [K, 2], '#239e46') + moon(28, 20, 6, W, .82, .3) + star(34, 20, 3.200, W, -18),
  ma: () => r(0, 0, 60, 40, '#c1272d') + drawnStar(30, 21, 10, '#006233', .17),
  mg: () => h('#fc3d32', '#007e3a') + r(0, 0, 20, 40, W),
  ml: () => v('#14b53a', '#fcd116', '#ce1126'),
  mr: () => h('#d01c1f', ['#00a95c', 4], '#d01c1f') + moon(30, 17, 11, '#ffd700', .92, .3, -90) + star(30, 15, 4.500, '#ffd700'),
  mu: () => h('#ea2839', '#1a206d', '#ffd500', '#00a551'),
  mw: () => h(K, '#ce1126', '#339e35') + at(30, 13.300, 1, d('M-7 0A7 7 0 0 1 7 0Z', '#ce1126') + Array.from({ length: 9 }, (_, i) => `<path d="M0 -8V-11" stroke="#ce1126" stroke-width="1.500" transform="rotate(${i * 20 - 80})"/>`).join('')),
  mz: () => h(['#009639', 6], W, [K, 6], W, ['#ffd100', 6]) + hoist('#d21034', 27) + star(9.500, 20, 7.500, '#ffd100') + d('M5.500 20.500Q7.500 19 9.500 20.500Q11.500 19 13.500 20.500V24Q11.500 22.500 9.500 24Q7.500 22.500 5.500 24Z', W) + line('M5 24.500L13.500 15.500M14 24.500L6 16.500M6 16.500L4.800 18.200', K, 1.100),
  na: () => d('M0 0H60L0 40z', '#003580') + d('M60 0V40H0z', '#009a44') + across(W, 11.500) + across('#d21034', 8.500) + Array.from({ length: 12 }, (_, i) => `<path d="M0 -7.500L1.300 -5H-1.300Z" fill="#ffce00" transform="translate(12 11.500) rotate(${i * 30})"/>`).join('') + c(12, 11.500, 4.300, '#ffce00'),
  ne: () => h('#e05206', W, '#0db02b') + c(30, 20, 5.700, '#e05206'),
  ng: () => v('#008751', W, '#008751'),
  rw: () => h(['#00a1de', 2], '#fad201', '#20603d') + Array.from({ length: 16 }, (_, i) => `<path d="M0 -7L.9 -3H-.9Z" fill="#fad201" transform="translate(49 10) rotate(${i * 22.5})"/>`).join('') + c(49, 10, 2.800, '#fad201'),
  sc: () => r(0, 0, 60, 40, '#d62828') + d('M0 40L0 0H20Z', '#003f87') + d('M0 40L20 0H40Z', '#fcd856') + d('M0 40L60 13.300V26.700Z', W) + d('M0 40L60 26.700V40Z', '#007a3d'),
  sd: () => h('#d21034', W, K) + hoist('#007229', 20),
  sl: () => h('#1eb53a', W, '#0072c6'),
  sn: () => v('#00853f', '#fdef42', '#e31b23') + star(30, 20, 6, '#00853f'),
  so: () => r(0, 0, 60, 40, '#4189dd') + star(30, 20.500, 9.500, W),
  ss: () => h([K, 6], W, ['#da121a', 6], W, ['#078930', 6]) + hoist('#0f47af', 30) + star(10.500, 20, 7, '#fcdd09', -18),
  st: () => h(['#12ad2b', 2], ['#ffce00', 3], ['#12ad2b', 2]) + hoist('#d21034', 15) + star(30, 20, 5.200, K) + star(46, 20, 5.200, K),
  sz: () => h(['#3e5eb9', 3], '#ffd900', ['#b10c0c', 8], '#ffd900', ['#3e5eb9', 3]) + [16.500, 23.500, 20].map((y, i) => line(`M13 ${y}H46`, '#ffd900', 1.100) + (i < 2 ? d(`M46 ${y - 1.500}l5 1.500-5 1.500z`, '#d5dde3') : '')).join('') + d('M14 20Q22 11 30 11.500Q38 11 46 20Q38 29 30 28.500Q22 29 14 20Z', K) + d('M30 11.500Q38 11 46 20Q38 29 30 28.500Z', W) + [21, 25].map(x => r(x, 18, 1.600, 4, W)).join('') + [34, 38].map(x => r(x, 18, 1.600, 4, K)).join(''),
  td: () => v('#002664', '#fecb00', '#c60c30'),
  tg: () => h('#006a4e', '#ffce00', '#006a4e', '#ffce00', '#006a4e') + r(0, 0, 24, 24, '#d21034') + star(12, 12.500, 8, W),
  tn: () => r(0, 0, 60, 40, '#e70013') + c(30, 20, 10.500, W) + moon(30, 20, 7.500, '#e70013', .8, .25) + star(32.500, 20, 3.900, '#e70013', -18),
  tz: () => d('M0 0H60L0 40z', '#1eb53a') + d('M60 0V40H0z', '#00a3dd') + across('#fcd116', 14.500) + across(K, 10.500),
  ug: () => h(K, '#fcdc04', '#d90000', K, '#fcdc04', '#d90000') + c(30, 20, 7.800, W) + `<g transform="translate(30 20) scale(-1 1)">${d('M-3.500 0Q-1 -2.500 2 -1Q3 1 1 2.500Q-2.500 3 -3.500 0Z', '#8b97a3') + line('M1.500 -1L2.500 -4', '#8b97a3', 1.300) + c(2.700, -4.300, 1, K) + line('M2.300 -5.200L1.600 -6.400M2.900 -5.300V-6.600M3.400 -5.100L4.200 -6.200', '#d9a300', .7) + line('M0 2.500V6M-1.500 6H1.500', K, .8) + d('M-3.500 0L-5.500 2 -2.500 2Z', '#d90000')}</g>`,
  za: () => h('#e03c31', '#001489') + d('M0 0H8.500L33 15.500H60V24.500H33L8.500 40H0Z', W) + d('M0 1V39L4 40H5L30 23.500 32 21.500H60V18.500H32L30 16.500 5 0H4Z', '#007749') + d('M0 3.500V36.500L25 20Z', '#ffb81c') + d('M0 8.200V31.800L17.700 20Z', K),
  zm: () => r(0, 0, 60, 40, '#198a00') + r(40, 15, 6.700, 25, '#de2010') + r(46.700, 15, 6.700, 25, K) + r(53.400, 15, 6.600, 25, '#ef7d00') + bird(50, 10, .75, '#ef7d00'),
  zw: () => h('#319208', '#ffd200', '#de2010', K, '#de2010', '#ffd200', '#319208') + d('M0 0H2L25 20 2 40H0Z', K) + d('M0 1V39L22.500 20Z', W) + star(8, 20.500, 6.500, '#de2010') + at(8, 20, 1, d('M-2 4H2.500L1.500 2 2 -1.500Q1.500 -4 -.5 -4.500L-2 -3.500 -.8 -3 -1.500 0Z', '#ffd200')),
};

// text: what it looks like, for those who cannot see it.
export const flag = (id, text = '') => {
  const wide = id === 'ch' || id === 'va' ? 40 : 60;
  return `<svg class="flag-of" viewBox="0 0 ${wide} 40" ${text ? `role="img" aria-label="${text}"` : 'aria-hidden="true"'}><g>${FLAGS[id]()}</g></svg>`;
};
