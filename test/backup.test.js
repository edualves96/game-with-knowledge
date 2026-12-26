import test from 'node:test';
import assert from 'node:assert/strict';
import { codeFromTown, townFromCode } from '../js/backup.js';
import { FULL_TIME, IDS, RES, allowed, answer, ask, newGame, settle } from '../js/engine.js';

const START = 1_798_024_000_000;

// Plays a while, so codes are tested on towns that can really happen.
function played(band, minutes) {
  const s = newGame(band, START);
  let now = START;
  for (let i = 0; i < minutes; i++) {
    settle(s, now += 60_000);
    for (const id of IDS) for (const action of ['age', 'build', 'speed', 'evolve', 'train', 'raid:fortress', 'raid:pirates', 'raid:bandits', 'hunt']) {
      if (!allowed(s, id, action)) continue;
      const q = ask(s, id, action);
      if (q) answer(s, id, action, Math.random() < 0.75 ? q.right : (q.right + 1) % 4, now);
    }
  }
  while (s.raid) { const q = ask(s, 'barracks', `raid:${s.raid.enemy}`); answer(s, 'barracks', `raid:${s.raid.enemy}`, q.right, now); } // codes leave out open battles
  return s;
}
const towns = ['b1', 'b2', 'b3', 'b4'].flatMap(band => [0, 3, 25, 120, 400].map(m => played(band, m)));

test('a town comes back from its code as it was', () => {
  assert.ok(towns.some(s => s.age === 3) && towns.some(s => IDS.some(id => s.b[id].work)), 'the sample covers late and busy towns');
  assert.ok(towns.some(s => s.b.barracks.work?.kind === 'raid') && towns.some(s => s.b.barracks.work?.kind === 'hunt') && towns.some(s => s.soldiers), 'and soldiers on their way');
  for (const s of towns) {
    const back = townFromCode(codeFromTown(s));
    for (const key of ['v', 'band', 't', 'age', 'b', 'soldiers', 'raid', 'right', 'wrong', 'complete']) assert.deepEqual(back[key], s[key], key);
    for (const r of RES) assert.equal(back.res[r], Math.floor(s.res[r]));
    assert.deepEqual([...back.seen].sort(), [...new Set(s.seen)].sort());
  }
});

test('the moved town keeps working just like the one left behind', () => {
  for (const s of towns) {
    const here = structuredClone(s), there = townFromCode(codeFromTown(s)), later = s.t + 6 * FULL_TIME;
    settle(here, later); settle(there, later);
    assert.deepEqual(there.b, here.b);
    assert.equal(there.age, here.age);
    for (const r of RES) assert.ok(Math.abs(there.res[r] - here.res[r]) < 1.001, r);
  }
});

test('codes are short and use only safe characters', () => {
  for (const s of towns) assert.match(codeFromTown(s), /^[0-9A-HJKMNP-TV-Z-]{40,400}$/);
});

test('spaces, line breaks, small letters and lookalike letters are forgiven', () => {
  const code = codeFromTown(towns[7]), town = townFromCode(code);
  assert.deepEqual(townFromCode(` ${code.toLowerCase().replaceAll('-', ' \n')} `), town);
  assert.deepEqual(townFromCode(code.replaceAll('0', 'O').replaceAll('1', 'l')), town);
});

test('a wrong, missing or swapped character is noticed', () => {
  const missed = [];
  for (const s of [towns[1], towns[8]]) {
    const code = codeFromTown(s).replaceAll('-', '');
    for (let i = 0; i < code.length; i++) {
      if (townFromCode(code.slice(0, i) + (code[i] === '7' ? '8' : '7') + code.slice(i + 1))) missed.push(`changed ${i}`);
      if (townFromCode(code.slice(0, i))) missed.push(`cut at ${i}`);
      if (i && code[i] !== code[i - 1] && townFromCode(code.slice(0, i - 1) + code[i] + code[i - 1] + code.slice(i + 1))) missed.push(`swapped ${i}`);
    }
  }
  assert.ok(missed.length <= 1, missed.join()); // the check has 20 bits, so one mistake in a million is not noticed
  for (const text of ['', '   ', 'hello', 'https://edualves96.github.io/age-of-quests/', '0'.repeat(200)]) assert.equal(townFromCode(text), null, text);
});

test('a code saved in December 2026 still opens', () => {
  // If this fails, codes people already have would stop working: read the old layout as well as the new one.
  const town = townFromCode('BKQP1-8D2MA-CRBR0-00000-0HG00-00007-G0000-00000-00000-00G80-0J9Y0-00000-00000-00020-0008G-0Y');
  assert.equal(town.band, 'b2');
  assert.equal(town.t, 1_798_024_300_000);
  assert.deepEqual(town.res, { grain: 70, timber: 30, stone: 0, coin: 0 });
  assert.equal(town.b.hall.lvl, 1);
  assert.deepEqual(town.b.farm, { lvl: 0, work: { kind: 'build', endsAt: 1_798_024_600_000 } });
  assert.equal(town.right, 1);
  assert.deepEqual(town.b.barracks, { lvl: 0, work: null }, 'the barracks came later');
});

test('a code made before more questions were added still knows which ones were seen', () => {
  const town = townFromCode('EZ502-JD2MA-WS200-00000-8BR00-00009-80000-009G0-00000-02JJJ-JG080-0SMA0-00000-003R0-00RMB-G010Y-P0000-011G0-00044-N6N40-00000-00000-00000-00000-00000-00000-00000-00000-00000-00000-00000-202G0-00008-00040-800A8-80000-042WR-0CG2B-NHBVP-B9M38-9J1S1-2GJ00-00000-00000-00000-00000-822');
  assert.deepEqual([town.band, town.age, town.right, town.soldiers], ['b3', 1, 60, 5]);
  assert.equal(town.seen.length, 65);
  for (const id of ['qihqbk', '1w2nhhj', '1hs0alg', 'f4ys3t']) assert.ok(town.seen.includes(id), id);
  assert.ok(!town.seen.includes(undefined));
});
