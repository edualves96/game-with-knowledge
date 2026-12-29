// The person of the games with a pawn: one number for how it looks, which also comes from other people's devices.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PARTS, chosen, choose, figure, gather, myLook, pack, pawn, unpack } from '../js/figure.js';
import { LANGUAGES } from '../js/i18n.js';

const sql = readFileSync(new URL('../database/together-3.sql', import.meta.url), 'utf8');
const every = Object.entries(PARTS).flatMap(([part, list]) => list.map((_, i) => ({ ...chosen(), [part]: i })));

test('every look goes into a number and comes back the same', () => {
  for (const look of every) assert.deepEqual(unpack(pack(look)), look);
  const first = Object.fromEntries(Object.keys(PARTS).map(part => [part, 0])), last = Object.fromEntries(Object.entries(PARTS).map(([part, list]) => [part, list.length - 1]));
  assert.equal(pack(first), 0);
  assert.deepEqual(unpack(pack(last)), last);
});

test('one digit is enough for each part, and the database takes all of them', () => {
  for (const list of Object.values(PARTS)) assert.ok(list.length <= 10);
  assert.equal(`${10 ** Object.keys(PARTS).length - 1}`, sql.match(/check \(look between 0 and (\d+)\)/)[1]);
});

test('whatever is not a look becomes the clothes of the game', () => {
  for (const wrong of [null, undefined, -1, 1.5, '3', NaN, 10_000_000, 9_999_999]) assert.equal(unpack(wrong), null);
});

test('everything there is to choose has a name in both languages', () => {
  for (const { look } of Object.values(LANGUAGES)) {
    assert.deepEqual(Object.keys(look.parts), Object.keys(PARTS));
    for (const [part, list] of Object.entries(PARTS)) assert.equal((look.names[part] ?? look.names.dye).length, list.length, part);
  }
});

test('all of them can be drawn', () => {
  for (const look of every) for (const place of [{}, { post: true }, { fixed: false }]) assert.doesNotMatch(figure({ look, ...place }), /undefined|NaN|null/);
  assert.equal(new Set(every.map(look => figure({ look, fixed: false }))).size > 30, true);
});

test('with friends everybody wears what they chose, and the coat is the one of the seat', () => {
  const mine = { skin: 2, hair: 4, tint: 3, hat: 6, dye: 0, coat: 2, extra: 1 }, theirs = { ...mine, hat: 5, coat: 5 };
  const plain = pawn(1, 'street');
  choose(mine);
  assert.equal(myLook(), pack(mine));
  assert.ok(pawn(0, 'map').includes(PARTS.coat[2])); // alone, your own coat
  assert.ok(!pawn(0, 'street').includes(PARTS.coat[2])); // but not among the neighbours, where the colours say whose shop it is
  assert.equal(pawn(1, 'street'), plain); // and they stay as they are
  gather([{ seat: 0, look: pack(theirs) }, { seat: 1, look: null }, { seat: 2 }], 1);
  assert.ok(pawn(1, 'land').includes('M-8 -31.500L-9 -41')); // your crown, although the database does not have it yet
  assert.ok(pawn(0, 'land').includes('M-8 -32Q-4.500 -41')); // the other hat
  for (const who of [0, 1]) for (const place of ['street', 'land', 'map', 'boat']) for (const coat of [mine.coat, theirs.coat]) assert.ok(!pawn(who, place).includes(`fill="${PARTS.coat[coat]}"/>`) || coat === 0, `${who} ${place}`);
  gather([{ seat: 1, look: null }], 1);
  assert.ok(pawn(0, 'land').includes('M-8 -32Q-4.500 -41')); // whoever left is still dressed
  gather(null);
  assert.equal(pawn(1, 'street'), plain);
});
