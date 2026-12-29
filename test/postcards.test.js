import test from 'node:test';
import assert from 'node:assert/strict';
import * as P from '../js/postcards/engine.js';
import * as FACTS from '../js/postcards/facts.js';
import { CENTRES, MAP, SHAPES } from '../js/postcards/map.js';
import { boxOf, outline } from '../js/postcards/shapes.js';
import { flag } from '../js/postcards/flags.js';
import { loadTrail } from '../js/postcards/save.js';
import { scene } from '../js/postcards/scenes.js';
import en from '../js/postcards/words/en.js';
import pt from '../js/postcards/words/pt.js';
import { BANDS } from '../js/config.js';

const { COLOUR, COUNTRIES, LAND, LANGUAGES, MAPS, RIVERS, SAME_NAME, SEA, TWINS } = FACTS;
const WORLD = Object.keys(MAPS);
const seeded = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const mapOf = id => WORLD.find(map => MAPS[map].countries.includes(id));
const at = (id, extra = {}, band = 'b4') => Object.assign(P.newGame(band, mapOf(id)), { at: id }, extra);
const started = (id, to, extra = {}, band = 'b4', rng = seeded(7)) => { const s = at(id, { to, ...extra }, band); P.setOff(s, rng); return s; };

/* The facts */

test('every country has its words, flag, picture and place on the map, in both languages', () => {
  assert.deepEqual(WORLD.map(map => MAPS[map].countries.length), [47, 54]);
  assert.equal(new Set(COUNTRIES).size, 101);
  for (const id of COUNTRIES) {
    for (const W of [en, pt]) {
      assert.ok(W.name(id) && W.facts[id] && W.flags[id], id);
      assert.equal(W.cities[id].length, SAME_NAME.includes(id) ? 1 : 4, `${W.name(id)}: the capital and three more cities`);
      assert.equal(new Set(W.cities[id]).size, W.cities[id].length, id);
      assert.ok(W.facts[id].length <= 150, `${W.name(id)}: ${W.facts[id].length}`);
      assert.ok(!/["<>&]/.test(W.flags[id]), id); // it goes inside an attribute
    }
    const [x, y] = CENTRES[id];
    assert.ok(x > MAP.left && x < MAP.right && y > MAP.top && y < MAP.bottom, id);
    for (const art of [flag(id), scene(id), outline(id)]) assert.match(art, /^<svg [^]+<\/svg>$/, id);
    assert.ok(boxOf(id).every(Number.isFinite), id);
    if (id !== 'va') assert.ok(SHAPES[id].length > 20, id);
  }
  for (const W of [en, pt]) {
    assert.equal(new Set(COUNTRIES.map(W.name)).size, 101);
    assert.equal(new Set(Object.values(W.flags)).size, 101, 'no two flags are described in the same way');
    assert.deepEqual(Object.keys(W.facts).sort(), [...COUNTRIES].sort());
  }
});

test('the texts of both languages have the same shape', () => {
  const shape = x => x && typeof x === 'object' ? Object.fromEntries(Object.entries(x).sort().map(([k, v]) => [k, shape(v)])) : typeof x;
  assert.deepEqual(shape(en), shape(pt));
  for (const W of [en, pt]) {
    for (const { rivers } of Object.values(MAPS)) for (const r of rivers) assert.ok(W.rivers[r], r);
    for (const codes of Object.values(LANGUAGES)) for (const l of codes) assert.ok(W.languages[l], l);
    for (const names of Object.values(RIVERS)) for (const r of names) assert.ok(W.rivers[r], r);
  }
});

test('a postcard fact that counts something agrees with the map', () => {
  assert.equal(LAND.de.length, 9);
  assert.ok(LAND.it.includes('sm') && LAND.it.includes('va') && LAND.sm.length === 1 && LAND.va.length === 1);
  assert.ok(LAND.sk.includes('at') && LAND.sk.includes('hu'));
  assert.equal(LANGUAGES.lu.length, 3);
  assert.equal(LANGUAGES.ch.length, 4);
  assert.deepEqual(LAND.ls, ['za'], 'Lesotho is inside South Africa');
  assert.ok(LAND.cd.includes('cg') && LAND.zm.includes('zw') && LAND.tz.includes('ke') && LAND.gm.length === 1);
  // By size on the map, which is the same all over: the largest and the smallest of the mainland.
  const size = id => { const [, , w, h] = boxOf(id); return w * h; }, mainland = MAPS.af.countries.filter(id => LAND[id].length);
  assert.equal(mainland.reduce((a, b) => size(b) > size(a) ? b : a), 'dz');
  assert.ok(MAPS.af.countries.every(id => size(id) >= 0) && Math.min(...mainland.map(size)) > 0);
});

test('neighbours go both ways, and two of them never have the same colour', () => {
  for (const id of COUNTRIES) {
    assert.ok(!LAND[id].includes(id) && !SEA[id].includes(id));
    for (const n of LAND[id]) { assert.ok(LAND[n].includes(id)); assert.notEqual(COLOUR[n], COLOUR[id], `${n} and ${id}`); }
    for (const n of SEA[id]) assert.ok(SEA[n].includes(id));
  }
});

test('every country of each age range can be reached', () => {
  for (const { home, levels } of Object.values(MAPS)) for (const level of [1, 2, 3]) {
    const open = levels.slice(0, level).flat(), steps = P.distances(home, open);
    assert.deepEqual(Object.keys(steps).sort(), [...open].sort());
  }
  for (const { levels: [first] } of Object.values(MAPS)) for (const id of first) assert.ok(P.near(id).filter(n => first.includes(n)).length >= 2, `${id}: a choice even for the youngest`);
});

test('the compass is right', () => {
  const says = (a, b) => en.winds[P.wind(a, b)];
  assert.deepEqual([says('pt', 'es'), says('es', 'pt'), says('fr', 'es'), says('fr', 'gr'), says('it', 'de'), says('gb', 'ie'), says('dk', 'no'), says('se', 'fi'), says('fr', 'gb')],
    ['east', 'west', 'south-west', 'south-east', 'north', 'west', 'north', 'east', 'north-west']);
  assert.deepEqual([says('eg', 'sd'), says('eg', 'ly'), says('za', 'zw'), says('ao', 'cd'), says('ng', 'gh'), says('sn', 'ml'), says('es', 'ma')], ['south', 'west', 'north-east', 'north-east', 'west', 'east', 'south']);
  for (const a of COUNTRIES) for (const b of COUNTRIES) if (a !== b) assert.equal((P.wind(a, b) + 4) % 8, P.wind(b, a), 'there and back');
});

/* The rules */

test('a right answer takes you to the country you chose, and stamps the passport', () => {
  const s = started('fr', 'gr', { cards: ['pt'] });
  assert.equal(s.trips, 1);
  const { options } = s.trip;
  assert.ok(options.includes('it'), 'one of them is always on the way');
  P.choose(s, 'it');
  s.trip.question = { cat: 'geo', kind: 'capital', of: 'it', opts: ['it.1', 'it.0', 'it.2', 'it.3'], right: 1 };
  const result = P.answer(s, 1);
  assert.deepEqual([result.right, result.from, result.stamp, result.delivered], [true, 'fr', 'capital', null]);
  assert.deepEqual([s.at, s.trip.day, s.trip.path, s.marks.it, s.right], ['it', 1, ['fr', 'it'], ['capital'], 1]);
  assert.ok(s.trip.options.length >= 1 && s.trip.options.every(id => P.near('it').includes(id)));
});

test('a wrong answer, or none, costs a day and nothing else', () => {
  for (const choice of [0, null]) {
    const s = started('fr', 'gr', { marks: { it: ['capital', 'place'] } });
    P.choose(s, 'it');
    s.trip.question = { cat: 'geo', kind: 'capital', of: 'it', opts: ['it.1', 'it.0', 'it.2', 'it.3'], right: 1 };
    const result = P.answer(s, choice);
    assert.deepEqual([result.right, result.correct, s.at, s.trip.day], [false, 1, 'fr', 1]);
    assert.deepEqual(s.marks.it, ['capital', 'place'], 'stamps are never lost');
    assert.deepEqual([s.again, s.trip.missed], [{ 'it.capital': 1 }, ['it.capital']]);
  }
});

test('arriving with the postcard delivers it, and there is another one to take', () => {
  const s = started('it', 'gr');
  assert.ok(s.trip.options.includes('gr'));
  const q = P.choose(s, 'gr');
  const result = P.answer(s, q.right, seeded(3));
  assert.deepEqual([result.delivered, result.first, s.cards, s.trip.done], ['gr', true, ['gr'], ['gr']]);
  assert.ok(s.to && s.to !== 'gr' && !P.near('gr').includes(s.to), 'the next one is not just around the corner');
});

test('only what is on offer can be chosen, and the question does not change afterwards', () => {
  const s = started('fr', 'gr');
  assert.equal(P.choose(s, 'pl'), null);
  assert.equal(P.answer(s, 0), null, 'nothing was asked yet');
  const [a, b] = s.trip.options, q = P.choose(s, a);
  assert.equal(P.choose(s, b), null);
  const again = JSON.parse(JSON.stringify(s));
  assert.deepEqual(P.prepare(again).question, q, 'closing the game changes nothing');
});

test('what an older version saved is replaced when it no longer makes sense', () => {
  const s = started('fr', 'gr');
  s.trip.question = { cat: 'geo', kind: 'anthem', of: 'it', opts: [1, 2, 3, 4], right: 0 };
  s.trip.options = ['it', 'atlantis'];
  P.prepare(s, seeded(1));
  assert.equal(s.trip.question, null);
  assert.ok(s.trip.options.every(id => COUNTRIES.includes(id)));
});

test('each part of the world has its own trips, and one passport holds them all', () => {
  const s = P.newGame('b2'), europe = { at: 'fr', to: 'gr', trips: 4, best: 3, whole: false };
  Object.assign(s, europe, { marks: { fr: ['place'] }, cards: ['fr'], been: ['pt', 'fr'] });
  assert.equal(P.moveTo(s, 'eu'), false, 'already there');
  assert.equal(P.moveTo(s, 'atlantis'), false);
  assert.ok(P.moveTo(s, 'af'));
  assert.deepEqual([s.map, s.at, s.to, s.trips, s.best, s.whole, s.been], ['af', 'ma', null, 0, 0, false, ['pt', 'fr', 'ma']]);
  assert.deepEqual([P.earned(s), P.possible(P.world(s).countries)], [0, 54 * 3 - 3], 'and its own stamps');
  assert.ok(P.setOff(s, seeded(3)));
  assert.ok(MAPS.af.countries.includes(s.to) && s.trip.options.every(id => MAPS.af.countries.includes(id)));
  assert.equal(P.moveTo(s, 'eu'), false, 'not in the middle of a trip');
  s.trip = null;
  assert.ok(P.moveTo(s, 'eu'));
  assert.deepEqual(Object.fromEntries(Object.keys(europe).map(key => [key, s[key]])), europe, 'everything is as it was left');
  assert.deepEqual([s.marks, s.cards, Object.keys(s.apart), s.apart.af.trips], [{ fr: ['place'] }, ['fr'], ['af'], 1]);
});

test('a passport from when there was only Europe goes on as it was', () => {
  const { map, apart, ...old } = Object.assign(P.newGame('b3'), { at: 'it', to: 'pl', trips: 9, best: 4, marks: { it: ['flag'] } }), was = globalThis.localStorage;
  globalThis.localStorage = { getItem: () => JSON.stringify(old) };
  try {
    const s = loadTrail();
    assert.deepEqual(s, { map: 'eu', apart: {}, ...old });
    assert.ok(P.setOff(s) && s.to === 'pl' && s.trips === 10);
  } finally { globalThis.localStorage = was; }
});

test('a trip lasts twelve days, and the postcard not delivered waits for the next one', () => {
  const s = started('pt', 'fr');
  for (let day = 1; day <= P.DAYS; day++) {
    const q = P.choose(s, s.trip.options[0]), result = P.answer(s, (q.right + 1) % 4);
    assert.equal(result.over, day === P.DAYS);
  }
  assert.equal(P.phase(s), 'report');
  assert.deepEqual([s.report.done, s.to, s.at, s.trip], [[], 'fr', 'pt', null]);
  P.closeReport(s);
  assert.equal(P.phase(s), 'passport');
  P.setOff(s, seeded(2));
  assert.deepEqual([s.trips, s.to, s.trip.day], [2, 'fr', 0]);
});

test('what was mixed up comes back on the next trip, and goes away once it is right', () => {
  const s = started('fr', 'gr', { marks: { it: ['place', 'capital', 'flag'] }, again: { 'it.flag': 1 }, trips: 1 });
  assert.equal(s.trips, 2);
  s.trip.options = ['it'];
  const q = P.choose(s, 'it', 'name', seeded(5));
  assert.equal(q.kind, 'flag');
  P.answer(s, q.right);
  assert.deepEqual(s.again, {});
  const now = started('fr', 'gr', { marks: { it: ['place', 'capital', 'flag'] }, again: { 'it.flag': 2 }, trips: 1 });
  const kinds = new Set(Array.from({ length: 40 }, (_, i) => P.makeQuestion(now, 'it', 'name', seeded(i + 1)).kind));
  assert.ok(kinds.size > 1, 'in the same trip it is only one of many');
});

test('the same thing is not asked twice in a row when there is something else', () => {
  const s = started('fr', 'gr', { last: 'it.capital', marks: { it: ['place'] } }, 'b2');
  for (let i = 1; i < 60; i++) assert.equal(P.makeQuestion(s, 'it', 'name', seeded(i)).kind, 'flag');
});

test('pointing at the map asks for the name, and choosing by name asks for the place', () => {
  const s = started('fr', 'gr', { marks: { it: ['capital', 'flag'] } }, 'b2');
  assert.equal(P.makeQuestion(s, 'it', 'map', seeded(1)).kind, 'name');
  assert.equal(P.makeQuestion(s, 'it', 'name', seeded(1)).kind, 'find');
});

/* Every question */

// What each option stands for, to be sure that only one of the four is right.
const RIGHT = {
  find: (id, o) => o === id, name: (id, o) => o === id, flag: (id, o) => o === id, shape: (id, o) => o === id,
  capital: (id, o) => o === `${id}.0`, border: (id, o) => LAND[id].includes(o), language: (id, o) => LANGUAGES[id].includes(o), river: (id, o) => RIVERS[id].includes(o),
};
const says = (W, { kind, opts }) => opts.map(o => kind === 'language' ? W.languages[o] : kind === 'river' ? W.rivers[o] : kind === 'capital' ? W.cities[o.split('.')[0]][o.split('.')[1]] : W.name(o));

test('every question has four different options and a single right one', () => {
  const kinds = {}, rng = seeded(99);
  for (const map of WORLD) for (const { id: band } of BANDS) {
    const s = at(MAPS[map].home, { marks: Object.fromEntries(COUNTRIES.map(id => [id, ['capital']])) }, band);
    for (const id of P.openTo(s)) for (let i = 0; i < 60; i++) {
      s.marks[id] = [['capital'], ['capital', 'place', 'flag'], []][i % 3];
      s.at = P.near(id)[i % P.near(id).length];
      const q = P.makeQuestion(s, id, i % 2 ? 'map' : 'name', rng), what = `${band} ${q.kind} ${id}: ${q.opts}`;
      (kinds[map + band] ??= new Set()).add(q.kind);
      assert.ok(P.exists(q), what);
      assert.equal(new Set(q.opts).size, 4, what);
      assert.deepEqual(q.opts.map(o => RIGHT[q.kind](id, o)), q.opts.map((_, n) => n === q.right), what);
      for (const W of [en, pt]) {
        const words = says(W, q);
        assert.ok(words.every(Boolean) && new Set(words).size === 4, `${what} ${words}`);
        assert.ok(W.questions[q.kind](id).endsWith('?'));
      }
      if (q.kind === 'flag') for (const a of q.opts) for (const b of q.opts) assert.ok(!TWINS[a].includes(b), what);
      if (q.kind === 'find') assert.ok(!q.opts.includes(s.at) || s.at === id, `${what}: you are standing there`);
      if (band === 'b1') for (const o of q.opts) assert.ok(MAPS[map].levels[0].includes(o.split('.')[0]), what);
      if (!['language', 'river'].includes(q.kind)) for (const o of q.opts) assert.equal(mapOf(o.split('.')[0]), map, what);
    }
  }
  for (const map of WORLD) for (const { id } of BANDS) assert.deepEqual([...kinds[map + id]].sort(), id < 'b3' ? ['capital', 'find', 'flag', 'name'] : [...P.KINDS].sort());
});

test('the places to tell apart on the map are never on top of each other', () => {
  const rng = seeded(4);
  for (const id of COUNTRIES) for (let i = 0; i < 25; i++) {
    const s = at(id);
    s.at = P.near(id)[0];
    s.marks = { [id]: ['capital', 'flag'] };
    const q = P.makeQuestion(s, id, 'name', rng);
    if (q.kind !== 'find') continue;
    const dots = q.opts.map(o => CENTRES[o]), between = dots.flatMap((a, n) => dots.slice(n + 1).map(b => Math.hypot(a[0] - b[0], a[1] - b[1])));
    assert.ok(Math.min(...between) > 0.1 * Math.max(...between), `${q.opts}: ${Math.min(...between).toFixed()} of ${Math.max(...between).toFixed()}`);
  }
});

/* Whole games */

// Plays until the passport is full. The player heads for the mailbox, as anyone would.
function journey(map, band, accuracy, seed, trips = 400) {
  const rng = seeded(seed), s = P.newGame(band, map);
  let asked = 0, delivered = 0, opened = 0, first = 0;
  while (!s.whole && s.trips < trips) {
    const now = P.phase(s);
    if (now === 'report') { delivered += s.report.done.length; if (s.trips === 1) first = s.report.done.length; P.closeReport(s); continue; }
    if (now === 'passport') { P.setOff(s, rng); continue; }
    const steps = P.distances(s.to, P.openTo(s)), go = [...s.trip.options].sort((a, b) => steps[a] - steps[b])[0];
    const q = P.choose(s, go, 'name', rng);
    const result = P.answer(s, rng() < accuracy ? q.right : (q.right + 1) % 4, rng);
    if (result.opened) opened++;
    asked++;
  }
  return { whole: s.whole, trips: s.trips, asked, perTrip: +(delivered / (s.trips - 1)).toFixed(1), first, opened, cards: s.cards.length };
}

for (const map of WORLD) for (const { id } of BANDS) test(`players of ${id} can fill the passport in ${en.maps[map]}`, t => {
  for (const [accuracy, seed] of [[0.9, 11], [0.7, 222], [0.5, 3333]]) {
    const run = journey(map, id, accuracy, seed);
    t.diagnostic(`${accuracy}: ${JSON.stringify(run)}`);
    assert.ok(run.whole, JSON.stringify(run));
    assert.equal(run.opened, 3 - FACTS.LEVEL_OF_BAND[id], 'the map grew on the way');
    assert.ok(run.perTrip >= 1, 'postcards do arrive');
    assert.ok(run.trips <= { 0.9: 60, 0.7: 80, 0.5: 140 }[accuracy], `${run.trips} trips`);
  }
});
