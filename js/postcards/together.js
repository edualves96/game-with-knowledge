// The rules of a game of Postcard Trail with friends, without any screen. Two to four people set off from the same country with the same
// postcards, and travel at the same time, each on a way of their own. Everybody has the same number of days, so nobody has to hurry:
// whoever delivers more postcards wins, and then whoever got more answers right. The database keeps what each one did, in order
// (database/together.sql), and every device follows the same moves with these rules. A move that is not possible changes nothing.
// Ages are never told: everybody travels through the best known countries, with questions for their own age, and each device only says
// where the answer took them, or that they stayed.

import { DAYS, distances, near } from './engine.js';
import { MAPS } from './facts.js';
import { int, lucky } from '../together/luck.js';

// One number for each part of the world, which is also how the others find out where the trip is. It changes, always to one never used before,
// whenever the same moves would give another game, as when the countries that take part change. Devices with different rules do not play together.
export const RULES = { eu: 1, af: 2 };
export const mapOf = rules => Object.keys(RULES).find(map => RULES[map] === rules);
export const MOST = 4;
export const OPEN = Object.fromEntries(Object.entries(MAPS).map(([map, { levels }]) => [map, levels[0]])); // the countries of the game, the same for everybody
const BAG = DAYS / 2 + 1;      // postcards: every way is at least two countries long, so nobody can run out of them
// The moves. The number of the country is added to the first one. "away", "back" and "playFor" (100 + the seat) are the same in every
// game played together (js/together/room.js).
export const DO = { arrive: 1, stay: 41, away: 90, back: 91, playFor: 100 };

// seats: who plays, by the number of their seat, which is also their colour.
export function begin(seats, luck, map = 'eu') {
  const rng = lucky(luck), open = OPEN[map], each = value => Object.fromEntries(seats.map(seat => [seat, value()])), start = open[int(rng, 0, open.length - 1)], bag = [];
  for (let from = start; bag.length < BAG; from = bag.at(-1)) {
    const steps = distances(from, open), far = bag.length ? 3 : 2; // the first one is close
    const list = open.filter(id => steps[id] >= 2 && steps[id] <= far && id !== start && !bag.includes(id));
    bag.push(list[int(rng, 0, list.length - 1)]);
  }
  return {
    seats, map, start, bag,       // everybody delivers the postcards in the same order
    path: each(() => [start]),    // the countries where each one has been, in order
    days: each(() => 0),          // already gone
    cards: each(() => 0),         // delivered
    away: [],
    over: false,
  };
}

export const at = (g, seat) => g.path[seat].at(-1);
export const to = (g, seat) => g.bag[g.cards[seat]];
export const right = (g, seat) => g.path[seat].length - 1;
export const finished = (g, seat) => g.days[seat] >= DAYS;

// One move of the list: { seat, what, luck }. Returns what there is to see.
export function follow(g, { seat, what }) {
  const seen = [], tell = (kind, who, more) => seen.push({ kind, who, ...more });
  if (g.over || !g.seats.includes(seat)) return seen;
  if (what >= DO.playFor) {
    const who = what - DO.playFor;
    if (who === seat || !g.seats.includes(who) || g.away.includes(who)) return seen;
    g.away.push(who);
    tell('away', who);
  } else if (what === DO.away) {
    if (g.away.includes(seat)) return seen;
    g.away.push(seat);
    tell('away', seat);
  } else {
    const place = OPEN[g.map][what - DO.arrive];
    if (what !== DO.back && what !== DO.stay && !place) return seen;
    if (g.away.includes(seat)) { g.away = g.away.filter(s => s !== seat); tell('back', seat); } // whatever they do, they are here
    if (what === DO.back || finished(g, seat) || (place && !near(at(g, seat)).includes(place))) return seen;
    g.days[seat]++;
    if (!place) tell('stay', seat);
    else {
      const there = place === to(g, seat);
      g.path[seat].push(place);
      if (there) g.cards[seat]++;
      tell(there ? 'card' : 'go', seat, { place });
    }
    if (finished(g, seat)) tell('finished', seat);
  }
  // It ends when everybody has finished, or whoever is still there.
  if (g.away.length < g.seats.length && g.seats.every(s => finished(g, s) || g.away.includes(s))) { g.over = true; tell('over', null); }
  return seen;
}

// Who is ahead: the most postcards, and then the most right answers. More than one first means a draw.
export function ranking(g) {
  const list = g.seats.map(seat => ({ seat, cards: g.cards[seat], right: right(g, seat), days: g.days[seat] })).sort((a, b) => b.cards - a.cards || b.right - a.right);
  return list.map(p => ({ ...p, first: p.cards === list[0].cards && p.right === list[0].right }));
}
