// History Express: its events (js/express/events.js), the rules (js/express/engine.js) and its words.

import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../js/express/engine.js';
import { ALL, ERAS, EVENTS, LEVELS, apart, eraOf, inTime, yearOf } from '../js/express/events.js';
import { ART, picture } from '../js/express/art.js';
import { BANDS } from '../js/config.js';
import en from '../js/express/words/en.js';
import pt from '../js/express/words/pt.js';

const seeded = seed => () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const elsewhere = train => (E.rightPlace(train) + 1) % (train.wagons.length + 1);

// Puts one train together, getting right the wagons that "good" says.
function ride(s, good, rng) {
  const train = E.start(s, rng);
  while (!E.over(train)) {
    E.call(s, rng);
    E.answer(s, good(train.done) ? E.rightPlace(train) : elsewhere(train));
  }
  return train;
}

test('every event has its own year, a drawing, and is in one list and one chapter', () => {
  assert.equal(new Set(ALL).size, LEVELS.flatMap(Object.keys).length);
  assert.equal(new Set(ALL.map(yearOf)).size, ALL.length);
  assert.deepEqual(Object.keys(ART).sort(), [...ALL].sort());
  for (const id of ALL) {
    assert.ok(Number.isInteger(yearOf(id)) && yearOf(id) <= new Date().getFullYear(), id);
    assert.ok(ERAS[eraOf(id)], id);
    assert.doesNotMatch(picture(id), /undefined|NaN/, id);
  }
  for (const era of Object.keys(ERAS)) assert.ok(ALL.some(id => eraOf(id) === era), era);
});

test('the chapters follow each other in time', () => {
  const order = ALL.map(id => Object.keys(ERAS).indexOf(eraOf(id)));
  assert.deepEqual(order, [...order].sort((a, b) => a - b));
  assert.deepEqual(['rome', 'printing', 'balloon', 'photo', 'plane', 'euro'].map(eraOf), ['ancient', 'modern', 'modern', 'century19', 'century20', 'century21']);
});

test('both languages have words for every event, short enough for a wagon', () => {
  for (const W of [pt, en]) {
    for (const id of ALL) {
      for (const say of [W.name, W.label, W.fact, W.date, W.when]) assert.ok(say(id)?.length > 2 && !/undefined|NaN/.test(say(id)), `${id}: ${say(id)}`);
      assert.ok(W.label(id).length <= 24, `${id}: ${W.label(id)}`);
      assert.ok(W.fact(id).length <= 130 && /[.!?»”]$/.test(W.fact(id)), `${id}: ${W.fact(id)}`);
      assert.match(W.name(id), /^[^a-z]/, id);
    }
    assert.equal(new Set(ALL.map(W.label)).size, ALL.length);
    assert.deepEqual(Object.keys(W.eras), Object.keys(ERAS));
  }
  assert.deepEqual(Object.keys(pt).sort(), Object.keys(en).sort());
  assert.deepEqual(['pyramid', 'colosseum', 'portugal', 'farming'].map(pt.date), ['2560 a.\u00a0C.', '80 d.\u00a0C.', '1143', 'há 11 mil anos']);
  assert.deepEqual(['pyramid', 'colosseum', 'portugal', 'farming'].map(en.date), ['2560\u00a0BC', 'AD\u00a080', '1143', '11,000 years ago']);
});

test('the places are said with the right words', () => {
  assert.equal(pt.place(undefined, 'pyramid'), 'Antes da construção da Grande Pirâmide');
  assert.equal(pt.place('april', undefined), 'Depois do 25 de Abril');
  assert.equal(pt.place('pyramid', 'plane'), 'Entre a construção da Grande Pirâmide e o primeiro voo de avião');
  assert.equal(pt.ask('dinosaurs'), 'Onde entra o fim dos dinossauros?');
  assert.equal(en.place('pyramid', 'plane'), 'Between the building of the Great Pyramid and the first aeroplane flight');
  assert.equal(en.wrong('printing', 'plague', undefined), 'It was around 1455, after the arrival of the Black Death in Europe.');
});

test('a train starts in order, and every wagon ends up in its place, right or wrong', () => {
  for (const { id: band } of BANDS) for (let seed = 0; seed < 12; seed++) {
    const rng = seeded(seed), s = E.newGame(band);
    for (let n = 0; n < 8; n++) {
      const train = ride(s, () => rng() < .6, rng);
      assert.equal(train.wagons.length, E.FIRST + E.PLACED);
      assert.equal(new Set(train.wagons).size, train.wagons.length);
      assert.deepEqual(train.wagons, inTime(train.wagons));
      assert.ok(E.close(s));
    }
    assert.equal(s.trains, 8);
    assert.equal(s.right + s.wrong, 8 * E.PLACED);
  }
});

test('nobody is asked about two events too close to tell apart', () => {
  const least = { b1: .4, b2: .2, b3: .1, b4: .045 };
  for (const { id: band } of BANDS) {
    const rng = seeded(7), s = E.newGame(band);
    for (let n = 0; n < 60; n++) {
      const train = E.start(s, rng);
      while (!E.over(train)) {
        const id = E.call(s, rng);
        for (const w of train.wagons) {
          assert.ok(apart(id, w) >= least[band], `${band}: ${id}, ${w}`);
          if (EVENTS[id].about || EVENTS[w].about) assert.ok(apart(id, w) >= .1, `${id}, ${w}`);
        }
        E.answer(s, E.rightPlace(train));
      }
      E.close(s);
    }
  }
});

test('only a right answer goes into the timeline, once', () => {
  const s = E.newGame('b2'), rng = seeded(3), train = E.start(s, rng), first = E.call(s, rng);
  assert.equal(E.call(s, rng), first); // the same one until there is an answer
  const missed = E.answer(s, elsewhere(train));
  assert.deepEqual([missed.id, missed.right, missed.fresh, s.found.length, s.wrong], [first, false, false, 0, 1]);
  E.call(s, rng);
  assert.equal(E.answer(s, null).right, false); // out of time
  const id = E.call(s, rng), got = E.answer(s, E.rightPlace(train));
  assert.deepEqual([got.right, got.fresh, s.found, train.got, train.fresh], [true, true, [id], [id], [id]]);
  train.next = null;
  assert.equal(E.answer(s, 0), null); // nothing waiting for a place
});

test('each age begins with its lists, and more open up on the way', () => {
  assert.deepEqual(BANDS.map(({ id }) => E.level(E.newGame(id))), [1, 2, 3, 3]);
  const s = E.newGame('b1'), first = Object.keys(LEVELS[0]);
  for (const id of first.slice(0, 14)) s.found.push(id);
  assert.equal(E.level(s), 1);
  s.found.push(first[14]);
  assert.equal(E.level(s), 2);
});

test('the whole timeline can be filled at every age, even with many mistakes', () => {
  for (const { id: band } of BANDS) for (const good of [.5, 1]) {
    const rng = seeded(11), s = E.newGame(band);
    let n = 0;
    while (!E.whole(s) && n < 70) { ride(s, () => rng() < good, rng); E.close(s); n++; }
    assert.ok(E.whole(s), `${band}, ${good}: ${s.found.length} after ${n}`);
    if (good === 1) assert.ok(n <= 25, `${band}: ${n} trains`);
    ride(s, () => true, rng); // and there are still trains after that
    assert.equal(s.found.length, ALL.length);
  }
});

test('a saved train comes back, and one that makes no sense is left behind', () => {
  const s = E.newGame('b3'), rng = seeded(5);
  E.start(s, rng); E.call(s, rng);
  const again = JSON.parse(JSON.stringify(s));
  E.prepare(again);
  assert.deepEqual(again, s);
  for (const spoil of [t => { t.next = 'nothing'; }, t => { t.wagons.reverse(); }, t => { t.done = 3; }, t => { t.next = t.wagons[0]; }]) {
    const old = JSON.parse(JSON.stringify(s));
    old.found = ['moon', 'constructor'];
    spoil(old.train);
    E.prepare(old);
    assert.equal(old.train, null);
    assert.deepEqual(old.found, ['moon']);
  }
});
