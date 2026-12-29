// All artwork is drawn as SVG: a wooden toy-block village with peg-doll villagers. The pieces are here, the buildings in js/buildings.js.
// Everything stands on (0,0), its middle bottom edge, and grows upwards (negative y).
// Colours come from CSS variables, so the whole town is repainted when the Age changes.

export const r = (x, y, w, h, fill, rx = 1.5) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}"/>`;
export const p = (points, fill) => `<polygon points="${points}" fill="${fill}" stroke="${fill}" stroke-width="1.5" stroke-linejoin="round"/>`;
export const c = (x, y, rad, fill) => `<circle cx="${x}" cy="${y}" r="${rad}" fill="${fill}"/>`;
export const line = (x1, y1, x2, y2, stroke, w = 2) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round"/>`;
export const at = (x, y, inner, extra = '') => `<g transform="translate(${x} ${y})${extra}">${inner}</g>`;

export const WALL = 'var(--wall)', ROOF = 'var(--roof)', TRIM = 'var(--trim)', GLASS = 'var(--glass)';
export const WOOD = '#9a6a3f', DARKWOOD = '#6b4528', ROCK = '#9aa1a8', ROCK2 = '#7e868e', GOLD = '#f2b632';
export const PAINT = ['#d9483b', '#2f7fc1', '#f2b632', '#3f9b62', '#8a5bb0', '#e8804a'];

// A block: flat front, darker right edge, light top edge.
export const block = (x, y, w, h, fill) => r(x, y, w, h, fill)
  + r(x + w * 0.8, y, w * 0.2, h, 'rgba(20,20,45,.14)')
  + r(x, y, w, 2, 'rgba(255,255,255,.28)');

// Many blocks, or many dots, of one colour: a few shapes in all, so that a slow phone has less to draw.
const n = v => +v.toFixed(2);
const box = (x, y, w, h) => `M${n(x)} ${n(y)}h${n(w)}v${n(h)}h${n(-w)}z`;
const shape = (d, fill, extra = '') => `<path d="${d}" fill="${fill}"${extra}/>`;
export const blocks = (list, fill) => shape(list.map(([x, y, w, h]) => box(x + .75, y + .75, w - 1.5, h - 1.5)).join(''), fill, ` stroke="${fill}" stroke-width="1.5" stroke-linejoin="round"`)
  + shape(list.map(([x, y, w, h]) => box(x + w * .8, y, w * .2, h)).join(''), 'rgba(20,20,45,.14)')
  + shape(list.map(([x, y, w]) => box(x, y, w, 2)).join(''), 'rgba(255,255,255,.28)');
export const strips = (list, fill) => shape(list.map(one => box(...one)).join(''), fill);
export const dots = (list, fill, rx, ry = rx) => shape(list.map(([x, y]) => `M${n(x - rx)} ${n(y)}a${rx} ${ry} 0 1 0 ${n(2 * rx)} 0a${rx} ${ry} 0 1 0 ${n(-2 * rx)} 0z`).join(''), fill);

export const gable = (x, y, w, h, fill = ROOF) => p(`${x},${y} ${x + w / 2},${y - h} ${x + w},${y}`, fill)
  + p(`${x + w / 2},${y - h} ${x + w},${y} ${x + w * 0.62},${y}`, 'rgba(20,20,45,.13)');

export const windowAt = (x, y, w = 7, h = 9) => r(x - 1.5, y - 1.5, w + 3, h + 3, TRIM) + r(x, y, w, h, GLASS, 1);
export const door = (x, w, h) => `<path d="M${x} 0v${-(h - w / 2)}a${w / 2} ${w / 2} 0 0 1 ${w} 0V0z" fill="${DARKWOOD}"/>` + c(x + w * 0.76, -h * 0.4, 1, GOLD);
export const battlements = (x, y, w, count, fill = WALL) =>
  blocks(Array.from({ length: count }, (_, i) => [x + i * (w / (count - 0.45)), y - 6, w / (count - 0.45) * 0.55, 7]), fill);

export const flag = (x, y, fill, h = 16) => line(x, y, x, y - h, DARKWOOD, 1.8)
  + at(x, y - h, `<path class="flag" d="M0 0h13l-4 4 4 4H0z" fill="${fill}"/>`);
export const smoke = (x, y) => at(x, y, [0, 1, 2].map(i =>
  `<circle class="puff" r="4.5" fill="var(--smoke)" style="animation-delay:${-i * 1.5}s"/>`).join(''));

export const HEADS = ['#f3d3ae', '#c98d5e', '#8a5a3a', '#e6b98a'];
export const peg = (i = 0) =>
  `<path d="M-4.2 0L-3 -9Q0 -11 3 -9L4.2 0Z" fill="${PAINT[i % PAINT.length]}"/>`
  + c(0, -12, 3.7, HEADS[i % HEADS.length]) + r(-3.6, -4.2, 7.2, 1.6, 'rgba(255,255,255,.4)', .5);

// A villager with a helmet, a shield and a spear.
export const soldier = i => line(5.5, 1, 5.5, -22, WOOD, 1.6) + p('5.5,-27 3.4,-21.5 7.6,-21.5', '#d3d8dc')
  + peg(i) + '<path d="M-4.4 -12.4a4.4 4.4 0 0 1 8.8 0z" fill="#aab3bb"/>' + r(-5, -13, 10, 1.6, ROCK2, .6)
  + `<path d="M-7 -9.5h6.4v4q0 3.2 -3.2 4.6q-3.2 -1.4 -3.2 -4.6z" fill="${PAINT[(i + 1) % PAINT.length]}" stroke="#fff" stroke-width=".9"/>`;

// A villager swinging a tool.
export const worker = (x, y, i, tip = ROCK2) => at(x, y, peg(i)
  + at(3, -8, `<g class="swing">${line(0, 0, 8, -6, WOOD, 1.8)}${r(6, -10, 5, 4, tip, 1)}</g>`));

export const crate = (x, y, s, fill = WOOD) => block(x, y - s, s, s, fill) + line(x + 2, y - 2, x + s - 2, y - s + 2, 'rgba(20,20,45,.22)', 1.4);
export const boat = (x, y, sail, delay = 0) => at(x, y, `<g class="bob" style="animation-delay:${delay}s">`
  + `<path d="M-13 0H13L8 7H-8Z" fill="${WOOD}"/>` + line(0, 0, 0, -20, DARKWOOD, 1.6)
  + p('1.5,-19 1.5,-3 12,-3', sail) + '</g>');
export const logs = (x, y, rows) => {
  const ends = [];
  for (let row = 0; row < rows; row++) for (let i = 0; i < rows - row; i++) ends.push([x + i * 9 + row * 4.5, y - 4.5 - row * 7.8]);
  return dots(ends, WOOD, 4.5) + dots(ends, '#d9ad76', 2.6) + dots(ends, WOOD, .9);
};

export function tree(s = 1, kind = 0) {
  const shape = kind === 0
    ? p('-12,-9 0,-26 12,-9', 'var(--leaf)') + p('-9.5,-20 0,-36 9.5,-20', 'var(--leaf2)')
    : c(0, -20, 11, 'var(--leaf)') + c(3, -24, 7, 'var(--leaf2)');
  return `<g transform="scale(${s})">${r(-2.2, -10, 4.4, 10, DARKWOOD)}${shape}</g>`;
}

export const grove = () => at(-24, -6, tree(1.25)) + at(22, -10, tree(1.35, 1)) + at(-2, 2, tree(1.5)) + at(34, 4, tree(1)) + at(-38, 6, tree(.9, 1));

export const emptyPlot = () =>
  `<ellipse cx="0" cy="-4" rx="46" ry="15" fill="var(--road)" opacity=".75"/>`
  + `<ellipse cx="0" cy="-4" rx="46" ry="15" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="2" stroke-dasharray="7 6"/>`
  + r(-2, -30, 4, 27, DARKWOOD) + block(-15, -44, 30, 20, WOOD) + line(-6, -34, 6, -34, '#fff', 3.4) + line(0, -40, 0, -28, '#fff', 3.4);

export const scaffold = i =>
  [-48, -16, 16, 48].map(x => r(x - 1.5, -74, 3, 76, WOOD)).join('')
  + [-24, -48, -72].map(y => r(-52, y, 104, 3, '#c4935a')).join('')
  + line(-47, -2, -17, -46, 'rgba(107,69,40,.65)', 1.8) + line(47, -2, 17, -46, 'rgba(107,69,40,.65)', 1.8)
  + worker(-32, -24, i) + worker(28, -48, i + 2) + worker(8, 6, i + 4);
