// Playing together: the rules every device follows (js/street/together.js), and the room that connects them (js/together/room.js).

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { KINDS, answerTo, steps } from '../js/street/sums.js';
import * as G from '../js/street/together.js';
import { SILENT } from '../js/together/room.js';
import en from '../js/street/words/en.js';
import pt from '../js/street/words/pt.js';
import { BANDS } from '../js/config.js';

const { DO } = G;
const seeded = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const luckOf = rng => Math.floor(rng() * 2 ** 31);

// A whole game, with the moves the players would send. how: what happens now and then besides playing.
function play(seats, seed, { good = 0.75, away = 0, bonus = 0.4 } = {}) {
  const rng = seeded(seed), luck = luckOf(rng), g = G.begin(seats, luck), moves = [], seen = [];
  const send = (seat, what) => { const move = { seat, what, luck: luckOf(rng) }; moves.push(move); const news = G.follow(g, move); seen.push(...news); return news; };
  while (!g.over) {
    assert.ok(moves.length < 1000, 'the game never ends');
    const turn = G.playing(g), other = seats.find(s => s !== turn && !g.away.includes(s));
    if (other !== undefined && rng() < away) { send(other, DO.playFor + turn); if (rng() < .5) send(turn, DO.back); continue; }
    if (g.away.includes(turn)) { send(other === undefined ? turn : other, other === undefined ? DO.back : DO.playFor + turn); continue; }
    if (rng() < bonus) for (const seat of seats) if (seat !== turn) send(seat, DO.bonus);
    send(turn, DO.roll);
    send(turn, g.spot.what === 'buy' && rng() < .15 ? DO.pass : rng() < good ? DO.right : DO.wrong);
  }
  return { g, luck, moves, seen };
}

test('two, three or four people play eight throws each, and nobody ever owes coins', () => {
  for (const seats of [[0, 1], [0, 3], [1, 2], [0, 1, 2], [0, 2, 3], [0, 1, 2, 3]]) {
    for (let seed = 1; seed <= 40; seed++) {
      const { g, seen } = play(seats, seed);
      const rolls = seat => seen.filter(e => e.kind === 'roll' && e.who === seat).length;
      for (const seat of g.order) {
        assert.equal(rolls(seat), G.ROUNDS);
        assert.ok(seen.every(e => e.game.coins[seat] >= 0));
      }
      assert.equal(g.order.length, Math.max(3, seats.length), 'Ana joins in when there are only two');
      assert.equal(g.ana !== null, seats.length === 2);
      assert.ok(!seats.includes(g.ana));
      assert.equal(g.shops.length, g.prices.length);
      assert.equal(new Set(g.shops).size, g.shops.length);
      assert.ok(g.right <= g.sums && g.sums <= seats.length * G.ROUNDS);
    }
  }
});

test('the same moves give the same game on every device, even if they arrive in pieces', () => {
  for (let seed = 1; seed <= 60; seed++) {
    const seats = [[0, 1], [0, 1, 2], [0, 1, 2, 3]][seed % 3], { g, luck, moves } = play(seats, seed, { away: .1 });
    const other = G.begin(seats, luck);
    for (const move of moves) G.follow(other, JSON.parse(JSON.stringify(move)));
    assert.deepEqual(other, g);
  }
});

test('a move out of turn, repeated or unknown changes nothing', () => {
  const g = G.begin([0, 1, 2], 12345), turn = G.playing(g), other = g.order[1];
  const still = (seat, what) => { const before = structuredClone(g); assert.deepEqual(G.follow(g, { seat, what, luck: 7 }), []); assert.deepEqual(g, before, `${seat} ${what}`); };
  for (const what of [DO.roll, DO.pass, DO.right, DO.wrong]) still(other, what);
  for (const what of [DO.pass, DO.right, DO.wrong, 0, 6, 50, DO.back, DO.playFor + other]) still(turn, what);
  still(turn, DO.playFor + turn); // nobody has the game play for themselves
  G.follow(g, { seat: turn, what: DO.roll, luck: 7 });
  still(turn, DO.roll);
  G.follow(g, { seat: other, what: DO.bonus, luck: 7 });
  still(other, DO.bonus);
  assert.equal(g.coins[other], 21);
});

test('the game plays for whoever left, until they are back', () => {
  const g = G.begin([0, 1, 2, 3], 99), [first, second] = g.order;
  G.follow(g, { seat: first, what: DO.roll, luck: 3 });
  const seen = G.follow(g, { seat: second, what: DO.playFor + first, luck: 4 });
  assert.deepEqual(seen.map(e => e.kind), ['done']);
  assert.equal(seen[0].how, 'auto');
  assert.deepEqual(g.away, [first]);
  assert.equal(G.playing(g), second);
  assert.equal(g.sums, 0, 'only the sums people did are counted');
  assert.deepEqual(G.follow(g, { seat: first, what: DO.back, luck: 5 }).map(e => e.kind), ['back']);
  assert.deepEqual(g.away, []);
});

test('a wrong answer in someone else’s shop pays its owner a fee, and only there', () => {
  const at = (owner, coins, what) => { // the first player stops at a shop of 12 coins
    const g = G.begin([0, 1, 2], 77), [me, friend] = g.order;
    g.prices.fill(12);
    g.owners.fill(owner === 'friend' ? friend : owner === 'me' ? me : null);
    g.coins[me] = coins;
    G.follow(g, { seat: me, what: DO.roll, luck: 9 });
    const fee = G.feeOf(g), [told] = G.follow(g, what === 'auto' ? { seat: friend, what: DO.playFor + me, luck: 1 } : { seat: me, what, luck: 9 });
    return { fee, told, mine: g.coins[me] - coins, theirs: g.coins[friend] - 20 };
  };
  const wrong = at('friend', 20, DO.wrong);
  assert.deepEqual([wrong.fee, wrong.told.fee, wrong.told.visit, wrong.mine, wrong.theirs], [3, 3, 0, -3, 3]);
  const right = at('friend', 20, DO.right);
  assert.deepEqual([right.told.fee, right.told.visit, right.mine, right.theirs], [0, G.VISIT, 5, G.VISIT]);
  const poor = at('friend', 1, DO.wrong);
  assert.deepEqual([poor.fee, poor.mine, poor.theirs], [1, -1, 1], 'never more than they have');
  assert.equal(at('friend', 20, 'auto').told.fee, 0, 'whoever is away pays nothing');
  for (const owner of ['me', null]) { const { fee, told, mine } = at(owner, 20, DO.wrong); assert.deepEqual([fee, told.fee, mine], [0, 0, 0]); }
});

test('whoever has the most shops wins, then the coins decide, and then it is a draw', () => {
  const g = G.begin([0, 1, 2], 5);
  g.owners.fill(null);
  [g.owners[0], g.owners[1], g.owners[2]] = [0, 1, 1];
  assert.deepEqual(G.ranking(g).filter(p => p.first).map(p => p.seat), [1]);
  g.owners[3] = 0;
  g.coins = { 0: 9, 1: 4, 2: 90 };
  assert.deepEqual(G.ranking(g).map(p => p.seat), [0, 1, 2]);
  assert.deepEqual(G.ranking(g).filter(p => p.first).map(p => p.seat), [0]);
  g.coins[1] = 9;
  assert.equal(G.ranking(g).filter(p => p.first).length, 2);
});

test('the small sums have four different answers, one of them right', () => {
  const rng = seeded(11), format = { n: pt.number, e: pt.euro, x: pt.number, by: pt.divide };
  for (const { id } of BANDS) for (let i = 0; i < 400; i++) {
    const q = G.quickSum(id, rng);
    assert.equal(q.opts[q.right], answerTo(q));
    assert.equal(new Set(q.opts).size, 4);
    assert.ok(q.opts.every(o => Number.isInteger(o) && o >= 0));
    const [line] = steps(q, format);
    assert.equal(line.split(' = ').length, 2, `${q.kind} ${line}`); // the left side is the question
    assert.ok(KINDS[q.kind]);
  }
});

test('the texts say who did what, in both languages', () => {
  const p = pt.friends, e = en.friends, plain = s => s.replace(/\s/g, ' ');
  assert.equal(p.turn('PinguimVeloz'), 'É a vez de PinguimVeloz');
  assert.equal(p.turn(null), 'É a vez da Ana');
  assert.equal(p.bought(null, 'bakery'), 'A Ana ficou com a padaria!');
  assert.equal(plain(p.arrived(3, 'bakery', 'PinguimVeloz')), 'Saiu 3! Chegaste à padaria de PinguimVeloz');
  assert.equal(plain(p.visit('cafe', 2)), 'A visita ao teu café deu-te 2 moedas.');
  assert.equal(plain(p.help(5, 2, 4, 'PinguimVeloz')), 'Há fila na caixa. Se acertares na conta, ganhas 5 moedas e PinguimVeloz ganha 2. Se errares, pagas 4 moedas a PinguimVeloz.');
  assert.match(plain(p.help(5, 2, 1, null)), /e a Ana ganha 2\. Se errares, pagas 1 moeda à Ana\.$/);
  assert.match(p.help(5, 2, 0, null), /não perdes nada\.$/);
  assert.equal(plain(p.ifEarns(5, 3, null)), 'Se acertar, ganha 5 moedas. Se errar, paga-te 3 moedas.');
  assert.equal(plain(p.paid(3, p.payee(null))), 'Pagou 3 moedas à Ana.');
  assert.equal(plain(e.ifEarns(5, 3, null)), 'If it is right, they earn 5 coins. If not, they pay you 3 coins.');
  assert.equal(plain(e.ifEarns(5, 0, 'Ana')), 'If it is right, they earn 5 coins.');
  assert.equal(p.wants(['A']), 'A quer jogar outra vez.');
  assert.equal(p.wants(['A', 'B']), 'A e B querem jogar outra vez.');
  assert.equal(p.invite(1), 'Convida mais um amigo');
  assert.equal(e.turn('SpeedyPenguin'), 'It is SpeedyPenguin’s turn');
  assert.equal(e.wants(['A', 'B']), 'A and B want to play again.');
  for (const W of [p, e]) assert.match(W.message('482 915'), /482 915/);
});

test('the database and the devices agree on when someone is no longer there', () => {
  assert.match(readFileSync(new URL('../database/together.sql', import.meta.url), 'utf8'), new RegExp(`interval '${SILENT} seconds'`));
});

/* The room, with a pretend browser and a pretend database */

const wait = ms => new Promise(done => setTimeout(done, ms));
const LINE = 'f0f0f0f0-0000-4000-8000-000000000000';

async function pretend(run) {
  const { Room } = await import('../js/together/room.js');
  const kept = {}, sockets = [], asked = [], db = { down: false, moves: [], luck: null, seats: [{ seat: 0, name: 'A', quiet: 0 }, { seat: 1, name: 'B', quiet: 0 }], answer: null };
  const old = {};
  const put = (name, value) => { old[name] = Object.getOwnPropertyDescriptor(globalThis, name); Object.defineProperty(globalThis, name, { value, configurable: true, writable: true }); };
  put('localStorage', { getItem: k => kept[k] ?? null, setItem: (k, v) => { kept[k] = String(v); }, removeItem: k => { delete kept[k]; } });
  put('document', Object.assign(new EventTarget(), { hidden: false }));
  const page = new EventTarget();
  put('addEventListener', page.addEventListener.bind(page));
  put('removeEventListener', page.removeEventListener.bind(page));
  put('WebSocket', class {
    constructor() { this.readyState = 1; this.sent = []; sockets.push(this); queueMicrotask(() => this.onopen?.()); }
    send(text) {
      const word = JSON.parse(text);
      this.sent.push(word);
      if (word.event === 'phx_join') queueMicrotask(() => this.onmessage?.({ data: JSON.stringify({ topic: word.topic, event: 'phx_reply', payload: { status: 'ok' } }) }));
    }
    close() { this.readyState = 3; this.onclose?.(); }
  });
  put('fetch', async (url, { body }) => {
    const name = String(url).split('/').pop(), details = JSON.parse(body);
    asked.push([name, details]);
    if (db.down) throw new TypeError('no connection');
    if (name === 'make_move') db.moves.push([db.moves.length + 1, 0, details.what, 1]);
    if (name === 'start_room') db.luck = 77;
    const value = db.answer ? db.answer(name, details) : { code: 482915, line: LINE, game: 'street', rules: 1, places: 4, round: 1, luck: db.luck, seat: 0, in: true, seats: db.seats, moves: db.moves.slice(details.since ?? 0) };
    return new Response(JSON.stringify(value), { status: 200, headers: { 'content-type': 'application/json' } });
  });
  const heard = [], room = new Room({ game: 'street', rules: 1, places: 4, place: 'room', on: { news: v => heard.push(v), gone: () => heard.push('gone'), trouble: yes => heard.push(yes ? 'trouble' : 'fine') } });
  try { await run({ room, db, asked, kept, heard, sockets, page }); } finally {
    room.end();
    for (const [name, was] of Object.entries(old)) if (was) Object.defineProperty(globalThis, name, was); else delete globalThis[name];
  }
}

test('whoever comes in tells the others, and nothing but "look again" goes through the line', () => pretend(async ({ room, sockets, asked }) => {
  assert.equal(await room.join(482915), null);
  await wait(20);
  const said = sockets[0].sent.filter(w => w.event === 'broadcast');
  assert.deepEqual(said.map(w => w.payload), [{ type: 'broadcast', event: 'news', payload: {} }]);
  assert.ok(sockets[0].sent.every(w => w.topic === `realtime:room:${LINE}` || w.topic === 'phoenix'));
  await room.start();
  await room.move(1);
  assert.equal(room.moves.length, 1);
  const move = asked.find(([name]) => name === 'make_move')[1];
  assert.deepEqual(Object.keys(move).sort(), ['player', 'round', 'since', 'step', 'what']);
  assert.ok(!JSON.stringify(asked).includes('band'), 'the age never leaves the device');
}));

test('a move is sent again until it gets through, and only while it still makes sense', () => pretend(async ({ room, db, heard, asked }) => {
  await room.join(482915);
  await room.start();
  db.down = true;
  const sent = room.move(1);
  await wait(50);
  assert.ok(heard.includes('trouble'));
  db.down = false;
  assert.equal(await sent, true);
  assert.equal(heard.at(-2), 'fine');
  assert.deepEqual(room.moves.map(m => m.what), [1]);
  assert.equal(asked.filter(([name]) => name === 'make_move').at(-1)[1].step, 0);
  assert.equal(await room.move(3, { still: () => false }), false);
  assert.equal(db.moves.length, 1);
}));

test('the same device finds its seat again, and what it was doing', () => pretend(async ({ room, asked, kept }) => {
  await room.join(482915);
  room.keep({ question: { kind: 'sold' } });
  const { key } = JSON.parse(kept.room);
  await room.join(482915);
  assert.equal(asked.filter(([name]) => name === 'join_room').at(-1)[1].player, key);
  assert.deepEqual(room.notes, { question: { kind: 'sold' } });
  await room.join(111111);
  assert.notEqual(asked.filter(([name]) => name === 'join_room').at(-1)[1].player, key, 'another room, another key');
  assert.deepEqual(room.notes, {});
}));

test('what goes wrong when coming in is told', () => pretend(async ({ room, db, kept }) => {
  for (const problem of ['none', 'started', 'full', 'busy', 'rules']) {
    db.answer = () => ({ problem });
    assert.equal(await room.join(123456), problem);
    for (const W of [en, pt]) assert.ok(W.friends.problems[problem]);
  }
  db.answer = null;
  db.down = true;
  assert.equal(await room.open(), 'offline');
  assert.equal(kept.room, undefined);
}));

test('an invitation leads to the trip the room is for, when a game has more than one', () => pretend(async ({ room, db, asked }) => {
  const Room = room.constructor, host = new Room({ game: 'postcards', rules: [2, 1, 2], places: 4, place: 'other', on: { news() {}, gone() {}, trouble() {} } }), joins = () => asked.filter(([name]) => name === 'join_room').map(([, { rules }]) => rules);
  db.answer = (name, { rules }) => rules === 2 ? { code: 482915, line: LINE, game: 'postcards', rules: 2, places: 4, round: 1, luck: null, seat: 0, in: true, first: 0, seats: [], moves: [] } : { problem: 'rules', rules: 2 };
  assert.equal(await host.open(), null, 'a new room is for the first one');
  host.end();
  assert.equal(await room.join(482915), 'rules', 'a device that only knows the first trip cannot go on this one');
  assert.deepEqual([room.rules, joins()], [1, [1]]);
  const guest = new Room({ game: 'postcards', rules: [1, 2], places: 4, place: 'other', on: { news() {}, gone() {}, trouble() {} } });
  assert.equal(await guest.join(482915), null);
  assert.deepEqual([guest.rules, joins()], [2, [1, 1, 2]]);
  guest.end();
  // Whoever already has a seat gets the room at once, whatever they asked for.
  const seated = db.answer(null, { rules: 2 }), back = new Room({ game: 'postcards', rules: [1, 1, 2], places: 4, place: 'other', on: { news() {}, gone() {}, trouble() {} } });
  db.answer = () => seated;
  assert.equal(await back.resume(), null, 'the page was closed and is open again');
  assert.equal(back.rules, 2);
  back.end();
  assert.equal(await room.join(482915), 'rules');
  db.answer = () => ({ problem: 'rules', rules: 1 });
  const other = new Room({ game: 'postcards', rules: [1, 2], places: 4, place: 'other', on: { news() {}, gone() {}, trouble() {} } });
  assert.equal(await other.join(482915), 'rules', 'and it does not go on asking for ever');
  other.end();
}));

test('closing the page keeps the seat, and leaving does too, but does not open the game by itself again', () => pretend(async ({ room, page, asked, kept }) => {
  const { TABLE } = await import('../js/street/save.js'), { waits } = await import('../js/together/save.js'), tableWaits = () => waits(TABLE);
  await room.join(482915);
  page.dispatchEvent(new Event('pagehide'));
  assert.deepEqual(asked.at(-1).at(1).closing, true);
  kept[TABLE] = kept.room;
  assert.equal(tableWaits(), true);
  await room.join(482915);
  room.leave();
  assert.deepEqual(asked.at(-1).at(1).closing, false);
  kept[TABLE] = kept.room;
  assert.equal(tableWaits(), false);
}));
