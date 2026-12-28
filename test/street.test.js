import test from 'node:test';
import assert from 'node:assert/strict';
import * as S from '../js/street/engine.js';
import { KINDS, answerTo, exists, forLater, kindsFor, makePurchase, makeSum, steps, sum } from '../js/street/sums.js';
import en from '../js/street/words/en.js';
import pt from '../js/street/words/pt.js';
import { BANDS } from '../js/config.js';

const seeded = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const bands = BANDS.map(b => b.id ?? b), STREETS = [1, 2, 3, 4, 5];
const text = html => html.replace(/<\/?b>/g, '');

/* The words */

test('the texts of both languages have the same shape', () => {
  const shape = x => x && typeof x === 'object' ? Object.fromEntries(Object.entries(x).sort().map(([k, v]) => [k, shape(v)])) : typeof x;
  assert.deepEqual(shape(en), shape(pt));
  for (const W of [en, pt]) {
    assert.deepEqual(Object.keys(W.sums).sort(), Object.keys(KINDS).sort());
    assert.equal(new Set(S.SHOPS.map(W.name)).size, 18);
    for (const id of S.SHOPS) for (const kind in KINDS) assert.equal(typeof W.sums[kind](id), 'function', `${kind} ${id}`);
    assert.deepEqual([1, 2, 3, 4, 5, 8, 9].map(W.street).filter((n, i, all) => all.indexOf(n) === i).length, 7, 'every street has its own name');
  }
});

test('money and numbers are written as each language does', () => {
  const plain = s => s.replace(/\s/g, ' ');
  assert.deepEqual([150, 200, 5, 129_600].map(c => plain(pt.euro(c))), ['1,50 €', '2 €', '0,05 €', '1296 €']);
  assert.deepEqual([150, 200, 5, 129_600].map(c => en.euro(c)), ['€1.50', '€2', '€0.05', '€1,296']);
  assert.equal(plain(pt.euro(200, true)), '2,00 €');
  assert.deepEqual([pt.coins(1), pt.coins(24), en.coins(1), en.coins(24)], ['1 moeda', '24 moedas', '1 coin', '24 coins']);
});

test('the shops have the right article in Portuguese', () => {
  assert.equal(pt.forSaleNow(4, 'cheese'), 'Saiu 4! A queijaria está à venda');
  assert.equal(pt.forSaleNow(2, 'cafe'), 'Saiu 2! O café está à venda');
  assert.equal(pt.arrived(3, 'bakery', 1), 'Saiu 3! Chegaste à padaria da Ana');
  assert.equal(pt.arrived(3, 'kiosk', 2), 'Saiu 3! Chegaste ao quiosque do Rui');
  assert.equal(pt.arrived(3, 'cafe', 0), 'Saiu 3! Chegaste ao teu café');
  assert.equal(pt.paid(1, 'bakery', 6), 'A Ana foi à tua padaria e pagou 6 moedas.');
  assert.equal(pt.paid(2, 'cafe', 1), 'O Rui foi ao teu café e pagou 1 moeda.');
  assert.equal(pt.bought('kiosk'), 'Certo! O quiosque é teu.');
  assert.equal(pt.standing('cafe'), 'Estás ao pé do café.');
});

/* The sums */

const rng = seeded(11);
function* everySum(times) {
  for (const band of bands) for (const street of STREETS) {
    for (const place of ['till', 'site']) for (let i = 0; i < times; i++) yield { band, street, place, q: makeSum(band, street, place, null, rng) };
    for (let i = 0; i < times; i++) {
      const s = S.newGame(band, rng), price = 20 + 20 * Math.floor(rng() * 40);
      yield { band, street, place: 'buy', q: makePurchase(band, street, band === 'b1' ? price / 20 + 5 : price, price + Math.floor(rng() * 90), rng), s };
    }
  }
}

test('every sum has four different answers, and only one is right', () => {
  const seen = new Set();
  for (const { band, street, q } of everySum(250)) {
    const what = `${band}, street ${street}: ${JSON.stringify(q)}`;
    seen.add(q.kind);
    assert.ok(exists(q), what);
    assert.equal(new Set(q.opts).size, 4, what);
    assert.ok(q.opts.every(n => Number.isInteger(n) && n > 0), what);
    assert.equal(q.opts[q.right], answerTo(q), what);
    assert.ok(q.args.every(Number.isInteger), what);
  }
  assert.deepEqual([...Object.keys(KINDS)].filter(k => !seen.has(k)), [], 'every kind of sum comes up');
});

test('the way a sum is explained is right, step by step', () => {
  // The same steps, written so that they can be worked out here.
  const f = { n: String, e: cents => String(cents / 100), x: String, by: '/' };
  const value = side => Function(`return ${side.replace(/(\d) c?m\b/g, '$1').replace(/([\d.]+)%/g, '($1/100)').replaceAll('×', '*').replaceAll('−', '-')}`)();
  for (const { q } of everySum(60)) {
    const list = steps(q, f), { unit } = KINDS[q.kind], right = answerTo(q);
    for (const step of list) {
      const [a, b] = step.split(' = '), metres = / cm = .* m$/.test(step) ? 100 : 1;
      assert.ok(Math.abs(value(a) - value(b) * metres) < 1e-9, `${q.kind}: ${step}`);
    }
    const end = list.at(-1).split(' = ')[1];
    assert.equal(end, unit === '€' ? f.e(right) : unit === '%' ? `${right}%` : unit === 'cm' ? `${right / 100} m` : String(right), q.kind);
  }
});

test('every sum can be read in both languages', () => {
  for (const { q } of everySum(40)) for (const W of [en, pt]) {
    const said = W.sums[q.kind](S.SHOPS[Math.floor(rng() * 18)])(...q.args);
    assert.match(said, /^[A-ZÀ-Ý0-9][^<>]+[?]$/, said);
    assert.doesNotMatch(said, /undefined|NaN|null|\.\d{3,}|,\d{3,}(?!\d* €)(?=\D*$)/, said);
    assert.ok(said.length <= 170, `${said.length}: ${said}`);
  }
});

test('sums grow with the age and with the street', () => {
  const biggest = (band, street) => Math.max(...Array.from({ length: 300 }, () => answerTo(makeSum(band, street, 'till', null, rng))));
  assert.ok(biggest('b1', 1) <= 1200, 'the youngest begin with sums up to 20');
  for (const street of STREETS) for (let i = 0; i < 300; i++) {
    const { kind, args } = makeSum('b1', street, 'till', null, rng);
    if (['sold', 'left'].includes(kind)) assert.ok(args[0] <= 150, 'and stay below 200');
    assert.ok(!['off', 'average', 'part'].includes(kind));
  }
  assert.ok(kindsFor('b1', 1, 'till').length < kindsFor('b1', 2, 'till').length);
  assert.ok(kindsFor('b2', 1, 'till').includes('boxes'), 'times tables from 10 to 13');
  for (const band of ['b3', 'b4']) assert.ok(kindsFor(band, 1, 'till').includes('off'), 'discounts for older players');
});

test('buying a shop is the sum of what is in your hand', () => {
  assert.deepEqual([makePurchase('b2', 1, 32, 50, rng).kind, makePurchase('b2', 1, 32, 50, rng).args], ['buy', [50, 32]]);
  const { args } = makePurchase('b1', 1, 14, 90, rng);
  assert.deepEqual(args, [14, 20], 'a note of 20, when you have too many coins for your age');
  assert.equal(makePurchase('b1', 1, 14, 14, rng).kind, 'minus', 'with the exact money nothing would be left');
  const off = makePurchase('b3', 1, 180, 500, rng);
  assert.equal(off.kind, 'buyOff');
  assert.ok(answerTo(off) < 180);
  for (const { place, q } of everySum(100)) if (place === 'buy') { const [kind, list] = forLater(q); assert.equal(sum(kind, list, rng).opts.length, 4); }
});

/* The rules */

const begun = (band = 'b2', extra = {}) => { const s = Object.assign(S.newGame(band, seeded(5)), extra); S.startDay(s); return s; };
// Stands on a plot of our choice.
const on = (s, plot, what) => { s.at = plot; s.day.throws++; s.day.spot = { die: 3, plot, what, pay: what === 'buy' ? s.prices[plot] : what === 'serve' ? S.sale(s, plot) : S.tip(s) }; return S.ask(s, rng); };
const alone = s => { s.others = [0, 0]; s.day.bought = [1, 2]; return () => 0.5; }; // the neighbours buy nothing

test('a new game: twelve plots for sale, and coins for a shop', () => {
  for (const band of bands) {
    const s = S.newGame(band, rng);
    assert.equal(s.shops.length, 12);
    assert.equal(new Set(s.shops).size, 12);
    assert.equal(S.free(s), 12);
    assert.equal(S.mine(s), 0);
    assert.equal(s.coins, S.welcome(band, 1));
    assert.ok(s.prices.some(p => p <= s.coins));
  }
  assert.deepEqual([1, 2, 3, 4, 5].map(S.plots), [12, 14, 16, 18, 18]);
});

test('a throw moves you as many plots as the die shows, around the street', () => {
  for (let i = 1; i < 200; i++) {
    const s = begun('b1', { at: i % 12 }), from = s.at, spot = S.roll(s, seeded(i));
    assert.ok(spot.die >= 1 && spot.die <= 6);
    assert.equal(s.at, (from + spot.die) % 12);
    assert.equal(S.roll(s), null, 'one throw at a time');
  }
  const s = S.newGame('b1');
  assert.deepEqual(S.ahead(s).map(a => a.shop), s.shops.slice(1, 7));
});

test('a right answer buys the shop, a wrong one leaves it for sale and costs nothing', () => {
  const s = begun('b2', { coins: 100 }), quiet = alone(s), q = on(s, 3, 'buy');
  const wrong = S.answer(s, (q.right + 1) % 4, quiet);
  assert.deepEqual([wrong.right, s.owners[3], s.coins, s.wrong], [false, null, 100, 1]);
  const again = on(s, 3, 'buy'), right = S.answer(s, again.right, quiet);
  assert.deepEqual([right.right, s.owners[3], s.coins, s.right], [true, S.ME, 100 - s.prices[3], 1]);
  const late = on(s, 5, 'buy');
  assert.ok(late);
  assert.equal(S.answer(s, null, quiet).right, false, 'the time ran out');
  assert.equal(s.owners[5], null);
});

test('with a discount, you pay what you worked out', () => {
  const s = begun('b3', { coins: 1000 }), q = on(s, 2, 'buy');
  S.answer(s, q.right, alone(s));
  assert.equal(s.coins, 1000 - q.opts[q.right]);
});

test('you can walk on without buying, and without a question', () => {
  const s = begun('b2', { coins: 500 });
  s.day.throws = 1;
  s.day.spot = { die: 1, plot: 4, what: 'buy', pay: s.prices[4] };
  assert.ok(S.pass(s, alone(s)));
  assert.equal(s.day.spot, null);
  assert.equal(s.owners[4], null);
  assert.equal(S.pass(s), false);
});

test('what there is to do depends on whose shop it is and on your coins', () => {
  const at = (owner, coins, r = 0.5) => { const s = begun('b2', { coins, at: 0 }); s.owners.fill(owner); return S.roll(s, () => r).what; };
  assert.equal(at(S.ME, 0), 'serve');
  assert.equal(at(1, 0), 'help');
  assert.equal(at(1, 0, 0.1), 'works');
  assert.equal(at(null, 0), 'build');
  assert.equal(at(null, 9999), 'buy');
});

test('helping and serving earn coins', () => {
  for (const what of ['help', 'works', 'build', 'serve']) {
    const s = begun('b1', { coins: 3 }), quiet = alone(s);
    s.owners[6] = what === 'serve' ? S.ME : what === 'build' ? null : 2;
    const q = on(s, 6, what), pay = s.day.spot.pay, result = S.answer(s, q.right, quiet);
    assert.ok(pay > 0);
    assert.deepEqual([result.got, s.coins, s.day.earned, s.day.sales], [pay, 3 + pay, pay, what === 'serve' ? pay : 0]);
  }
});

test('a wrong answer costs a fee in a neighbour’s shop, never more than you have, and nothing elsewhere', () => {
  for (const [what, owner, have, costs] of [['help', 1, 500, true], ['works', 2, 500, true], ['help', 1, 1, true], ['help', 2, 0, false], ['build', null, 5, false], ['serve', S.ME, 5, false], ['buy', null, 500, false]]) {
    const s = begun('b2', { coins: have }), quiet = alone(s);
    s.owners[6] = owner;
    const q = on(s, 6, what), fee = S.fee(s, 6), result = S.answer(s, (q.right + 1) % 4, quiet);
    assert.equal(fee, costs ? Math.min(have, Math.max(1, Math.round(s.prices[6] * S.FEE))) : 0, what);
    assert.deepEqual([result.fee, result.got, s.coins, s.day.fees, s.day.earned], [fee, 0, have - fee, fee, 0]);
  }
  const s = begun('b2', { coins: 50 }), quiet = alone(s);
  s.owners[6] = 1;
  const q = on(s, 6, 'help'), pay = s.day.spot.pay;
  delete s.day.fees; // a day saved by the version before
  assert.deepEqual([S.answer(s, q.right, quiet).fee, s.coins], [0, 50 + pay], 'a right answer pays no fee');
  on(s, 6, 'help');
  S.answer(s, null, quiet);
  assert.equal(s.day.fees, 50 + pay - s.coins, 'and running out of time is a wrong answer');
});

test('the neighbours pay in your shops, and buy one plot a day at most', () => {
  const s = begun('b2', { coins: 0 });
  s.owners.fill(S.ME);
  s.owners[0] = 1;
  const q = on(s, 0, 'help'), pay = s.day.spot.pay;
  s.others = [3, 6];
  S.answer(s, q.right, () => 0);
  assert.equal(s.day.news.length, 2);
  assert.ok(s.day.news.every(n => n.what === 'paid' && n.coins > 0));
  assert.equal(s.coins, pay + s.day.news.reduce((n, x) => n + x.coins, 0));

  for (let i = 1; i < 60; i++) {
    const t = S.newGame('b1', seeded(i)), r = seeded(i + 90);
    S.startDay(t);
    while (t.day) { S.roll(t, r); S.ask(t, r); S.answer(t, null, r); }
    assert.ok(t.owners.filter(o => o !== null).length <= 2, 'two neighbours, two shops');
  }
});

test('a sum missed today comes back tomorrow, before any new one', () => {
  const s = begun('b2', { owners: Array(12).fill(1) }), quiet = alone(s);
  const q = on(s, 2, 'help');
  S.answer(s, null, quiet);
  assert.deepEqual(s.again.map(a => [a.kind, a.args, a.day]), [[q.kind, q.args, 1]]);
  assert.equal(on(s, 3, 'help').back, undefined, 'not on the same day');
  S.answer(s, s.day.question.right, quiet);
  while (s.day) { S.roll(s, rng); S.ask(s, rng); S.answer(s, s.day.question.right, quiet); }
  assert.deepEqual(s.report.missed.map(m => m.kind), [q.kind]);
  S.closeReport(s);
  s.full = false;
  assert.ok(S.startDay(s));
  const back = on(s, 4, 'help');
  assert.deepEqual([back.kind, back.args, back.back], [q.kind, q.args, true]);
  S.answer(s, back.right, quiet);
  assert.deepEqual(s.again, [], 'answered, and gone');
});

test('a day has twelve throws and ends with a report', () => {
  const s = begun('b1');
  let n = 0;
  for (; s.day; n++) { S.roll(s, rng); S.ask(s, rng); const { over } = S.answer(s, s.day.question.right, rng); assert.equal(over, n === 11); }
  assert.equal(n, S.THROWS);
  assert.equal(S.phase(s), 'report');
  assert.equal(s.best, s.report.earned);
  assert.equal(S.startDay(s), false);
  S.closeReport(s);
  assert.equal(S.phase(s), s.full ? 'full' : 'home');
});

test('a full street leads to a bigger one, with the coins you have', () => {
  const s = S.newGame('b2', rng);
  assert.equal(S.move(s), false);
  s.owners = s.owners.map((_, i) => i % 3);
  s.full = true;
  s.coins = 77;
  assert.ok(S.move(s, rng));
  assert.deepEqual([s.street, s.shops.length, S.free(s), s.before, s.full], [2, 14, 14, 4, false]);
  assert.equal(s.coins, 77 + S.welcome('b2', 2));
});

test('whole games can be finished at every age, even with half of the answers wrong', () => {
  for (const band of bands) for (const [skill, most] of [[0.9, 17], [0.7, 20], [0.4, 30]]) for (let g = 1; g <= 8; g++) {
    const r = seeded(g * 77 + most), s = S.newGame(band, r);
    let kinds = 0, last = null;
    while (!(s.whole && S.phase(s) === 'full')) {
      assert.ok(s.days < 60, `${band} ${skill}`);
      const where = S.phase(s);
      if (where === 'home') S.startDay(s);
      else if (where === 'report') S.closeReport(s);
      else if (where === 'full') S.move(s, r);
      else {
        S.roll(s, r);
        const q = S.ask(s, r), { coins } = s;
        if (q.kind === last) kinds++;
        last = q.kind;
        const before = JSON.stringify(s), other = s.owners[s.at] > 0, { right } = S.answer(s, r() < skill ? q.right : null, r);
        assert.ok(s.coins >= 0);
        if (!right && !other) assert.ok(s.coins >= coins, 'a mistake only takes coins in a neighbour’s shop');
        assert.deepEqual(JSON.parse(before).day.question, q, 'a saved question comes back the same');
      }
    }
    assert.ok(s.days <= most * 1.6, `${band} ${skill}: ${s.days} days`);
    assert.ok(s.before + S.mine(s) >= 15, `${band} ${skill}: ${s.before + S.mine(s)} shops`);
  }
});

test('a sum that this version does not know is asked anew', () => {
  const s = begun('b2');
  on(s, 1, 'help');
  s.day.question = { kind: 'gone', args: [1], opts: [1, 2, 3, 4], right: 0 };
  s.again = [{ kind: 'gone', args: [1], day: 0 }];
  S.prepare(s);
  assert.equal(s.day.question, null);
  assert.deepEqual(s.again, []);
  assert.ok(exists(S.ask(s, rng)));
});

test('nothing in the texts of the panels is broken', () => {
  for (const W of [en, pt]) {
    const list = [W.how(60, 12), W.have(0, 12), W.have(3, 12), W.before(1), W.best(9), W.offer(32), W.tooDear(32, 0, 5), W.tooDear(32, 7, 5), W.help(5, 3, W.payee(1)), W.help(5, 0, W.payee(1)), W.works(5, 1, W.payee(2)), W.serve(1), W.stakesBuy('cafe'), W.stakes(4), W.stakes(4, 7, W.payee(2)), W.feePaid(7, W.payee(1)), W.report.fees(12),
      W.report.earned(0, 0), W.report.earned(9, 9), W.report.earned(9, 4), W.report.earned(9, 0), W.fullBody(1, 7, 12), W.next(2, 14), W.bring(80), W.wholeBody(12, 40, 100, 130), W.wholeNext(5, 18), W.ahead(S.ahead(S.newGame('b1')))];
    for (const line of list) { assert.doesNotMatch(text(line), /undefined|NaN|null|<|  /, line); assert.match(text(line), /[.]$/, line); }
  }
});
