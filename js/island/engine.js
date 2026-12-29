// The rules of Isle of Answers, without any screen. Every land of the island has a subject. A right answer there gives what the
// land grows, and plants your flag the first time. Paths open new lands, and a house on each of them fills the island.
// Everything is kept as ids and numbers, never as text, so a saved game can be shown in any language.

import { MAPS } from './map.js';
import { CATEGORIES } from '../config.js';
import { drawQuestion, exists } from '../questions/index.js';

export const ISLANDS = MAPS.length; // after the last one the game is won, and there are always more big islands for whoever wants to go on
export const GOODS = ['wood', 'stone', 'wheat'], HARBOUR = 0;
export const PATH = { wood: 1, stone: 1 }, HOUSE = { wood: 1, stone: 1, wheat: 2 }; // what they cost
const GAIN = 2, AT_HOME = 1, BOAT = 1; // for a right answer: on a land, more if there is a house, and from the boat in the harbour
const SHINE = 2;                       // times as much on the land that shines, which changes after every question
const WELCOME = { wood: 1, stone: 1, wheat: 0 }; // enough for the first path

const pick = (list, rng) => list[Math.floor(rng() * list.length)];
const shuffle = (list, rng) => {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};

export const mapOf = island => MAPS[Math.min(island, ISLANDS) - 1];
export const landsOf = island => mapOf(island).lands.length - 1; // without the harbour

/* An island */

export function land(s, island, rng) {
  const n = landsOf(island), subjects = CATEGORIES.filter(cat => cat !== 'num');
  // Wood, stone and wheat are the first ones to be reached, so that nobody waits for any of them. The harbour is for numbers.
  const kinds = [...GOODS, ...shuffle(Array.from({ length: n - 3 }, (_, i) => GOODS[i % 3]), rng)];
  const cats = Array.from({ length: Math.ceil(n / subjects.length) }, () => shuffle(subjects, rng)).flat();
  s.island = island;
  s.lands = [{ kind: 'harbour', cat: 'num' }, ...kinds.map((kind, i) => ({ kind, cat: cats[i], flag: false, house: false }))];
  s.paths = [0, 1]; // by their place in the list of the map
  s.at = HARBOUR;
  s.asked = 0;
  s.full = false;
  for (const good of GOODS) s.goods[good] += WELCOME[good];
  shine(s, rng);
}

export function newGame(band, rng = Math.random) {
  const s = {
    v: 1, band, right: 0, wrong: 0, seen: [], lastCat: null,
    goods: { wood: 0, stone: 0, wheat: 0 },
    before: 0,      // houses on the islands left behind
    question: null, // the one being answered: { at, pay } and what js/questions gives
    cargo: 0,       // how much the boat brought, while you choose what
  };
  land(s, 1, rng);
  return s;
}

/* What can be done */

export function reached(s) {
  const { ways } = mapOf(s.island), there = new Set([HARBOUR]);
  for (let grew = true; grew;) {
    grew = false;
    for (const [a, b] of s.paths.map(i => ways[i])) if (there.has(a) !== there.has(b)) { there.add(a).add(b); grew = true; }
  }
  return there;
}

// The shortest path that can be made to a land nobody has reached, as its place in the list, or -1.
export function wayTo(s, to) {
  const { lands, ways } = mapOf(s.island), there = reached(s);
  if (there.has(to)) return -1;
  const long = ([a, b]) => Math.hypot(lands[a][0] - lands[b][0], lands[a][1] - lands[b][1]);
  return ways.map((way, i) => ({ way, i })).filter(({ way }) => way.includes(to) && way.some(n => there.has(n))).sort((a, b) => long(a.way) - long(b.way))[0]?.i ?? -1;
}

export const missing = (s, cost) => Object.fromEntries(Object.entries(cost).map(([good, n]) => [good, n - s.goods[good]]).filter(([, n]) => n > 0));
const affords = (s, cost) => !Object.keys(missing(s, cost)).length;
const busy = s => !!(s.question || s.cargo || s.full);
export const wantsHouse = (s, at) => at !== HARBOUR && s.lands[at].flag && !s.lands[at].house;
export const canBuild = (s, at) => !busy(s) && wantsHouse(s, at) && affords(s, HOUSE);
export const canOpen = (s, at) => !busy(s) && wayTo(s, at) >= 0 && affords(s, PATH);

export const houses = s => s.lands.filter(l => l.house).length;
export const pay = (s, at) => (at === HARBOUR ? BOAT : GAIN + (s.lands[at].house ? AT_HOME : 0)) * (s.star === at ? SHINE : 1);

// Where to go next, for whoever does not want to choose: where a house can be built, where a path can be made, or else the land
// that helps the most: it gives what is missing for a house, or has no flag yet. If possible, not the same land twice in a row.
export function suggest(s) {
  const all = s.lands.map((_, i) => i), short = missing(s, HOUSE);
  const helps = at => (at === HARBOUR ? Object.keys(short).length > 0 : s.lands[at].kind in short) * pay(s, at) + (at !== HARBOUR && !s.lands[at].flag) * 1.5 - (at === s.at);
  return all.find(at => canBuild(s, at)) ?? all.find(at => canOpen(s, at)) ?? [...reached(s)].sort((a, b) => helps(b) - helps(a) || a - b)[0];
}

function shine(s, rng) {
  const there = [...reached(s)].filter(at => at !== s.at);
  s.star = pick(there, rng);
}
const spend = (s, cost) => { for (const good in cost) s.goods[good] -= cost[good]; };

export function open(s, at) {
  if (!canOpen(s, at)) return false;
  s.paths.push(wayTo(s, at));
  spend(s, PATH);
  return true;
}

export function build(s, at) {
  if (!canBuild(s, at)) return false;
  s.lands[at].house = true;
  spend(s, HOUSE);
  s.full = houses(s) === landsOf(s.island);
  return true;
}

/* Questions */

// The subject of a land. If only some were chosen in the menu, the other lands take one of those.
export const subjectOf = (s, at, only = CATEGORIES) => only.includes(s.lands[at].cat) ? s.lands[at].cat : only[at % only.length];

// options: { met, only }, as in js/questions/index.js.
export function visit(s, at, { met = [], only } = {}, rng = Math.random) {
  if (busy(s) || !reached(s).has(at)) return null;
  s.question = { ...drawQuestion(s, rng, { met, only: [subjectOf(s, at, only)] }), at, pay: pay(s, at) };
  s.at = at;
  return s.question;
}

// choice: the number of the option, or null when the time ran out.
export function answer(s, choice, rng = Math.random) {
  const { question } = s;
  if (!question) return null;
  const { at, pay: got } = question, here = s.lands[at], right = choice === question.right;
  const result = { right, correct: question.right, at, kind: here.kind, got: 0, planted: false };
  s.question = null;
  s.asked++;
  s[right ? 'right' : 'wrong']++;
  if (right) {
    result.got = got;
    if (at === HARBOUR) s.cargo = got;
    else {
      s.goods[here.kind] += got;
      result.planted = !here.flag;
      here.flag = true;
    }
  }
  shine(s, rng);
  return result;
}

// What to take from the boat.
export function unload(s, good) {
  if (!s.cargo || !GOODS.includes(good)) return false;
  s.goods[good] += s.cargo;
  s.cargo = 0;
  return true;
}

// On to the next island. What you have comes along.
export function sail(s, rng = Math.random) {
  if (!s.full) return false;
  s.before += houses(s);
  land(s, s.island + 1, rng);
  return true;
}

// Puts right what an older version may have saved in another way. Asking twice changes nothing.
export function prepare(s) {
  if (s.question && !exists(s.question)) s.question = null;
}
