// The rules of a match of Tactical Knowledge between two friends, without any screen. Whoever has the ball chooses a side, and the other
// chooses the side to close, without knowing. Then both answer a question at the same time. A right answer takes the ball forward, or
// into the goal, unless the other closed that side and also got it right. The database keeps what each one did, in order
// (database/together.sql), and both devices follow the same moves with these rules. A move that is not possible changes nothing.
// Ages are never told: each device chooses its own questions, and only says the side and whether the answer was right.

import { int, lucky } from '../together/luck.js';

export const RULES = 1; // goes up whenever the same moves would give another match. Devices with different rules do not play together
export const MOST = 2;
export const HALF = 7, MOMENTS = 2 * HALF; // questions for each one in each half, and in the match
export const STEPS = 2;                    // right answers for a goal: a pass and a shot
export const KICKS = 5;                    // penalties for each one, at most, after a draw. It ends as soon as one is ahead with the same number of kicks
// The moves. What is added to the first one: the side, 2 if the answer was right, and 4 times the number of the question (after ROUND it
// begins again), so that a late answer does not count for another one. "away", "back" and "playFor" (100 + the seat) are the same in every
// game played together (js/together/room.js).
export const DO = { answer: 1, away: 90, back: 91, playFor: 100 };
export const ROUND = 20;
export const say = (moment, side, right) => DO.answer + side + (right ? 2 : 0) + 4 * (moment % ROUND);

// seats: who plays, by the number of their seat, which is also their colour.
export function begin(seats, luck) {
  const each = value => Object.fromEntries(seats.map(seat => [seat, value])), first = seats[int(lucky(luck), 0, 1)];
  return {
    seats, first,             // who has the ball in the first half. In the second one, it is the other
    ball: first, step: 0,     // who has it, and how many passes so far
    moment: 0,                // questions so far, for each one
    answers: each(null),      // to this one: { side, right }, or null for whoever has not answered yet. Sides as seen by whoever attacks
    goals: each(0), right: each(0),
    penalties: false, kicks: each(0), scored: each(0), // after a draw
    away: [],
    over: false,
  };
}

export const rival = (g, seat) => g.seats.find(s => s !== seat);
export const isShot = g => g.penalties || g.step === STEPS - 1;
export const secondHalf = g => g.moment >= HALF;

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
    if (what !== DO.back && !(what >= DO.answer && what < DO.answer + 4 * ROUND)) return seen;
    if (g.away.includes(seat)) { g.away = g.away.filter(s => s !== seat); tell('back', seat); } // whatever they do, they are here
    const said = what - DO.answer, side = said % 2, right = said % 4 >= 2;
    if (what === DO.back || Math.floor(said / 4) !== g.moment % ROUND || g.answers[seat]) return seen;
    g.answers[seat] = { side, right };
    if (right) g.right[seat]++;
    tell('answer', seat);
  }

  // When everybody who is there has answered, the ball moves.
  if (g.seats.some(s => !g.answers[s] && !g.away.includes(s)) || g.seats.every(s => !g.answers[s])) return seen;
  const who = g.ball, other = rival(g, who), { answers, step, penalties, moment } = g, shot = isShot(g), mine = answers[who], theirs = answers[other];
  const closed = !!mine && theirs?.side === mine.side, stopped = !!mine?.right && closed && theirs.right, through = !!mine?.right && !stopped;
  if (shot && penalties) { g.kicks[who]++; if (through) g.scored[who]++; } else if (shot && through) g.goals[who]++;
  if (through && !shot) g.step++;
  else [g.ball, g.step] = [other, 0];
  g.moment++;
  g.answers = Object.fromEntries(g.seats.map(s => [s, null]));

  let next = null; // what comes after it: the second half, the penalties, or the end
  if (g.moment === HALF) [g.ball, g.step, next] = [rival(g, g.first), 0, 'half'];
  if (g.moment === MOMENTS) {
    if (g.goals[who] !== g.goals[other]) g.over = true;
    else [g.penalties, g.ball, g.step, next] = [true, g.first, 0, 'penalties'];
  } else if (penalties && g.kicks[who] === g.kicks[other] && (g.scored[who] !== g.scored[other] || g.kicks[who] === KICKS)) g.over = true;
  // how: goal, pass, stopped by the other, or missed. side: the one of the attack, or nothing if there was no answer.
  tell('moment', who, { about: moment, how: through ? shot ? 'goal' : 'pass' : stopped ? 'stopped' : 'missed', shot, step, penalties, side: mine?.side ?? null, closed, next });
  if (g.over) tell('over', null);
  return seen;
}

// Who is ahead: the most goals, and then the penalties. Both first means a draw.
export function ranking(g) {
  const list = g.seats.map(seat => ({ seat, goals: g.goals[seat], scored: g.scored[seat], right: g.right[seat] })).sort((a, b) => b.goals - a.goals || b.scored - a.scored);
  return list.map(p => ({ ...p, first: p.goals === list[0].goals && p.scored === list[0].scored }));
}
