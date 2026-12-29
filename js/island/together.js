// The rules of a game of Isle of Answers with friends, without any screen. Two to four people share one island, and whatever each
// one gets goes to the same pile. Nobody waits for a turn: all play at the same time, and win together if every land has a house
// before the questions run out. The database keeps what each one did, in order, with a number drawn there for each move
// (database/together.sql), and every device follows the same moves with these rules. A move that is not possible changes nothing.
// Ages are never told: each device chooses its own questions, and only says whether the answer was right.

import { GOODS, HARBOUR, HOUSE, build, canBuild, canOpen, houses, land, landsOf, missing, open, pay, reached, wantsHouse, wayTo } from './engine.js';
import { lucky } from '../together/luck.js';

export const RULES = 1; // goes up whenever the same moves would give another game. Devices with different rules do not play together
export const MOST = 4;
// The moves. The number of the land is added to the first three. "away", "back" and "playFor" (100 + the seat) are the same in
// every game played together (js/together/room.js).
export const DO = { go: 1, open: 21, build: 41, right: 61, wrong: 62, away: 90, back: 91, playFor: 100 };
const LANDS = 20; // the most lands an island could have with these numbers

const ISLAND = { 2: 2, 3: 3, 4: 3 };                // by number of people
export const QUESTIONS = { 2: 32, 3: 45, 4: 48 };   // for all of them together

const pick = (list, rng) => list[Math.floor(rng() * list.length)];

// seats: who plays, by the number of their seat, which is also their colour.
export function begin(seats, luck) {
  const each = value => Object.fromEntries(seats.map(seat => [seat, value]));
  const g = { seats, goods: { wood: 0, stone: 0, wheat: 0 } };
  land(g, ISLAND[seats.length], lucky(luck));
  delete g.at; // there is more than one person on this island
  delete g.asked;
  return Object.assign(g, {
    left: QUESTIONS[seats.length], all: QUESTIONS[seats.length], // questions
    places: each(HARBOUR),
    asked: each(null), // the question each one is answering: { at, pay }
    right: each(0), wrong: each(0), built: each(0),
    away: [],
    over: false,
  });
}

// The shining land is for whoever gets there first, and then another one shines, if possible where nobody is.
function shine(g, rng) {
  const there = [...reached(g)].filter(at => at !== g.star), free = there.filter(at => !Object.values(g.places).includes(at));
  g.star = pick(free.length ? free : there, rng);
}

// What the boat brings: whatever is most needed for the houses that are missing.
export function needed(g) {
  const more = landsOf(g.island) - houses(g), short = good => HOUSE[good] * more - g.goods[good];
  return GOODS.reduce((most, good) => short(good) > short(most) ? good : most);
}

export const answering = g => g.seats.filter(seat => g.asked[seat]);

// One move of the list: { seat, what, luck }. Returns what there is to see.
export function follow(g, { seat, what, luck }) {
  const seen = [], tell = (kind, who, more) => seen.push({ kind, who, ...more }), rng = lucky(luck);
  if (g.over || !g.seats.includes(seat)) return seen;
  const house = (at, who) => { if (!build(g, at)) return false; g.lands[at].builder = who; g.built[who]++; tell('house', who, { at }); return true; };
  // Whoever leaves gives back the question they were answering.
  const leave = who => { if (g.asked[who]) { g.asked[who] = null; g.left++; } g.away = [...g.away, who]; tell('away', who); };

  if (what >= DO.playFor) {
    const who = what - DO.playFor;
    if (who === seat || !g.seats.includes(who) || g.away.includes(who)) return seen;
    leave(who);
  } else if (what === DO.away) {
    if (g.away.includes(seat)) return seen;
    leave(seat);
  } else {
    if (g.away.includes(seat)) { g.away = g.away.filter(s => s !== seat); tell('back', seat); } // whatever they do, they are here
    const question = g.asked[seat];
    if (what >= DO.go && what < DO.go + LANDS) {
      const at = what - DO.go;
      if (question || !g.left || !reached(g).has(at)) return seen;
      g.asked[seat] = { at, pay: pay(g, at) };
      g.left--;
      tell('go', seat, { at, from: g.places[seat] });
      g.places[seat] = at;
      if (at === g.star) shine(g, rng);
    } else if (what >= DO.open && what < DO.open + LANDS) {
      const at = what - DO.open, path = g.lands[at] && canOpen(g, at) ? wayTo(g, at) : -1;
      if (path < 0) return seen;
      open(g, at);
      tell('path', seat, { at, path });
    } else if (what >= DO.build && what < DO.build + LANDS) {
      const at = what - DO.build;
      if (!g.lands[at] || !house(at, seat)) return seen;
    } else if ((what === DO.right || what === DO.wrong) && question) {
      const { at, pay: n } = question, here = g.lands[at], good = at === HARBOUR ? needed(g) : here.kind;
      g.asked[seat] = null;
      if (what === DO.wrong) { g.wrong[seat]++; tell('wrong', seat, { at }); }
      else {
        g.right[seat]++;
        g.goods[good] += n;
        const planted = at !== HARBOUR && !here.flag;
        if (planted) Object.assign(here, { flag: true, planter: seat });
        tell('right', seat, { at, n, good, planted });
      }
    } else return seen;
  }

  // With no more questions, whatever can still be built is built, and that is the end.
  if (!g.left && !answering(g).length) {
    g.lands.forEach((l, at) => { if (wantsHouse(g, at)) house(at, l.planter); });
    g.over = true;
  }
  if (g.full) g.over = true;
  if (g.over) tell('over', null);
  return seen;
}

// Where to go next, for whoever does not want to choose: where something can be built, or else the land that helps the most:
// it gives what is missing, or has no flag yet, and if possible nobody else is there. seat: whoever is asking.
export function suggest(g, seat) {
  const all = g.lands.map((_, i) => i), short = missing(g, HOUSE), others = g.seats.filter(s => s !== seat && g.asked[s]).map(s => g.places[s]);
  const helps = at => (at === HARBOUR ? Object.keys(short).length > 0 : g.lands[at].kind in short) * pay(g, at)
    + (at !== HARBOUR && !g.lands[at].flag) * 1.5 - (at === g.places[seat]) - others.includes(at) * 2;
  return all.find(at => canBuild(g, at)) ?? all.find(at => canOpen(g, at)) ?? [...reached(g)].sort((a, b) => helps(b) - helps(a) || a - b)[0];
}
