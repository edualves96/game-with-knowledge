// Playing with a robot (js/together/home.js and js/*/robot.js): it follows the rules, never gets stuck and is good company for whoever plays.
import test from 'node:test';
import assert from 'node:assert/strict';

const { SURE } = await import('../js/together/home.js');
const GAMES = ['whales', 'postcards', 'football', 'footprint', 'island', 'express'];
const load = async game => ({ ...await import(`../js/${game}/together.js`), ...await import(`../js/${game}/robot.js`) });
const luck = () => Math.floor(Math.random() * 2 ** 31);
const { newGame } = await import('../js/express/engine.js');
const SOLO = Object.fromEntries(['b1', 'b2', 'b3', 'b4'].map(band => [band, newGame(band)]));

// Two robots play against each other, each one with its own chance of being right. Every move has to change something.
function play(G, sure, band = 'b2', begin = [[0, 1], luck()], look = true) {
  const g = G.begin(...begin), counted = { moves: 0, asleep: [] };
  while (!g.over) {
    const plans = [0, 1].map(seat => G.think(g, seat, {}, SOLO[band]));
    assert.ok(plans.some(Boolean), 'somebody always has something to do');
    // Whoever takes less time goes first.
    const seat = !plans[0] ? 1 : !plans[1] ? 0 : Math.random() * plans[0].wait[1] < Math.random() * plans[1].wait[1] ? 0 : 1, plan = plans[seat];
    assert.ok(plan.wait[0] > 0 && plan.wait[1] >= plan.wait[0] && plan.wait[1] < 40_000 && plan.task, JSON.stringify(plan));
    const before = look && JSON.stringify(g), what = plan.move(sure[seat]);
    G.follow(g, { seat, what, luck: luck() });
    if (look) assert.notEqual(JSON.stringify(g), before, `move ${what} did nothing`);
    assert.ok(++counted.moves < 400, 'it ends');
  }
  return g;
}

for (const game of GAMES) test(`${game}: two robots play whole games by the rules`, async () => {
  const G = await load(game);
  for (const band of ['b1', 'b2', 'b3', 'b4']) for (let i = 0; i < 15; i++) {
    play(G, [.65, .65], band, game === 'postcards' ? [[0, 1], luck(), i % 2 ? 'af' : 'eu'] : undefined);
    play(G, [[0, 1], [1, 0], [0, 0], [1, 1]][i % 4], band);
  }
});

test('a better player beats the robot more often, and a weaker one still has a chance', async () => {
  for (const game of ['whales', 'postcards', 'football', 'express']) {
    const G = await load(game), wins = p => { let n = 0; for (let i = 0; i < 300; i++) { const list = G.ranking(play(G, [p, SURE.b2], 'b2', undefined, false)), mine = list.find(x => x.seat === 0); if (mine.first) n++; } return n / 300; };
    const weak = wins(.45), same = wins(.6), good = wins(.85);
    assert.ok(good > same && same > weak && weak > .05 && good < .99 && same > .4, `${game}: ${weak} ${same} ${good}`);
  }
});

test('the robot waits for whoever is still thinking, and does not run ahead', async () => {
  for (const game of ['whales', 'postcards', 'island', 'football', 'footprint']) {
    const G = await load(game), g = G.begin([0, 1], luck());
    if (game === 'whales') while (!G.ready(g)) for (const seat of [0, 1]) { const plan = G.think(g, seat); if (plan) G.follow(g, { seat, what: plan.move(1), luck: 1 }); }
    let n = 0;
    for (let plan; (plan = G.think(g, 1, {})); n++) { G.follow(g, { seat: 1, what: plan.move(1), luck: luck() }); assert.ok(n < 6, `${game} plays on alone`); }
    assert.ok(n > 0, game);
  }
});

test('on the train, it gives you time to guess and calls a wagon for your age', async () => {
  const G = await load('express'), { openTo } = await import('../js/express/engine.js');
  for (const band of ['b1', 'b2', 'b3', 'b4']) for (let i = 0; i < 40; i++) {
    const g = G.begin([0, 1], luck()), it = G.playing(g), plan = G.think(g, it, {}, SOLO[band]);
    G.follow(g, { seat: it, what: plan.move(), luck: 1 });
    assert.ok(openTo(SOLO[band]).includes(g.next));
    const slow = G.think(g, it, { guess: { turn: g.turn, place: null } }, SOLO[band]), soon = G.think(g, it, { guess: { turn: g.turn, place: 1 } }, SOLO[band]);
    assert.ok(slow.wait[0] >= 13_000 && soon.wait[1] <= 4000 && slow.task !== soon.task);
  }
});

test('the robot looks for whales with what it has seen, and not with where they are', async () => {
  const { guess } = await import('../js/whales/robot.js'), { hide, open, over, whaleAt } = await import('../js/whales/engine.js');
  let looks = 0;
  for (let i = 0; i < 400; i++) {
    const sea = { whales: hide(Math.random, () => 0), seen: [], fog: null };
    while (!over(sea)) { const at = guess(sea); assert.ok(open(sea, at)); sea.seen.push(at); looks++; }
  }
  assert.ok(looks / 400 > 14 && looks / 400 < 24, `${looks / 400} squares for all the whales`); // 8 would be cheating, and at random it takes about 32
  const first = Array.from({ length: 2000 }, () => { const sea = { whales: hide(Math.random, () => 0), seen: [], fog: null }; return whaleAt(sea, guess(sea)) >= 0; }).filter(Boolean).length / 2000;
  assert.ok(Math.abs(first - 8 / 36) < .06, `the first look finds a whale ${first}`);
});

// The room at home, with the clock of the test.
test('the room keeps the game on this device, goes on after a reload and begins again', async t => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const kept = {}, sent = [];
  globalThis.localStorage = { getItem: key => kept[key] ?? null, setItem: (key, value) => { kept[key] = value; }, removeItem: key => { delete kept[key]; } };
  globalThis.document = { hidden: false, documentElement: { lang: 'pt' }, addEventListener() {}, removeEventListener() {} };
  globalThis.fetch = (...all) => { sent.push(all); return Promise.reject(new Error('nothing should be sent')); };
  const { HomeRoom } = await import('../js/together/home.js'), { waits, apart } = await import('../js/together/save.js'), G = await load('football');
  let reading = false, news = 0;
  const make = () => new HomeRoom({ game: 'football', rules: 1, place: 'here', names: ['RobôCurioso'], on: { news: () => news++, reading: () => reading }, mind: { ...G, sure: () => 1 } });
  const room = make(), mine = side => room.move(G.say(room.state.moment, side, true));
  await room.open();
  assert.equal(room.view.seats[1].name, 'RobôCurioso');
  assert.ok(room.view.seats[0].name && news === 1);
  t.mock.timers.tick(14_000);
  assert.ok(room.moves.length === 1 && room.moves[0].seat === 1, 'the robot answers first if you take long');
  t.mock.timers.tick(60_000);
  assert.equal(room.moves.length, 1, 'and then it waits');
  await mine(0);
  assert.equal(room.state.moment, 1);
  await mine(0);
  t.mock.timers.tick(2300);
  assert.equal(room.state.moment, 2, 'it does not leave you waiting');
  assert.equal(await room.move(G.say(2, 0, true), { still: () => false }), false);
  room.keep({ luck: room.view.luck, sent: 5 });
  assert.ok(waits(apart('here')) && !waits('here'));

  const back = make();
  room.end();
  await back.open();
  assert.deepEqual([back.state, back.notes.sent, back.view.luck], [room.state, 5, JSON.parse(kept['here-robot']).luck]);
  reading = true;
  t.mock.timers.tick(20_000);
  const before = back.moves.length;
  reading = false;
  t.mock.timers.tick(600);
  assert.equal(back.moves.length, before + 1, 'it waits for you to finish reading');
  back.keep({ ...back.notes, over: true });
  assert.ok(!waits(apart('here')));
  const { view } = back;
  await back.again();
  assert.ok(back.view !== view && back.moves.length === 0 && back.state.moment === 0 && waits(apart('here')));
  back.forget();
  assert.ok(!('here-robot' in kept));
  back.end();
  t.mock.timers.tick(60_000);
  assert.equal(back.moves.length, 0, 'nothing goes on after leaving');
  assert.deepEqual(sent, []);
});
