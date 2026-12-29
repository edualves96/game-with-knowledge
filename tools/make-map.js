// Writes js/postcards/map.js, the map of Postcard Trail, from a free map of the world (Natural Earth, in the public domain).
// Only needed to change the map: node tools/make-map.js path/to/countries-50m.json
// The file comes from https://www.npmjs.com/package/world-atlas (version 2).
//
// Every border is simplified once and shared, so neighbours still fit together. The projection is Mercator, because
// there north is always straight up, and the game asks for directions.

import { readFileSync, writeFileSync } from 'node:fs';

const FRAME = { west: -32, east: 52, south: 26.5, north: 72.2 };  // where the countries of Europe are, in degrees
const AFRICA = { west: -26, east: 64, south: -36, north: 37.6 };  // and those of Africa
const AROUND = { west: -50, east: 126, south: -48, north: 78 };   // how far the land around them goes, for wide screens
const UNITS = 40;    // of the map for each degree
const ROUGH = 1.3;   // how far a simplified border may be from the real one, in units
const LARGE = 3;     // the same in Africa, where most countries are larger and seen from further away
const SMALL = 'bi dj er gm gq gw lr ls rw sl sz tg'.split(' '); // but not these
const FAR = 9;       // the same for what is outside both
const SPECK = 26;    // islands smaller than this are left out, in square units

// The countries of the game, by their number in the file (ISO 3166-1), and Kosovo by its name.
const COUNTRIES = {
  al: 8, ad: 20, at: 40, by: 112, be: 56, ba: 70, bg: 100, hr: 191, cy: 196, cz: 203, dk: 208, ee: 233, fi: 246, fr: 250, de: 276, gr: 300,
  hu: 348, is: 352, ie: 372, it: 380, xk: 'Kosovo', lv: 428, li: 438, lt: 440, lu: 442, mt: 470, md: 498, mc: 492, me: 499, nl: 528, mk: 807,
  no: 578, pl: 616, pt: 620, ro: 642, ru: 643, sm: 674, rs: 688, sk: 703, si: 705, es: 724, se: 752, ch: 756, tr: 792, ua: 804, gb: 826, va: 336,

  ao: 24, bf: 854, bi: 108, bj: 204, bw: 72, cd: 180, cf: 140, cg: 178, ci: 384, cm: 120, cv: 132, dj: 262, dz: 12, eg: 818, er: 232, et: 231, ga: 266, gh: 288,
  gm: 270, gn: 324, gq: 226, gw: 624, ke: 404, km: 174, lr: 430, ls: 426, ly: 434, ma: 504, mg: 450, ml: 466, mr: 478, mu: 480, mw: 454, mz: 508, na: 516, ne: 562,
  ng: 566, rw: 646, sc: 690, sd: 729, sl: 694, sn: 686, so: 706, ss: 728, st: 678, sz: 748, td: 148, tg: 768, tn: 788, tz: 834, ug: 800, za: 710, zm: 894, zw: 716,
};
const AFRICAN = Object.keys(COUNTRIES).slice(Object.keys(COUNTRIES).indexOf('ao'));
const ISLANDS = ['pt', 'cv', 'st', 'km', 'sc', 'mu', 'gq']; // even their small islands count
// Borders as Portugal recognises them: the file shows who controls each place, which is not the same.
// Western Sahara, whose future the United Nations still have to settle, belongs to nobody here. The file divides it in two, so it is joined
// to Morocco first, and then everything south of the parallel goes to the land around.
const PART_OF = { 'N. Cyprus': 'cy', 'Åland': 'fi', 'Faeroe Is.': 'dk', Somaliland: 'so', 'W. Sahara': 'ma' };
const CRIMEA = [34.2, 45.2]; // the piece of Russia with this point in it belongs to Ukraine
const SAHARA = 27 + 2 / 3;   // the parallel where Morocco ends

const file = process.argv[2];
if (!file) throw new Error('Say where countries-50m.json is');
const atlas = JSON.parse(readFileSync(file)), { scale, translate } = atlas.transform;

const rad = Math.PI / 180;
const X = lon => (lon - FRAME.west) * UNITS, up = lat => Math.log(Math.tan(Math.PI / 4 + lat * rad / 2)) / rad * UNITS;
const Y = lat => up(FRAME.north) - up(lat);
const edges = f => ({ left: Math.round(X(f.west)), top: Math.round(Y(f.north)), right: Math.round(X(f.east)), bottom: Math.round(Y(f.south)) });
const around = edges(AROUND);
const within = ({ west, east, south, north }) => ([lon, lat]) => lon > west && lon < east && lat > south && lat < north;

// Leaves out the points that make little difference (Douglas and Peucker).
function simpler(points, rough) {
  if (points.length < 3) return points;
  const [a, b] = [points[0], points.at(-1)], dx = b[0] - a[0], dy = b[1] - a[1], long = Math.hypot(dx, dy);
  let far = 0, at = 0;
  points.forEach(([x, y], i) => {
    const d = long < 1e-9 ? Math.hypot(x - a[0], y - a[1]) : Math.abs(dy * (x - a[0]) - dx * (y - a[1])) / long;
    if (d > far) [far, at] = [d, i];
  });
  return far > rough ? [...simpler(points.slice(0, at + 1), rough).slice(0, -1), ...simpler(points.slice(at), rough)] : [a, b];
}
const real = atlas.arcs.map(arc => {
  let x = 0, y = 0;
  return arc.map(([dx, dy]) => { x += dx; y += dy; const lon = x * scale[0] + translate[0]; return [lon < -100 ? lon + 360 : lon, y * scale[1] + translate[1]]; }); // the far east of Russia goes on past 180
});
const flat = real.map(arc => arc.map(([lon, lat]) => [X(lon), Y(Math.max(-80, Math.min(84, lat)))]));
const arcsOf = g => (g.arcs ?? []).flat(2).map(i => i < 0 ? ~i : i);
const fine = new Set(atlas.objects.countries.geometries.filter(g => SMALL.some(id => COUNTRIES[id] === +g.id)).flatMap(arcsOf));
const arcs = flat.map((arc, i) => simpler(arc, real[i].some(within(FRAME)) || fine.has(i) ? ROUGH : real[i].some(within(AFRICA)) ? LARGE : FAR));
const frameOf = id => id === 'ma' ? { ...AFRICA, south: SAHARA } : AFRICAN.includes(id) ? AFRICA : FRAME;

const line = (list, i) => i < 0 ? [...list[~i]].reverse() : list[i];
const ringOf = (list, ids) => ids.flatMap((i, n) => n ? line(list, i).slice(1) : line(list, i));
const area = ring => Math.abs(ring.reduce((sum, [x, y], i) => { const [u, v] = ring[(i + 1) % ring.length]; return sum + x * v - u * y; }, 0) / 2);
const inside = (ring, [x, y]) => ring.reduce((is, [x1, y1], i) => { const [x2, y2] = ring.at(i - 1); return (y1 > y) !== (y2 > y) && x < (x2 - x1) * (y - y1) / (y2 - y1) + x1 ? !is : is; }, false);

// Joins pieces that touch: a border with the same land on both sides goes away, and what is left is tied together again.
function joined(polygons) {
  const all = new Set(polygons.flat(2)), rest = [...all].filter(i => !all.has(~i)), rings = [];
  const end = (i, last) => String(last === (i >= 0) ? flat[i < 0 ? ~i : i].at(-1) : flat[i < 0 ? ~i : i][0]);
  while (rest.length) {
    const ring = [rest.shift()];
    while (end(ring.at(-1), true) !== end(ring[0], false)) {
      const next = rest.findIndex(i => end(i, false) === end(ring.at(-1), true));
      if (next < 0) throw new Error('A border does not close');
      ring.push(...rest.splice(next, 1));
    }
    rings.push(ring);
  }
  return rings;
}

// Keeps what is in the frame (Sutherland and Hodgman).
function cut(ring, { left, top, right, bottom } = around) {
  const sides = [[0, left, 1], [0, right, -1], [1, top, 1], [1, bottom, -1]];
  return sides.reduce((points, [axis, limit, sign]) => points.flatMap((b, i) => {
    const a = points.at(i - 1), ins = p => (p[axis] - limit) * sign >= 0;
    const t = (limit - a[axis]) / (b[axis] - a[axis]), cross = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
    return ins(b) ? (ins(a) ? [b] : [cross, b]) : ins(a) ? [cross] : [];
  }), ring);
}

const drawn = rings => rings.map(ring => {
  const points = ring.map(p => p.map(Math.round)).filter((p, i, all) => String(p) !== String(all.at(i - 1)));
  if (points.length < 3) return '';
  let [x, y] = points[0], path = `M${x} ${y}l`;
  for (const [u, v] of points.slice(1)) { path += `${/[l]$/.test(path) || u < x ? '' : ' '}${u - x}${v < y ? '' : ' '}${v - y}`; [x, y] = [u, v]; }
  return `${path}z`;
}).join('');

const shapes = Object.fromEntries(Object.keys(COUNTRIES).map(id => [id, []])), land = [];
const who = Object.fromEntries(Object.entries(COUNTRIES).map(([id, code]) => [code, id]));
for (const g of atlas.objects.countries.geometries) {
  if (!g.arcs) continue;
  const id = PART_OF[g.properties.name] ?? who[g.properties.name] ?? (g.id && who[+g.id]);
  for (const polygon of g.type === 'Polygon' ? [g.arcs] : g.arcs) {
    if (!ringOf(real, polygon[0]).some(within(id === 'ru' ? { ...AROUND, east: 200 } : id === 'ma' ? AFRICA : shapes[id] ? frameOf(id) : AROUND))) continue;
    if (id === 'ru' && inside(ringOf(real, polygon[0]), CRIMEA)) shapes.ua.push(polygon);
    else (shapes[id] ?? land).push(polygon);
  }
}

const outline = (polygons, id, limits = id === 'ma' ? { ...AROUND, south: SAHARA } : AROUND) => {
  const cutOut = ring => cut(ring, id === 'ru' ? { ...around, top: -9e9, right: 9e9 } : edges(limits)); // Russia is whole, for its picture in the passport
  const rings = joined(polygons).map(ids => ({ ids, ring: cutOut(ringOf(arcs, ids)), near: ids.some(i => real[i < 0 ? ~i : i].some(p => within(FRAME)(p) || within(AFRICA)(p))) })).filter(r => r.ring.length > 2);
  const whole = rings.map(r => area(cutOut(ringOf(flat, r.ids)))), biggest = Math.max(...whole);
  return drawn(rings.filter((r, i) => whole[i] === biggest || whole[i] > (ISLANDS.includes(id) ? 3 : r.near ? SPECK : 900))
    .map(r => area(r.ring) < 120 || (r.ids.length === 1 && ISLANDS.includes(id) && AFRICAN.includes(id)) ? cutOut(simpler(ringOf(flat, r.ids).slice(0, -1), .3)) : r.ring)); // the smallest ones keep their detail
};
// The point of a country furthest from its borders: where its name goes, and where directions are taken from.
function centre(polygons, id) {
  const ring = polygons.map(polygon => cut(ringOf(flat, polygon[0]), edges(frameOf(id)))).sort((a, b) => area(b) - area(a))[0];
  const room = p => !inside(ring, p) ? -1 : Math.min(...ring.map(([x1, y1], i) => {
    const [x2, y2] = ring.at(i - 1), dx = x2 - x1, dy = y2 - y1, t = Math.max(0, Math.min(1, ((p[0] - x1) * dx + (p[1] - y1) * dy) / (dx * dx + dy * dy || 1)));
    return Math.hypot(p[0] - x1 - t * dx, p[1] - y1 - t * dy);
  }));
  const xs = ring.map(p => p[0]), ys = ring.map(p => p[1]);
  let best = [(Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...ys) + Math.max(...ys)) / 2], w = Math.max(...xs) - Math.min(...xs), h = Math.max(...ys) - Math.min(...ys);
  for (let round = 0; round < 6; round++, w /= 5, h /= 5) {
    const [x, y] = best;
    for (let i = -10; i <= 10; i++) for (let j = -10; j <= 10; j++) {
      const p = [x + i * w / 20, y + j * h / 20];
      if (room(p) > room(best)) best = p;
    }
  }
  return best.map(Math.round);
}
// Where that is not what people would call the middle. Most of Russia is outside the frame, so Moscow stands for it.
const MIDDLE = { ru: [37.6, 55.75], se: [15.3, 61.6], it: [12.3, 43] };
const centres = Object.entries(shapes).map(([id, polygons]) => `${id}: [${MIDDLE[id] ? [X(MIDDLE[id][0]), Y(MIDDLE[id][1])].map(Math.round) : centre(polygons, id)}]`);
const list = Object.entries(shapes).filter(([id]) => id !== 'va').map(([id, polygons]) => `  ${id}: '${outline(polygons, id)}',\n`).join('');

writeFileSync(new URL('../js/postcards/map.js', import.meta.url), `// Written by tools/make-map.js from Natural Earth, a free map of the world. Do not edit by hand.
// Longitude ${FRAME.west} and latitude ${FRAME.north} are at (0, 0), and each degree east is ${UNITS} more.
export const MAP = { left: ${around.left}, top: ${around.top}, right: ${around.right}, bottom: ${around.bottom} };
// The Vatican is too small to have a shape here.
export const SHAPES = {
${list}};
export const CENTRES = {
  ${centres.join(', ').replace(/(.{1,140})(, |$)/g, '$1,\n  ').trimEnd()}
};
// Everything else that can be seen around them.
export const LAND = '${outline(land)}${outline(shapes.ma, 'ma', { ...AROUND, north: SAHARA })}';
`);
