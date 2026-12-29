// Isle of Answers with friends: the rules every device follows (js/island/together.js), and what every game played with friends has in common.

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as I from '../js/island/engine.js';
import * as G from '../js/island/together.js';
import * as street from '../js/street/together.js';
import enShared from '../js/together/words/en.js';
import ptShared from '../js/together/words/pt.js';
import en from '../js/island/words/en.js';
import pt from '../js/island/words/pt.js';
import streetEn from '../js/street/words/en.js';
import streetPt from '../js/street/words/pt.js';
import expressEn from '../js/express/words/en.js';
import expressPt from '../js/express/words/pt.js';
import footprintEn from '../js/footprint/words/en.js';
import footprintPt from '../js/footprint/words/pt.js';
import footballEn from '../js/football/words/en.js';
import footballPt from '../js/football/words/pt.js';
import postcardsEn from '../js/postcards/words/en.js';
import postcardsPt from '../js/postcards/words/pt.js';
import whalesEn from '../js/whales/words/en.js';
import whalesPt from '../js/whales/words/pt.js';
import { LANGUAGES } from '../js/i18n.js';

const { DO } = G, read = path => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const seeded = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const luckOf = rng => Math.floor(rng() * 2 ** 31);

// A whole game. Everybody plays at the same time: now one of them does something, now another. away: how often someone disappears.
function play(seats, seed, { good = .75, away = 0, follow = true } = {}) {
  const rng = seeded(seed), luck = luckOf(rng), g = G.begin(seats, luck), moves = [], seen = [];
  const send = (seat, what) => { const move = { seat, what, luck: luckOf(rng) }; moves.push(move); seen.push(...G.follow(g, move)); };
  while (!g.over) {
    assert.ok(moves.length < 900, 'more moves than the database keeps');
    const here = seats.filter(s => !g.away.includes(s)), seat = here[Math.floor(rng() * here.length)];
    if (here.length > 1 && rng() < away) { send(seat, DO.playFor + here.find(s => s !== seat)); continue; }
    if (g.away.length && rng() < .3) { send(g.away[0], DO.back); continue; }
    if (g.asked[seat]) { send(seat, rng() < good ? DO.right : DO.wrong); continue; }
    const there = [...I.reached(g)], at = follow ? G.suggest(g, seat) : there[Math.floor(rng() * there.length)];
    if (I.canBuild(g, at)) send(seat, DO.build + at);
    else if (I.canOpen(g, at)) send(seat, DO.open + at);
    else if (g.left) send(seat, DO.go + at);
    else { const other = here.find(s => g.asked[s]); send(other, DO.wrong); }
  }
  return { g, luck, moves, seen };
}
const TABLES = [[0, 1], [0, 3], [1, 2], [0, 1, 2], [0, 2, 3], [0, 1, 2, 3]];

test('two, three or four people fill one island, and every question is counted once', () => {
  for (const seats of TABLES) for (let seed = 1; seed <= 40; seed++) {
    const { g, seen } = play(seats, seed, { away: seed % 2 ? .03 : 0, follow: seed % 3 > 0 }), all = list => Object.values(list).reduce((a, b) => a + b);
    assert.ok(g.over && (g.full || g.left === 0));
    const asked = seats.filter(s => g.asked[s]).length;
    assert.equal(all(g.right) + all(g.wrong) + asked + g.left, G.QUESTIONS[seats.length], 'questions');
    assert.equal(all(g.built), I.houses(g), 'every house has someone who built it');
    assert.equal(seen.filter(e => e.kind === 'house').length, I.houses(g));
    assert.equal(seen.filter(e => e.kind === 'over').length, 1);
    assert.ok(Object.values(g.goods).every(n => n >= 0));
    for (const l of g.lands) if (l.house) assert.ok(l.flag && seats.includes(l.planter) && seats.includes(l.builder));
  }
});

test('the same moves give the same island on every device, even if they arrive in pieces', () => {
  for (let seed = 1; seed <= 60; seed++) {
    const seats = TABLES[seed % TABLES.length], { g, luck, moves } = play(seats, seed, { away: .05 }), other = G.begin(seats, luck);
    for (const move of moves) G.follow(other, JSON.parse(JSON.stringify(move)));
    assert.deepEqual(other, g);
  }
});

test('a move that is not possible changes nothing', () => {
  const g = G.begin([0, 2], 4321), far = g.lands.findIndex((_, at) => !I.reached(g).has(at) && I.wayTo(g, at) < 0), near = g.lands.findIndex((_, at) => !I.reached(g).has(at) && I.wayTo(g, at) >= 0);
  const still = (seat, what) => { const before = structuredClone(g); assert.deepEqual(G.follow(g, { seat, what, luck: 7 }), []); assert.deepEqual(g, before, `${seat} ${what}`); };
  assert.ok(far > 0 && near > 0);
  for (const what of [0, DO.right, DO.wrong, DO.go + far, DO.open + far, DO.go + 19, DO.open + 19, DO.build + 19, DO.build, DO.build + near, DO.back, DO.playFor, DO.playFor + 1, 99]) still(0, what);
  still(1, DO.go); // nobody is in that seat
  G.follow(g, { seat: 0, what: DO.go, luck: 7 });
  still(0, DO.go); // one question at a time
  Object.assign(g.goods, { wood: 1, stone: 1 });
  G.follow(g, { seat: 0, what: DO.open + near, luck: 7 });
  still(2, DO.open + near); // somebody was faster, and nothing is paid twice
  assert.deepEqual([g.goods.wood, g.goods.stone], [0, 0]);
});

test('what anyone gets is for all, and a wrong answer costs nothing', () => {
  const g = G.begin([0, 1], 11), at = [...I.reached(g)].find(i => i !== I.HARBOUR && i !== g.star), { kind } = g.lands[at], before = { ...g.goods };
  G.follow(g, { seat: 1, what: DO.go + at, luck: 7 });
  G.follow(g, { seat: 1, what: DO.wrong, luck: 7 });
  assert.deepEqual(g.goods, before);
  assert.ok(!g.lands[at].flag);
  G.follow(g, { seat: 0, what: DO.go + at, luck: 7 });
  const [told] = G.follow(g, { seat: 0, what: DO.right, luck: 7 });
  assert.deepEqual([told.kind, told.good, told.planted, g.lands[at].planter], ['right', kind, true, 0]);
  assert.equal(g.goods[kind], before[kind] + told.n);
  assert.equal(g.left, G.QUESTIONS[2] - 2);
});

test('the boat brings whatever is most needed', () => {
  const g = G.begin([0, 1], 3);
  for (const good of I.GOODS) {
    g.goods = Object.fromEntries(I.GOODS.map(other => [other, other === good ? 0 : 99]));
    assert.equal(G.needed(g), good);
  }
});

test('whoever leaves gives the question back, and is back with whatever they do', () => {
  const g = G.begin([0, 1, 2], 99), kinds = (seat, what) => G.follow(g, { seat, what, luck: 5 }).map(e => e.kind);
  kinds(1, DO.go);
  assert.equal(g.left, G.QUESTIONS[3] - 1);
  assert.deepEqual(kinds(0, DO.playFor + 1), ['away']);
  assert.deepEqual([g.left, g.asked[1], g.away], [G.QUESTIONS[3], null, [1]]);
  assert.deepEqual(kinds(2, DO.playFor + 1), [], 'only once');
  assert.deepEqual(kinds(1, DO.right), ['back'], 'the answer came too late');
  assert.deepEqual([g.away, g.right[1]], [[], 0]);
});

test('the last question ends the game, and whatever can still be built is built', () => {
  const g = G.begin([0, 1], 8), at = [...I.reached(g)].find(i => i !== I.HARBOUR && i !== g.star);
  Object.assign(g.lands[at], { flag: true, planter: 1 });
  Object.assign(g.goods, { ...I.HOUSE });
  g.left = 1;
  G.follow(g, { seat: 0, what: DO.go, luck: 5 });
  assert.ok(!g.over, 'somebody is still answering');
  assert.deepEqual(G.follow(g, { seat: 0, what: DO.wrong, luck: 5 }).map(e => e.kind), ['wrong', 'house', 'over']);
  assert.deepEqual([g.over, g.lands[at].house, g.built[1]], [true, true, 1]);
});

test('friends who know most of the answers usually fill the island, and it is not a sure thing', () => {
  for (const seats of [[0, 1], [0, 1, 2], [0, 1, 2, 3]]) {
    const filled = good => Array.from({ length: 80 }, (_, i) => play(seats, i + 1, { good }).g.full).filter(Boolean).length / 80;
    assert.ok(filled(.85) > .85, `${seats.length} people, 85%: ${filled(.85)}`);
    assert.ok(filled(.45) < .5, `${seats.length} people, 45%: ${filled(.45)}`);
  }
});

test('there is a number for every land in the moves the database accepts', () => {
  const lands = Math.max(...[2, 3, 4].map(n => G.begin([0, 1, 2, 3].slice(0, n), 1).lands.length));
  assert.ok(DO.go + lands <= DO.open && DO.open + lands <= DO.build && DO.build + lands <= DO.right && DO.wrong < DO.away);
  for (const name of ['away', 'back', 'playFor']) assert.equal(DO[name], street.DO[name], `${name} is the same in every game`);
});

test('the texts say who did what, in both languages', () => {
  const p = pt.friends, e = en.friends, plain = s => s.replace(/\s/g, ' ');
  assert.equal(p.questions(1), 'Falta 1 pergunta');
  assert.equal(p.questions(12), 'Faltam 12 perguntas');
  assert.equal(e.questions(0), 'No more questions');
  assert.equal(plain(p.got(2, 'wheat')), 'Certo! Juntaste 2 de trigo ao monte de todos.');
  assert.equal(plain(e.got(2, 'wheat')), 'Right! You added 2 wheat to the shared pile.');
  assert.equal(p.last(['A']), 'Já não há mais perguntas. A ainda está a responder.');
  assert.equal(p.last(['A', 'B']), 'Já não há mais perguntas. A e B ainda estão a responder.');
  assert.equal(e.last([]), 'There are no more questions.');
  assert.equal(p.did(1, 1), '1 casa, 1 certa');
  assert.equal(e.did(3, 7), '3 houses, 7 right');
  assert.equal(p.fullBody(9, 1), 'As 9 terras têm todas uma casa, e ainda sobrou 1 pergunta.');
  assert.equal(e.fullBody(9, 0), 'All 9 lands have a house.');
});

test('every game with friends has all the texts of the waiting room, with its own name', () => {
  const shape = o => Object.entries(o).map(([k, v]) => typeof v === 'object' && v ? `${k}{${shape(v)}}` : `${k}:${typeof v}`).sort().join();
  assert.equal(shape(enShared('X')), shape(ptShared('X')));
  for (const [a, b] of [[en, pt], [streetEn, streetPt], [expressEn, expressPt], [footprintEn, footprintPt], [whalesEn, whalesPt], [postcardsEn, postcardsPt], [{ friends: footballEn }, { friends: footballPt }]]) assert.equal(shape(a.friends), shape(b.friends));
  for (const [code, shared, games] of [['en', enShared, { street: streetEn, island: en, express: expressEn, footprint: footprintEn, whales: whalesEn, postcards: postcardsEn, football: { friends: footballEn } }], ['pt', ptShared, { street: streetPt, island: pt, express: expressPt, footprint: footprintPt, whales: whalesPt, postcards: postcardsPt, football: { friends: footballPt } }]]) {
    for (const [game, { friends }] of Object.entries(games)) {
      const { title } = LANGUAGES[code][game];
      for (const key of [...Object.keys(shared('X')), 'how', 'needed']) assert.ok(friends[key], `${game} ${code}: ${key}`);
      assert.ok(friends.message('482 915').includes(title) && friends.message('482 915').includes('482 915'), `${game} ${code}: ${friends.message('482 915')}`);
      assert.ok(friends.problems.none.includes(title));
      for (const key of ['friends', 'friendsHow', 'friendsLeave', 'friendsHome']) assert.ok(LANGUAGES[code][game][key], `${game} ${code}: ${key}`);
    }
  }
});

test('the database has room for every game that can be played with friends', () => {
  const allowed = read('database/together-2.sql').match(/check \(game in \(([^)]+)\)\)/)[1];
  for (const game of ['street', 'island', 'express', 'footprint', 'whales', 'postcards', 'football']) {
    assert.ok(allowed.includes(`'${game}'`), game);
    assert.ok(read(`js/${game}/friends.js`).includes(`game: '${game}'`));
  }
  for (const [, game] of read('database/together.sql').match(/check \(game in \(([^)]+)\)\)/)[1].matchAll(/'(\w+)'/g)) assert.ok(allowed.includes(`'${game}'`), `${game} was allowed before`);
});
