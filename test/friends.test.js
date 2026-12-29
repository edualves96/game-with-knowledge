// The other games played with friends: History Express, Times Table Ahoy, Mystery Footprint, Postcard Trail and Tactical Knowledge
// (together.js in the folder of each one).

import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { choose, newGame, rightPlace } from '../js/express/engine.js';
import { inTime, yearOf } from '../js/express/events.js';
import * as X from '../js/express/together.js';
import * as B from '../js/football/together.js';
import * as F from '../js/footprint/together.js';
import { STEPS, standing, toTurn } from '../js/footprint/engine.js';
import { DAYS, distances, makeQuestion, near, newGame as passport, ways } from '../js/postcards/engine.js';
import * as C from '../js/postcards/together.js';
import * as street from '../js/street/together.js';
import * as E from '../js/whales/engine.js';
import * as H from '../js/whales/together.js';

// Postcard Trail has a game for each part of the world.
const trips = map => ({ ...C, map, RULES: C.RULES[map], OPEN: C.OPEN[map], begin: (seats, luck) => C.begin(seats, luck, map) }), WORLD = Object.keys(C.RULES).map(trips), [P, A] = WORLD;

const seeded = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const luckOf = rng => Math.floor(rng() * 2 ** 28);
const pick = (rng, list) => list[Math.floor(rng() * list.length)];
const copy = x => JSON.parse(JSON.stringify(x));
const TABLES = [[0, 1], [0, 3], [1, 2], [0, 1, 2], [0, 2, 3], [0, 1, 2, 3]];

// Everybody sends moves until the game is over. next(g, seat, rng): the move of someone who is there, or nothing if they have to wait.
function play(G, seats, seed, next, away = 0) {
  const rng = seeded(seed), luck = luckOf(rng), g = G.begin(seats, luck), moves = [], seen = [];
  const send = (seat, what) => { const move = { seat, what, luck: luckOf(rng) }; moves.push(move); seen.push(...G.follow(g, move)); };
  while (!g.over) {
    assert.ok(moves.length < 900, 'more moves than the database keeps');
    const here = seats.filter(s => !g.away.includes(s)), seat = pick(rng, here), other = seats.find(s => s !== seat);
    if (g.away.length && rng() < .3) { send(g.away[0], G.DO.back); continue; }
    const stuck = G === X && g.away.includes(X.playing(g));
    if (stuck || (here.length > 1 && rng() < away)) { send(seat, G.DO.playFor + (G === X ? X.playing(g) === seat ? other : X.playing(g) : here.find(s => s !== seat))); continue; }
    const what = next(g, seat, rng);
    if (what) send(seat, what);
  }
  return { g, luck, moves, seen };
}
const nextWagon = good => (g, seat, rng) => {
  if (X.playing(g) !== seat) return g.turn && X.mayGuess(g, seat, g.turn - 1) && rng() < .5 ? X.DO.guess + (g.turn - 1) % 2 : 0;
  if (g.next) return rng() < good ? X.DO.right : X.DO.wrong;
  return X.DO.call + X.CALLS.indexOf(pick(rng, X.CALLS.filter(id => X.fits(g, id))));
};
const nextSquare = good => (g, seat, rng) => {
  if (!H.hidden(g, seat)) return 1 + Math.floor(rng() * 72);
  if (!H.ready(g) || H.finished(g, seat)) return 0;
  const at = pick(rng, Array.from({ length: 36 }, (_, i) => i).filter(i => E.open(H.searched(g, seat), i)));
  return (rng() < good ? H.DO.right : H.DO.wrong) + at;
};
const nextClue = good => (g, seat, rng) => g.answers[seat] === null ? (rng() < good ? F.DO.right : F.DO.wrong) + g.clue : 0;
const nextCountry = good => (g, seat, rng) => C.finished(g, seat) ? 0 : rng() < good ? C.DO.arrive + C.OPEN[g.map].indexOf(pick(rng, near(C.at(g, seat)).filter(id => C.OPEN[g.map].includes(id)))) : C.DO.stay;
const nextKick = good => (g, seat, rng) => g.answers[seat] ? 0 : B.say(g.moment, rng() < .5 ? 0 : 1, rng() < good);
const PAIRS = TABLES.slice(0, 3), GAMES = [[X, TABLES, nextWagon], [H, PAIRS, nextSquare], [F, PAIRS, nextClue], [P, TABLES, nextCountry], [A, TABLES, nextCountry], [B, PAIRS, nextKick]];

test('the same moves give the same game on every device, whoever leaves and comes back', () => {
  for (const [G, tables, next] of GAMES) for (let seed = 1; seed <= 60; seed++) {
    const seats = tables[seed % tables.length], { g, luck, moves, seen } = play(G, seats, seed, next(.7), seed % 2 ? .06 : 0), other = G.begin(seats, luck);
    for (const move of moves) G.follow(other, copy(move));
    assert.deepEqual(other, g);
    assert.deepEqual(copy(g), g, 'only plain things, that can be copied');
    if (G !== X) assert.equal(seen.filter(e => e.kind === 'over').length, 1);
  }
});

test('the moves fit in the numbers of the database, and the common ones are the same in every game', () => {
  assert.ok(X.CALLS.length <= X.DO.right - X.DO.call, 'there is a number for every event');
  assert.ok(X.DO.guess + 1 < X.DO.away && H.DO.wrong + 35 < H.DO.away && F.DO.wrong + F.CLUES - 1 < F.DO.away);
  for (const { OPEN } of WORLD) assert.ok(C.DO.arrive + OPEN.length <= C.DO.stay);
  assert.ok(C.DO.stay < C.DO.away && B.say(B.ROUND - 1, 1, true) < B.DO.away);
  for (const [G] of GAMES) for (const name of ['away', 'back', 'playFor']) assert.equal(G.DO[name], street.DO[name]);
});

// If this fails, the same luck no longer gives the same game: raise RULES of that game, so that an old version and a new one do not play
// together, and put the new value here.
test('devices with the same rules see the same game', () => {
  // With somebody who leaves right at the beginning, because the game then chooses for them.
  // A whole one, when everything is decided by what the players do.
  const start = (G, luck) => { if (G.map || G === B) return play(G, [0, 1], luck, (G.map ? nextCountry : nextKick)(.7)).g; const g = G.begin([0, 1], luck), who = G === X ? X.playing(g) : 1; G.follow(g, { seat: 1 - who, what: G.DO.playFor + who, luck }); return g; };
  const print = G => createHash('sha256').update(JSON.stringify(Array.from({ length: 50 }, (_, i) => start(G, i * 7919 + 1)), (key, value) => key === 'map' ? undefined : value) + (G.CALLS ?? G.OPEN ?? '')).digest('hex').slice(0, 12);
  assert.deepEqual([X, H, F, P, A, B].map(G => [G.RULES, print(G)]), [[1, '8e32813e34a8'], [1, '9b932a7c179f'], [1, 'cabf6f3dbc03'], [1, '1b16d56b3028'], [2, '0dbe629e62e9'], [1, '940aaec08846']]);
});

/* History Express */

test('three trains leave, always in the order of time, and everybody has the same number of turns', () => {
  for (let seed = 1; seed <= 60; seed++) {
    const seats = TABLES[seed % TABLES.length], { g, seen } = play(X, seats, seed, nextWagon(.7), seed % 3 ? 0 : .06), done = seen.filter(e => e.kind === 'done');
    assert.equal(done.length, X.TRAINS * X.EACH);
    for (const seat of seats) assert.equal(done.filter(e => e.who === seat).length, done.length / seats.length);
    const left = seen.filter(e => e.kind === 'left');
    assert.equal(left.length, X.TRAINS);
    for (const { game } of left) assert.equal(game.wagons.length, 2 + X.EACH);
    for (const { game } of seen) {
      assert.deepEqual(game.wagons, inTime(game.wagons));
      assert.equal(new Set(game.wagons.map(yearOf)).size, game.wagons.length, 'never two of the same year');
    }
    assert.equal(new Set(g.used).size, g.used.length, 'no event comes twice');
    for (const { id, to, game } of done) assert.equal(game.wagons[to], id);
    for (const seat of seats) assert.equal(g.tickets[seat], g.right[seat] * X.PLACED + g.guesses[seat] * X.GUESSED);
  }
});

test('only whoever is playing places the wagon, and the others may guess once', () => {
  const g = X.begin([0, 1, 2], 5), [a, b, c] = g.order, kinds = (seat, what) => X.follow(g, { seat, what, luck: 9 }).map(e => e.kind);
  const call = X.DO.call + X.CALLS.findIndex(id => X.fits(g, id)), taken = X.DO.call + X.CALLS.indexOf(g.wagons[0]);
  assert.deepEqual(kinds(b, call), [], 'out of turn');
  assert.deepEqual(kinds(a, taken), [], 'already on the train');
  assert.deepEqual(kinds(a, X.DO.right), [], 'there is no wagon yet');
  assert.deepEqual(kinds(b, X.DO.guess), [], 'nothing to guess yet');
  assert.deepEqual(kinds(a, call), ['call']);
  assert.deepEqual(kinds(a, call + 1), [], 'one at a time');
  assert.equal(rightPlace(g), g.wagons.filter(w => yearOf(w) < yearOf(g.next)).length);
  assert.deepEqual(kinds(a, X.DO.wrong), ['done']);
  assert.deepEqual([g.tickets[a], g.by], [0, {}]);
  assert.deepEqual(kinds(a, X.DO.guess), [], 'it was their own wagon');
  assert.deepEqual(kinds(b, X.DO.guess + 1), [], 'about another turn');
  assert.deepEqual([kinds(b, X.DO.guess), kinds(b, X.DO.guess), kinds(c, X.DO.guess)], [['guess'], [], ['guess']]);
  assert.deepEqual([g.tickets[a], g.tickets[b], g.tickets[c]], [0, 1, 1]);
});

test('there is always a wagon for the age of whoever is playing, and it is never one that was already there', () => {
  for (let seed = 1; seed <= 200; seed++) {
    const rng = seeded(seed), people = ['b1', 'b2', 'b3', 'b4'].map(newGame), seats = TABLES[seed % TABLES.length], g = X.begin(seats, luckOf(rng));
    while (!g.over) {
      const seat = X.playing(g), used = [...g.used], id = choose(people[(seat + seed) % 4], g.wagons, rng, g.used);
      assert.ok(X.fits(g, id) && !used.includes(id), `${id} after ${used}`);
      for (const what of [X.DO.call + X.CALLS.indexOf(id), rng() < .7 ? X.DO.right : X.DO.wrong]) X.follow(g, { seat, what, luck: luckOf(rng) });
    }
  }
});

test('a guess about the last wagon still counts, and the game gives no tickets to whoever is not there', () => {
  const { g } = play(X, [0, 1], 3, (g, seat, rng) => X.playing(g) === seat ? nextWagon(1)(g, seat, rng) : 0), last = g.order[(g.turn - 1) % 2], other = g.order.find(s => s !== last), before = g.tickets[other];
  assert.ok(g.over);
  assert.equal(X.follow(g, { seat: other, what: X.DO.guess + (g.turn - 1) % 2, luck: 1 }).length, 1);
  assert.equal(g.tickets[other], before + X.GUESSED);
  const h = X.begin([0, 1], 8), [a, b] = h.order;
  assert.deepEqual(X.follow(h, { seat: b, what: X.DO.playFor + a, luck: 4 }).map(e => e.kind), ['call', 'done']);
  assert.deepEqual([h.tickets[a], h.away, X.playing(h)], [0, [a], b]);
});

test('whoever has the most tickets wins, and the same number is a draw', () => {
  const g = X.begin([0, 1, 2], 5);
  g.tickets = { 0: 4, 1: 7, 2: 7 };
  assert.deepEqual(X.ranking(g).map(p => [p.tickets, p.first]), [[7, true], [7, true], [4, false]]);
});

/* Times Table Ahoy */

test('whales are hidden inside the sea and never touch, and nobody looks before both are ready', () => {
  const g = H.begin([0, 1]), go = (seat, what) => H.follow(g, { seat, what, luck: 3 }).map(e => e.kind);
  assert.deepEqual(go(0, H.DO.hide + 4), [], 'three squares do not fit there');
  assert.deepEqual(go(0, H.DO.down + 24), [], 'nor downwards from there');
  go(0, H.DO.hide); // 0, 1 and 2
  go(0, H.DO.hide + 6);
  assert.equal(g.seas[0].whales.length, 1, 'the second would touch the first');
  go(0, H.DO.down + 15); go(0, H.DO.hide + 30);
  assert.deepEqual(go(0, H.DO.hide + 35), ['hidden']);
  assert.deepEqual(g.seas[0].whales, [{ at: 0, down: false, size: 3 }, { at: 15, down: true, size: 2 }, { at: 30, down: false, size: 2 }, { at: 35, down: false, size: 1 }]);
  assert.deepEqual(go(0, H.DO.right + 7), [], 'the other is still hiding');
  assert.deepEqual(go(0, H.DO.playFor + 1), ['away', 'hidden'], 'the game hides them for whoever left');
  assert.ok(H.ready(g));
  for (let seed = 1; seed <= 50; seed++) for (const sea of Object.values(play(H, [0, 1], seed, nextSquare(.8)).g.seas)) {
    const all = sea.whales.flatMap(E.squares);
    assert.deepEqual([all.length, new Set(all).size, sea.whales.map(w => w.size).join()], [8, 8, E.WHALES.join()]);
    sea.whales.forEach((w, i) => assert.ok(H.room(sea.whales.filter((_, j) => j !== i), w)));
  }
});

test('each one has the same number of sums, and stops when all the whales are found', () => {
  for (let seed = 1; seed <= 60; seed++) {
    const { g, seen } = play(H, [1, 3], seed, nextSquare(.75), seed % 2 ? .02 : 0);
    for (const seat of g.seats) {
      const sea = H.searched(g, seat);
      assert.ok(sea.asked <= H.SUMS && sea.right === sea.seen.length);
      assert.equal(sea.asked, seen.filter(e => e.kind === 'look' && e.who === seat).length);
      assert.ok(H.finished(g, seat) || g.away.includes(seat));
    }
  }
});

test('the most whales win, then the fewest sums, and leaving in the middle is no way to win', () => {
  const g = H.begin([0, 1]), sea = (found, asked) => ({ whales: [{ at: 0, down: false, size: 1 }, { at: 2, down: false, size: 1 }, { at: 4, down: false, size: 1 }, { at: 12, down: false, size: 1 }], seen: [0, 2, 4, 12].slice(0, found), fog: null, asked, right: found });
  const order = (zero, one) => { g.seas = { 1: sea(...zero), 0: sea(...one) }; return H.ranking(g).map(p => [p.seat, p.first]); };
  assert.deepEqual(order([4, 20], [3, 24]), [[0, true], [1, false]]);
  assert.deepEqual(order([4, 20], [4, 18]), [[1, true], [0, false]]);
  assert.deepEqual(order([4, 20], [4, 20]), [[0, true], [1, true]]);
  assert.deepEqual(order([3, 24], [3, 5]), [[0, true], [1, true]], 'five sums and gone is not better');
});

/* Mystery Footprint */

test('both follow the same four footprints, each one with four clues that lead to one animal', () => {
  for (let luck = 1; luck <= 400; luck++) {
    const { trails } = F.begin([0, 1], luck * 7919);
    assert.equal(new Set(trails.map(t => t.animal)).size, F.TRAILS, 'never the same animal twice');
    for (const t of trails) assert.ok(t.table.includes(t.animal) && t.clues.length === 4);
  }
  for (let seed = 1; seed <= 60; seed++) {
    const { g, seen } = play(F, [0, 2], seed, nextClue(.6), seed % 2 ? .06 : 0);
    assert.equal(g.caught.length, F.TRAILS);
    for (const t of g.trails) assert.deepEqual(standing(t), [t.animal]);
    assert.equal(seen.filter(e => e.kind === 'clue').length, F.CLUES);
  }
});

test('what the screens say about a clue is what the rules turn over', () => {
  for (let luck = 1; luck <= 60; luck++) {
    const g = F.begin([0, 1], luck * 104729);
    while (!g.over) {
      const trail = F.trailOf(g), step = g.clue % STEPS;
      assert.deepEqual([...F.goneAt(trail, step)].sort(), [...toTurn(trail)].sort());
      for (const seat of [0, 1]) F.follow(g, { seat, what: F.DO.right + g.clue });
    }
  }
});

test('one right answer is enough, and two clues missed by both let the animal run away', () => {
  const g = F.begin([0, 1], 21), go = (seat, what) => F.follow(g, { seat, what, luck: 0 }).map(e => e.kind), both = (a, b) => { const { clue } = g; go(0, (a ? F.DO.right : F.DO.wrong) + clue); return go(1, (b ? F.DO.right : F.DO.wrong) + clue); };
  assert.deepEqual(go(0, F.DO.right), ['answer'], 'waits for the other');
  assert.deepEqual(go(0, F.DO.right), [], 'only once');
  assert.deepEqual(go(1, F.DO.right + 1), [], 'about another clue');
  assert.deepEqual(go(1, F.DO.wrong), ['answer', 'clue']);
  both(false, false); both(true, false);
  assert.deepEqual(both(false, false), ['answer', 'clue', 'trail']);
  assert.deepEqual([g.caught, g.clue, g.right[0], g.wrong[1]], [[false], 4, 2, 4]);
  both(false, false); both(true, true); both(true, true); both(false, true);
  assert.deepEqual(g.caught, [false, true]);
});

test('nobody waits for whoever left, and a late answer does not count', () => {
  const g = F.begin([0, 1], 21), go = (seat, what) => F.follow(g, { seat, what, luck: 0 }).map(e => e.kind);
  go(0, F.DO.right);
  assert.deepEqual(go(0, F.DO.playFor + 1), ['away', 'clue']);
  assert.deepEqual(go(0, F.DO.right + 1), ['answer', 'clue']);
  assert.deepEqual(go(1, F.DO.right), ['back'], 'the answer to the first clue came too late');
  assert.deepEqual([g.clue, g.right[1], g.away], [2, 0, []]);
});

/* Postcard Trail */

test('everybody sets off with the same postcards, and nobody can run out of them', () => {
  for (const { begin, OPEN } of WORLD) for (let luck = 1; luck <= 400; luck++) {
    const g = begin([0, 1, 3], luck * 7919), all = [g.start, ...g.bag];
    assert.ok(all.every(id => OPEN.includes(id)) && new Set(all).size === all.length, 'never the same country twice');
    all.slice(1).forEach((id, i) => { const steps = distances(all[i], OPEN)[id]; assert.ok(steps >= 2 && steps <= (i ? 3 : 2), `${all[i]} to ${id}: ${steps}`); });
    assert.ok(g.bag.length * 2 > DAYS, 'not even with every answer right');
  }
});

test('each one has the same number of days, and only goes to a country that is next to theirs', () => {
  for (let seed = 1; seed <= 60; seed++) {
    const seats = TABLES[seed % TABLES.length], { g, seen } = play(WORLD[seed % 2], seats, seed, nextCountry(.7), seed % 2 ? .04 : 0);
    for (const seat of seats) {
      const path = g.path[seat];
      assert.ok(g.days[seat] === DAYS || g.away.includes(seat));
      assert.equal(g.days[seat], seen.filter(e => e.who === seat && ['go', 'card', 'stay'].includes(e.kind)).length);
      assert.equal(g.cards[seat], seen.filter(e => e.who === seat && e.kind === 'card').length);
      path.slice(1).forEach((id, i) => assert.ok(near(path[i]).includes(id)));
    }
  }
  const g = P.begin([0, 1], 5), far = P.OPEN.find(id => id !== g.start && !near(g.start).includes(id)), kinds = (seat, what) => P.follow(g, { seat, what, luck: 1 }).map(e => e.kind);
  assert.deepEqual([kinds(0, P.DO.arrive + P.OPEN.indexOf(far)), kinds(0, P.DO.stay - 1), kinds(2, P.DO.stay), g.days[0]], [[], [], [], 0]);
  assert.deepEqual(kinds(0, P.DO.stay), ['stay']);
  assert.deepEqual([g.days, P.at(g, 0), g.over], [{ 0: 1, 1: 0 }, g.start, false]);
});

test('there is always a way to the mailbox and a question about it, for every age', () => {
  for (const { map, begin, OPEN } of WORLD) for (let seed = 1; seed <= 120; seed++) {
    const rng = seeded(seed), g = begin([0, 1], luckOf(rng)), solo = passport(['b1', 'b2', 'b3', 'b4'][seed % 4], map);
    while (!P.finished(g, 0)) {
      const s = { ...solo, at: P.at(g, 0), to: P.to(g, 0) }, options = ways(s, OPEN, rng), steps = distances(s.to, OPEN), id = options.reduce((a, b) => steps[b] < steps[a] ? b : a);
      assert.ok(options.every(o => near(s.at).includes(o) && OPEN.includes(o)) && steps[id] === steps[s.at] - 1, `${s.at} to ${s.to}: ${options}`);
      const { opts, right, of } = makeQuestion(s, id, 'name', rng);
      assert.ok(of === id && opts.length === 4 && opts[right]);
      P.follow(g, { seat: 0, what: P.DO.arrive + OPEN.indexOf(id), luck: 1 });
    }
    assert.ok(g.cards[0] >= 4, 'every answer right delivers at least four postcards in twelve days');
  }
});

test('nobody waits for whoever left on the trip, and the most postcards win, then the most right answers', () => {
  const g = P.begin([0, 1, 2], 9), go = (seat, what) => P.follow(g, { seat, what, luck: 1 }).map(e => e.kind);
  for (let i = 0; i < DAYS; i++) { go(0, P.DO.stay); go(1, P.DO.stay); }
  assert.ok(!g.over);
  assert.deepEqual(go(0, P.DO.playFor + 2), ['away', 'over']);
  assert.deepEqual(P.ranking(g).map(p => p.first), [true, true, true]);
  g.cards = { 0: 2, 1: 3, 2: 3 };
  g.path[2] = [g.start, g.start];
  assert.deepEqual(P.ranking(g).map(p => [p.seat, p.first]), [[2, true], [1, false], [0, false]]);
});

/* Tactical Knowledge */

test('a right answer takes the ball forward, unless the other closed that side and got it right too', () => {
  const luck = 3, start = () => B.begin([0, 1], luck), go = (g, seat, side, right) => B.follow(g, { seat, what: B.say(g.moment, side, right), luck: 1 });
  const both = (g, [side, right], [closed, other]) => { const who = g.ball; go(g, B.rival(g, who), closed, other); return go(g, who, side, right).find(e => e.kind === 'moment'); };
  for (const [mine, theirs, how] of [[[0, true], [1, true], 'pass'], [[0, true], [0, false], 'pass'], [[1, true], [1, true], 'stopped'], [[1, false], [0, false], 'missed'], [[1, false], [1, true], 'missed']]) {
    const g = start(), who = g.ball;
    assert.equal(both(g, mine, theirs).how, how);
    assert.deepEqual([g.ball, g.step], how === 'pass' ? [who, 1] : [B.rival(g, who), 0]);
  }
  const g = start(), who = g.ball, other = B.rival(g, who);
  assert.deepEqual(go(g, who, 0, true).map(e => e.kind), ['answer'], 'waits for the other');
  assert.deepEqual(go(g, who, 1, true), [], 'only once');
  assert.deepEqual(B.follow(g, { seat: other, what: B.say(1, 0, true), luck: 1 }), [], 'about another question');
  go(g, other, 1, true);
  assert.equal(both(g, [1, true], [0, true]).how, 'goal');
  assert.deepEqual([g.goals[who], g.goals[other], g.ball, g.step], [1, 0, other, 0]);
});

test('each one starts a half, and a draw goes to penalties that always end', () => {
  let shootouts = 0;
  for (let seed = 1; seed <= 200; seed++) {
    const { g, seen } = play(B, [0, 2], seed, nextKick(.6), seed % 4 ? 0 : .05), moments = seen.filter(e => e.kind === 'moment'), normal = moments.slice(0, B.MOMENTS), kicks = moments.slice(B.MOMENTS);
    assert.deepEqual([normal[0].who, normal[B.HALF].who, normal[B.HALF].step, normal.length], [g.first, B.rival(g, g.first), 0, B.MOMENTS]);
    assert.equal(g.goals[0] + g.goals[2], normal.filter(e => e.how === 'goal').length);
    assert.equal(!!kicks.length, g.goals[0] === g.goals[2]);
    if (!kicks.length) continue;
    shootouts++;
    kicks.forEach((e, i) => assert.ok(e.shot && e.penalties && e.who === (i % 2 ? B.rival(g, g.first) : g.first)));
    assert.ok(g.kicks[0] === g.kicks[2] && g.kicks[0] <= B.KICKS && (g.scored[0] !== g.scored[2] || g.kicks[0] === B.KICKS));
  }
  assert.ok(shootouts > 20);
});

test('whoever knows more usually wins, and starting with the ball does not help', () => {
  let better = 0, first = 0, wins = 0;
  for (let seed = 1; seed <= 1500; seed++) {
    const { g } = play(B, [0, 1], seed, (g, seat, rng) => nextKick(seat ? .6 : .85)(g, seat, rng)), [top, last] = B.ranking(g);
    if (last.first) continue;
    wins++; better += top.seat === 0; first += top.seat === g.first;
  }
  assert.ok(better / wins > .75 && better / wins < .95, `${better / wins}`);
  assert.ok(Math.abs(first / wins - .5) < .05, `${first / wins}`);
});

test('the match goes on without whoever left, who never scores meanwhile', () => {
  const g = B.begin([0, 1], 3), go = (seat, what) => B.follow(g, { seat, what, luck: 1 });
  assert.deepEqual(go(0, B.DO.playFor + 1).map(e => e.kind), ['away'], 'and nothing moves before somebody answers');
  while (!g.over) go(0, B.say(g.moment, 0, true));
  assert.ok(g.goals[0] >= 3 && g.goals[1] === 0, `${g.goals[0]}`);
  const h = B.begin([0, 1], 3);
  B.follow(h, { seat: 0, what: B.say(0, 0, true), luck: 1 });
  assert.deepEqual(B.follow(h, { seat: 0, what: B.DO.playFor + 1, luck: 1 }).map(e => e.kind), ['away', 'moment']);
  assert.deepEqual(B.follow(h, { seat: 1, what: B.say(0, 0, true), luck: 1 }).map(e => e.kind), ['back'], 'the answer came too late');
  assert.deepEqual([h.moment, h.away, h.answers], [1, [], { 0: null, 1: null }]);
});
