import test from 'node:test';
import assert from 'node:assert/strict';
import * as F from '../js/football/engine.js';
import * as E from '../js/engine.js';
import { CLUBS, CUP, LOOKS, MATCH, STARS_NEEDED } from '../js/football/config.js';
import { BANK } from '../js/questions/index.js';
import { BANDS, CATEGORIES } from '../js/config.js';

const seeded = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;

// Answers whatever is next in the match, choosing the left option.
function reply(s, right) {
  F.prepare(s);
  if (s.match.options) F.choose(s, 0);
  const { question } = s.match;
  return F.answer(s, right ? question.right : (question.right + 1) % 4);
}
const at = (club, extra = {}) => Object.assign(F.newCareer('b4'), { club }, extra);
const play = (s, answers) => { F.kickOff(s); return answers.map(right => reply(s, right).event); };

test('a pass and a shot make a goal, and then the other team has the ball', () => {
  const s = at(0);
  assert.deepEqual(play(s, [true, true]), ['pass', 'goal']);
  assert.deepEqual([s.match.us, s.match.ball, s.match.step], [1, 'them', 0]);
});

test('from the fourth club on, a goal takes two passes and a shot', () => {
  for (const club of [3, 4]) assert.deepEqual(play(at(club), [true, true, true]), ['pass', 'pass', 'goal']);
});

test('a wrong pass loses the ball and a wrong shot is saved', () => {
  const s = at(0);
  assert.deepEqual(play(s, [false, true, true, false]), ['lost', 'won', 'pass', 'saved']);
  assert.deepEqual([s.match.us, s.match.them, s.match.ball], [0, 0, 'them']);
});

test('three wrong answers in a row while they have the ball let them score', () => {
  const s = at(0);
  assert.deepEqual(play(s, [false, false, false, false]), ['lost', 'closer', 'closer', 'conceded']);
  assert.deepEqual([s.match.them, s.match.ball, s.match.step], [1, 'us', 0]);
});

test('winning the ball back stops their attack', () => {
  const s = at(0);
  assert.deepEqual(play(s, [false, false, false, true, false, false]), ['lost', 'closer', 'closer', 'won', 'lost', 'closer']);
  assert.equal(s.match.them, 0);
});

test('with the ball there are two different subjects to choose from, and never the last one again', () => {
  const s = at(0), rng = seeded(5);
  F.kickOff(s);
  for (let i = 0; i < MATCH.questions - 1; i++) {
    const last = s.lastCat;
    F.prepare(s, rng);
    if (s.match.options) {
      const [a, b] = s.match.options;
      assert.notEqual(a.cat, b.cat);
      assert.ok(a.cat !== last && b.cat !== last);
      F.choose(s, 1);
      assert.deepEqual(s.match.question, b);
      assert.ok(!a.id || !s.seen.includes(a.id), 'the one left behind can still come up');
    }
    F.answer(s, s.match.question.right);
  }
});

test('closing the game does not swap the subjects or the question', () => {
  const s = at(0);
  F.kickOff(s);
  const options = structuredClone(F.prepare(s).options);
  let again = JSON.parse(JSON.stringify(s));
  assert.deepEqual(F.prepare(again).options, options);
  F.choose(again, 1);
  again = JSON.parse(JSON.stringify(again));
  F.choose(again, 0);
  assert.deepEqual(F.prepare(again).question, options[1], 'no changing sides after seeing the question');
});

test('a waiting question that no longer exists is replaced', () => {
  const s = at(0);
  F.kickOff(s);
  F.prepare(s);
  s.match.options[0] = { cat: 'geo', id: 'gone', order: [0, 1, 2, 3], right: 0 };
  assert.ok(F.prepare(s).options.every(q => q.id !== 'gone'));
});

test('a match ends after its questions, pays the salary and gives stars', () => {
  const s = at(1);
  play(s, Array(MATCH.questions).fill(true));
  assert.equal(s.match, null);
  assert.equal(F.phase(s), 'report');
  const { us, them, pay, stars, result } = s.report;
  assert.deepEqual([us, them, result, stars], [4, 0, 'win', 3]); // pass, goal, ball won back, and so on
  assert.deepEqual(pay, { salary: 50, goals: 40, win: 25 });
  assert.equal(s.coins, 115);
  F.closeReport(s);
  assert.equal(F.phase(s), 'club');
});

test('even a lost match gives a star and the salary', () => {
  const s = at(0);
  play(s, Array(MATCH.questions).fill(false));
  assert.equal(s.report.result, 'loss');
  assert.deepEqual([s.stars, s.coins], [1, CLUBS[0].salary]);
});

test('enough stars bring an invitation to a better club', () => {
  const s = at(0, { stars: STARS_NEEDED - 1 });
  assert.equal(F.sign(s), false);
  play(s, Array(MATCH.questions).fill(true));
  assert.equal(s.stars, STARS_NEEDED, 'never more than needed');
  F.closeReport(s);
  assert.equal(F.phase(s), 'invited');
  F.kickOff(s);
  assert.equal(s.match, null, 'the invitation comes first');
  assert.equal(F.sign(s), true);
  assert.deepEqual([s.club, s.stars, F.phase(s)], [1, 0, 'club']);
});

test('a cup match cannot end in a draw', () => {
  const s = at(4);
  // Ball lost and won back, over and over: nobody scores.
  play(s, Array.from({ length: MATCH.questions }, (_, i) => i % 2 === 1));
  assert.ok(s.match && F.goldenGoal(s), 'still playing');
  let last;
  while (s.match) last = reply(s, true);
  assert.equal(last.event, 'goal');
  assert.equal(s.report.cup, 'through');
});

test('losing a cup match means playing it again with more help, and a win ends the help', () => {
  const s = at(4), normal = F.steps(s);
  for (let lost = 1; lost <= 5; lost++) {
    play(s, Array(MATCH.questions).fill(false));
    assert.equal(s.report.cup, 'again');
    F.closeReport(s);
    assert.deepEqual(F.steps(s), { ours: CUP.helpedSteps, theirs: MATCH.theirSteps + Math.min(lost, CUP.maxHelp) });
    assert.equal(F.nextRival(s), 0, 'the same team');
  }
  play(s, Array(MATCH.questions).fill(true));
  F.closeReport(s);
  assert.deepEqual(F.steps(s), normal);
  assert.equal(F.nextRival(s), 1);
});

test('three cup wins lift the cup, and there is another one to play', () => {
  const s = at(4);
  for (const cup of ['through', 'through', 'champion']) {
    play(s, Array(MATCH.questions).fill(true));
    assert.equal(s.report.cup, cup);
    F.closeReport(s);
  }
  assert.deepEqual([s.cups, s.cup.won, F.phase(s)], [1, 0, 'club']);
});

test('coins buy looks once, and never more than you have', () => {
  const s = at(0, { coins: 130 });
  assert.equal(F.wear(s, 'hair', 'curly'), true);
  assert.equal(s.coins, 130, 'the first ones are free');
  assert.equal(F.wear(s, 'hair', 'rainbow'), false);
  assert.equal(s.look.hair, 'curly');
  assert.equal(F.wear(s, 'hair', 'spikes'), true);
  assert.equal(s.coins, 130 - LOOKS.hair.spikes);
  F.wear(s, 'hair', 'short');
  F.wear(s, 'hair', 'spikes');
  assert.equal(s.coins, 130 - LOOKS.hair.spikes, 'already yours');
  const { ours, theirs } = F.steps(s);
  assert.deepEqual({ ours, theirs }, F.steps(at(0)), 'looks do not change the rules');
});

// A whole career. pick chooses between the two subjects.
function career(band, accuracy, seed, met = [], pick = (options, rng) => rng() < 0.5 ? 0 : 1, only = CATEGORIES) {
  const rng = seeded(seed), s = F.newCareer(band), seen = new Set(met);
  let repeats = 0, asked = 0, atMain = 0;
  const main = +Object.entries(BANDS.find(b => b.id === band).levels).sort((a, b) => b[1] - a[1])[0][0];
  const levelOf = new Map(BANK.map(q => [q.id, q.level]));
  while (!s.cups && asked < 20_000) {
    const now = F.phase(s);
    if (now === 'report') F.closeReport(s);
    else if (now === 'invited') F.sign(s);
    else if (now === 'club') F.kickOff(s);
    else {
      F.prepare(s, rng, { met, only });
      if (s.match.options) F.choose(s, pick(s.match.options, rng));
      const { question } = s.match;
      if (question.id) {
        if (seen.has(question.id)) repeats++;
        seen.add(question.id);
        if (levelOf.get(question.id) === main) atMain++;
      }
      asked++;
      F.answer(s, rng() < accuracy ? question.right : (question.right + 1) % 4);
    }
  }
  return { cups: s.cups, asked, repeats, matches: s.played, goals: +(s.goals / s.played).toFixed(1), coins: s.coins, atMainLevel: +(atMain / (seen.size - met.length)).toFixed(2), seen: [...s.seen] };
}
const brief = ({ seen, ...rest }) => JSON.stringify(rest);

for (const accuracy of [0.9, 0.7, 0.5, 0.3]) {
  test(`a player who is right ${accuracy * 100}% of the time can lift the cup`, t => {
    for (const seed of [11, 222, 3333, 44444]) {
      const run = career('b4', accuracy, seed);
      t.diagnostic(brief(run));
      assert.equal(run.cups, 1);
      assert.ok(run.asked < (accuracy < 0.5 ? 1100 : 500), `${run.asked} questions`);
    }
  });
}

const favourite = cat => options => Math.max(0, options.findIndex(q => q.cat === cat));

test('every age group can lift the cup at 70% without meeting a written question twice', t => {
  for (const { id } of BANDS) for (const seed of [11, 222, 3333]) {
    const run = career(id, 0.7, seed), picky = career(id, 0.7, seed, [], favourite('sport'));
    t.diagnostic(`${id}: ${brief(run)}`);
    assert.deepEqual([run.cups, run.repeats, picky.cups, picky.repeats], [1, 0, 1, 0]);
  }
});

// The town at 70%, by its own suggestions, like in engine.test.js.
function town(band, seed, met = []) {
  const rng = seeded(seed), s = E.newGame(band, 0), seen = new Set(met);
  let now = 0, repeats = 0;
  while (!s.complete) {
    E.settle(s, now += 15_000);
    const goal = E.nextGoal(s), q = goal.type === 'save' ? null : E.ask(s, goal.id, goal.type, rng, { met });
    if (!q) continue;
    if (q.id) { if (seen.has(q.id)) repeats++; seen.add(q.id); }
    E.answer(s, goal.id, goal.type, rng() < 0.7 ? q.right : (q.right + 1) % 4, now);
  }
  return { seen: s.seen, repeats };
}

test('playing both games to the end brings no repeated questions, in either order, even with half of the answers wrong in the career', t => {
  for (const { id } of BANDS) for (const [seed, accuracy] of [[11, 0.7], [222, 0.7], [11, 0.5], [222, 0.5]]) {
    const first = town(id, seed), then = career(id, accuracy, seed, first.seen);
    const cup = career(id, accuracy, seed), after = town(id, seed, cup.seen);
    t.diagnostic(`${id} at ${accuracy * 100}%: ${first.seen.length} in the town, then ${then.seen.length} in the career, ${then.repeats} repeats; the other way round, ${after.repeats}`);
    assert.deepEqual([then.repeats, after.repeats], [0, 0]);
  }
});
