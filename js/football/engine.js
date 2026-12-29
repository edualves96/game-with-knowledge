// The rules of Tactical Knowledge. No page here, so everything can be tested by itself.

import { BONUS, CLUBS, CUP, LOOKS, MATCH, RIVALS, STARS, STARS_NEEDED } from './config.js';
import { CATEGORIES } from '../config.js';
import { drawQuestion, exists, markSeen, pickQuestion } from '../questions/index.js';

const LAST = CLUBS.length - 1;

export function newCareer(band) {
  return {
    v: 1, band, club: 0, stars: 0, coins: 0,
    look: { skin: 1, hair: 'short', boots: 'black', cheer: 'jump' }, owned: [],
    rival: -1,
    cup: { won: 0, lost: 0 }, // rounds won, and matches lost in this round
    cups: 0,                  // lifted so far
    match: null,              // { rival, asked, us, them, ball, step, options, side, question }
    report: null,             // how the last match went, until the player has read it
    seen: [], lastCat: null,
    right: 0, wrong: 0, played: 0, wins: 0, goals: 0,
  };
}

export const inCup = state => state.club === LAST;
export const invited = state => !inCup(state) && state.stars >= STARS_NEEDED;

// Where the career stands: a match, its result, an invitation from a better club, or at the club between matches.
export const phase = state => state.match ? 'match' : state.report ? 'report' : invited(state) ? 'invited' : 'club';

// Right answers for a goal of ours, and wrong ones for a goal of theirs.
export function steps(state) {
  const { won, lost } = state.cup;
  if (!inCup(state) || !lost) return { ours: CLUBS[state.club].steps, theirs: MATCH.theirSteps };
  return { ours: CUP.helpedSteps, theirs: MATCH.theirSteps + Math.min(lost, CUP.maxHelp) };
}

export const nextRival = state => inCup(state) ? state.cup.won : (state.rival + 1) % RIVALS;

export function kickOff(state) {
  if (phase(state) !== 'club') return;
  state.rival = nextRival(state);
  state.match = { rival: state.rival, asked: 0, us: 0, them: 0, ball: 'us', step: 0, options: null, side: null, question: null };
}

export const isShot = state => state.match.ball === 'us' && state.match.step === steps(state).ours - 1;
export const goldenGoal = state => state.match.asked >= MATCH.questions;

// Two questions of different subjects, for the player to choose one.
export function pair(state, rng = Math.random, which = {}) {
  const one = pickQuestion(state, rng, which);
  return [one, pickQuestion(state, rng, { ...which, besides: one })];
}

// Gets the next question ready. With the ball, the player first picks one of two subjects.
// Whatever is waiting stays until it is answered: closing the game is not a way out.
// which: what to draw from, as in js/questions/index.js.
export function prepare(state, rng = Math.random, which = {}) {
  const m = state.match, { only = CATEGORIES } = which;
  // Not if it was removed from the files since then, or if nobody has seen it yet and its subject is no longer wanted.
  const good = question => exists(question) && (question.since || only.includes(question.cat));
  if (m.question && !good(m.question)) m.question = null;
  const same = m.options?.[0].cat === m.options?.[1].cat && only.length > 1; // from when there was only one subject
  if (m.options && (same || !m.options.every(good))) m.options = null;
  if (m.question || m.options) return m;
  if (m.ball === 'them') {
    m.question = drawQuestion(state, rng, which);
  } else {
    m.options = pair(state, rng, which);
  }
  return m;
}

export function choose(state, side) {
  const m = state.match;
  if (m.question || !m.options?.[side]) return;
  m.question = m.options[side];
  m.side = side;
  m.options = null;
  markSeen(state, m.question);
}

// What happened: pass, goal, lost (the ball), saved, won (the ball back), closer (they are), conceded.
export function answer(state, choice) {
  const m = state.match, { question } = m;
  if (!question) return null;
  const right = choice === question.right, shot = isShot(state), { theirs } = steps(state);
  state[right ? 'right' : 'wrong'] += 1;
  const result = { right, correct: question.right, side: m.side, ball: m.ball, step: m.step };

  if (m.ball === 'us') {
    result.event = right ? (shot ? 'goal' : 'pass') : shot ? 'saved' : 'lost';
    if (result.event === 'pass') m.step += 1;
    else { m.ball = 'them'; m.step = 0; }
  } else {
    result.event = right ? 'won' : m.step === theirs - 1 ? 'conceded' : 'closer';
    if (result.event === 'closer') m.step += 1;
    else { m.ball = 'us'; m.step = 0; }
  }
  if (result.event === 'goal') m.us += 1;
  if (result.event === 'conceded') m.them += 1;

  m.asked += 1;
  m.question = m.options = m.side = null;
  result.over = m.asked >= MATCH.questions && !(inCup(state) && m.us === m.them);
  if (result.over) finish(state);
  return result;
}

// Everything a match brings is settled at once, so closing the game cannot lose it or count it twice.
function finish(state) {
  const { us, them, rival } = state.match, { salary } = CLUBS[state.club];
  const result = us > them ? 'win' : us === them ? 'draw' : 'loss';
  const pay = { salary, goals: Math.round(us * BONUS.goal * salary), win: result === 'win' ? Math.round(BONUS.win * salary) : 0 };
  const report = { us, them, rival, club: state.club, result, pay, stars: 0, cup: null };
  state.coins += pay.salary + pay.goals + pay.win;
  state.played += 1;
  state.goals += us;
  if (result === 'win') state.wins += 1;

  if (!inCup(state)) {
    report.stars = Math.min(STARS[result], STARS_NEEDED - state.stars);
    state.stars += report.stars;
  } else if (result === 'win') {
    report.round = state.cup.won;
    state.cup = { won: state.cup.won + 1, lost: 0 };
    report.cup = 'through';
    if (state.cup.won === CUP.rounds) {
      report.cup = 'champion';
      state.cups += 1;
      state.cup = { won: 0, lost: 0 }; // and there is always another cup
    }
  } else {
    report.round = state.cup.won;
    report.cup = 'again';
    state.cup.lost += 1;
  }
  state.match = null;
  state.report = report;
}

export function closeReport(state) { state.report = null; }

export function sign(state) {
  if (phase(state) !== 'invited') return false;
  state.club += 1;
  state.stars = 0;
  state.rival = -1;
  return true;
}

/* Looks */

export const has = (state, kind, id) => LOOKS[kind][id] === 0 || state.owned.includes(`${kind}:${id}`);

// Wears something, buying it first if needed. False if there are not enough coins.
export function wear(state, kind, id) {
  if (!has(state, kind, id)) {
    if (!(state.coins >= LOOKS[kind][id])) return false;
    state.coins -= LOOKS[kind][id];
    state.owned.push(`${kind}:${id}`);
  }
  state.look[kind] = id;
  return true;
}
