// The drawings of Isle of Answers: the island, what grows on each land, houses, flags and the boat. Everything stands on (0, 0).

import { reached } from './engine.js';
import { COLOURS, at, person, tree } from '../street/art.js';

const INK = '#23303d', ROOF = '#c7533a', WALL = '#f7ecda', WOOD = '#7d5133', SAND = '#ecd7a0', GRASS = '#95ca6b';
export const SEA = '#5fb4dc';
const c = (x, y, r, fill, more = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"${more && ` ${more}`}/>`;
const shade = (rx, ry = rx * .32, y = 1) => `<ellipse cy="${y}" rx="${rx}" ry="${ry}" fill="rgba(20,40,60,.18)"/>`;

/* Subjects, as small signs. Their colours are the ones of the panel (css/game.css). */

const COLOUR = { geo: '#2f7fc1', hist: '#a8642f', sci: '#3f9b62', art: '#8a5bb0', sport: '#d9483b', nature: '#7da32f', num: '#f2b632' };
const line = (d, w = 1.7) => `<path d="${d}" fill="none" stroke="#fff" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const SIGNS = {
  geo: line('M0 -7.500A7.500 7.500 0 1 0 0 7.500A7.500 7.500 0 1 0 0 -7.500M-7 0H7M0 -7.500Q-5 0 0 7.500M0 -7.500Q5 0 0 7.500', 1.5),
  hist: '<path d="M0 -8L8 -3.500H-8ZM-7.500 5.500H7.500V7.500H-7.500Z" fill="#fff"/>' + line('M-5 -2V4.500M0 -2V4.500M5 -2V4.500', 2.200),
  sci: line('M-2.500 -7.500H2.500M-2 -7V-2L-6 5.500Q-6.500 7.200 -5 7.200H5Q6.500 7.200 6 5.500L2 -2V-7') + '<path d="M-3.700 2.500H3.700L5 5.700H-5Z" fill="#fff"/>',
  art: `<path d="M0 -7.500C5 -7.500 8 -4.500 8 -1C8 2 5.500 2.500 3.500 2.500C1.500 2.500 1.500 4 2 5C2.500 6.500 1.500 7.500 0 7.500C-5 7.500 -8 4 -8 0C-8 -4.500 -4.500 -7.500 0 -7.500Z" fill="#fff"/>${c(-4, 1, 1.5, COLOUR.art)}${c(-2.5, -3.5, 1.5, COLOUR.art)}${c(2.5, -3.5, 1.5, COLOUR.art)}`,
  sport: `${c(0, 0, 7.5, '#fff')}<path d="M0 -3.200L3 -1L1.900 2.600H-1.900L-3 -1Z" fill="${COLOUR.sport}"/><path d="M0 -3.200V-7M3 -1L6.800 -2.500M1.900 2.600L4.300 6M-1.900 2.600L-4.300 6M-3 -1L-6.800 -2.500" stroke="${COLOUR.sport}" stroke-width="1.3"/>`,
  nature: '<path d="M-6.500 6.500C-8 -2 -2 -7.500 7 -7C7.500 2 2 7 -4.500 5Z" fill="#fff"/>' + `<path d="M-7 7.500Q-3 0 3 -3" fill="none" stroke="${COLOUR.nature}" stroke-width="1.5" stroke-linecap="round"/>`,
  num: `<path d="M0 -7V7M-7 0H7" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`,
};
const sign = cat => `${c(0, 0, 13, COLOUR[cat], 'stroke="#fff" stroke-width="2.500"')}${SIGNS[cat]}`;

/* What grows on each land */

const rock = (x, y, s) => at(x, y, `<path d="M-20 0L-9 -24L-2 -14L6 -30L21 0Z" fill="#8a96a1"/><path d="M6 -30L21 0H9L3 -12Z" fill="#74818d"/><path d="M6 -30L10 -21L5 -18L2 -22Z" fill="#fff"/>`, s);
const row = (x, y) => `<path d="M${x} ${y}v-9" stroke="#c98f1f" stroke-width="1.8"/><ellipse cx="${x}" cy="${y - 11}" rx="2.600" ry="4.800" fill="#f0b429"/>`;
const GROUND = { wood: '#6fae57', stone: '#b9c3a4', wheat: '#e9c765', harbour: SAND };
const GROWS = {
  wood: at(-20, -2, tree(.95)) + at(18, -6, tree(1.05, '#4b9a57')) + at(0, -10, tree(1.2)),
  stone: rock(-8, -4, 1.05) + rock(17, 0, .62),
  wheat: [[-26, -4], [-17, -8], [-8, -10], [1, -11], [10, -10], [19, -8], [27, -4]].map(([x, y]) => row(x, y)).join('') + [[-21, 2], [-12, 0], [-3, -1], [6, -1], [15, 0], [23, 2]].map(([x, y]) => row(x, y)).join(''),
  harbour: `<path d="M-30 2H30V9H-30Z" fill="#a9774a"/><path d="M-26 9v9M-9 9v9M9 9v9M26 9v9" stroke="${WOOD}" stroke-width="3.500"/><path d="M-30 5.500H30" stroke="${WOOD}" stroke-width="1"/>`,
};
// who: with friends, whoever built it or planted it, by the number of their seat.
const house = who => `${shade(17, 5)}<rect x="-13" y="-17" width="26" height="18" fill="${WALL}"/><path d="M-17 -15L0 -31L17 -15Z" fill="${COLOURS[who] ?? ROOF}"/><rect x="-4" y="-10" width="8" height="11" fill="${WOOD}"/><rect x="5.500" y="-12" width="5" height="5" fill="#ffe49a"/><rect x="-10.500" y="-12" width="5" height="5" fill="#ffe49a"/>`;
const flag = (who = 0) => `<path d="M0 0V-30" stroke="${WOOD}" stroke-width="2.600" stroke-linecap="round"/><path class="cloth" d="M1 -30Q7 -34 12 -30T22 -30V-17Q17 -13 12 -17T1 -17Z" fill="${COLOURS[who]}"/>`;
const star = '<path d="M0 -13L3.800 -4.600L13 -3.600L6.200 2.600L8.200 11.600L0 7L-8.200 11.600L-6.200 2.600L-13 -3.600L-3.800 -4.600Z" fill="#ffc531" stroke="#fff" stroke-width="2.500" stroke-linejoin="round"/>';
export const boat = `<path d="M-24 0H24L16 12H-16Z" fill="${WOOD}"/><path d="M-24 0H24L22.500 3.500H-22.500Z" fill="${ROOF}"/><path d="M0 0V-36" stroke="${WOOD}" stroke-width="2.600"/><path d="M2 -35Q22 -22 18 -5H2Z" fill="#fff"/><path d="M-2 -30V-5H-15Q-13 -20 -2 -30Z" fill="#ffe9c2"/>`;
export const GOOD = {
  wood: '<g transform="translate(-10 -10)"><rect x="1" y="6" width="15" height="9" rx="4.500" fill="#9a6a3f"/><circle cx="14.500" cy="10.500" r="4.500" fill="#d9ad76"/><circle cx="14.500" cy="10.500" r="2" fill="none" stroke="#9a6a3f" stroke-width="1.200"/></g>',
  stone: '<g transform="translate(-10 -10)"><rect x="6" y="3" width="9" height="7" rx="1.500" fill="#aab3bb"/><rect x="1.500" y="10.500" width="8" height="7" rx="1.500" fill="#7e8a95"/><rect x="10.500" y="10.500" width="8" height="7" rx="1.500" fill="#98a3ad"/></g>',
  wheat: '<path d="M0 9V-3" stroke="#a87a1c" stroke-width="2" stroke-linecap="round"/><g fill="#f0b429"><ellipse cy="-6" rx="2.400" ry="3.600"/><ellipse cx="-3.800" cy="-2" rx="2.100" ry="3.400" transform="rotate(-32 -3.800 -2)"/><ellipse cx="3.800" cy="-2" rx="2.100" ry="3.400" transform="rotate(32 3.800 -2)"/><ellipse cx="-3.600" cy="3" rx="2.100" ry="3.400" transform="rotate(-32 -3.600 3)"/><ellipse cx="3.600" cy="3" rx="2.100" ry="3.400" transform="rotate(32 3.600 3)"/></g>',
};

// One land. show: { cat, there, here, open, star, fresh: 'house', 'flag' or nothing }
export function place({ kind, flag: planted, house: built, planter, builder }, { cat, there, picked, ready, star: shines, fresh }) {
  return `<g>${picked ? '<ellipse cy="2" rx="47" ry="29" fill="none" stroke="#fff" stroke-width="5"/>' : ''}${ready ? '<ellipse class="ready" cy="2" rx="47" ry="29" fill="none" stroke="#ffc531" stroke-width="5"/>' : ''}
    <g${there ? '' : ' class="asleep"'}><ellipse cy="2" rx="42" ry="25" fill="${GROUND[kind]}"/>${GROWS[kind]}</g>
    ${built ? at(0, 19, `<g class="${fresh === 'house' ? 'raised' : ''}">${house(builder)}</g>`, 1.05) : planted ? at(-3, 21, `<g class="${fresh === 'flag' ? 'raised' : ''}">${flag(planter)}</g>`) : ''}
    ${at(31, 13, sign(cat))}${shines ? at(-31, -20, `<g class="shine">${star}</g>`) : ''}</g>`;
}

/* The whole island. map: from map.js. look: { picked, ready: lands where something can be built now, cat: land => subject,
   fresh: { at, what } or a list of them, path: the new one, or a list } */

// A soft line through all the points of the coast, and back to the first.
const smooth = points => points.map((p, i) => {
  const [before, , next, after] = [-1, 0, 1, 2].map(k => points[(i + k + points.length) % points.length]);
  const a = p.map((v, k) => Math.round(v + (next[k] - before[k]) / 6)), b = next.map((v, k) => Math.round(v - (after[k] - p[k]) / 6));
  return `${i ? '' : `M${p.join(' ')}`}C${a.join(' ')} ${b.join(' ')} ${next.join(' ')}`;
}).join('') + 'Z';

export function island(s, map, { picked = null, ready = [], cat, fresh = null, path = -1 }) {
  const { lands, ways } = map, there = reached(s), edge = smooth(map.coast), news = [fresh ?? []].flat(), laid = [path].flat();
  const roads = ways.map(([a, b], i) => {
    const d = `M${lands[a].join(' ')}L${lands[b].join(' ')}`;
    if (s.paths.includes(i)) return `<path class="${laid.includes(i) ? 'laid' : ''}" pathLength="1" d="${d}" stroke="#e3cc98" stroke-width="13" stroke-linecap="round"/>`;
    return there.has(a) && there.has(b) ? '' : `<path d="${d}" stroke="#fff" stroke-opacity=".75" stroke-width="4" stroke-dasharray="1 10" stroke-linecap="round"/>`;
  }).join('');
  const order = lands.map((_, i) => i).sort((a, b) => lands[a][1] - lands[b][1]);
  return `<g stroke-linejoin="round"><path d="${edge}" fill="#7cc4e4" stroke="#7cc4e4" stroke-width="30"/><path d="${edge}" fill="${GRASS}" stroke="${SAND}" stroke-width="13"/></g>${roads}
    ${at(...map.boat, `<g class="boat">${boat}</g>`, .85)}
    ${order.map(i => at(...lands[i], place(s.lands[i], { cat: cat(i), there: there.has(i), picked: picked === i, ready: ready.includes(i) && picked !== i, star: s.star === i && !s.full, fresh: news.find(n => n.at === i)?.what ?? null }))).join('')}`;
}
export { person };
