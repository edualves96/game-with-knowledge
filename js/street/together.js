// The rules of a game of Sum Street with friends, without any screen. Two to four people share one street, and take turns to
// throw the die. The database keeps what each one did, in order, with a number drawn there for each move (database/together.sql).
// Every device follows the same moves with these rules, so they all see the same street. A move out of turn changes nothing.
// Ages are never told: each device makes its own sums, and only says whether the answer was right.

import { FEE, SHOPS } from './engine.js';
import { sum } from './sums.js';

export const RULES = 2; // goes up whenever the same moves would give another game. Devices with different rules do not play together
export const ROUNDS = 8, MOST = 4;
// The moves. "away", "back" and "playFor" (100 + the seat) are the same in every game played together (js/together/room.js).
export const DO = { roll: 1, pass: 2, right: 3, wrong: 4, bonus: 5, away: 90, back: 91, playFor: 100 };

const PLOTS = { 2: 12, 3: 14, 4: 16 };  // by number of people
const PRICES = [6, 18], WELCOME = 20;   // the same for everybody, whatever their age
export const VISIT = 2, BONUS = 1;       // coins from whoever comes to your shop, and for a sum while you wait
const TIP = 5, SALE = 0.5;                       // for helping someone else, and for serving in your own shop (of its price)
const ANA = 0.3;                        // how often Ana buys the plot where she stops
const AUTO = 0.5;                       // how often the game gets it right for someone who left

// The same number drawn gives the same luck on every device.
const lucky = seed => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const int = (rng, lo, hi) => lo + Math.floor(rng() * (hi - lo + 1));

// seats: who plays, by the number of their seat, which is also their colour.
export function begin(seats, luck) {
  const rng = lucky(luck), n = PLOTS[seats.length], shops = [...SHOPS];
  for (let i = shops.length - 1; i > 0; i--) { const j = int(rng, 0, i); [shops[i], shops[j]] = [shops[j], shops[i]]; }
  // When there are only two, Ana from the street takes a seat too.
  const ana = seats.length < 3 ? [0, 1, 2, 3].find(seat => !seats.includes(seat)) : null;
  const first = int(rng, 0, seats.length - 1), order = [...seats.slice(first), ...seats.slice(0, first), ...(ana === null ? [] : [ana])];
  const each = value => Object.fromEntries(order.map((seat, i) => [seat, value(i)]));
  return {
    order, ana,
    shops: shops.slice(0, n), prices: shops.slice(0, n).map(() => int(rng, ...PRICES)), owners: Array(n).fill(null),
    places: each(i => Math.floor(i * n / order.length)), coins: each(() => WELCOME),
    round: 1, turn: 0,    // turn: of all the game, so that it is never the same twice
    spot: null,           // where the die took whoever is playing: { die, plot, what, pay }
    right: 0, sums: 0,    // of everybody
    helped: [],           // who already got a coin in this turn
    away: [],             // for whom the game is playing
    over: false,
  };
}

// What a wrong answer costs whoever is playing: only in someone else's shop, for its owner, and never more than they have.
export const feeOf = g => g.spot?.what === 'help' ? Math.min(g.coins[playing(g)], Math.round(g.prices[g.spot.plot] * FEE)) : 0;

export const playing = g => g.over ? null : g.order[g.turn % g.order.length];
export const shopsOf = (g, seat) => g.owners.filter(o => o === seat).length;
export const mayHelp = (g, seat) => !g.over && !g.helped.includes(seat); // for the small sums: one in each turn

function roll(g, who, rng) {
  const die = int(rng, 1, 6), from = g.places[who], plot = g.places[who] = (from + die) % g.shops.length, owner = g.owners[plot];
  const what = owner === who ? 'serve' : owner !== null ? 'help' : g.prices[plot] <= g.coins[who] ? 'buy' : 'build';
  g.spot = { die, from, plot, what, pay: what === 'buy' ? g.prices[plot] : what === 'serve' ? Math.round(g.prices[plot] * SALE) : TIP };
}

// The end of a turn. done: whether whoever was playing got it right. wrong: whether they tried and missed. Whoever is away pays nothing.
// Whoever has the shop where they stopped gets coins either way: the fee of a wrong answer, or something for the visit.
function finish(g, who, done, wrong = false) {
  const { plot, what, pay } = g.spot, owner = g.owners[plot], told = { who, plot, what, done, got: 0, visit: 0, fee: 0, owner };
  if (what === 'help' && wrong) { told.fee = feeOf(g); g.coins[who] -= told.fee; g.coins[owner] += told.fee; }
  else if (what === 'help') { told.visit = VISIT; g.coins[owner] += VISIT; }
  if (done && what === 'buy') { g.owners[plot] = who; g.coins[who] -= pay; }
  else if (done) { told.got = pay; g.coins[who] += pay; }
  g.spot = null;
  g.helped = [];
  g.turn++;
  g.round = Math.floor(g.turn / g.order.length) + 1;
  if (g.round > ROUNDS) { g.round = ROUNDS; g.over = true; }
  return told;
}

// One move of the list: { seat, what, luck }. Returns what there is to see, one thing after the other, each with the game as it was then.
export function follow(g, { seat, what, luck }) {
  const seen = [], tell = (kind, more) => seen.push({ kind, ...more, game: structuredClone(g) }), rng = lucky(luck), turn = playing(g);
  const throwFor = who => { roll(g, who, rng); tell('roll', { who }); };
  const end = (who, done, how) => {
    tell('done', { ...finish(g, who, done, how === 'sum' && !done), how });
    if (playing(g) === g.ana && g.ana !== null) { // nobody waits for Ana: her turn comes along with the one before
      throwFor(g.ana);
      tell('done', { ...finish(g, g.ana, g.spot.what === 'buy' ? rng() < ANA : true), how: 'ana' });
    }
  };
  if (what === DO.away || what === DO.back) {
    if (g.away.includes(seat) === (what === DO.away)) return seen;
    g.away = what === DO.away ? [...g.away, seat] : g.away.filter(s => s !== seat);
    tell(what === DO.away ? 'away' : 'back', { who: seat });
  } else if (what === DO.bonus) {
    if (!mayHelp(g, seat)) return seen;
    g.helped.push(seat);
    g.coins[seat] += BONUS;
    tell('bonus', { who: seat });
  } else if (what >= DO.playFor) {
    const who = what - DO.playFor;
    if (who !== turn || who === seat) return seen;
    if (!g.away.includes(who)) g.away.push(who);
    if (!g.spot) throwFor(who);
    end(who, rng() < AUTO, 'auto');
  } else if (seat !== turn) return seen;
  else if (what === DO.roll && !g.spot) throwFor(seat);
  else if (what === DO.pass && g.spot?.what === 'buy') end(seat, false, 'pass');
  else if ((what === DO.right || what === DO.wrong) && g.spot) {
    g.sums++;
    if (what === DO.right) g.right++;
    end(seat, what === DO.right, 'sum');
  }
  return seen;
}

// Who is ahead: the most shops, and then the most coins. More than one name first means a draw.
export function ranking(g) {
  const list = g.order.map(seat => ({ seat, shops: shopsOf(g, seat), coins: g.coins[seat] })).sort((a, b) => b.shops - a.shops || b.coins - a.coins);
  return list.map(p => ({ ...p, first: p.shops === list[0].shops && p.coins === list[0].coins }));
}

/* The small sums for whoever is waiting: no story, only numbers, for each age. */

const QUICK = {
  b1: r => r() < .5 ? ['sold', [int(r, 2, 9), int(r, 2, 9)]] : (a => ['minus', [a, int(r, 2, a - 2)]])(int(r, 6, 18)),
  b2: r => r() < .7 ? ['boxes', [int(r, 3, 9), int(r, 3, 9)]] : (k => ['share', [k * int(r, 3, 9), k]])(int(r, 3, 9)),
  b3: r => r() < .6 ? ['boxes', [int(r, 11, 19), int(r, 3, 9)]] : (k => ['share', [k * int(r, 11, 19), k]])(int(r, 3, 9)),
  b4: r => r() < .6 ? ['boxes', [int(r, 13, 29), int(r, 4, 9)]] : ['of', [5 * int(r, 1, 9), 20 * int(r, 3, 15)]],
};
export const quickSum = (band, rng = Math.random) => sum(...QUICK[band](rng), rng);
