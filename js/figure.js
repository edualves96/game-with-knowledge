// The little person that walks on the board of many games, and how each player dressed theirs: one look for all the games.
// A look is a number with one digit for each part, and it is all that whoever plays with you gets. It is on this device, and in the
// room of a game with friends (js/together/room.js). Whoever never chose one has the clothes of the game.

import { signal } from './signal.js';

const INK = '#23303d', LOOK = 'game-with-knowledge-look';
const c = (x, y, r, fill, more = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"${more && ` ${more}`}/>`;
const p = (d, fill, more = '') => `<path d="${d}" fill="${fill}"${more && ` ${more}`}/>`;
const line = (d, colour, width) => p(d, 'none', `stroke="${colour}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"`);

// The colour of each seat. Alone, 0 is you and the others are the neighbours of Sum Street. And the coat and the hat of each one.
export const COLOURS = ['#ff8f5c', '#4f9fd8', '#a77bd0', '#1f7f72'];
const COATS = [['#c7533a', '#fff'], [COLOURS[1], '#1d5a7d'], [COLOURS[2], '#5b3f86'], [COLOURS[3], '#0e4b43']];

/* What there is to choose */

const SKIN = ['#fbd9bd', '#e6b98a', '#cf9463', '#a87049', '#7f5236'];
const TINTS = ['#262021', '#53311f', '#94592f', '#e3b24f', '#c9592a', '#b4bcc4', '#e673ac', '#3f86d6'];
const DYES = ['#c7533a', '#eeb02f', '#3f9560', '#2f6fb5', '#7d53b3', '#dc6d9f', '#f4efe4', '#3b4756'];

// In front of the head, unless it is called back. All of them begin with the same hair on the forehead, except the first and the afro.
const FRINGE = 'M-8.300 -26.500Q-10 -36.500 0 -36.500T8.300 -26.500Q7.500 -30.500 4 -31.500Q-1 -29.500 -5 -31Q-7.500 -30 -8.300 -26.500Z';
const HAIR = {
  none: {},
  short: { front: h => p(FRINGE, h) },
  curly: { front: h => [[-8, -28.5], [-7, -32.5], [-3.6, -35], [.4, -36], [4.200, -34.6], [7.200, -32], [8, -28.2]].map(([x, y]) => c(x, y, 3, h)).join('') },
  afro: { back: h => c(0, -30.5, 13, h), front: h => p('M-8 -28Q-7 -34.500 0 -34.500T8 -28Q8 -36 0 -37T-8 -28Z', h) },
  long: { back: h => p('M-9.300 -29Q-9 -37 0 -37T9.300 -29L11 -13Q6 -10.500 0 -11T-11 -13Z', h), front: h => p(FRINGE, h) },
  ponytail: { back: h => p('M5 -34Q17 -36 16 -24Q15.500 -17 11.500 -14.500Q12.500 -21 10.500 -25T4 -30Z', h), front: h => p(FRINGE, h) },
  pigtails: { back: h => c(-12, -25, 4.200, h) + c(12, -25, 4.200, h), front: h => p(FRINGE, h) + c(-8.800, -27, 1.300, '#ffc531') + c(8.800, -27, 1.300, '#ffc531') },
  braids: { front: h => p(FRINGE, h) + [-1, 1].map(s => c(s * 8.800, -22.500, 2.500, h) + c(s * 9.200, -18.500, 2.300, h) + c(s * 9.300, -14.800, 2, h) + c(s * 9.300, -12.300, 1.200, '#ffc531')).join('') },
};
const CAP = 'M-10 -31Q0 -34 10 -31L8 -33Q7 -40 0 -40T-8 -33Z';
const HATS = {
  none: {},
  cap: { top: d => p(CAP, d) },
  beanie: { top: d => p('M-8.800 -30.500Q-9.500 -41 0 -41T8.800 -30.500Z', d) + p('M-9.300 -33.500Q0 -36.500 9.300 -33.500V-29.800Q0 -32.800 -9.300 -29.800Z', '#fff', 'opacity=".55"') + c(0, -42, 2.800, '#fff') },
  straw: { top: d => p('M-6.800 -32Q-6.500 -41 0 -41T6.800 -32Z', '#e8c268') + p('M-7 -35.500Q0 -37.500 7 -35.500V-32H-7Z', d) + `<ellipse cy="-31.500" rx="14" ry="2.800" fill="#e8c268"/>` },
  // Around the whole face: no hair is seen.
  scarf: { hides: true, back: d => p('M-10.300 -28Q-10.300 -38.500 0 -38.500T10.300 -28Q10.300 -21 12 -14.500Q0 -9.500 -12 -14.500Q-10.300 -21 -10.300 -28Z', d), front: (d, skin) => p('M-8.500 -27Q-8.500 -35.500 0 -35.500T8.500 -27Q8.500 -18.500 0 -18.500T-8.500 -27Z', d) + `<ellipse cy="-26" rx="6.600" ry="7" fill="${skin}"/>` },
  wizard: { top: d => p('M-8 -32Q-4.500 -41 1.500 -52Q4.500 -51 3 -47Q6 -40 8 -32Z', d) + `<ellipse cy="-31.500" rx="13" ry="2.800" fill="${d}"/>` + p('M-1 -42.500l1.100 2.300 2.500 .3 -1.800 1.700 .5 2.500 -2.300 -1.200 -2.300 1.200 .5 -2.500 -1.800 -1.700 2.500 -.3Z', '#ffc531') },
  crown: { top: d => p('M-8 -31.500L-9 -41L-4.500 -37L0 -43L4.500 -37L9 -41L8 -31.500Q0 -33.500 -8 -31.500Z', '#ffc531', 'stroke="#d3950d" stroke-width="1" stroke-linejoin="round"') + c(0, -36, 1.900, d) },
  ears: { top: d => [-1, 1].map(s => p(`M${s * 9} -30Q${s * 11.500} -38 ${s * 9.500} -43Q${s * 4} -41.500 ${s * 1.800} -36Z`, d) + p(`M${s * 8} -34Q${s * 9.400} -38 ${s * 8.500} -40.300Q${s * 5.500} -39 ${s * 4.200} -36Z`, '#ffc9d6')).join('') + line('M-8.800 -31Q0 -40.500 8.800 -31', d, 2.200) },
};
const EXTRAS = {
  none: {},
  glasses: { face: () => c(-3.200, -26.500, 2.900, 'rgba(255,255,255,.45)', `stroke="${INK}" stroke-width="1"`) + c(3.200, -26.500, 2.900, 'rgba(255,255,255,.45)', `stroke="${INK}" stroke-width="1"`) + line('M-.4 -27H.4M-6 -27L-8 -28M6 -27L8 -28', INK, 1) },
  shades: { face: () => p('M-7 -29.300H7L6.500 -25.500Q5.800 -23.800 3.500 -23.800T.6 -26.800H-.6Q-1.200 -23.800 -3.500 -23.800T-6.500 -25.500Z', INK) + line('M-5 -27.800L-3.800 -25.800M2.200 -27.800L3.400 -25.800', '#8fb6d6', .9) },
  moustache: { face: () => p('M0 -24.300Q-2.500 -26 -5.500 -22.500Q-2 -21.300 0 -23Q2 -21.300 5.500 -22.500Q2.500 -26 0 -24.300Z', '#53311f') },
  muffler: { neck: () => p('M-7.500 -21Q0 -17.500 7.500 -21L8 -17.500Q0 -14 -8 -17.500Z', '#ffc531') + p('M-6 -17.500L-6.500 -8.500H-2.500L-2.300 -16.500Z', '#eeb02f') },
  bow: { neck: () => p('M0 -17L-5.500 -20V-14ZM0 -17L5.500 -20V-14Z', '#d9382f', 'stroke="#d9382f" stroke-width="1" stroke-linejoin="round"') + c(0, -17, 1.600, '#a92a25') },
  cape: { back: () => p('M-6 -21L-14.500 -1.500Q0 2.500 14.500 -1.500L6 -21Z', '#7d53b3'), neck: () => line('M-6 -20.300Q0 -16.500 6 -20.300', '#ffc531', 1.800) },
  star: { neck: () => p('M0 -17l1.700 3.500 3.900 .5 -2.900 2.700 .8 3.900 -3.500 -1.900 -3.500 1.900 .8 -3.900 -2.900 -2.700 3.900 -.5Z', '#ffc531', 'stroke="#d3950d" stroke-width=".6"') },
};
// In the order of the digits. Their names are in the texts of each language (look, in js/lang).
export const PARTS = { skin: SKIN, hair: Object.keys(HAIR), tint: TINTS, hat: Object.keys(HATS), dye: DYES, coat: DYES, extra: Object.keys(EXTRAS) };
const NAMES = Object.keys(PARTS), FIRST = { skin: 1, hair: 0, tint: 1, hat: 1, dye: 3, coat: 0, extra: 0 };

export const ROBOT = 'robot'; // the look of whoever plays when there is nobody else (js/together/home.js)

export const pack = look => +NAMES.map(name => look[name]).join('');
// Anything else, such as a number with more digits or a hat that this device does not know yet, is no look.
export function unpack(number) {
  if (!Number.isInteger(number) || number < 0) return null;
  const digits = String(number).padStart(NAMES.length, '0');
  if (digits.length > NAMES.length || NAMES.some((name, i) => +digits[i] >= PARTS[name].length)) return null;
  return Object.fromEntries(NAMES.map((name, i) => [name, +digits[i]]));
}

/* What each one chose */

let mine;          // your number, or null
let table = null;  // with friends: { me: your seat, looks: { seat: number } }

export function myLook() {
  if (mine === undefined) {
    let saved = null;
    try { saved = localStorage.getItem(LOOK); } catch { /* private mode, or no browser at all */ }
    mine = saved !== null && unpack(+saved) ? +saved : null;
  }
  return mine;
}
export const chosen = () => unpack(myLook()) ?? FIRST;
export function choose(look) {
  mine = pack(look);
  try { localStorage.setItem(LOOK, String(mine)); } catch { /* as above: it lasts until the page is closed */ }
  redraw();
  signal('look');
}

// Around a table with friends, or null when it is over. seats: as they come from the database. The looks of whoever left are kept,
// because their person is still on the board.
export function gather(seats, me) {
  const before = JSON.stringify(table);
  table = seats && { me, looks: { ...table?.looks, ...Object.fromEntries(seats.map(({ seat, look }) => [seat, look ?? null])) } };
  if (JSON.stringify(table) !== before) redraw();
}
const lookOf = who => unpack(who === (table ? table.me : 0) ? myLook() : table?.looks[who]);

/* Drawing */

// look: what was chosen, or nothing for the clothes of the game: coat and hat, both colours. fixed: whether the coat has to be that one.
// apron, vest and post are what the game adds: Sum Street has an apron, and a builder, and Postcard Trail a bag with letters, and a boat for the sea.
export function figure({ look = null, coat = '#c7533a', hat = '#2f6fb5', fixed = true, apron, vest, post, robot }) {
  if (robot) return machine(coat, post);
  const own = look ?? { skin: 1, hair: 0, tint: 1, hat: 1, extra: 0 }, skin = SKIN[own.skin], tint = TINTS[own.tint], dye = look ? DYES[own.dye] : hat;
  const worn = Object.values(HATS)[own.hat], hair = worn.hides ? {} : Object.values(HAIR)[own.hair], extra = Object.values(EXTRAS)[own.extra], ink = own.skin > 2 ? '#140d0b' : INK;
  const eye = x => c(x, -26.5, 1.2, ink);
  return `${SHADOW}${post ? BOAT : ''}${extra.back?.() ?? ''}${hair.back?.(tint) ?? ''}${worn.back?.(dye) ?? ''}${
    p('M-9 0L-7 -20Q0 -25 7 -20L9 0Z', look && !fixed ? DYES[own.coat] : coat)}${apron && !look ? p('M-5 -17H5L6 -3H-6Z', '#fff') : ''}${vest ? p('M-8 -12H8L8.400 -8H-8.400Z', '#fff') : ''}${c(0, -27, 8, skin)}${hair.front?.(tint) ?? ''}${worn.front?.(dye, skin) ?? ''}${eye(-2.8)}${eye(2.8)}${
    line('M-2.500 -22.800q2.500 2 5 0', ink, 1.2)}${extra.neck?.() ?? ''}${extra.face?.() ?? ''}${worn.top?.(dye) ?? ''}${
    post ? BAG : ''}`;
}

const SHADOW = '<ellipse cy="1" rx="13" ry="4" fill="rgba(20,40,60,.25)" class="shadow"/>', BOAT = p('M-19 -2H19L13 8H-13Z', '#8a5a34', 'class="boat"');
const BAG = `<path d="M-6 -20L8 -8" stroke="#6b4528" stroke-width="2"/><rect x="4" y="-12" width="13" height="10" rx="2" fill="#8a5a34"/><path d="M5 -11l5.500 4 5.500 -4" fill="none" stroke="#f3e6c6" stroke-width="1.400"/>`;
// The robot: the coat has the colour of its seat, and so does the light on its head.
const machine = (coat, post) => `${SHADOW}${post ? BOAT : ''}${p('M-9 0L-8 -19Q0 -22 8 -19L9 0Z', coat)}${p('M-4.500 -14H4.500V-7H-4.500Z', '#fff', 'opacity=".55"')}${line('M0 -35V-40', INK, 1.4)}${c(0, -41.5, 2.6, coat, `stroke="${INK}" stroke-width=".8"`)}${
  p('M-11 -30V-24M11 -30V-24', 'none', `stroke="${INK}" stroke-width="2.200" stroke-linecap="round"`)}<rect x="-9.500" y="-35" width="19" height="16" rx="4.500" fill="#cdd8e0" stroke="${INK}" stroke-width=".8"/><rect x="-7" y="-32" width="14" height="6.500" rx="3.200" fill="${INK}"/>${c(-3, -28.8, 1.5, '#7fe3f0')}${c(3, -28.8, 1.5, '#7fe3f0')}${line('M-2.500 -22.800q2.500 1.600 5 0', INK, 1.2)}${post ? BAG : ''}`;

// Where the person is going to be. With friends the coat always has the colour of the seat, and in the street the one of your shops.
const PLACES = {
  street: who => ({ coat: COATS[who][0], hat: COATS[who][1], apron: !who }),
  land: who => ({ ...PLACES.street(who), fixed: !!table }),
  boat: who => table ? PLACES.street(who) : { coat: COATS[1][0], hat: COATS[1][1], fixed: false },
  map: who => ({ coat: table ? COLOURS[who] : undefined, fixed: !!table, post: true }),
  mirror: () => ({ fixed: false }),
};
const isRobot = who => !!table && who !== table.me && table.looks[who] === ROBOT;
const drawn = (who, place) => figure({ look: place === 'mirror' ? chosen() : lookOf(who), ...PLACES[place](who), robot: place !== 'mirror' && isRobot(who) });
export const pawn = (who, place) => `<g data-pawn="${who} ${place}">${drawn(who, place)}</g>`;
// Someone changed clothes: only the people are drawn again, wherever they are, and whatever was moving goes on.
function redraw() {
  if (typeof document === 'undefined') return;
  for (const el of document.querySelectorAll('[data-pawn]')) {
    const [who, place] = el.dataset.pawn.split(' ');
    el.innerHTML = drawn(+who, place);
  }
}
