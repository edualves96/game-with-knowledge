// The rules of Sum Street, without any screen. A day has THROWS throws of the die, with one sum each at most. A right answer
// buys a shop or earns coins; a wrong one costs a fee in a neighbour's shop, and nothing elsewhere. When every plot has a shop, the next day begins on a bigger street.
// Everything is kept as ids and numbers, never as text, so a saved game can be shown in any language.

import { KINDS, exists, forLater, makePurchase, makeSum, sum } from './sums.js';

export const THROWS = 12;
export const STREETS = 4; // after the fourth one the game is won, and the city keeps growing for whoever wants to go on
export const SHOPS = ['bakery', 'fish', 'flowers', 'books', 'fruit', 'music', 'cheese', 'toys', 'icecream', 'hats', 'cafe', 'pottery', 'bikes', 'clocks', 'tools', 'chocolate', 'sports', 'kiosk'];
export const ME = 0, NEIGHBOURS = [1, 2]; // the owners of the shops

const LIST = 12;          // sums kept to ask again: the oldest ones give way
const EAGER = 0.35;       // how often a neighbour buys the plot where they stop, once a day at most
const LAST = 3;           // with so few plots left, the neighbours no longer wait
const WORKS = 0.35;       // how often there is building work at a neighbour's shop
const TIP = 0.3, SALE = 0.4, VISIT = 0.12; // of the usual price on the street, of the price of the shop, and of that too
export const FEE = 0.25; // of the price of the shop: what a wrong answer costs in a neighbour's one
const DISCOUNT = { b3: 0.75, b4: 0.7 };    // whoever pays less for the shops earns less too

// What the plots cost: the least, the most and the step, on each street. Whoever is older gets discounts, which need round prices.
const OLDER = [[100, 240, 20], [200, 480, 20], [400, 900, 20], [600, 1400, 20]];
const PRICES = {
  b1: [[6, 18, 1], [12, 40, 1], [25, 75, 1], [30, 90, 1]],
  b2: [[20, 60, 2], [45, 120, 1], [110, 340, 5], [220, 680, 5]],
  b3: OLDER, b4: OLDER,
};

const int = (rng, lo, hi) => lo + Math.floor(rng() * (hi - lo + 1));
const shuffle = (list, rng) => {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) { const j = int(rng, 0, i); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};
const scale = (band, street) => PRICES[band][Math.min(street, STREETS) - 1];
const usual = (band, street) => { const [lo, hi] = scale(band, street); return (lo + hi) / 2; };

export const plots = street => 10 + 2 * Math.min(street, STREETS);
// What everybody gets to begin a street with: enough for one shop, and nearly for two.
export const welcome = (band, street) => { const n = usual(band, street) * 1.6, step = n > 100 ? 50 : n > 40 ? 10 : 5; return Math.round(n / step) * step; };
const coins = (s, n) => Math.max(1, Math.round(n * (DISCOUNT[s.band] ?? 1)));
export const tip = s => coins(s, usual(s.band, s.street) * TIP);
export const sale = (s, plot) => coins(s, s.prices[plot] * SALE);
export const visit = (s, plot) => coins(s, s.prices[plot] * VISIT);
// What a wrong answer costs on a plot: only in a neighbour's shop, and never more than you have.
export const fee = (s, plot) => s.owners[plot] === null || s.owners[plot] === ME ? 0 : Math.min(s.coins, coins(s, s.prices[plot] * FEE));

export const mine = s => s.owners.filter(o => o === ME).length;
export const free = s => s.owners.filter(o => o === null).length;

/* A game */

function open(s, street, rng) {
  const n = plots(street), [lo, hi, step] = scale(s.band, street);
  s.street = street;
  s.shops = shuffle(SHOPS, rng).slice(0, n);
  s.prices = s.shops.map(() => int(rng, Math.ceil(lo / step), Math.floor(hi / step)) * step);
  s.owners = s.shops.map(() => null);
  s.at = 0;
  s.others = NEIGHBOURS.map(who => Math.round(who * n / 3));
  s.coins += welcome(s.band, street);
}

export function newGame(band, rng = Math.random) {
  const s = {
    v: 1, band, right: 0, wrong: 0, days: 0, best: 0, coins: 0,
    before: 0,      // shops on the streets left behind
    whole: false,   // whether four streets were filled
    again: [],      // sums to ask again: { kind, args, day }
    last: null,     // the kind of the last sum
    day: null, report: null, full: false,
  };
  open(s, 1, rng);
  return s;
}

export const phase = s => s.report ? 'report' : s.full ? 'full' : s.day ? 'day' : 'home';

export function startDay(s) {
  if (phase(s) !== 'home') return false;
  s.days++;
  // bought: the neighbours who already bought today. spot: where the die took you, until the next throw.
  s.day = { throws: 0, earned: 0, sales: 0, fees: 0, missed: [], bought: [], spot: null, question: null, news: [] };
  return true;
}

/* A throw */

// What there is to do on a plot: buy it, or help the builders if that is too much for you; serve in your own shop; or help a
// neighbour, at the till or with building work.
const chance = (s, plot, rng) => {
  if (s.owners[plot] === ME) return 'serve';
  if (s.owners[plot] !== null) return rng() < WORKS ? 'works' : 'help';
  return s.prices[plot] <= s.coins ? 'buy' : 'build';
};
const placeOf = what => what === 'build' || what === 'works' ? 'site' : 'till';

export function roll(s, rng = Math.random) {
  if (!s.day || s.day.spot) return null;
  const die = int(rng, 1, 6);
  s.at = (s.at + die) % s.shops.length;
  s.day.throws++;
  s.day.news = [];
  const what = chance(s, s.at, rng);
  return s.day.spot = { die, plot: s.at, what, pay: what === 'buy' ? s.prices[s.at] : what === 'serve' ? sale(s, s.at) : tip(s) };
}

export function ask(s, rng = Math.random) {
  const { spot, question } = s.day ?? {};
  if (!spot || question) return question ?? null;
  if (spot.what === 'buy') return s.day.question = makePurchase(s.band, s.street, spot.pay, s.coins, rng);
  // What was missed on another day comes first, wherever it fits.
  const place = placeOf(spot.what), back = s.again.find(({ kind, day }) => day < s.days && KINDS[kind].place === place);
  return s.day.question = back ? { ...sum(back.kind, back.args, rng), back: true } : makeSum(s.band, s.street, place, s.last, rng);
}

const same = a => b => a.kind === b.kind && String(a.args) === String(b.args);

// choice: the number of the option, or null when the time ran out.
export function answer(s, choice, rng = Math.random) {
  const { spot, question } = s.day ?? {};
  if (!question) return null;
  const right = choice === question.right, [kind, args] = forLater(question), entry = { kind, args };
  const result = { right, correct: question.right, what: spot.what, plot: spot.plot, got: 0, fee: 0, over: false };
  s[right ? 'right' : 'wrong']++;
  s.last = question.kind;
  if (right) {
    s.again = s.again.filter(old => !same(entry)(old));
    if (spot.what === 'buy') { s.owners[spot.plot] = ME; s.coins -= cost(question, spot.pay); }
    else { result.got = spot.pay; earn(s, spot.pay, spot.what === 'serve'); }
  } else {
    result.fee = fee(s, spot.plot);
    s.coins -= result.fee;
    s.day.fees = (s.day.fees ?? 0) + result.fee; // a day begun before there were fees has none
    s.again = [...s.again.filter(old => !same(entry)(old)), { ...entry, day: s.days }].slice(-LIST);
    if (!s.day.missed.some(same(entry))) s.day.missed.push(entry);
  }
  result.over = finish(s, rng);
  return result;
}

// With a discount, the answer is what is paid.
const cost = (question, price) => question.kind === 'buyOff' ? question.opts[question.right] : price;

export function pass(s, rng = Math.random) {
  if (s.day?.spot?.what !== 'buy' || s.day.question) return false;
  finish(s, rng);
  return true;
}

function earn(s, n, shop) {
  s.coins += n;
  s.day.earned += n;
  if (shop) s.day.sales += n;
}

// After your turn, Ana and Rui throw the die too. They pay in your shops, and buy one plot a day at most.
function neighbours(s, rng) {
  for (const who of shuffle(NEIGHBOURS, rng)) {
    const plot = s.others[who - 1] = (s.others[who - 1] + int(rng, 1, 6)) % s.shops.length, owner = s.owners[plot], { day } = s;
    if (owner === ME) {
      const paid = visit(s, plot);
      earn(s, paid, true);
      day.news.push({ who, what: 'paid', plot, coins: paid });
    } else if (owner === null && plot !== s.at && (free(s) <= LAST || (!day.bought.includes(who) && rng() < EAGER))) {
      s.owners[plot] = who;
      day.bought.push(who);
      day.news.push({ who, what: 'took', plot });
    }
  }
}

// The end of a turn. True if it was the last one of the day.
function finish(s, rng) {
  const { day } = s;
  day.spot = day.question = null;
  neighbours(s, rng);
  if (day.throws < THROWS) return false;
  const { earned, sales, fees = 0, missed, news } = day, full = !free(s);
  s.report = { earned, sales, fees, missed, news, record: s.days > 1 && earned > s.best };
  s.best = Math.max(s.best, earned);
  s.full = full;
  if (full && s.street >= STREETS) s.whole = true;
  s.day = null;
  return true;
}

export function closeReport(s) { s.report = null; }

// On to the next street. The coins come along.
export function move(s, rng = Math.random) {
  if (phase(s) !== 'full') return false;
  s.before += mine(s);
  s.full = false;
  open(s, s.street + 1, rng);
  return true;
}

// What lies ahead: the six plots the die can reach.
export const ahead = s => [1, 2, 3, 4, 5, 6].map(steps => { const plot = (s.at + steps) % s.shops.length; return { steps, shop: s.shops[plot], price: s.prices[plot], owner: s.owners[plot] }; });

// Puts right what an older version may have saved in another way. Asking twice changes nothing.
export function prepare(s) {
  if (s.day?.question && !exists(s.day.question)) s.day.question = null;
  s.again = s.again.filter(({ kind }) => Object.hasOwn(KINDS, kind));
}
