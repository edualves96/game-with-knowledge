// Times Table Ahoy: the rules (js/whales/engine.js), the drawings and its words.

import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../js/whales/engine.js';
import { SIGNS, boat, hidden, inSquare, whale } from '../js/whales/art.js';
import { BANDS } from '../js/config.js';
import en from '../js/whales/words/en.js';
import pt from '../js/whales/words/pt.js';

const seeded = seed => () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const ALL = Array.from({ length: E.SIDE ** 2 }, (_, i) => i), bands = BANDS.map(b => b.id);
const product = (sea, at) => E.factors(sea, at).reduce((a, b) => a * b);
const say = (s, good) => { const { at, opts } = s.sea.ask, i = opts.indexOf(product(s.sea, at)); return E.answer(s, good ? i : (i + 1) % 4); };

// Finds the four whales, looking at the squares in any order and getting right the sums that "good" says.
function search(s, good, rng) {
  const sea = E.sail(s, rng);
  for (let n = 0; !E.over(sea); n++) {
    const free = ALL.filter(i => E.open(sea, i));
    assert.ok(E.pick(s, free[Math.floor(rng() * free.length)], rng));
    say(s, good(n));
  }
  return sea;
}

test('the whales fit in the sea, never touch, and there is one of each', () => {
  for (const band of bands) for (let i = 0; i < 60; i++) {
    const sea = E.sail(E.newGame(band), seeded(i)), taken = sea.whales.map(E.squares);
    assert.deepEqual(sea.whales.map(w => w.size), E.WHALES);
    for (const [n, whale] of taken.entries()) {
      const rows = new Set(whale.map(x => Math.floor(x / E.SIDE))), cols = new Set(whale.map(x => x % E.SIDE));
      assert.ok(whale.every(x => ALL.includes(x)) && (rows.size === 1 || cols.size === 1) && rows.size * cols.size === whale.length);
      for (const other of taken.slice(n + 1)) for (const x of whale) assert.ok(!other.includes(x) && !E.beside(x).some(y => other.includes(y)));
    }
  }
});

test('a sea has six rows and six columns of the times tables of that age, in order', () => {
  for (const band of bands) {
    const { rows, cols } = E.table(band), s = E.newGame(band);
    assert.equal(E.total(band), rows.length * cols.length);
    s.seas = 3;
    const sea = E.sail(s, seeded(7));
    for (const [list, all] of [[sea.rows, rows], [sea.cols, cols]]) {
      assert.equal(new Set(list).size, E.SIDE);
      assert.deepEqual(list, [...list].sort((a, b) => a - b));
      assert.ok(list.every(n => all.includes(n)));
    }
  }
  assert.deepEqual(E.table('b1').rows, [1, 2, 3, 4, 5, 10]);
  assert.deepEqual(E.table('b2').cols, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
});

test('every sum has four different answers, one of them right, and the last digit does not give it away', () => {
  for (const band of bands) for (const a of E.table(band).rows) for (const b of E.table(band).cols) for (let i = 0; i < 6; i++) {
    const opts = E.options(a, b, seeded(a * 100 + b * 7 + i));
    assert.equal(new Set(opts).size, 4, `${a} × ${b}: ${opts}`);
    assert.ok(opts.includes(a * b) && opts.every(n => Number.isInteger(n) && n > 0), `${a} × ${b}: ${opts}`);
    if (a * b > 40) assert.ok(opts.filter(n => n % 10 === a * b % 10).length > 1, `${a} × ${b}: ${opts}`);
  }
});

test('the way shown after a mistake is right, step by step', () => {
  const worth = text => text.split(' + ').reduce((sum, part) => sum + part.split(' − ').reduce((x, y, i) => i ? x - worthOf(y) : worthOf(y), 0), 0), worthOf = text => text.split(' × ').reduce((x, y) => x * +y, 1);
  for (const band of bands) for (const a of E.table(band).rows) for (const b of E.table(band).cols) {
    const way = E.way(a, b);
    if (!way) { assert.ok([1, 10].includes(a) || [1, 10].includes(b)); continue; }
    const steps = way.split(' = ');
    assert.ok(steps.length > 2 && way.length < 62, way);
    assert.equal(steps[0], `${a} × ${b}`);
    for (const step of steps) assert.equal(worth(step), a * b, way);
  }
  assert.equal(E.way(7, 8), '7 × 8 = 5 × 8 + 2 × 8 = 40 + 16 = 56');
  assert.equal(E.way(9, 6), '9 × 6 = 10 × 6 − 6 = 60 − 6 = 54');
});

test('a right answer looks into the square, and into the sum turned round', () => {
  const s = E.newGame('b2'), rng = seeded(3), sea = E.sail(s, rng), at = ALL.find(i => { const [a, b] = E.factors(sea, i); return a !== b; }), [a, b] = E.factors(sea, at);
  assert.equal(E.pick(s, at, rng), sea.ask);
  assert.equal(E.pick(s, (at + 1) % 36, rng), null); // one at a time
  const result = say(s, true);
  assert.ok(result.right && result.fresh === 2 && sea.seen.includes(at) && !sea.ask && !E.open(sea, at));
  assert.deepEqual([...s.known].sort(), [E.key(a, b), E.key(b, a)].sort());
  assert.equal(E.pick(s, at, rng), null); // already seen
  assert.equal(result.whale, E.whaleAt(sea, at));
});

test('a mistake costs nothing: the square is in the fog until the next sum, and can be tried again', () => {
  const s = E.newGame('b2'), rng = seeded(5), sea = E.sail(s, rng), [a, b] = E.factors(sea, 14);
  for (const wrong of [() => say(s, false), () => E.answer(s, null)]) {
    E.pick(s, 14, rng);
    assert.equal(wrong().right, false);
    assert.ok(E.foggy(sea, 14) && E.pick(s, 14, rng) === null && sea.seen.length === 0 || sea.seen.length > 0);
    assert.deepEqual(s.missed, [E.key(a, b)]);
    const other = ALL.find(i => E.open(sea, i) && !E.factors(sea, i).includes(a) && !E.factors(sea, i).includes(b));
    E.pick(s, other, rng);
    say(s, true);
    assert.ok(E.open(sea, 14));
  }
  E.pick(s, 14, rng);
  assert.ok(say(s, true).right);
  assert.deepEqual(s.missed, []);
  // The last square left is never in the fog.
  sea.seen = ALL.slice(1); sea.fog = 0;
  assert.ok(E.open(sea, 0));
});

test('bubbles show only beside a whale still to find', () => {
  for (let i = 0; i < 20; i++) {
    const s = E.newGame('b3'), sea = E.sail(s, seeded(i)), [first] = sea.whales, around = E.squares(first).flatMap(E.beside).filter(x => E.whaleAt(sea, x) < 0);
    assert.ok(around.every(x => E.bubbles(sea, x)));
    sea.seen.push(...E.squares(first));
    assert.equal(E.count(sea), 1);
    for (const x of around) assert.equal(E.bubbles(sea, x), E.beside(x).some(y => E.whaleAt(sea, y) > 0));
  }
});

test('the sums got wrong come back, and the whole table can be filled at every age', () => {
  for (const band of bands) {
    const s = E.newGame(band), rng = seeded(11);
    let seas = 0;
    while (!E.whole(s)) {
      const sea = search(s, n => n % 4 !== 3, rng);
      assert.ok(++seas < 40, `${band}: ${s.known.length} of ${E.total(band)}`);
      assert.ok(E.close(s));
    }
    assert.equal(s.seas, seas);
    assert.equal(s.known.length, E.total(band));
  }
  // The one got wrong is in the next sea, whatever else is still to learn.
  let there = 0;
  for (let i = 0; i < 40; i++) {
    const s = E.newGame('b2');
    s.known = E.table('b2').rows.flatMap(a => E.table('b2').cols.map(b => E.key(a, b))).filter(k => k !== '7x8');
    s.missed = ['7x8'];
    s.seas = 4;
    const sea = E.sail(s, seeded(i));
    if (sea.rows.includes(7) && sea.cols.includes(8)) there++;
  }
  assert.equal(there, 40);
});

test('a game goes on after being saved, and a sea that makes no sense is left behind', () => {
  const s = E.newGame('b4'), rng = seeded(2);
  E.sail(s, rng); E.pick(s, 8, rng); s.sea.ask.since = 5;
  const again = JSON.parse(JSON.stringify(s));
  E.prepare(again);
  assert.deepEqual(again, s);
  for (const spoil of [x => { x.sea.rows[0] = 99; }, x => { x.sea.cols.pop(); }, x => { x.sea.whales.pop(); }, x => { x.sea.whales[0].at = 35; }, x => { x.sea.seen.push(77); }, x => { x.sea.ask.opts = [1, 2, 3, 4]; }]) {
    const bad = JSON.parse(JSON.stringify(s));
    bad.known = ['12x4', '12x4', '1x1', 7];
    spoil(bad);
    E.prepare(bad);
    assert.equal(bad.sea, null);
    assert.deepEqual(bad.known, ['12x4']);
  }
});

test('the drawings are whole, and the words are there in both languages', () => {
  for (const art of [boat(), boat(3), ...Object.keys(SIGNS).map(what => inSquare(17, what)), ...E.WHALES.flatMap((size, i) => [whale(i, size), whale(i, size, false), hidden(i, { at: 1, down: true, size }, [1], size === 1, 'x'), hidden(i, { at: 1, down: false, size }, [1], true, 'x')])]) assert.doesNotMatch(art, /undefined|NaN/);
  assert.ok(!hidden(0, { at: 0, down: false, size: 3 }, [9], false, 'x')); // nothing seen of it yet
  const shape = value => typeof value === 'object' ? Object.fromEntries(Object.entries(value).map(([k, v]) => [k, shape(v)])) : typeof value;
  assert.deepEqual(shape(pt), shape(en));
  for (const W of [pt, en]) for (let i = 0; i < E.WHALES.length; i++) assert.doesNotMatch(W.found(i), /undefined/);
});
