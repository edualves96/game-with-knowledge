// The pictures of the web pages, drawn with the games' own artwork. Written to art/ by: npm run release

import { readFileSync } from 'node:fs';
import { grove, peg, tree } from '../js/art.js';
import { building } from '../js/buildings.js';
import { BOOTS, KEEPERS, KITS, ball, cap, ground, hero, rivalKit } from '../js/football/art.js';
import { figure } from '../js/figure.js';
import { mailbox } from '../js/postcards/atlas.js';
import { COLOUR, PALETTE } from '../js/postcards/facts.js';
import { CENTRES, LAND, SHAPES } from '../js/postcards/map.js';
import { at as put, board, die, layout, person } from '../js/street/art.js';
import { island as wholeIsland } from '../js/island/art.js';
import { MAPS } from '../js/island/map.js';
import { ART as ANIMAL, paw } from '../js/footprint/art.js';
import { ART as EVENT, locomotive } from '../js/express/art.js';
import { SIGNS, STEP, whale } from '../js/whales/art.js';
import { LAMP, beam, lighthouse as tower, moon } from '../js/lighthouse/art.js';
import { IDS } from '../js/engine.js';

globalThis.matchMedia ??= () => ({ matches: false, addEventListener() {} }); // js/scene.js expects a browser
const { LAYOUTS, backdrop, road } = await import('../js/scene.js');

const css = readFileSync(new URL('../css/game.css', import.meta.url), 'utf8');
const age = n => css.match(new RegExp(`\\[data-age="${n}"\\] \\{([^}]*)\\}`))[1].replace(/\s+/g, ' ').trim();
// The pictures stand still: one that moves is drawn again and again, which is hard work for a cheap phone.
const picture = (box, vars, art) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}" preserveAspectRatio="xMidYMax slice"><style>svg{${vars}}.puff{opacity:.4}</style>${art.replace(/ (?:class="(?!puff)|data-pawn=")[^"]*"/g, '')}</svg>\n`;

const at = (x, y, inner) => `<g transform="translate(${x} ${y})">${inner}</g>`;

// A finished city in the last Age, as on the map of the game.
function town() {
  const layout = LAYOUTS.landscape, { w, h, at: spots } = layout, order = [...IDS].sort((a, b) => spots[a][1] - spots[b][1]);
  const art = `<rect width="${w}" height="${h}" fill="url(#sky)"/>` + backdrop(layout, 20)
    + IDS.filter(id => id !== 'hall').map(id => `<path d="${road(spots.hall, spots[id])}" fill="none" stroke="var(--road)" stroke-width="13" stroke-linecap="round"/>`).join('')
    + order.map(id => at(spots[id][0], spots[id][1], building(id, 10, 3))).join('');
  return picture(`0 0 ${w} ${h}`, age(3), '<defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="var(--sky1)"/><stop offset=".3" stop-color="var(--sky2)"/></linearGradient></defs>' + art);
}

// The second club, about to shoot.
function football() {
  const kit = KITS[1], rival = rivalKit(1, 0), look = { skin: 2, hair: 'short', boots: 'red' };
  const crowd = [[rival, 58, 84, 3], [rival, 104, 92, 0], [rival, 190, 86, 1]].map(([k, x, y, i]) => at(x, y, cap(k, i, 1))).join('');
  const art = `<g>${ground(1)}</g>` + at(150, 36, cap(KEEPERS.theirs, 2, 1)) + crowd + at(66, 138, cap(kit, 1)) + at(240, 110, cap(kit, 4))
    + at(150, 140, hero(kit, look)) + at(168, 124, ball);
  return picture('-20 0 340 190', `--boots:${BOOTS.red}`, art);
}

// The south of Europe, on the way from Portugal to Greece.
function postcards() {
  const box = [860, 1640, 1500, 837], way = ['pt', 'es', 'fr', 'it', 'gr'], been = new Set([...way.slice(0, 4), 'ch', 'de']);
  // Only the pieces of land in the picture, and no island too small to be seen in it.
  const seen = d => d.split('z').filter(piece => {
    const n = piece.match(/-?\d+/g)?.map(Number);
    if (!n) return false;
    let [x, y] = n, [l, t, r, b] = [x, y, x, y];
    for (let i = 2; i < n.length; i += 2) { x += n[i]; y += n[i + 1]; l = Math.min(l, x); r = Math.max(r, x); t = Math.min(t, y); b = Math.max(b, y); }
    return r > box[0] && l < box[0] + box[2] && b > box[1] && t < box[1] + box[3] && (r - l) * (b - t) > 160;
  }).map(piece => piece + 'z').join('');
  const land = Object.keys(SHAPES).map(id => [id, seen(SHAPES[id])]).filter(([, d]) => d).map(([id, d]) => `<path d="${d}" fill="${been.has(id) ? PALETTE[COLOUR[id]] : '#f3e6c6'}"/>`).join('');
  const spots = way.map(id => CENTRES[id]), hop = ([x1, y1], [x2, y2]) => `Q${Math.round((x1 + x2) / 2 + (y2 - y1) * .12)} ${Math.round((y1 + y2) / 2 - (x2 - x1) * .12)} ${x2} ${y2}`;
  const route = `<path d="M${spots[0].join(' ')}${spots.slice(1, 4).map((p, i) => hop(spots[i], p)).join('')}" fill="none" stroke="#23303d" stroke-width="9" stroke-linecap="round" stroke-dasharray="0 19"/>`
    + spots.slice(0, 3).map(([x, y]) => `<circle cx="${x}" cy="${y}" r="10" fill="#23303d"/>`).join('');
  const big = (id, art, scale) => at(...CENTRES[id], `<g transform="scale(${scale})">${art}</g>`);
  return picture(box.join(' '), '--s:0', `<rect x="${box[0]}" y="${box[1]}" width="${box[2]}" height="${box[3]}" fill="#8ecbe8"/><path d="${seen(LAND)}" fill="#dfe3d6"/>
<g stroke="#fff" stroke-width="3" stroke-linejoin="round">${land}</g>${route}${big('gr', mailbox, 4.6)}${big('it', figure({ post: true }).replace(/<path[^>]*class="boat"\/>/, ''), 5)}`);
}

// A street with plots still for sale, and everybody out for a walk.
function street() {
  const plan = layout(12, 860, 480), { box, scale, spots } = plan, wide = 860 / scale, high = 480 / scale;
  const state = {
    shops: ['bakery', 'toys', 'fish', 'icecream', 'flowers', 'clocks', 'books', 'hats', 'fruit', 'cafe', 'music', 'cheese'],
    prices: [20, 24, 28, 32, 36, 40, 44, 28, 36, 24, 32, 20], owners: [0, null, 1, 0, null, 2, null, 0, 0, null, 1, 0], at: 4,
  };
  const people = [[9, 1], [6, 2], [4, 0]].map(([i, who]) => put(spots[i].stone[0], spots[i].stone[1] + 5, person(who), 1.1)).join('');
  const left = box.left + box.width / 2 - wide / 2, top = box.top + box.height / 2 - high / 2;
  return picture([left, top, wide, high].map(n => +n.toFixed(1)).join(' '), '--s:0;font-family:system-ui,sans-serif',
    `<rect x="${left - 9}" y="${top - 9}" width="${wide + 18}" height="${high + 18}" fill="#95ca6b"/>${board(state, plan)}${put(0, 4, die(4), 1.25)}${people}`);
}

// The first island, half full and seen from close by.
function island() {
  const map = MAPS[0], cats = ['num', 'geo', 'hist', 'nature', 'sci', 'art', 'sport'], homes = [1, 2, 3, 5], flags = [1, 2, 3, 4, 5];
  const state = {
    lands: ['harbour', 'wood', 'stone', 'wheat', 'wood', 'stone', 'wheat'].map((kind, i) => ({ kind, cat: cats[i], flag: flags.includes(i), house: homes.includes(i) })),
    paths: [0, 1, 3, 5, 6, 9], star: 6, island: 1, full: false,
  };
  const high = 318, wide = high * 860 / 480, left = 196 - wide / 2, top = 104;
  const waves = [[-62, 140], [-76, 262], [-40, 370], [420, 142], [446, 270], [396, 372]].map(([x, y]) => `<path d="M${x} ${y}q9 -7 18 0t18 0" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="3" stroke-linecap="round"/>`).join('');
  return picture([left, top, wide, high].map(n => +n.toFixed(1)).join(' '), '--s:0', `<rect x="${+left.toFixed(1)}" y="${top}" width="${+wide.toFixed(1)}" height="${high}" fill="#5fb4dc"/>${waves}<g>${wholeIsland(state, map, { cat: i => cats[i] })}</g>${put(148, 376, person(0))}`);
}

// Some of the animals of the mystery, in the middle of a search.
function footprint() {
  const trees = [[8, 84, 1.7], [442, 74, 1.8], [2, 232, 1.8], [446, 226, 1.7]].map(([x, y, s], i) => at(x, y, tree(s, i % 2))).join('');
  const back = paw.match(/<g fill[^]*<\/g>/)[0].replace('currentColor', '#84b874');
  const card = (id, x, y, turn) => `<g transform="translate(${x} ${y}) rotate(${turn})"><rect x="-34" y="-37" width="68" height="80" rx="9" fill="#4d7d42" opacity=".5"/><rect x="-34" y="-40" width="68" height="80" rx="9" fill="${id ? '#fffaf0' : '#47773b'}" stroke="${id ? '#e5d9bd' : '#3a6530'}" stroke-width="2"/>${id ? `<g transform="scale(.64)">${ANIMAL[id]}</g>` : back}</g>`;
  const cards = [['fox', 66, 80, -3], [null, 145, 76, 2], ['owl', 224, 80, -2], ['frog', 303, 77, 3], ['elephant', 382, 80, -2], ['octopus', 66, 170, 2], ['lion', 145, 173, -2], ['ladybird', 224, 169, 2], [null, 303, 173, -3], ['penguin', 382, 170, 3]].map(c => card(...c)).join('');
  return picture('0 0 448 250', '--leaf:#3f8d4d;--leaf2:#4b9a57;--trim:#7d5133', `<rect width="448" height="250" fill="#7fae66"/>${trees}${cards}`);
}

// A train across the hills, with a place still to fill.
function express() {
  const hill = (y, bend, fill) => `<path d="M0 ${y + bend}C130 ${y - bend * 2} 290 ${y + bend * 2} 448 ${y - bend}V250H0Z" fill="${fill}"/>`;
  const rails = y => `<path d="M0 ${y + 4}H448" stroke="#8a5a34" stroke-width="5" stroke-dasharray="6 9"/><path d="M0 ${y}H448" stroke="#5f6d7b" stroke-width="3.5"/>`;
  const wheel = x => `<circle cx="${x}" cy="-7" r="8" fill="#3a4756"/><circle cx="${x}" cy="-7" r="3" fill="#cfd6de"/>`;
  const wagon = (x, y, id, colour) => at(x, y, `<path d="M-14 -15H94" stroke="#3a4756" stroke-width="5"/><rect y="-84" width="80" height="70" rx="8" fill="#fffaf0" stroke="${colour}" stroke-width="6"/><svg x="10" y="-79" width="60" height="60" viewBox="-32 -32 64 64">${EVENT[id]}</svg>${wheel(17)}${wheel(63)}`);
  const engine = at(18, 24, `<svg width="132" height="88" viewBox="0 0 150 100">${locomotive.replace(/^<svg[^>]*>|<\/svg>$/g, '')}</svg>`);
  return picture('0 0 448 250', '--s:0', `<rect width="448" height="250" fill="#c5e7f2"/>${hill(66, 9, '#b5dc93')}${rails(112)}${hill(152, -8, '#93ca6c')}${rails(218)}`
    + engine + wagon(166, 112, 'dinosaurs', '#a8743f') + wagon(262, 112, 'pyramid', '#d98e1f') + wagon(358, 112, 'colosseum', '#d98e1f')
    + wagon(22, 218, 'india', '#3f86c4') + `<path d="M108 203H214" stroke="#3a4756" stroke-width="5"/><rect x="126" y="136" width="72" height="62" rx="8" fill="#fffaf0" stroke="#a85400" stroke-width="4" stroke-dasharray="9 7"/><text x="162" y="182" text-anchor="middle" font-family="system-ui,sans-serif" font-size="42" font-weight="800" fill="#8a4500">?</text>`
    + wagon(222, 218, 'eiffel', '#3a9159') + wagon(318, 218, 'moon', '#cf4034'));
}

// A sea in squares, with the numbers to multiply on two sides, a whale already found and another half seen.
function whales() {
  const s = .38, side = STEP * s, left = 60, top = 58, rows = [6, 7, 8, 9], cols = [2, 3, 4, 5, 6, 7, 8, 9, 10], place = (r, c) => [left + c * side, top + r * side], put = (r, c, inner) => `<g transform="translate(${place(r, c).map(n => +n.toFixed(1)).join(' ')}) scale(${s})">${inner}</g>`;
  const square = (r, c, fill, extra = '') => { const [x, y] = place(r, c); return `<rect x="${+x.toFixed(1)}" y="${+y.toFixed(1)}" width="38" height="38" rx="6" fill="${fill}"${extra}/>`; };
  const seen = { '0-1': 'wave', '0-4': 'wave', '0-7': 'bubbles', '2-1': 'wave', '2-4': 'bubbles', '3-7': 'wave', '1-2': 'wave' }, asked = '1-6', part = '1-7', swim = ['3-2', '3-3', '3-4'];
  const head = (n, x, y, on) => `${on ? `<rect x="${x - 17}" y="${y - 14}" width="34" height="27" rx="6" fill="#ffc531"/>` : ''}<text x="${x}" y="${y + 7}" text-anchor="middle" font-family="system-ui,sans-serif" font-size="20" font-weight="800" fill="#1d2b3a">${n}</text>`;
  return picture('0 0 448 250', '--s:0', `<rect width="448" height="250" fill="#5fb2dd"/><g fill="none" stroke="#8accec" stroke-width="3" stroke-linecap="round"><path d="M8 24q6 -5 12 0t12 0M420 20q6 -5 12 0t12 0M4 236q6 -5 12 0t12 0M428 190q6 -5 12 0"/></g>`
    + `<rect x="${left - 6}" y="${top - 6}" width="${cols.length * side + 8.6}" height="${rows.length * side + 8.6}" rx="10" fill="#2f86b8"/>`
    + rows.map((_, r) => cols.map((_, c) => { const id = `${r}-${c}`; return square(r, c, id === asked ? '#ffe6a3' : seen[id] || id === part ? '#79c3e6' : '#d3ecf8', id === asked ? ' stroke="#b35c00" stroke-width="3"' : ''); }).join('')).join('')
    + cols.map((n, c) => head(n, +(place(0, c)[0] + 19).toFixed(1), 38, c === 6)).join('') + rows.map((n, r) => head(n, 34, +(place(r, 0)[1] + 19).toFixed(1), r === 1)).join('')
    + Object.entries({ ...seen, [asked]: 'ask' }).map(([id, what]) => put(...id.split('-').map(Number), SIGNS[what].replace('<text ', '<text font-family="system-ui,sans-serif" '))).join('')
    + `<rect x="${+place(3, 2)[0].toFixed(1)}" y="${+place(3, 2)[1].toFixed(1)}" width="120" height="38" rx="6" fill="#8fd0ec"/>${put(3, 2, whale(0, 3))}`
    + `<clipPath id="part"><rect x="${+place(1, 7)[0].toFixed(1)}" y="${+place(1, 7)[1].toFixed(1)}" width="38" height="38" rx="6"/></clipPath><g clip-path="url(#part)">${put(1, 7, whale(2, 2, false))}</g>`);
}

// A lighthouse at night, with a word being looked for in its light. LEMUR and LUMEN are words in both languages.
function lighthouse() {
  const s = .49, x = 76, base = 212, light = base - LAMP * s, stars = [[148, 26], [208, 14], [286, 30], [352, 16], [420, 40], [30, 30], [20, 104], [128, 180], [236, 206], [330, 196]];
  const lamp = (ch, mark, col, row) => {
    const at = `cx="${166 + col * 60}" cy="${86 + row * 66}"`, text = ch && `<text x="${166 + col * 60}" y="${95 + row * 66}" text-anchor="middle" font-family="system-ui,sans-serif" font-size="26" font-weight="800"`;
    return `${mark === 'full' ? `<circle ${at} r="28" fill="#ffe28a" opacity=".4"/>` : ''}<circle ${at} r="24" fill="${mark === 'full' ? '#ffc531' : mark === 'blank' ? '#22304b' : '#32455f'}" stroke="${mark === 'full' ? '#ffe9ad' : '#8ea3c1'}" stroke-width="2.5"/>`
      + (mark === 'half' ? `<path d="M${143 + col * 60} ${86 + row * 66}a23 23 0 0 0 46 0Z" fill="#ffc531"/>${text} fill="none" stroke="#1d2b3a" stroke-width="6" stroke-linejoin="round">${ch}</text>` : '') + (ch ? `${text} fill="${mark === 'full' ? '#1d2b3a' : '#fff'}">${ch}</text>` : '');
  };
  return picture('0 0 448 250', '--s:0', `<rect width="448" height="250" fill="#22304b"/><g fill="#fff" opacity=".8">${stars.map(([a, b], i) => `<circle cx="${a}" cy="${b}" r="${1.4 + (i % 3) * .5}"/>`).join('')}</g><path d="${beam(x, light, 448, 150)}" fill="#ffe28a" opacity=".24"/>`
    + `<path d="M0 218q112 -14 224 0t224 0V250H0Z" fill="#1f5a7d"/><g fill="none" stroke="#3f7ea3" stroke-width="3" stroke-linecap="round"><path d="M196 238q6 -5 12 0t12 0M300 232q6 -5 12 0t12 0M392 241q6 -5 12 0t12 0"/></g><g transform="translate(${x} ${base}) scale(${s})">${tower}</g><g transform="translate(424 192) scale(.7)">${moon}</g>`
    + ['full', 'half', 'full', 'half', 'off'].map((mark, i) => lamp('LEMUR'[i], mark, i, 0)).join('') + [...'LUM  '].map((ch, i) => lamp(ch.trim(), i % 2 ? ch.trim() ? 'typed' : 'blank' : ch.trim() ? 'full' : 'blank', i, 1)).join(''));
}

// The top of the home page: the town at one end of the field, and a kickabout at the other.
// Its ground is the colour of the meadow under it, --meadow in css/site.css.
// What moves is a few small pieces on top of the picture, which the browser can slide and turn
// without drawing them again. How they move is in css/site.css.
const MEADOW = '#8cc665', w = 1400, h = 300, floor = 240;
const piece = (name, x, y, [left, top, width, height], art, seconds, delay = 0) => {
  const place = `left:${+((x + left) / w * 100).toFixed(3)}%;top:${+((y + top) / h * 100).toFixed(3)}%;width:${+(width / w * 100).toFixed(3)}%`;
  const time = (seconds ? `;animation-duration:${seconds}s` : '') + (delay ? `;animation-delay:${delay}s` : '');
  return `<span class="${name}" style="${place}${time}"><svg viewBox="${left} ${top} ${width} ${height}">${art}</svg></span>`;
};
const windmill = building('windmill', 10, 3), sails = windmill.match(/<g class="spin">([^]*?<\/g><\/g>)<\/g>/);

export const moving = () => [
  ...[[120, 60, 1.1, 95], [560, 34, .8, 130], [1010, 66, 1.2, 110]].map(([x, y, s, d]) =>
    piece('cloud', x, y, [-14 * s, -18 * s, 82 * s, 40 * s], `<path transform="scale(${s})" d="M0 20a12 12 0 0 1 4-23 17 17 0 0 1 32-4 14 14 0 0 1 24 8 10 10 0 0 1 2 19z" fill="#fff"/>`, d)),
  piece('sails', 812, floor - 59, [-38, -38, 76, 76], sails[1].replaceAll('var(--sail)', '#fff') + '<circle r="3.6" fill="#f2b632"/>'),
  ...[[150, 0, 46, 0], [500, 1, 60, -20], [640, 2, 52, -34], [260, 3, 70, -8]].map(([x, i, d, delay]) => piece('walk', x, floor + 20, [-7, -18, 14, 20], peg(i), d, delay)),
  ...[[918, 2, -1.6], [1034, 1, 0]].map(([x, i, delay]) => piece('kick', x, floor + 16, [-9, -24, 18, 26], `<g transform="scale(1.35)">${peg(i)}</g>`, 0, delay)),
  piece('ball', 931, floor + 10, [-7, -7, 14, 14], '<circle r="5.5" fill="#fff" stroke="#23303d" stroke-width="1.2"/><path d="M0 -2.4l2.3 1.7-.9 2.700h-2.800l-.9-2.700z" fill="#23303d"/>'),
].join('');

function home() {
  const vars = `--cloud:#fff;--smoke:rgba(255,255,255,.85);--hill:#79b98f;--leaf:#3f8d4d;--leaf2:#56a75c;--wall:#f7ecda;--roof:#c7533a;--trim:#7d5133;--glass:#ffe49a;--road:#e3cc98;--sail:#fff;--water:#3d9cc9;--sand:#ecd7a0;`;
  const hills = [[-40, 330, 92], [230, 260, 74], [470, 300, 96], [760, 330, 80], [1010, 270, 100], [1290, 330, 84]].map(([x, rx, ry]) => `<ellipse cx="${x}" cy="${floor - 14}" rx="${rx}" ry="${ry}" fill="var(--hill)"/>`).join('');
  const back = [[-10, 1.3, 0], [36, 1.1, 1], [148, 1.2, 0], [268, 1.4, 1], [384, 1.2, 0], [494, 1.3, 1], [622, 1.35, 0], [752, 1.2, 1], [868, 1.3, 0], [1086, 1.2, 1], [1112, 1.45, 0], [1246, 1.3, 1], [1380, 1.4, 0]]
    .map(([x, s, kind]) => at(x, floor - 9, tree(s, kind))).join('');
  const houses = [['farm', -26], ['woodcutter', 88], ['barracks', 208], ['market', 326], ['keep', 438], ['library', 556], ['hall', 688], ['windmill', 812], ['farm', 1180], ['mason', 1316]]
    .map(([id, x]) => at(x, floor, building(id, 10, 3))).join('');
  const goal = at(902, floor + 14, '<path d="M0 0V-44H-14L-32 0Z" fill="rgba(255,255,255,.35)"/><path d="M-6 0V-44M-14 0V-44M-22 0V-24M-29 -8H0M-26 -16H0M-22 -25H0M-18 -34H0" stroke="#fff" stroke-width="1" opacity=".8"/><path d="M0 0V-44H-14L-32 0" fill="none" stroke="#fff" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>');
  const match = `<ellipse cx="965" cy="${floor + 22}" rx="116" ry="17" fill="#a3d67d"/>` + goal;
  const art = hills + `<rect y="${floor - 14}" width="${w}" height="${h}" fill="${MEADOW}"/>` + back
    + `<path d="M-20 ${floor + 13}H866" stroke="var(--road)" stroke-width="15" stroke-linecap="round"/>` + houses.replace(sails[0], '') + match;
  return picture(`0 0 ${w} ${h}`, vars, art);
}

// The sea at the bottom of every page, as a tile.
const waves = () => '<svg xmlns="http://www.w3.org/2000/svg" width="240" height="60" viewBox="0 0 240 60"><path d="M14 12q9-7 18 0t18 0M130 26q9-7 18 0t18 0M62 46q9-7 18 0t18 0M196 50q7-6 14 0t14 0" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="3" stroke-linecap="round"/></svg>\n';

export const pictures = () => ({ 'art/home.svg': home(), 'art/town.svg': town(), 'art/football.svg': football(), 'art/postcards.svg': postcards(), 'art/street.svg': street(), 'art/island.svg': island(), 'art/footprint.svg': footprint(), 'art/express.svg': express(), 'art/whales.svg': whales(), 'art/lighthouse.svg': lighthouse(), 'art/waves.svg': waves() });
