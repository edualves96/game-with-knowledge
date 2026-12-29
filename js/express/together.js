// The rules of a game of History Express with friends, without any screen. Two to four people put the same trains together, and take
// turns to place a wagon. The others guess where it goes while they wait. Whoever gets it right wins tickets.
// The database keeps what each one did, in order, with a number drawn there for each move (database/together.sql), and every device
// follows the same moves with these rules, so they all see the same train. A move out of turn changes nothing.
// Ages are never told: the device of whoever is playing chooses the wagon, and only says which event it is.

import { rightPlace } from './engine.js';
import { LEVELS, inTime, yearOf } from './events.js';
import { int, lucky } from '../together/luck.js';

export const RULES = 1; // goes up whenever the same moves would give another game, as when the lists of events change. Devices with different rules do not play together
export const MOST = 4, TRAINS = 3, EACH = 4;     // people, trains, and wagons to place in each. The turns can be shared by two, three or four people
const BEGIN = 2;                                 // wagons already on a train
export const PLACED = 2, GUESSED = 1;            // tickets for placing a wagon, and for a guess while you wait
// The moves. The number of the event is added to the first one, and to the guess whether the turn it was about is odd, so that a late one
// does not count for another turn. "away", "back" and "playFor" (100 + the seat) are the same in every game played together (js/together/room.js).
export const DO = { call: 1, right: 81, wrong: 82, guess: 83, away: 90, back: 91, playFor: 100 };
export const CALLS = LEVELS.flatMap(Object.keys);
const KNOWN = Object.keys(LEVELS[0]);            // the best known events: the trains begin with these

// No sums with decimals here: they could give something else on another device.
function twoWagons(used, rng) {
  const list = inTime(KNOWN.filter(id => !used.includes(id)));
  for (;;) {
    const a = int(rng, 0, list.length - 1), b = int(rng, 0, list.length - 1);
    if (b - a >= Math.floor(list.length / 3)) return [list[a], list[b]];
  }
}

// seats: who plays, by the number of their seat, which is also their colour.
export function begin(seats, luck) {
  const rng = lucky(luck), first = int(rng, 0, seats.length - 1), each = value => Object.fromEntries(seats.map(seat => [seat, value])), wagons = twoWagons([], rng);
  return {
    order: [...seats.slice(first), ...seats.slice(0, first)],
    wagons, next: null,        // the events on the train, in the order of time, and the one to place
    by: {},                    // who placed each one right
    used: [...wagons],         // all the events of this game so far
    turn: 0,                   // of all the game
    tickets: each(0), right: each(0), guesses: each(0),
    guessed: [],               // whose guess about the last wagon was right
    away: [],                  // for whom the game is playing
    over: false,
  };
}

export const playing = g => g.over ? null : g.order[g.turn % g.order.length];
// The train on the screen, counted from 1. It is still the same one while it leaves, after its last wagon.
export const trainOf = g => Math.floor((g.turn - (g.wagons.length === BEGIN + EACH)) / EACH) + 1;
export const fits = (g, id) => !g.used.includes(id) && g.wagons.every(w => yearOf(w) !== yearOf(id));
export const mayGuess = (g, seat, turn) => turn === g.turn - 1 && seat !== g.order[turn % g.order.length] && g.order.includes(seat) && !g.guessed.includes(seat);

// One move of the list: { seat, what, luck }. Returns what there is to see, one thing after the other, each with the game as it was then.
export function follow(g, { seat, what, luck }) {
  const seen = [], tell = (kind, more) => seen.push({ kind, ...more, game: structuredClone(g) }), rng = lucky(luck), turn = playing(g);
  if (!g.order.includes(seat)) return seen;
  const call = id => { g.next = id; g.used.push(id); tell('call', { who: turn }); };
  // The end of a turn: right or wrong, the wagon ends up where it belongs. how: 'auto' when the game plays for someone, who gets no tickets.
  const place = (right, how) => {
    const id = g.next, to = rightPlace(g), about = g.turn;
    g.wagons.splice(to, 0, id);
    g.next = null;
    if (right) { g.by[id] = turn; g.right[turn]++; g.tickets[turn] += PLACED; }
    g.guessed = [];
    g.turn++;
    if (g.turn === TRAINS * EACH) g.over = true;
    tell('done', { who: turn, id, to, right, how, about });
    if (g.turn % EACH) return;
    tell('left', {});
    if (!g.over) { g.wagons = twoWagons(g.used, rng); g.used.push(...g.wagons); }
  };

  if (what === DO.guess || what === DO.guess + 1) {
    const about = g.turn - 1;
    if (about < 0 || about % 2 !== what - DO.guess || !mayGuess(g, seat, about)) return seen;
    g.guessed.push(seat);
    g.guesses[seat]++;
    g.tickets[seat] += GUESSED;
    tell('guess', { who: seat });
  } else if (g.over) return seen;
  else if (what === DO.away || what === DO.back) {
    if (g.away.includes(seat) === (what === DO.away)) return seen;
    g.away = what === DO.away ? [...g.away, seat] : g.away.filter(s => s !== seat);
    tell(what === DO.away ? 'away' : 'back', { who: seat });
  } else if (what >= DO.playFor) {
    const who = what - DO.playFor;
    if (who !== turn || who === seat) return seen;
    if (!g.away.includes(who)) g.away.push(who);
    if (!g.next) { const free = CALLS.slice(0, KNOWN.length * 2).filter(id => fits(g, id)); call(free[int(rng, 0, free.length - 1)]); }
    place(false, 'auto');
  } else if (seat !== turn) return seen;
  else if (what >= DO.call && what < DO.call + CALLS.length && !g.next && fits(g, CALLS[what - DO.call])) call(CALLS[what - DO.call]);
  else if ((what === DO.right || what === DO.wrong) && g.next) place(what === DO.right, 'own');
  return seen;
}

// Who is ahead: the most tickets. More than one name first means a draw.
export function ranking(g) {
  const list = g.order.map(seat => ({ seat, tickets: g.tickets[seat], right: g.right[seat], guesses: g.guesses[seat] })).sort((a, b) => b.tickets - a.tickets);
  return list.map(p => ({ ...p, first: p.tickets === list[0].tickets }));
}
