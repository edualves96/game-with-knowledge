// The rules of a game of Mystery Footprint with a friend, without any screen. Two detectives follow the same footprints and get the same
// clues at the same time. It is enough that one of them gets a clue right. If both miss two clues of a footprint, the animal runs away.
// The database keeps what each one did, in order (database/together.sql), and both devices follow the same moves with these rules.
// A move that is not possible changes nothing. Ages are never told: the first footprint is easy for everybody, and the last one is the
// hardest. Each device only says whether the answer was right.

import { MISSES, STEPS, clueOf, fits, follow as track, newGame, toTurn } from './engine.js';
import { lucky } from '../together/luck.js';

export const RULES = 1; // goes up whenever the same moves would give another game, as when an animal or a clue changes. Devices with different rules do not play together
export const MOST = 2;
const HARDER = ['b1', 'b2', 'b2', 'b3']; // the footprints of a game, by the age for which they would be made
export const TRAILS = HARDER.length, CLUES = TRAILS * STEPS;
// The moves. The number of the clue, of all in the game, is added to the first two, so that a late answer does not count for another one.
// "away", "back" and "playFor" (100 + the seat) are the same in every game played together (js/together/room.js).
export const DO = { right: 1, wrong: 1 + CLUES, away: 90, back: 91, playFor: 100 };

// seats: who plays, by the number of their seat, which is also their colour.
export function begin(seats, luck) {
  const rng = lucky(luck), each = value => Object.fromEntries(seats.map(seat => [seat, value])), trails = [];
  let recent = [], used = [];
  for (const band of HARDER) {
    const maker = { ...newGame(band), found: [...recent], recent, used }, { animal, table, clues } = track(maker, rng);
    trails.push({ animal, table, clues, turned: [], step: 0, missed: 0 });
    recent = [...recent, animal];
    ({ used } = maker);
  }
  return {
    seats, trails,
    clue: 0,                  // of all in the game
    answers: each(null),      // to this clue: true, false, or null for whoever has not answered yet
    right: each(0), wrong: each(0),
    caught: [],               // whether they caught the animal of each footprint already followed
    away: [],
    over: false,
  };
}

// The animals to turn over with one of the clues of a footprint, whether or not the game is there yet.
export const goneAt = ({ table, clues }, step) => table.filter(id => clues.slice(0, step).every(clue => fits(clue, id)) && !fits(clues[step], id));

export const trailOf = g => g.trails[Math.min(TRAILS - 1, Math.floor(g.clue / STEPS))];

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
    if (what !== DO.back && !(what >= 1 && what < DO.right + 2 * CLUES)) return seen;
    if (g.away.includes(seat)) { g.away = g.away.filter(s => s !== seat); tell('back', seat); } // whatever they do, they are here
    const right = what < DO.wrong, clue = what - (right ? DO.right : DO.wrong);
    if (what === DO.back || clue !== g.clue || g.answers[seat] !== null) return seen;
    g.answers[seat] = right;
    g[right ? 'right' : 'wrong'][seat]++;
    tell('answer', seat, { clue, right });
  }

  // When everybody who is there has answered, on to the next clue.
  const answers = Object.values(g.answers), waiting = g.seats.some(s => g.answers[s] === null && !g.away.includes(s));
  if (waiting || answers.every(a => a === null)) return seen;
  const trail = trailOf(g), missed = !answers.includes(true), about = g.clue;
  if (missed) trail.missed++;
  trail.turned.push(...toTurn(trail));
  trail.step++;
  g.clue++;
  g.answers = Object.fromEntries(g.seats.map(s => [s, null]));
  tell('clue', null, { clue: about, missed });
  if (g.clue % STEPS) return seen;
  g.caught.push(trail.missed <= MISSES);
  tell('trail', null, { animal: trail.animal, caught: g.caught.at(-1) });
  if (g.clue === CLUES) { g.over = true; tell('over', null); }
  return seen;
}
export { clueOf };
