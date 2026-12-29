// A QR code of a short text, such as the link to a homework: rows of 1 (dark) and 0. Made here, so that no other site sees the link.
// ISO/IEC 18004: bytes, correction level M, versions 1 to 6, which hold up to 106 characters.

const VERSIONS = [[10, 16, 1], [16, 28, 1], [26, 44, 1], [18, 32, 2], [24, 43, 2], [16, 27, 4]]; // correction words and data words of a block, and blocks

// Numbers of 8 bits multiplied as the correction of errors needs.
const EXP = [], LOG = [];
for (let i = 0, x = 1; i < 255; i++) { EXP[i] = EXP[i + 255] = x; LOG[x] = i; x = x << 1 ^ (x > 127 ? 0x11d : 0); }
const times = (a, b) => a && b ? EXP[LOG[a] + LOG[b]] : 0;

function correction(data, count) {
  let by = [1];
  for (let i = 0; i < count; i++) by = [...by, 0].map((n, k) => n ^ (k ? times(by[k - 1], EXP[i]) : 0));
  const rest = [...data, ...Array(count).fill(0)];
  for (let i = 0; i < data.length; i++) for (let k = 1, first = rest[i]; k <= count; k++) rest[i + k] ^= times(by[k], first);
  return rest.slice(data.length);
}

function words(text) {
  const bytes = [...new TextEncoder().encode(text)], version = VERSIONS.findIndex(([, size, blocks]) => bytes.length + 2 <= size * blocks) + 1;
  if (!version) throw new Error('too long for a QR code');
  const [extra, size, blocks] = VERSIONS[version - 1], all = size * blocks;
  // 4 (these are bytes), how many, the bytes themselves, and four zeros: everything is half a word out of step
  const halves = [4, bytes.length >> 4, bytes.length & 15, ...bytes.flatMap(b => [b >> 4, b & 15]), 0], data = [];
  for (let i = 0; i < halves.length; i += 2) data.push(halves[i] << 4 | halves[i + 1]);
  for (let i = 0; data.length < all; i++) data.push(i % 2 ? 0x11 : 0xec);
  const parts = Array.from({ length: blocks }, (_, b) => data.slice(b * size, (b + 1) * size)), ends = parts.map(p => correction(p, extra));
  const mixed = (lists, n) => Array.from({ length: n }, (_, i) => lists.map(l => l[i])).flat();
  return { version, list: [...mixed(parts, size), ...mixed(ends, extra)] };
}

const MASKS = [(x, y) => (x + y) % 2, (x, y) => y % 2, x => x % 3, (x, y) => (x + y) % 3, (x, y) => ((y >> 1) + Math.floor(x / 3)) % 2,
  (x, y) => x * y % 2 + x * y % 3, (x, y) => (x * y % 2 + x * y % 3) % 2, (x, y) => ((x + y) % 2 + x * y % 3) % 2]; // flips the squares where it gives 0

function draw({ version, list }, mask) {
  const size = 17 + 4 * version, grid = Array.from({ length: size }, () => Array(size).fill(null));
  const set = (x, y, dark) => { if (x >= 0 && y >= 0 && x < size && y < size) grid[y][x] = +dark; };
  for (const [cx, cy] of [[3, 3], [size - 4, 3], [3, size - 4]]) // the three big corners, with a white line around
    for (let y = -4; y <= 4; y++) for (let x = -4; x <= 4; x++) { const far = Math.max(Math.abs(x), Math.abs(y)); set(cx + x, cy + y, far !== 2 && far !== 4); }
  if (version > 1) for (let y = -2; y <= 2; y++) for (let x = -2; x <= 2; x++) set(size - 7 + x, size - 7 + y, Math.max(Math.abs(x), Math.abs(y)) !== 1);
  for (let i = 8; i < size - 8; i++) { set(i, 6, i % 2 === 0); set(6, i, i % 2 === 0); }
  // The level (M is 0) and the mask, twice, with a correction of their own.
  let rest = mask;
  for (let i = 0; i < 10; i++) rest = rest << 1 ^ (rest >> 9) * 0x537;
  const about = (mask << 10 | rest) ^ 0x5412, bit = i => about >> i & 1;
  for (let i = 0; i < 6; i++) { set(8, i, bit(i)); set(5 - i, 8, bit(9 + i)); }
  set(8, 7, bit(6)); set(8, 8, bit(7)); set(7, 8, bit(8));
  for (let i = 0; i < 8; i++) set(size - 1 - i, 8, bit(i));
  for (let i = 8; i < 15; i++) set(8, size - 15 + i, bit(i));
  set(8, size - 8, true);
  // The words, up and down in columns of two, from the right.
  let n = 0;
  for (let right = size - 1, up = true; right > 0; right -= 2, up = !up) {
    if (right === 6) right--;
    for (let i = 0; i < size; i++) for (const x of [right, right - 1]) {
      const y = up ? size - 1 - i : i;
      if (grid[y][x] === null) { grid[y][x] = (list[n >> 3] >> 7 - n % 8 & 1) ^ (MASKS[mask](x, y) === 0); n++; }
    }
  }
  return grid;
}

// How hard it is to read: long lines, squares, anything like a corner, and too much of one colour.
function trouble(grid) {
  const size = grid.length, rows = [...grid, ...grid.map((_, x) => grid.map(row => row[x]))].map(row => row.join(''));
  let bad = 0;
  for (const row of rows) {
    for (const [run] of row.matchAll(/0{5,}|1{5,}/g)) bad += run.length - 2;
    for (const like of ['10111010000', '00001011101']) for (let at = row.indexOf(like); at >= 0; at = row.indexOf(like, at + 1)) bad += 40;
  }
  for (let y = 1; y < size; y++) for (let x = 1; x < size; x++) if (grid[y][x] === grid[y - 1][x] && grid[y][x] === grid[y][x - 1] && grid[y][x] === grid[y - 1][x - 1]) bad += 3;
  const dark = grid.flat().filter(Boolean).length / size ** 2;
  return bad + Math.floor(Math.abs(dark * 100 - 50) / 5) * 10;
}

// mask: 0 to 7, only for the tests. Without it, the one that is easiest to read.
export function qr(text, mask) {
  const ready = words(text);
  if (mask !== undefined) return draw(ready, mask);
  return MASKS.map((_, i) => draw(ready, i)).reduce((best, grid) => trouble(grid) < trouble(best) ? grid : best);
}

// As a picture, with the white edge that phones need around it.
export const picture = (text, label) => {
  const grid = qr(text), side = grid.length + 8;
  const path = grid.flatMap((row, y) => [...row.join('').matchAll(/1+/g)].map(({ 0: run, index }) => `M${index + 4} ${y + 4}h${run.length}v1h-${run.length}z`)).join('');
  return `<svg viewBox="0 0 ${side} ${side}" role="img" aria-label="${label}" shape-rendering="crispEdges"><rect width="${side}" height="${side}" fill="#fff"/><path d="${path}" fill="#000"/></svg>`;
};
