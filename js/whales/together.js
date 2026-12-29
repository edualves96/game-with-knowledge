// The rules of a game of Times Table Ahoy with a friend, without any screen. Each one hides four whales, and looks for the ones of the
// other. Both play at the same time, with the same number of sums, so nobody has to hurry: whoever finds more whales wins, and then
// whoever needed fewer sums. The database keeps what each one did, in order (database/together.sql), and both devices follow the same
// moves with these rules. A move that is not possible changes nothing.
// Ages are never told: each device chooses its own numbers for the sea, and only says which square it was and whether the answer was right.

import { SIDE, WHALES, beside, count, foggy, hide, open, over, squares, whaleAt, found } from './engine.js';
import { lucky } from '../together/luck.js';

export const RULES = 1; // goes up whenever the same moves would give another game. Devices with different rules do not play together
export const MOST = 2;
export const SUMS = 24; // for each one
const ALL = SIDE * SIDE;
// The moves. While hiding, a whale begins in the square added to the first one, or to the second one when it swims downwards. After that,
// the square looked at is added to "right" or "wrong". "away", "back" and "playFor" (100 + the seat) are the same in every game
// played together (js/together/room.js).
export const DO = { hide: 1, down: 1 + ALL, right: 1, wrong: 1 + ALL, away: 90, back: 91, playFor: 100 };

// seats: who plays, by the number of their seat, which is also their colour.
export function begin(seats) {
  const each = value => Object.fromEntries(seats.map(seat => [seat, value()]));
  return {
    seats,
    seas: each(() => ({ whales: [], seen: [], fog: null, asked: 0, right: 0 })), // the sea where each one hides their whales, and what the other saw there
    away: [],
    over: false,
  };
}

export const rival = (g, seat) => g.seats.find(s => s !== seat);
export const hidden = (g, seat) => g.seas[seat].whales.length === WHALES.length;
export const ready = g => g.seats.every(seat => hidden(g, seat));
// What someone has looked for: the sea of the other.
export const searched = (g, seat) => g.seas[rival(g, seat)];
export const finished = (g, seat) => { const sea = searched(g, seat); return ready(g) && (over(sea) || sea.asked >= SUMS); };

// Whether a whale can be there with the others: inside the sea, and touching none, except at the corners.
export function room(whales, { at, down, size }) {
  if (!Number.isInteger(at) || at < 0 || (down ? Math.floor(at / SIDE) : at % SIDE) + size > SIDE || at >= ALL) return false;
  const taken = new Set(whales.flatMap(squares));
  return squares({ at, down, size }).every(x => !taken.has(x) && !beside(x).some(y => taken.has(y)));
}

// One move of the list: { seat, what, luck }. Returns what there is to see.
export function follow(g, { seat, what, luck }) {
  const seen = [], tell = (kind, who, more) => seen.push({ kind, who, ...more });
  if (g.over || !g.seats.includes(seat)) return seen;
  const anyhow = who => { if (!hidden(g, who)) { g.seas[who].whales = hide(lucky(luck), () => 0); tell('hidden', who); } };
  const leave = who => { g.away.push(who); tell('away', who); anyhow(who); };
  const back = () => { if (g.away.includes(seat)) { g.away = g.away.filter(s => s !== seat); tell('back', seat); } }; // whatever they do, they are here

  if (what >= DO.playFor) {
    const who = what - DO.playFor;
    if (who === seat || !g.seats.includes(who) || g.away.includes(who)) return seen;
    leave(who);
  } else if (what === DO.away) {
    if (g.away.includes(seat)) return seen;
    leave(seat);
  } else if (what === DO.back) back();
  else if (what < 1 || what > 2 * ALL) return seen;
  else if (!hidden(g, seat)) {
    const mine = g.seas[seat].whales, down = what >= DO.down, whale = { at: what - (down ? DO.down : DO.hide), down, size: WHALES[mine.length] };
    back();
    if (!room(mine, whale)) return seen;
    mine.push(whale);
    if (hidden(g, seat)) tell('hidden', seat);
  } else {
    back();
    if (!ready(g) || finished(g, seat)) return seen;
    const sea = searched(g, seat), right = what < DO.wrong, at = what - (right ? DO.right : DO.wrong);
    if (!open(sea, at)) return seen;
    sea.asked++;
    sea.fog = right ? null : at;
    if (right) { sea.right++; sea.seen.push(at); }
    const whale = right ? whaleAt(sea, at) : -1;
    tell('look', seat, { at, right, whale, whole: whale >= 0 && found(sea, sea.whales[whale]) });
    if (finished(g, seat)) tell('finished', seat);
  }
  // It ends when both have finished, or whoever is still there.
  if (ready(g) && g.away.length < g.seats.length && g.seats.every(s => finished(g, s) || g.away.includes(s))) { g.over = true; tell('over', null); }
  return seen;
}

// Who is ahead: the most whales, and then the fewest sums. Whoever left in the middle counts as having used them all.
export function ranking(g) {
  const list = g.seats.map(seat => { const sea = searched(g, seat); return { seat, whales: count(sea), sums: sea.asked, right: sea.right, spent: finished(g, seat) ? sea.asked : SUMS }; });
  list.sort((a, b) => b.whales - a.whales || a.spent - b.spent);
  return list.map(p => ({ ...p, first: p.whales === list[0].whales && p.spent === list[0].spent }));
}
