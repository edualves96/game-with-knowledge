// Mystery Footprint: what is true about each animal (js/footprint/animals.js), the rules (js/footprint/engine.js) and its words.

import test from 'node:test';
import assert from 'node:assert/strict';
import * as F from '../js/footprint/engine.js';
import { ANIMALS, CLUES, GROUPS, LEVELS, OWN_UNSURE, kindOf } from '../js/footprint/animals.js';
import { ART, animal } from '../js/footprint/art.js';
import { BANDS } from '../js/config.js';
import en from '../js/footprint/words/en.js';
import pt from '../js/footprint/words/pt.js';

const seeded = seed => () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const wrong = trail => F.standing(trail).slice(0, 1).filter(id => !F.toTurn(trail).includes(id)); // one that should stay, or none at all

// Follows one footprint to the end, getting right the clues that "good" says.
function chase(s, good, rng) {
  const trail = F.follow(s, rng);
  let result;
  while (!F.over(trail)) result = F.answer(s, good(trail.step) ? F.toTurn(trail) : wrong(trail));
  return result;
}

test('every animal is in one group, one list, one kind, and has a drawing', () => {
  assert.equal(new Set(ANIMALS).size, ANIMALS.length);
  assert.deepEqual([...LEVELS.flat()].sort(), [...ANIMALS].sort());
  assert.deepEqual(Object.keys(ART).sort(), [...ANIMALS].sort());
  for (const id of ANIMALS) {
    assert.ok(kindOf(id), id);
    assert.doesNotMatch(animal(id), /undefined|NaN/, id);
  }
});

test('a clue is never true and unsure for the same animal, and only names animals of the game', () => {
  for (const [id, { yes, unsure }] of Object.entries(CLUES)) {
    assert.equal(new Set([...yes, ...unsure]).size, yes.length + unsure.length, id);
    for (const a of [...yes, ...unsure]) assert.ok(ANIMALS.includes(a), `${id}: ${a}`);
  }
  for (const [id, list] of Object.entries(OWN_UNSURE)) for (const a of [id, ...list]) assert.ok(ANIMALS.includes(a), `${id}: ${a}`);
});

test('the clues agree with each other', () => {
  const is = (clue, a) => F.fits({ id: clue, yes: true }, a), implies = (x, y) => { for (const a of ANIMALS) if (is(x, a)) assert.equal(is(y, a), true, `${a} is ${x} but not ${y}`); };
  const never = (x, y) => { for (const a of ANIMALS) assert.ok(!(is(x, a) && is(y, a)), `${a} is both ${x} and ${y}`); };
  for (const [x, y] of [['mammal', 'milk'], ['milk', 'mammal'], ['mammal', 'warm'], ['feathers', 'warm'], ['feathers', 'eggs'], ['mammal', 'bones'], ['feathers', 'bones'], ['reptile', 'bones'], ['fish', 'bones'], ['amphibian', 'bones'],
    ['fish', 'gills'], ['insect', 'six'], ['six', 'insect'], ['arachnid', 'eight'], ['marsupial', 'mammal'], ['marsupial', 'australia'], ['felid', 'four'], ['felid', 'mammal'], ['canid', 'mammal'], ['hoof', 'four'], ['four', 'legs'], ['four', 'bones'], ['six', 'legs'], ['eight', 'legs'], ['insect', 'morph']]) implies(x, y);
  for (const [x, y] of [['plants', 'hunts'], ['australia', 'europe'], ['australia', 'farm'], ['insect', 'bones'], ['mollusc', 'bones'], ['arachnid', 'bones'], ['fish', 'legs'], ['mammal', 'gills'], ['six', 'eight'], ['four', 'six'], ['canid', 'felid'], ['reptile', 'amphibian'], ['mammal', 'reptile'], ['mammal', 'fish']]) never(x, y);
  for (const a of ANIMALS) assert.equal(is('mammal', a), kindOf(a) === 'mammal', a);
});

test('every footprint can be solved: the clues are sure, each one turns some animals, and one is left', () => {
  for (const { id: band } of BANDS) {
    const rng = seeded(7), s = F.newGame(band);
    for (let i = 0; i < 400; i++) {
      const trail = F.follow(s, rng);
      assert.equal(new Set(trail.table).size, F.CARDS);
      assert.equal(trail.clues.length, F.STEPS);
      while (!F.over(trail)) {
        const clue = F.clueOf(trail), up = F.standing(trail), gone = F.toTurn(trail);
        for (const a of up) assert.notEqual(F.fits(clue, a), null, `${band}: ${JSON.stringify(clue)} is not sure for ${a}`);
        assert.equal(F.fits(clue, trail.animal), true);
        assert.ok(gone.length >= 1 && gone.length < up.length);
        F.answer(s, gone);
      }
      assert.deepEqual(F.standing(trail), [trail.animal]);
      if (F.whole(s) && i % 60 === 59) s.found = []; // and once more from the beginning
      F.close(s);
    }
  }
});

test('one wrong clue is forgiven, and with two the animal runs away but comes back', () => {
  const rng = seeded(3), s = F.newGame('b2');
  let r = chase(s, step => step !== 1, rng);
  assert.ok(r.caught && r.fresh);
  assert.deepEqual(s.found, [s.trail.animal]);
  assert.deepEqual([s.right, s.wrong, s.chased], [3, 1, 1]);
  assert.ok(F.close(s));
  r = chase(s, step => step > 1, rng);
  const ran = s.trail.animal;
  assert.ok(!r.caught && !r.fresh);
  assert.equal(s.found.length, 1);
  F.close(s);
  for (let i = 0; i < 400 && !s.found.includes(ran); i++) { chase(s, () => true, rng); F.close(s); }
  assert.ok(s.found.includes(ran), 'it turned up again');
});

test('an answer is only right with all of them and no other, and running out of time is wrong', () => {
  const start = () => { const s = F.newGame('b1'); do { F.close(s); s.trail = null; F.follow(s, rng); } while (F.toTurn(s.trail).length < 2); return s; }, rng = seeded(11);
  for (const [choose, right] of [[gone => gone, true], [gone => [...gone].reverse(), true], [gone => gone.slice(1), false], [(gone, stay) => [...gone, stay], false], [(gone, stay) => [...gone.slice(1), stay], false], [() => [], false], [() => null, false]]) {
    const s = start(), gone = F.toTurn(s.trail), stay = F.standing(s.trail).find(id => !gone.includes(id)), r = F.answer(s, choose(gone, stay));
    assert.equal(r.right, right);
    assert.deepEqual(s.trail.turned, gone, 'the ones that do not fit are always turned');
    assert.equal(r.kept.includes(stay), !!choose(gone, stay)?.includes(stay));
    assert.equal(s.trail.missed, right ? 0 : 1);
  }
});

test('a footprint being followed is not swapped for another, and is not closed half way', () => {
  const s = F.newGame('b3'), trail = F.follow(s, seeded(1));
  assert.equal(F.follow(s, seeded(2)), trail);
  assert.equal(F.close(s), false);
  while (!F.over(trail)) F.answer(s, F.toTurn(trail));
  assert.equal(F.answer(s, []), null);
  assert.equal(F.close(s), true);
  assert.equal(F.close(s), false);
});

test('even someone who often gets it wrong fills the notebook, and new animals keep coming', () => {
  for (const { id: band } of BANDS) for (const good of [.55, .95]) {
    const rng = seeded(5), s = F.newGame(band), open = F.openTo(s).length;
    let n = 0;
    for (; !F.whole(s); n++) { assert.ok(n < 400, `${band}: still ${ANIMALS.length - s.found.length} to find`); chase(s, () => rng() < good, rng); F.close(s); }
    if (band === 'b1') assert.ok(open < ANIMALS.length);
    if (good > .9) assert.ok(n < ANIMALS.length * 1.3, `${n} footprints`);
    assert.ok(chase(s, () => true, rng).caught, 'and it goes on');
    assert.equal(s.found.length, ANIMALS.length);
  }
});

test('a saved footprint that no longer makes sense is left behind, and a good one stays', () => {
  const fresh = () => { const s = F.newGame('b2'); F.follow(s, seeded(9)); s.found = ['cow']; return JSON.parse(JSON.stringify(s)); };
  let s = fresh(); F.prepare(s);
  assert.ok(s.trail);
  F.answer(s, null); F.prepare(s);
  assert.equal(s.trail.step, 1);
  for (const spoil of [t => { t.table[0] = 'dragon'; }, t => { t.clues[0] = { id: 'magic', yes: true }; }, t => { t.clues[0].yes = !t.clues[0].yes; }, t => { t.clues.at(-1).own = t.table.find(id => id !== t.animal); }, t => { t.step = 1; }]) {
    s = fresh(); spoil(s.trail); F.prepare(s);
    assert.equal(s.trail, null);
    assert.deepEqual(s.found, ['cow']);
  }
});

test('both languages say everything', () => {
  const same = (a, b, path) => { assert.deepEqual(Object.keys(a).sort(), Object.keys(b).sort(), path); for (const k in a) { assert.equal(typeof a[k], typeof b[k], `${path}.${k}`); if (typeof a[k] === 'object') same(a[k], b[k], `${path}.${k}`); } };
  same(pt, en, 'words');
  for (const W of [pt, en]) {
    const names = ANIMALS.map(W.name), clues = [...Object.keys(CLUES).flatMap(id => [{ id, yes: true }, { id, yes: false }]), ...ANIMALS.map(own => ({ own }))].map(W.clue);
    assert.equal(new Set(names).size, ANIMALS.length);
    assert.equal(new Set(clues).size, clues.length);
    for (const text of clues) assert.match(text, /^\S.*[^.\s]$/);
    for (const id of ANIMALS) {
      assert.match(W.fact(id), /\.$/);
      assert.ok(W.kinds[kindOf(id)]);
      assert.ok(names[ANIMALS.indexOf(id)].length <= 17, W.name(id));
      // The last clue must not give the name away.
      assert.ok(!W.clue({ own: id }).toLowerCase().split(/[^\p{L}]+/u).includes(W.name(id).toLowerCase()), id);
      for (const said of [W.found(id), W.ran(id), W.turned(id), W.own(id), W.gone([id, 'cow'])]) assert.doesNotMatch(said, /undefined|null/);
    }
    for (const group of Object.keys(GROUPS)) assert.ok(W.groups[group]);
  }
});
