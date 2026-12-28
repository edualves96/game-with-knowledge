// Isle of Answers: the rules (js/island/engine.js), the islands (js/island/map.js) and its words.

import test from 'node:test';
import assert from 'node:assert/strict';
import * as I from '../js/island/engine.js';
import { MAPS } from '../js/island/map.js';
import { place, island as drawn } from '../js/island/art.js';
import { BANDS, CATEGORIES } from '../js/config.js';
import en from '../js/island/words/en.js';
import pt from '../js/island/words/pt.js';

const seeded = seed => () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const total = s => I.GOODS.reduce((n, good) => n + s.goods[good], 0);
const rich = s => { for (const good of I.GOODS) s.goods[good] = 50; return s; };

// Somebody who does what the game suggests, and gets it right as often as "good" says. Returns how many questions each island took.
function play(s, good, rng, islands = I.ISLANDS) {
  const asked = [];
  for (let step = 0; asked.length < islands; step++) {
    assert.ok(step < 4000, 'the game never gets stuck');
    if (s.full) { asked.push(s.asked); if (asked.length < islands) assert.ok(I.sail(s, rng)); continue; }
    if (s.cargo) { assert.ok(I.unload(s, Object.keys(I.missing(s, I.HOUSE))[0] ?? 'wood')); continue; }
    const at = I.suggest(s);
    if (I.canBuild(s, at)) { assert.ok(I.build(s, at)); continue; }
    if (I.canOpen(s, at)) { assert.ok(I.open(s, at)); continue; }
    const q = I.visit(s, at, {}, rng);
    assert.ok(q, `land ${at} can be visited`);
    I.answer(s, rng() < good ? q.right : (q.right + 1) % 4, rng);
    for (const x of I.GOODS) assert.ok(s.goods[x] >= 0);
  }
  return asked;
}

test('the islands make sense: every land can be reached, and there is room for each of them', () => {
  for (const { lands, ways, coast, boat } of MAPS) {
    assert.deepEqual(ways.slice(0, 2), [[0, 1], [0, 2]]);
    const there = new Set([0]);
    for (let i = 0; i < lands.length; i++) for (const [a, b] of ways) if (there.has(a) || there.has(b)) there.add(a).add(b);
    assert.equal(there.size, lands.length);
    assert.equal(new Set(ways.map(w => [...w].sort((a, b) => a - b).join())).size, ways.length, 'no path twice');
    for (const [i, [x, y]] of lands.entries()) {
      for (const [u, v] of lands.slice(i + 1)) assert.ok(Math.hypot((x - u) / 84, (y - v) / 56) >= 1, `${[x, y]} and ${[u, v]} are too close`);
      // Inside the coast: a line to the right crosses it an odd number of times.
      const crossed = coast.filter(([a, b], k) => { const [c, d] = coast[(k + 1) % coast.length]; return (b > y) !== (d > y) && x < a + (y - b) / (d - b) * (c - a); }).length;
      assert.equal(crossed % 2, 1, `${[x, y]} is in the sea`);
    }
    assert.ok(boat.every(Number.isFinite));
  }
  assert.ok(MAPS.every((m, i) => !i || m.lands.length > MAPS[i - 1].lands.length), 'each island is bigger');
});

test('a new island has all the subjects and gives all the materials close to the harbour', () => {
  for (let seed = 1; seed <= 60; seed++) {
    const s = I.newGame('b1', seeded(seed));
    for (let island = 1; island <= 4; island++) {
      assert.equal(s.lands.length, I.landsOf(island) + 1);
      assert.deepEqual(s.lands.slice(0, 4).map(l => l.kind), ['harbour', 'wood', 'stone', 'wheat']);
      assert.deepEqual([...new Set(s.lands.map(l => l.cat))].sort(), [...CATEGORIES].sort());
      assert.equal(s.lands[0].cat, 'num');
      assert.deepEqual([...I.reached(s)].sort(), [0, 1, 2]);
      assert.ok(I.reached(s).has(s.star));
      for (const l of s.lands.slice(1)) l.flag = l.house = true;
      s.full = true;
      I.sail(s, seeded(seed + island));
    }
  }
});

test('a right answer gives what the land has and plants a flag. A wrong one takes nothing', () => {
  const s = I.newGame('b2', seeded(3)), rng = seeded(4);
  s.star = 2;
  let q = I.visit(s, 1, {}, rng);
  assert.equal(q.cat, s.lands[1].cat);
  assert.equal(I.visit(s, 2, {}, rng), null, 'one question at a time');
  assert.equal(I.open(s, 3), false);
  const before = { ...s.goods };
  let r = I.answer(s, (q.right + 1) % 4, rng);
  assert.deepEqual([r.right, r.got, r.planted, r.correct], [false, 0, false, q.right]);
  assert.deepEqual(s.goods, before);
  s.star = 2; q = I.visit(s, 1, {}, rng);
  assert.equal(I.answer(s, null, rng).right, false, 'out of time');
  s.star = 2; q = I.visit(s, 1, {}, rng);
  r = I.answer(s, q.right, rng);
  assert.deepEqual([r.right, r.got, r.kind, r.planted], [true, 2, 'wood', true]);
  assert.equal(s.goods.wood, before.wood + 2);
  s.star = 1; q = I.visit(s, 1, {}, rng);
  assert.equal(q.pay, 4, 'the star doubles it');
  r = I.answer(s, q.right, rng);
  assert.deepEqual([r.got, r.planted], [4, false]);
  assert.deepEqual([s.right, s.wrong, s.asked], [2, 2, 4]);
  assert.equal(I.answer(s, 0, rng), null, 'nothing to answer');
});

test('what the boat brings is chosen before anything else', () => {
  const s = I.newGame('b2', seeded(5)), rng = seeded(6);
  s.star = 1;
  const q = I.visit(s, 0, {}, rng), before = total(s);
  assert.equal(q.cat, 'num');
  assert.equal(I.answer(s, q.right, rng).got, 1);
  assert.equal(total(s), before);
  assert.equal(I.visit(s, 1, {}, rng), null);
  assert.equal(I.unload(s, 'gold'), false);
  assert.ok(I.unload(s, 'wheat'));
  assert.deepEqual([s.goods.wheat, s.cargo, I.unload(s, 'wheat')], [1, 0, false]);
});

test('paths and houses cost what they say, and only go where they can', () => {
  const s = rich(I.newGame('b2', seeded(7)));
  assert.equal(I.wayTo(s, 6), -1, 'far away');
  assert.equal(I.open(s, 6), false);
  assert.equal(I.open(s, 1), false, 'there is a path already');
  assert.ok(I.open(s, 3));
  assert.deepEqual(s.goods, { wood: 49, stone: 49, wheat: 50 });
  assert.equal(I.build(s, 3), false, 'no flag yet');
  s.lands[3].flag = true;
  assert.ok(I.build(s, 3));
  assert.deepEqual(s.goods, { wood: 48, stone: 48, wheat: 48 });
  assert.equal(I.build(s, 3), false, 'one house is enough');
  assert.equal(I.build(s, 0), false, 'not in the harbour');
  s.star = 1;
  assert.equal(I.pay(s, 3), 3, 'a house helps');
  s.goods.stone = 0;
  assert.deepEqual(I.missing(s, I.PATH), { stone: 1 });
  assert.equal(I.open(s, 6), false);
  assert.equal(I.sail(s), false, 'not before it is full');
});

test('when every land has a house the boat leaves, and nothing that was collected is lost', () => {
  const s = rich(I.newGame('b2', seeded(8)));
  for (let i = 1; i < s.lands.length; i++) { s.lands[i].flag = true; assert.equal(s.full, false); assert.ok(I.build(s, i)); }
  assert.equal(s.full, true);
  assert.equal(I.visit(s, 1), null);
  const had = total(s);
  assert.ok(I.sail(s, seeded(9)));
  assert.deepEqual([s.island, s.before, s.full, s.at, s.asked], [2, 6, false, 0, 0]);
  assert.equal(total(s), had + 2, 'with a little more, for the first path');
});

test('whoever chooses only some subjects gets only those, on every land', () => {
  for (const only of [['hist'], ['num'], ['geo', 'sport']]) {
    const s = I.newGame('b3', seeded(10)), rng = seeded(11);
    s.lands.forEach((_, at) => assert.ok(only.includes(I.subjectOf(s, at, only))));
    for (const at of [0, 1, 2]) { const q = I.visit(s, at, { only }, rng); assert.ok(only.includes(q.cat)); I.answer(s, q.right, rng); if (s.cargo) I.unload(s, 'wood'); }
  }
});

test('everybody gets to the end, even with many wrong answers, and an island is short', t => {
  for (const { id } of BANDS) for (const [good, most] of [[.3, 100], [.6, 45], [.9, 28]]) {
    const all = [1, 2, 3, 4, 5, 6].map(seed => play(I.newGame(id, seeded(seed * 77)), good, seeded(seed)));
    const mean = [0, 1, 2].map(i => all.reduce((n, a) => n + a[i], 0) / all.length);
    t.diagnostic(`${id}, ${good * 100}% right: ${mean.map(n => n.toFixed(0)).join(' / ')} questions`);
    for (const n of mean) assert.ok(n <= most, `${id} ${good}: ${n}`);
  }
});

test('questions are not repeated while there are new ones, here or in the other games', () => {
  const s = I.newGame('b2', seeded(12)), rng = seeded(13), ids = [], met = [];
  for (let i = 0; i < 60; i++) {
    const q = I.visit(s, 1, { met }, rng);
    if (i < 20) met.push(`${q.id}`);
    ids.push(q.id);
    I.answer(s, q.right, rng);
  }
  assert.equal(new Set(ids).size, ids.length);
});

test('a saved game with a question that no longer exists goes on without it', () => {
  const s = I.newGame('b2', seeded(14));
  I.visit(s, 1, {}, seeded(15));
  I.prepare(s);
  assert.ok(s.question);
  s.question.id = 'b2-hist-99999';
  I.prepare(s);
  assert.equal(s.question, null);
  assert.ok(I.visit(s, 1, {}, seeded(16)));
});

test('the drawing shows each land, its subject and what was built', () => {
  const s = rich(I.newGame('b2', seeded(17))), cat = i => s.lands[i].cat;
  const count = (svg, what) => svg.split(what).length - 1;
  assert.equal(count(drawn(s, I.mapOf(1), { cat }), 'class="asleep"'), 4);
  s.lands[1].flag = s.lands[1].house = true;
  s.lands[2].flag = true;
  const svg = drawn(s, I.mapOf(1), { cat, picked: 1, ready: [2], fresh: { at: 1, what: 'house' } });
  assert.equal(count(svg, 'class="raised"'), 1);
  assert.equal(count(svg, 'class="ready"'), 1);
  assert.equal(count(svg, 'class="cloth"'), 1, 'a house takes the place of the flag');
  assert.ok(!/undefined|NaN/.test(svg));
  for (const kind of ['harbour', ...I.GOODS]) for (const c of CATEGORIES) assert.ok(!/undefined|NaN/.test(place({ kind }, { cat: c, there: true })));
});

test('both languages say the same things, and nothing is left out', () => {
  const shape = x => x && typeof x === 'object' ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, shape(v)])) : typeof x;
  assert.deepEqual(shape(pt), shape(en));
  for (const W of [pt, en]) {
    const said = [
      ...['harbour', ...I.GOODS].flatMap(kind => [W.kind(kind), W.land(kind, 'X', { star: true, flag: true, there: false }), W.land(kind, 'X', { house: true, there: true })]),
      ...I.GOODS.flatMap(good => [W.gives.land(2, good), W.stakes.land(2, good), W.got(2, good)]), W.gives.harbour(1), W.stakes.harbour(2), W.boat(2),
      W.needs({ wood: 1, stone: 1, wheat: 2 }), W.needs({ wood: 1 }), W.how(45), W.have(1, 6), W.fullBody(1, 18), W.next(2, 9), W.another(4, 12), W.wholeBody(27, 40, 50), ...[1, 2, 3, 4].map(W.island),
    ];
    for (const text of said) assert.ok(text.length && !/undefined|NaN|\[object|\s\s/.test(text), text);
  }
  assert.equal(pt.needs({ wood: 1, stone: 1, wheat: 2 }), 'Ainda precisas de 1 de madeira, 1 de pedra e 2 de trigo.');
  assert.equal(en.island(4), 'Great Island 2');
});
