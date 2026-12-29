// The buildings of the town. Every level adds something to see: somebody at work, a new thing, a bigger house. Level 10 adds gold.
// Each one stands on (0,0), its middle bottom edge. The street passes in front of it, at y = 13.

import { DARKWOOD, GLASS, GOLD, HEADS, PAINT, ROCK, ROCK2, ROOF, TRIM, WALL, WOOD, at, battlements, block, blocks, boat, c, crate, door, dots, flag, gable, line, logs, p, peg, r, smoke, soldier, strips, tree, windowAt, worker } from './art.js';

const SHADE = 'rgba(20,20,45,.13)', CREAM = '#fbf6ec', STEEL = '#d3d8dc', PALE = '#d9ad76', STRAW = '#dcc393', RED = PAINT[0], BLUE = PAINT[1];
const flip = (x, y, art) => at(x, y, art, ' scale(-1 1)');

const HATS = {
  straw: p('-6.5,-13 6.5,-13 0,-19', GOLD),
  white: '<path d="M-4.2 -14a4.2 4.6 0 1 1 8.4 0z" fill="#fff"/>',
  top: r(-3.2, -22, 6.4, 7, '#2b3340', 1) + r(-5.4, -15.8, 10.8, 1.8, '#2b3340', .9),
  helmet: `<path d="M-4.4 -12.4a4.4 4.4 0 0 1 8.8 0z" fill="#aab3bb"/>` + r(-5, -13, 10, 1.6, ROCK2, .6),
};
const person = (x, y, i, hat = '') => at(x, y, peg(i) + (HATS[hat] ?? hat));
// Somebody going to and fro. far: how far they go before they turn back.
const stroll = (x, y, far, seconds, art) => at(x, y, `<g class="stroll" style="--far:${far}px;animation-duration:${seconds}s">${art}</g>`);

const tub = (x, y, i) => at(x, y, c(3, -9, 4, 'var(--leaf)') + dots([[-3, -9], [0, -12]], 'var(--leaf2)', 4) + dots([[-3.5, -10], [3.2, -11], [0, -14]], PAINT[i], 1.8) + block(-5, -7, 10, 7, WOOD));
const lamp = (x, y) => at(x, y, line(0, 0, 0, -19, DARKWOOD, 2) + c(0, -22, 9, 'rgba(242,182,50,.3)') + r(-2.8, -26, 5.6, 7, '#ffe9a3', 1) + p('-4,-26 4,-26 0,-30', DARKWOOD));
const cart = (x, y, load) => at(x, y, load + p('-12,-12 12,-12 9,-3 -9,-3', WOOD) + dots([[-6.5, 0], [6.5, 0]], DARKWOOD, 3.8) + dots([[-6.5, 0], [6.5, 0]], PALE, 1.3));
const chimney = (x, y, h, fill = ROCK) => block(x - 4, y, 8, h, fill) + r(x - 5, y - 1, 10, 3, ROCK2, 1)
  + at(x, y - 3, `<g class="puff">${dots([[-3, 0], [3, -1], [0, -3.5]], 'var(--smoke)', 3.6)}</g>`);
const banner = (x, y, fill, w = 6, h = 17) => p(`${x},${y} ${x + w},${y} ${x + w},${y + h} ${x + w / 2},${y + h - 4} ${x},${y + h}`, fill) + c(x + w / 2, y + 5, 1.7, GOLD);
const sack = (x, y) => `<ellipse cx="${x}" cy="${y - 6}" rx="6" ry="6.5" fill="${STRAW}"/>` + r(x - 2, y - 14, 4, 3, DARKWOOD, 1);
const dormer = (x, y) => block(x - 5, y - 9, 10, 10, WALL) + gable(x - 7, y - 8, 14, 8) + windowAt(x - 2.5, y - 6.5, 5, 6);
const gulls = (...spots) => `<g class="bob"><path d="${spots.map(([x, y]) => `M${x - 8} ${y - 4}q4 -4 8 2q4 -6 8 -2`).join('')}" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></g>`;
const spokes = (rad, w, fill, turns = [0, 45, 90, 135]) => turns.map(a => `<g transform="rotate(${a})">${r(-rad, -w / 2, rad * 2, w, fill)}</g>`).join('');
// Little flags on a string, from one point to another.
const pennants = (x1, y1, x2, y2, n, sag = 5) => {
  const spot = t => [x1 + (x2 - x1) * t, y1 + (y2 - y1) * t + 4 * sag * t * (1 - t)].map(v => +v.toFixed(1));
  return `<path d="M${x1} ${y1}Q${(x1 + x2) / 2} ${(y1 + y2) / 2 + 2 * sag} ${x2} ${y2}" fill="none" stroke="${DARKWOOD}" stroke-width="1.2"/>`
    + Array.from({ length: n }, (_, i) => {
      const [x, y] = spot((i + .5) / n);
      return p(`${+(x - 2.8).toFixed(1)},${y} ${+(x + 2.8).toFixed(1)},${y} ${x},${+(y + 6).toFixed(1)}`, PAINT[i % PAINT.length]);
    }).join('');
};

// In all of these, on(n, art) draws something from level n on.
const DRAW = {
  hall(on, lvl, age) {
    const front = on(5, lamp(-47, 5) + lamp(47, 5))
      + on(7, at(-31, 8, `<ellipse cx="0" cy="-3" rx="12" ry="5" fill="${ROCK2}"/><ellipse cx="0" cy="-4.5" rx="9.5" ry="3.3" fill="#7cc4e4"/>` + r(-1.5, -14, 3, 10, ROCK)
        + '<g class="bob"><path d="M0 -14q-1 -8 -6 -5q-3 2 -2.5 9M0 -14q1 -8 6 -5q3 2 2.5 9M0 -14v-6" fill="none" stroke="#dff3fb" stroke-width="1.9" stroke-linecap="round"/></g>'))
      + on(2, tub(-17, 3, 0) + tub(17, 3, 2)) + on(4, person(30, 8, 4, HATS.top + c(0, -6, 1.7, GOLD)))
      + on(10, p('-7,0 7,0 10,12 -10,12', '#c23a2e') + line(-6, 0, -8.5, 12, GOLD, 1.4) + line(6, 0, 8.5, 12, GOLD, 1.4));
    if (age === 0) {
      return smoke(18, -58)
        + block(-42, -26, 84, 26, WALL)
        + p('-51,-24 -35,-56 35,-56 51,-24', ROOF) + p('35,-56 51,-24 30,-24', SHADE)
        + [-34, -14, 8, 28].map(x => line(x, -53, x * 1.3, -26, SHADE, 1.5)).join('')
        + line(-39, -62, -30, -50, DARKWOOD, 2.5) + line(-30, -62, -39, -50, DARKWOOD, 2.5)
        + door(-8, 16, 20) + windowAt(-31, -17) + windowAt(24, -17) + on(3, flag(0, -56, RED)) + front;
    }
    const towers = age >= 2 ? [-54, 36].map(x => block(x, -60, 18, 60, WALL)
      + (age === 3 ? gable(x - 3, -60, 24, 22) + c(x + 9, -83, 2.4, GOLD) : battlements(x - 1, -59, 20, 3))
      + windowAt(x + 5.5, -46) + windowAt(x + 5.5, -26)).join('') : '';
    const wings = block(-44, -32, 88, 32, WALL)
      + p('-49,-31 -40,-46 40,-46 49,-31', ROOF) + on(10, p('-49,-31 -40,-46 40,-46 49,-31', GOLD))
      + windowAt(-35, -20) + windowAt(28, -20);
    const beams = age === 1 ? line(-20, -30, 20, -30, TRIM, 2.4) + line(-19, -30, -8, -56, TRIM, 2) + line(19, -30, 8, -56, TRIM, 2) : '';
    const top = age === 3
      ? `<path d="M-21 -58a21 21 0 0 1 42 0z" fill="${GOLD}"/><path d="M8 -77a21 21 0 0 1 13 19H10z" fill="${SHADE}"/>` + line(0, -78, 0, -90, GOLD, 2.4) + c(0, -91, 3, GOLD)
      : gable(-26, -57, 52, 27);
    const face = on(8, c(0, -42, 9, GOLD) + c(0, -42, 7, '#fff') + line(0, -42, 3.4, -40, DARKWOOD, 1.8) + line(0, -42, 0, -47, DARKWOOD, 1.5));
    return smoke(-32, -48) + on(9, flag(-45, -84, BLUE, 11) + flag(45, -84, BLUE, 11)) + towers + wings + on(3, flag(0, age === 3 ? -90 : -83, RED, 13)) + block(-20, -58, 40, 58, WALL) + beams + top
      + (lvl < 8 ? windowAt(-3.5, -48, 7, 11) : '') + face + door(-9, 18, 24)
      + on(6, banner(-18.5, -41, RED) + banner(12.5, -41, RED)) + front;
  },

  farm(on, lvl) {
    const n = 9 + (lvl >> 1), h = 12 + (lvl >> 1);
    const row = (y, half, delay) => {
      const ears = Array.from({ length: n }, (_, i) => [-half + (i * 2 * half) / (n - 1), y - h - 2]);
      return `<g class="sway" style="animation-delay:${delay}s">${strips(ears.map(([x, top]) => [x - .8, top, 1.6, h + 1]), '#c99a2e')}${dots(ears, '#f0c24b', 2.3, 4.6)}</g>`;
    };
    const pumpkin = (x, y, s) => at(x, y, `<ellipse cx="0" cy="-3.6" rx="5.4" ry="4.2" fill="#e8804a"/><ellipse cx="0" cy="-3.6" rx="2.3" ry="4.2" fill="#f09a5e"/>` + r(-.8, -10, 1.8, 3.6, 'var(--leaf)', .5), ` scale(${s})`);
    return on(6, block(-15, -72, 14, 42, STEEL) + '<path d="M-15 -71a7 7 0 0 1 14 0z" fill="var(--roof)"/>' + [-60, -49].map(y => line(-14, y, -2, y, SHADE, 1.5)).join(''))
      + block(-46, -52, 26, 22, WALL) + gable(-50, -51, 34, 17) + r(-37, -43, 8, 13, DARKWOOD)
      + on(7, block(18, -56, 28, 26, RED) + p('13,-55 21,-68 43,-68 51,-55', ROOF) + r(27, -47, 10, 17, CREAM) + line(28, -46, 36, -31, RED, 1.4) + line(36, -46, 28, -31, RED, 1.4))
      + '<path d="M-46 -32H46L52 0H-52Z" fill="#a9793c"/>'
      + row(-24, 42, 0) + on(5, row(-12, 45, -.7)) + row(0, 48, -1.4)
      + on(2, at(2, -26, line(0, 0, 0, -22, DARKWOOD) + line(-10, -14, 10, -14, DARKWOOD) + p('-6,-14 6,-14 5,-3 -5,-3', BLUE) + c(0, -20, 4.4, HEADS[0]) + p('-7,-22 7,-22 0,-30', PAINT[4])))
      + on(5, [-34, -22, -10, 2, 14].map((x, i) => pumpkin(x, 5 + i % 2, 1)).join(''))
      + on(4, cart(38, 9, `<path d="M-12 -11q2 -13 12 -13t12 13z" fill="#e5b33c"/>` + [-7, -1, 5].map(x => line(x, -21, x + 2, -13, '#c99a2e', 1.4)).join('')))
      + on(9, at(-30, 11, strips([-8, -3.5, 3, 7].map(x => [x, -6, 2.6, 6]), '#e9dfd0') + r(-10, -16, 20, 11.5, CREAM, 4.5) + c(-3, -11, 3.6, DARKWOOD) + c(5, -8, 2.4, DARKWOOD)
        + line(-10, -14, -12, -6, '#e9dfd0', 1.4) + r(7, -21, 9, 9, CREAM, 3) + r(11, -16, 6, 4.6, '#efb3a4', 2) + c(12, -18, .9, '#2b3340') + line(9, -21, 8, -24, PALE, 1.6) + line(14, -21, 15, -24, PALE, 1.6)))
      + on(3, person(-51, 9, 1, 'straw') + at(-48, 1, `<g class="swing">${line(0, 0, 8, -7, WOOD, 1.8)}${line(8, -7, 12, -3, ROCK2, 2.4)}</g>`))
      + on(8, stroll(-8, 11, 26, 9, peg(5) + HATS.straw + r(-7, -9, 14, 6, WOOD, 1.5) + [-4, 0, 4].map(x => c(x, -9.5, 2.3, RED)).join('')))
      + on(10, flag(32, -67, GOLD, 13) + pumpkin(16, 6, 2.7) + p('12,-4 16,-4 14,5 12.5,2.5 10,3', BLUE) + p('20,-4 16,-4 18,5 19.5,2.5 22,3', BLUE) + c(16, -6, 5, BLUE) + c(16, -6, 3.2, '#fff'));
  },

  woodcutter(on, lvl) {
    const up = lvl < 9 ? 0 : 15; // the second floor
    return on(4, at(-37, -8, tree(1.2)) + at(24, -14, tree(1.05, 1))) + at(41, -12, tree(1.25))
      + on(2, chimney(-26, -52 - up, 22))
      + on(6, block(-49, -17, 20, 17, DARKWOOD) + [PALE, '#c4935a'].map((fill, odd) => dots([0, 1, 2, 3, 4, 5, 6, 7, 8].filter(i => i % 2 !== odd).map(i => [-44.5 + i % 3 * 5.4, -3 - Math.floor(i / 3) * 5]), fill, 2.5)).join('') + p('-53,-15 -29,-25 -29,-20 -53,-11', ROOF))
      + block(-30, -26, 40, 26, WOOD) + [-19, -12, -5].map(y => line(-29, y, 9, y, 'rgba(20,20,45,.16)', 1.2)).join('')
      + on(9, block(-30, -42, 40, 17, WALL) + r(-31, -27, 42, 2.6, TRIM) + windowAt(-23, -38, 6, 7) + windowAt(-3, -38, 6, 7))
      + gable(-37, -25 - up, 54, 26) + door(-16, 12, 18)
      + (lvl < 3 ? logs(23, 0, 2) : lvl < 7 ? on(3, logs(20, 0, 3)) : on(7, logs(20, 0, 4)))
      + on(8, cart(5, 10, logs(-9, -10, 2)))
      + r(-49, 3, 10, 6, DARKWOOD) + `<ellipse cx="-44" cy="3" rx="5" ry="2" fill="${PALE}"/>` + worker(-57, 9, 0)
      + on(5, r(34, 5, 10, 6, DARKWOOD) + `<ellipse cx="39" cy="5" rx="5" ry="2" fill="${PALE}"/>` + flip(51, 11, worker(0, 0, 3)))
      + on(10, flag(-10, -50 - up, PAINT[3], 14) + at(-10, -29 - up, line(-6, 5, 5, -9, DARKWOOD, 2.6) + `<path d="M1 -13q8 -1 11 7q-5 -1 -8 3z" fill="${GOLD}" stroke="${GOLD}" stroke-linejoin="round"/>`));
  },

  fishing(on, lvl) {
    const up = lvl < 9 ? 0 : 14;
    const fish = (x, y, fill) => at(x, y, `<path d="M0 0q3.4 5.5 0 11q-3.4 -5.5 0 -11M0 10l-2.4 4.5h4.8z" fill="${fill}"/>`);
    const post = x => r(x, -4, 3.5, 20, DARKWOOD), hook = i => fish(17 + i * 4.4, -26, i % 2 ? '#7fb2c9' : '#a9c7d2');
    return [-30, -12, 8, 24].map(post).join('') + r(-38, -6, 76, 5, WOOD) + r(6, -4, 9, 26, WOOD)
      + on(6, [-55, -43].map(post).join('') + r(-58, -6, 24, 5, WOOD) + crate(-57, -6, 11, BLUE) + crate(-45, -6, 10) + at(-51, -17, '<path d="M-5 0q5 -5 9 -1l3 -3v7l-3 -3q-4 4 -9 0z" fill="#a9c7d2"/>'))
      + on(5, chimney(2, -52 - up, 18))
      + block(-32, -32, 38, 26, WALL) + on(9, block(-32, -46, 38, 15, WALL) + r(-33, -33, 40, 2.4, TRIM) + windowAt(-26, -43, 6, 6) + windowAt(-7, -43, 6, 6))
      + gable(-38, -31 - up, 50, 22) + at(0, -6, door(-24, 12, 17)) + windowAt(-6, -24, 6, 7)
      + line(14, -6, 14, -28, DARKWOOD) + line(38, -6, 38, -28, DARKWOOD) + line(12, -27, 40, -27, DARKWOOD)
      + hook(0) + hook(1) + on(3, hook(2) + hook(3) + hook(4))
      + on(7, stroll(-32, -5, 34, 10, peg(2) + crate(-6, -15, 11, PAINT[5]) + fish(-2, -28, '#a9c7d2') + fish(3, -27, '#7fb2c9')))
      + boat(-42, 12, '#f4efe4')
      + on(4, boat(41, 16, PAINT[2], -1.2))
      + on(2, at(10, 8, peg(0) + HATS.straw + line(3, -7, 17, -19, WOOD, 1.8) + '<path d="M17 -19q5 10 4 21" fill="none" stroke="#fff" stroke-width=".9"/>' + c(21, 3, 2, RED)))
      + on(8, gulls([24, -46], [43, -56], [-47, -44]))
      + on(10, at(-13, -52 - up, line(0, 0, 0, -10, DARKWOOD, 2) + `<path d="M-13 -13q10 -11 20 -1l7 -6v14l-7 -6q-10 10 -20 -1z" fill="${GOLD}"/>` + c(-7, -14, 1.2, DARKWOOD)));
  },

  barracks(on, lvl) {
    const shield = (x, y, fill) => c(x, y, 5, DARKWOOD) + c(x, y, 3.9, fill) + c(x, y, 1.3, GOLD);
    const sword = lvl < 10 ? STEEL : GOLD;
    return on(6, [-55, -49, -43, 32, 38, 44, 50, 56].map(x => p(`${x - 2.6},0 ${x - 2.6},-20 ${x},-26 ${x + 2.6},-20 ${x + 2.6},0`, WOOD)).join('') + r(-58, -14, 116, 2.6, DARKWOOD))
      + on(9, block(-56, -52, 18, 52, WALL) + battlements(-57, -51, 20, 3) + windowAt(-50, -42, 6, 8))
      + on(7, block(24, -64, 20, 64, WALL)) + on(8, person(34, -62, 2, 'helmet') + line(27, -60, 27, -82, WOOD, 1.6) + p('27,-87 25,-81.5 29,-81.5', STEEL)) + on(7, battlements(23, -63, 22, 3) + windowAt(31, -52, 6, 9))
      + on(5, chimney(14, -58, 20))
      + block(-40, -30, 70, 30, WALL) + r(-40, -31, 70, 3, TRIM) + gable(-47, -30, 84, 24)
      + on(10, c(-5, -42, 10, BLUE)) + line(-9.5, -38, .5, -49, sword, 2.4) + line(-.5, -38, -10.5, -49, sword, 2.4) // crossed swords
      + door(-13, 16, 21) + shield(-24, -17, RED) + shield(13, -17, BLUE)
      + on(4, banner(-38, -27, BLUE, 7, 19) + banner(21, -27, RED, 7, 19))
      + on(2, at(-50, 1, line(0, 0, 0, -20, DARKWOOD, 2.4) + line(-7, -14, 7, -14, DARKWOOD, 2.2) + `<ellipse cx="0" cy="-12" rx="4.6" ry="6" fill="${STRAW}"/>` + c(0, -22, 3.8, STRAW)))
      + on(3, [39, 45, 51].map(x => line(x, 1, x + 1.5, -21, WOOD, 1.6) + p(`${x + 1.6},-26 ${x - .4},-21 ${x + 3.6},-21`, STEEL)).join('') + r(36, -10, 19, 2.6, DARKWOOD))
      + flag(-5, -53, RED, 14) + on(10, flag(42, -69, GOLD, 16) + flag(-47, -57, GOLD, 16));
  },

  quarry(on) {
    const gem = (x, y, a, b) => p(`${x - 7},${y} ${x - 9},${y - 9} ${x - 5},${y - 13} ${x - 2},${y - 8} ${x - 2},${y}`, a) + p(`${x - 3},${y} ${x - 3},${y - 14} ${x + 1},${y - 20} ${x + 4},${y - 14} ${x + 4},${y}`, b) + p(`${x + 3},${y} ${x + 5},${y - 8} ${x + 9},${y - 11} ${x + 10},${y - 5} ${x + 8},${y}`, a);
    const gold = (x, y) => p(`${x - 5},${y + 2} ${x - 2},${y - 4} ${x + 3},${y - 3} ${x + 5},${y + 2} ${x},${y + 4}`, GOLD) + c(x - 1, y - 1, 1.2, '#fff3c4');
    return p('-50,0 -44,-34 -24,-52 8,-56 36,-40 50,0', ROCK2)
      + on(6, gem(25, -36, '#8a5bb0', '#b48ad6') + gem(-43, -31, '#2f7fc1', '#74b5e6'))
      + block(-38, -38, 30, 14, ROCK) + block(-14, -50, 26, 14, '#abb2b9') + block(10, -36, 26, 14, ROCK)
      + block(-44, -22, 34, 22, '#abb2b9') + block(-8, -24, 28, 24, ROCK) + block(22, -20, 24, 20, '#b7bec4')
      + on(5, `<path d="M-35 0v-11a8.5 8.5 0 0 1 17 0V0z" fill="#2b3340"/>` + line(-36, 0, -36, -18, WOOD, 3) + line(-17, 0, -17, -18, WOOD, 3) + line(-39, -19, -14, -19, WOOD, 3.4) + c(-26.5, -11, 6, 'rgba(242,182,50,.4)') + c(-26.5, -11, 2.2, '#ffe9a3'))
      + on(4, line(-26, -37, -26, -80, DARKWOOD, 3.4) + line(-32, -72, 14, -82, WOOD, 3) + line(8, -80, 8, -62, DARKWOOD, 1.2) + `<g class="hoist">${block(2, -63, 12, 9, '#c9cfd4')}</g>`)
      + on(9, at(-26, -52, `<g class="spin slow">${c(0, 0, 13, DARKWOOD)}${c(0, 0, 10, '#c9b18c')}${spokes(12, 2.2, WOOD)}</g>` + c(0, 0, 2.6, GOLD)))
      + on(7, at(25, -36, worker(0, 0, 3)))
      + on(8, block(39, -23, 17, 23, WOOD) + gable(36, -22, 23, 13) + windowAt(44, -16, 6, 6))
      + worker(0, 7, 1)
      + cart(33, 8, on(2, block(-10, -21, 10, 10, '#e4e8eb') + block(1, -19, 9, 8, '#f1efe9') + block(-5, -28, 10, 8, '#d3d8dc')) + on(10, gold(-5, -15) + gold(5, -14) + gold(0, -23)))
      + on(3, worker(-48, 8, 2))
      + on(10, gold(-24, -31) + gold(3, -13) + gold(-2, -43) + gold(28, -28) + flag(2, -50, PAINT[2], 16));
  },

  windmill(on, lvl) {
    const wood = lvl < 10 ? DARKWOOD : GOLD;
    const sail = `<g>${line(0, 0, 0, -36, wood, 2.2)}${r(1, -36, 9, 25, 'var(--sail)', 1)}${on(7, r(1, -36, 9, 7, RED, 1) + r(1, -22, 9, 7, RED, 1))}${[-29, -22, -15].map(y => line(1, y, 10, y, 'rgba(20,20,45,.2)', 1)).join('')}</g>`;
    return on(9, chimney(36, -48, 20)) + on(4, block(10, -22, 32, 22, WALL) + gable(6, -21, 40, 16) + windowAt(28, -15, 7, 8))
      + p('-19,0 -12,-58 12,-58 19,0', WALL) + p('12,-58 19,0 9,0 6,-58', SHADE)
      + (lvl < 5 ? r(-16.5, -24, 33, 3, TRIM) : '') + gable(-16, -57, 32, 19)
      + door(-7, 14, 19) + windowAt(-3.5, -40)
      + on(5, [-22, 22].map(x => line(x, -25, x * .72, -14, DARKWOOD, 2)).join('') + r(-28, -27, 56, 3.6, WOOD) + strips([-26, -17, -8.5, 0, 8.5, 17, 26].map(x => [x - .8, -35, 1.6, 8]), WOOD) + line(-27, -35, 27, -35, WOOD, 2))
      + on(10, flag(46, -21, PAINT[2], 24))
      + at(0, -59, `<g class="spin">${[0, 90, 180, 270].map(a => `<g transform="rotate(${a})">${sail}</g>`).join('')}</g>` + c(0, 0, 3.6, GOLD) + on(10, c(0, 0, 6.5, GOLD) + c(0, 0, 3, RED)))
      + sack(-26, 1) + on(2, sack(-39, 1) + sack(-32.5, -8))
      + on(3, person(17, 8, 1, 'white'))
      + on(9, at(16, 8, r(-10, -2, 20, 2.6, WOOD, 1) + [-5, 5].map(x => `<ellipse cx="${x}" cy="-5" rx="5" ry="3.6" fill="#c98a45"/>` + line(x - 2, -4, x - 1, -7, '#f3d3a0', 1.2) + line(x + 1, -4, x + 2, -7, '#f3d3a0', 1.2)).join('')))
      + on(6, cart(40, 9, sack(-6, -9) + sack(6, -9) + sack(0, -16)))
      + on(8, stroll(-46, 11, 36, 10, peg(3) + HATS.straw + at(0, -13, sack(0, 0))));
  },

  market(on) {
    const stall = (x, y, a, i) => at(x, y, strips([[-16, -27, 2, 27], [14, -27, 2, 27]], DARKWOOD)
      + block(-17, -12, 34, 12, WOOD)
      + [0, 1, 2, 3].map(k => c(-11 + k * 7.4, -14, 3.3, PAINT[(k + i) % PAINT.length])).join('')
      + [[0, 2, 4], [1, 3]].map((odd, i) => `<path d="${odd.map(k => `M${-20 + k * 8} -34h8v9a4 4 0 0 1-8 0z`).join('')}" fill="${i ? CREAM : a}"/>`).join(''));
    return on(10, at(-1, -68, line(0, 0, 0, -8, DARKWOOD, 2.4) + c(0, -14, 9, '#c98f1d') + c(0, -14, 7.4, GOLD) + p('0,-19.5 1.6,-15.7 5.5,-15.5 2.5,-13 3.5,-9.2 0,-11.4 -3.5,-9.2 -2.5,-13 -5.5,-15.5 -1.6,-15.7', '#fff3c4')))
      + on(4, stall(-1, -34, PAINT[2], 3)) + on(6, stall(-38, -32, PAINT[4], 1)) + on(7, stall(37, -32, PAINT[3], 2))
      + on(10, pennants(-56, -66, -8, -75, 6) + pennants(6, -75, 56, -66, 6))
      + stall(-26, 0, RED, 0) + on(2, stall(22, -2, BLUE, 2))
      + on(5, lamp(-52, 5) + lamp(-2, -1) + lamp(47, -4))
      + person(-4, 6, 3) + on(3, person(8, 8, 4, 'straw') + crate(43, 2, 11) + crate(45, -9, 8, PAINT[2]))
      + on(9, flip(30, 11, strips([-7, -3, 3, 6.5].map(x => [x, -7, 2.4, 7]), ROCK2) + r(-9, -16, 18, 10, ROCK, 4) + p('6,-14 11,-24 15,-21 10,-10', ROCK) + r(10, -25, 9, 6, ROCK, 2.6) + line(11, -25, 10, -30, ROCK2, 2) + line(13.5, -25, 14, -30, ROCK2, 2) + c(14.5, -22.6, .9, '#2b3340')
        + r(-6, -18, 10, 4, RED, 1) + r(-7, -15, 6, 8, PAINT[2], 1.5) + r(0, -15, 6, 8, PAINT[4], 1.5)))
      + on(8, at(-44, 10, peg(5) + p('-5,-14 5,-14 3,-20 0,-15.5 -3,-20', PAINT[4]) + at(0, -24, `<g class="spin fast">${[0, 120, 240].map((a, i) => `<g transform="rotate(${a})">${c(0, -9, 2.8, PAINT[i])}</g>`).join('')}</g>`)));
  },

  sawmill(on, lvl) {
    const rim = lvl < 10 ? DARKWOOD : GOLD, plank = (x, y, w, i) => r(x, y, w, 4, i % 2 ? PALE : '#c4935a');
    return on(4, chimney(33, -61, 26))
      + on(10, flag(7, -62, PAINT[2], 15))
      + block(-22, -36, 58, 36, WALL) + r(-22, -14, 58, 3, TRIM) + gable(-29, -35, 72, 28)
      + on(6, dormer(-7, -38) + dormer(18, -38))
      + windowAt(-12, -28) + windowAt(4, -28) + door(14, 14, 20)
      + on(8, [-14.5, 1.5].map((x, i) => r(x, -18, 12, 4, WOOD) + dots([2, 6, 10].map(k => [x + k, -19]), PAINT[i ? 2 : 0], 2.2)).join(''))
      + at(-34, -4, `<g class="spin slow">${c(0, 0, 20, rim)}${c(0, 0, 15, 'var(--water)')}${spokes(22, 3.6, WOOD)}</g>` + c(0, 0, 4, GOLD) + on(10, c(0, 0, 6.5, GOLD) + c(0, 0, 2.8, RED)))
      + plank(30, -5, 24, 0) + plank(33, -10, 24, 1) + on(3, plank(30, -15, 24, 0) + plank(33, -20, 24, 1) + plank(30, -25, 24, 0))
      + on(7, line(38, -40, 38, -58, DARKWOOD, 2.6) + line(34, -57, 58, -57, WOOD, 3) + line(38, -48, 47, -57, WOOD, 2) + line(50, -56, 50, -42, DARKWOOD, 1.2) + `<g class="hoist">${r(41, -43, 17, 7, WOOD, 3)}${c(56, -39.5, 3.2, PALE)}</g>`)
      + on(5, at(-3, 9, r(-13, -6, 3, 6, DARKWOOD) + r(10, -6, 3, 6, DARKWOOD) + at(-3, -10, `<g class="spin fast"><circle r="9" fill="#8b949c" stroke="#5c6670" stroke-width="3" stroke-dasharray="3 2.655"/>${c(0, 0, 6.5, STEEL)}${line(-4, 0, 4, 0, ROCK2, 1.4)}</g>`) + r(-17, -8, 34, 3.6, WOOD) + r(2, -14, 17, 6, WOOD, 2.6) + c(18, -11, 2.8, PALE)))
      + on(2, worker(23, 10, 5))
      + on(9, stroll(35, 12, 12, 8, peg(3) + HATS.straw + r(-14, -19, 28, 3.4, PALE) + r(-13, -22, 28, 3, '#c4935a')));
  },

  mason(on, lvl) {
    const arch = `<path d="M-15 0v-20a15 15 0 0 1 30 0V0h-8v-20a7 7 0 0 0-14 0V0z" fill="${ROCK}"/>`
      + [-60, -20, 20, 60].map(a => `<g transform="translate(0 -20) rotate(${a})">${line(0, -8, 0, -14, 'rgba(20,20,45,.2)', 1.2)}</g>`).join('');
    const bricks = (from, to) => [0, 1].map(pale => blocks(Array.from({ length: to - from }, (_, k) => k + from).filter(i => pale === +!(i % 3)).map(i => [1 + (i % 2) * 6 - Math.floor(i / 2), -7 - Math.floor(i / 2) * 7, 7, 6.5]), pale ? STEEL : '#b7bec4')).join('');
    const stone = lvl < 10 ? '#c9cfd4' : GOLD, dark = lvl < 10 ? ROCK : '#d59a1c';
    const statue = `<path d="M-6 0L-4.4 -13Q0 -16 4.4 -13L6 0Z" fill="${stone}"/>` + p('4.4,-13 6,0 2,0 2,-14', dark) + c(0, -18, 5, stone) + line(4, -11, 10, -19, stone, 2.8) + p('10,-24 11.2,-21 14,-21 12,-19 12.8,-16 10,-17.6 7.2,-16 8,-19 6,-21 8.8,-21', stone);
    return on(6, chimney(-40, -54, 24))
      + block(-46, -30, 46, 30, WALL) + gable(-52, -29, 58, 24) + windowAt(-38, -20) + door(-22, 13, 19)
      + on(7, [44, 57].map(x => r(x - 1.3, -50, 2.8, 52, WOOD)).join('') + r(41, -29, 19, 3, '#c4935a') + r(41, -47, 19, 2.6, '#c4935a') + line(45, -2, 56, -26, 'rgba(107,69,40,.65)', 1.7))
      + at(28, 0, arch) + on(4, at(28, -34, block(-13, -9, 26, 9, stone))) + on(5, at(28, -43, statue))
      + bricks(0, 2) + on(2, bricks(2, 7))
      + on(9, flip(52, -29, worker(0, 0, 5)))
      + on(8, at(-33, 9, block(-13, -5, 26, 5, ROCK) + [-9, 1].map(x => r(x, -12, 6, 8, STEEL, 1)).join('') + `<ellipse cx="-1" cy="-15" rx="11" ry="7" fill="${STEEL}"/><path d="M11 -18q7 2 5 12" fill="none" stroke="${STEEL}" stroke-width="4" stroke-linecap="round"/>` // an elephant
        + c(8, -19, 6.5, STEEL) + '<ellipse cx="4.5" cy="-19" rx="4" ry="5.5" fill="#aab3bb"/>' + c(11, -20, 1, '#2b3340')))
      + worker(47, 8, 2) + on(3, worker(-55, 9, 4)) + on(10, flag(-23, -52, PAINT[2], 15));
  },

  keep(on) {
    return on(4, [-46, 32].map(x => block(x, -40, 14, 40, WALL) + windowAt(x + 4, -30, 5, 7)).join(''))
      + on(10, flag(-39, -52, PAINT[2], 15) + flag(39, -52, PAINT[2], 15))
      + on(4, [-46, 32].map(x => battlements(x - 1, -39, 16, 3)).join('')) + on(9, gable(-49, -40, 20, 17) + gable(29, -40, 20, 17))
      + on(8, [[-29, 1], [27, 5]].map(([x, i]) => line(x + 6, -18, x + 6, -40, WOOD, 1.6) + p(`${x + 6},-45 ${x + 4},-39.5 ${x + 8},-39.5`, STEEL) + person(x, -17, i, 'helmet')).join(''))
      + block(-42, -20, 84, 20, WALL) + battlements(-42, -19, 84, 8)
      + block(-20, -70, 40, 70, WALL) + block(-24, -74, 48, 8, WALL)
      + battlements(-24, -73, 48, 5) + on(7, gable(-27, -73, 54, 22))
      + windowAt(-3.5, -60, 7, 11) + windowAt(-13, -42, 6, 9) + windowAt(7, -42, 6, 9) + door(-9, 18, 24)
      + on(2, banner(-18, -29, BLUE, 7, 20) + banner(11, -29, BLUE, 7, 20))
      + on(10, at(0, -38, p('-9,4 -10,-6 -5,-1.5 0,-9 5,-1.5 10,-6 9,4', GOLD) + c(0, 1, 1.7, RED) + c(-5.5, 1, 1.3, BLUE) + c(5.5, 1, 1.3, BLUE)))
      + on(5, `<path d="M-54 3q0 -5 54 -5t54 5t-54 6t-54 -6z" fill="var(--water)"/><path d="M-44 3h14M28 4h14" stroke="#fff" stroke-opacity=".5" stroke-width="1.6" stroke-linecap="round"/>` + block(-42, -3, 84, 3, WALL) + p('-9,-1 9,-1 11,11 -11,11', WOOD) + [2, 5.5, 9].map(y => line(-9.5, y, 9.5, y, SHADE, 1.2)).join('') + line(-9, -20, -10, 8, ROCK2, 1.2) + line(9, -20, 10, 8, ROCK2, 1.2))
      + on(6, at(-18, 11, soldier(0)) + at(18, 11, soldier(0)))
      + on(3, at(37, 11, `<path d="M-9 -11v-4q0 -7 9 -7t9 7v4z" fill="${DARKWOOD}"/>` + [[-5, -10], [5, -10], [0, -12.5]].map(([x, y]) => c(x, y, 4, GOLD) + c(x - 1, y - 1, 1.3, '#fff3c4')).join('') // a chest
        + block(-10, -9, 20, 9, WOOD) + r(-2, -8, 4, 4.5, GOLD, .6)));
  },

  harbour(on) {
    const ship = `<path d="M-22 -4H20L13 9H-15Z" fill="${DARKWOOD}"/>` + r(-18, -4, 35, 2.5, GOLD) + line(-2, -4, -2, -40, WOOD, 2.2) + `<path d="M-14 -36h26q5 13 0 26h-26q5 -13 0 -26z" fill="${CREAM}"/>` + r(-10, -26, 21, 5, RED, 0)
      + on(9, line(-17, -4, -17, -27, WOOD, 1.8) + `<path d="M-25 -25h14q3 8 0 16h-14q3 -8 0 -16z" fill="${PAINT[2]}"/><path d="M18 -5l9 -7l-3 9z" fill="${GOLD}"/>` + line(-2, -40, -2, -50, WOOD, 1.8) + p('-2,-50 12,-46.5 -2,-43', PAINT[4]));
    return p('-44,-2 -39,-62 -25,-62 -20,-2', '#f7f2e8') + p('-42.6,-18 -41.4,-32 -22.6,-32 -21.4,-18', RED) + p('-40.3,-46 -39,-60 -25,-60 -23.7,-46', RED)
      + block(-41, -74, 18, 12, GLASS) + gable(-44, -73, 24, 11) + `<g class="glow" opacity=".35">${c(-32, -68, 9, GOLD)}${on(8, '<path d="M-32 -68L22 -88Q29 -73 22 -58ZM-32 -68L-55 -77Q-58 -69 -55 -61Z" fill="#fff3b8"/>')}</g>`
      + block(-14, -30, 34, 28, WALL) + gable(-19, -29, 44, 18) + at(0, -2, door(-4, 14, 18))
      + on(6, line(47, -4, 47, -62, DARKWOOD, 3.2) + line(51, -56, 20, -64, WOOD, 3) + line(47, -46, 36, -60, WOOD, 2) + line(27, -62, 27, -50, DARKWOOD, 1.2) + `<g class="hoist">${crate(21, -39, 12, PAINT[3])}</g>`)
      + r(-52, -5, 104, 6, WOOD) + [-46, -20, 6, 30, 46].map(x => r(x, -2, 4, 20, DARKWOOD)).join('')
      + crate(24, -5, 11, BLUE) + on(2, crate(37, -5, 11, PAINT[5]) + crate(30, -16, 11))
      + on(4, stroll(-15, -4, 30, 9, peg(5) + crate(-5.5, -15, 11, PAINT[2])))
      + at(36, 16, `<g class="bob">${ship}</g>`)
      + on(3, boat(-22, 20, PAINT[2], -1)) + on(5, boat(-47, 16, PAINT[3], -2))
      + on(7, gulls([-2, -60], [16, -74], [-52, -50]))
      + on(10, flag(3, -46, BLUE, 14) + pennants(-24, -60, 3, -58, 4) + at(-32, -84, line(0, 0, 0, -6, GOLD, 2) + p('0,-19 2.3,-13 8.5,-12.7 3.7,-8.8 5.3,-2.8 0,-6.2 -5.3,-2.8 -3.7,-8.8 -8.5,-12.7 -2.3,-13', GOLD)));
  },

  library(on, lvl) {
    const book = (x, y, w, fill) => r(x, y - 5, w, 5, fill, 1) + r(x + 2, y - 3.9, w - 2, 2.8, CREAM, .5);
    const reading = `<path d="M0 -6q-4 -2.5 -7 -.5v5q3 -2 7 .5q4 -2.5 7 -.5v-5q-3 -2 -7 .5z" fill="${CREAM}" stroke="${BLUE}" stroke-width="1.2"/>`;
    return on(9, `<g transform="translate(6 -72) rotate(38)">${r(-4, -24, 8, 22, STEEL, 1)}${r(-5, -27, 10, 5, GOLD, 1)}${r(-4, -10, 8, 2.5, GOLD, 0)}</g>`)
      + `<path d="M-19 -62a19 19 0 0 1 38 0z" fill="${lvl < 10 ? ROOF : GOLD}"/>` + on(10, [-10, 0, 10].map(x => `<path d="M0 -81Q${x * 1.3} -76 ${x * 1.4} -63" fill="none" stroke="#c98f1d" stroke-width="1.4"/>`).join('')) + line(0, -80, 0, -86, GOLD, 2.4)
      + on(10, `<g class="glow" opacity=".35"><circle cx="0" cy="-90" r="17" fill="#fff3b8"/></g>`)
      + at(0, -86, `<path d="M0 0q-7 -5 -14 -1v-9q7 -4 14 1q7 -5 14 -1v9q-7 -4 -14 1z" fill="#fffaf0" stroke="${GOLD}" stroke-width="1.6"/>`)
      + on(7, flag(-46, -46, BLUE, 18) + flag(46, -46, BLUE, 18))
      + block(-46, -40, 92, 34, WALL) + r(-42, -36, 84, 30, 'rgba(20,20,45,.2)')
      + on(6, banner(-32, -36, RED, 6, 24) + banner(26, -36, RED, 6, 24))
      + blocks([-40, -26, -12, 5, 19, 33].map(x => [x, -38, 7, 32]), '#fffaf0') + strips([-40, -26, -12, 5, 19, 33].map(x => [x - 1.5, -40, 10, 3]), GOLD)
      + at(0, -6, door(-6, 12, 22))
      + block(-50, -46, 100, 7, WALL) + gable(-50, -46, 100, 18) + c(0, -53, 4, GOLD)
      + block(-50, -6, 100, 3.5, '#e6dccb') + block(-54, -3, 108, 4, '#d6cab6')
      + on(4, tub(-51, 4, 0) + tub(-14, 4, 2) + tub(14, 4, 2) + tub(51, 4, 0)) + on(5, lamp(-40, 6) + lamp(24, 6))
      + on(2, at(-29, 9, peg(4) + reading)) + on(3, at(35, 9, peg(1) + reading))
      + on(8, book(43, 7, 17, RED) + book(45, 2, 15, BLUE) + book(43, -3, 16, PAINT[3]) + at(51, -8, '<ellipse cx="1" cy="-3" rx="7" ry="3.8" fill="#e8804a"/><path d="M-8 -4l.5 -5 2.5 2h2l2.5 -2 .5 5a4 3.5 0 0 1 -8 0z" fill="#e8804a"/><path d="M7 -2q5 0 3 4" fill="none" stroke="#e8804a" stroke-width="2.2" stroke-linecap="round"/>'));
  },
};

// What the last level added is in a group of its own, so that it can jump into place (.added in css/game.css).
export const building = (id, lvl, age) => DRAW[id]((n, art) => lvl < n ? '' : lvl === n ? `<g class="added">${art}</g>` : art, lvl, age);
