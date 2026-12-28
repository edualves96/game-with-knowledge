// The rules of Mystery Footprint, without any screen. Nine animals are on the table and one of them left the footprint. Each clue is
// true for that one: the player turns over all the others for which it is false, until only one is left.
// Everything is kept as ids and numbers, never as text, so a saved game can be shown in any language.

import { ANIMALS, CLUES, LEVELS, OWN_UNSURE } from './animals.js';

export const CARDS = 9, STEPS = 4; // animals on the table, and clues for each footprint
export const MISSES = 1;           // with more wrong clues than this, the animal runs away, and comes back another day
const OPEN = { b1: 1, b2: 2, b3: 3, b4: 3 }; // how many of the lists of animals each age begins with
const NEXT = 0.6;                  // the share of the open animals already found that opens the next list
const LEFT = [6, 4, 2, 1];         // about how many should be left after each clue
const TASTE = { b1: { 1: 1, 2: .4 }, b2: { 1: .7, 2: 1 }, b3: { 1: .25, 2: .8, 3: 1 }, b4: { 1: .1, 2: .7, 3: 1 } }; // which clues each age gets the most
const NOT = { b1: .1, b2: .3, b3: .6, b4: .6 }; // how often a clue says what the animal is not: harder for the youngest

const shuffle = (list, rng) => {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};

export const newGame = band => ({
  v: 1, band, right: 0, wrong: 0,
  found: [],   // the animals in the notebook, the newest at the end
  chased: 0,   // how many footprints were followed
  recent: [],  // the last animals looked for
  used: [],    // the last clues given
  trail: null, // the footprint being followed: { animal, table, clues, turned, step, missed, since }
});

/* The animals */

export function level(s) {
  let l = OPEN[s.band];
  while (l < LEVELS.length) {
    const open = LEVELS.slice(0, l).flat();
    if (open.filter(id => s.found.includes(id)).length < NEXT * open.length) break;
    l++;
  }
  return l;
}
export const openTo = s => LEVELS.slice(0, level(s)).flat();
export const whole = s => s.found.length === ANIMALS.length;

/* The clues. One is { id, yes }: "it has feathers", or with yes false "it has no feathers". The own clue of an animal is { own }. */

// Whether the clue is true for an animal, or null if it is better not to ask.
export function fits(clue, id) {
  if (clue.own) return clue.own === id ? true : OWN_UNSURE[clue.own]?.includes(id) ? null : false;
  const { yes, unsure } = CLUES[clue.id];
  return unsure.includes(id) ? null : yes.includes(id) === clue.yes;
}
const about = (id, animal) => ({ id, yes: CLUES[id].yes.includes(animal) });

// Four clues that lead from these animals to one, or null if this time it does not work out.
function plan(s, animal, table, rng) {
  const taste = TASTE[s.band], known = s.band === 'b1' ? Math.min(2, level(s)) : 3, clues = [];
  let left = table;
  for (let step = 0; step < STEPS - 1; step++) {
    const choices = Object.keys(CLUES).filter(id => taste[CLUES[id].level] && CLUES[id].level <= known && !CLUES[id].unsure.includes(animal) && !clues.some(c => c.id === id)).map(id => {
      const clue = about(id, animal), all = left.map(a => fits(clue, a));
      if (all.includes(null)) return null;
      const stay = all.filter(Boolean).length;
      if (stay === left.length || stay < STEPS - 1 - step) return null; // it has to turn some, and leave enough for the next ones
      const likes = taste[CLUES[id].level] * (s.used.includes(id) ? .3 : 1) * (clue.yes ? 1 : NOT[s.band]) / (1 + Math.abs(stay - LEFT[step]));
      return { clue, stay, likes: likes * (.4 + rng()) };
    }).filter(Boolean).sort((a, b) => b.likes - a.likes);
    if (!choices.length) return null;
    clues.push(choices[0].clue);
    left = left.filter(a => fits(choices[0].clue, a));
  }
  const last = { own: animal };
  if (left.length < 2 || left.some(a => fits(last, a) === null)) return null;
  return [...clues, last];
}

/* Following a footprint */

export function follow(s, rng = Math.random) {
  if (s.trail) return s.trail;
  const open = openTo(s), fresh = open.filter(id => !s.found.includes(id)), wanted = fresh.length ? fresh : open;
  const notNow = wanted.filter(id => !s.recent.includes(id)), animals = shuffle(notNow.length ? notNow : wanted, rng);
  for (let i = 0; ; i++) {
    const animal = animals[Math.floor(i / 40) % animals.length], table = shuffle([animal, ...shuffle(open.filter(id => id !== animal), rng).slice(0, CARDS - 1)], rng);
    const clues = plan(s, animal, table, rng);
    if (!clues) continue;
    s.trail = { animal, table, clues, turned: [], step: 0, missed: 0 };
    break;
  }
  s.recent = [...s.recent, s.trail.animal].slice(-5);
  s.used = [...s.used, ...s.trail.clues.flatMap(c => c.id ?? [])].slice(-9);
  return s.trail;
}

export const standing = trail => trail.table.filter(id => !trail.turned.includes(id));
export const clueOf = trail => trail.clues[trail.step] ?? null;
export const over = trail => trail.step >= STEPS;
export const caught = trail => over(trail) && trail.missed <= MISSES;
// The animals to turn over now.
export const toTurn = trail => over(trail) ? [] : standing(trail).filter(id => !fits(clueOf(trail), id));

// chosen: the animals the player turned over, or null when the time ran out. Right or wrong, the ones that do not fit are turned.
export function answer(s, chosen) {
  const { trail } = s;
  if (!trail || over(trail)) return null;
  const gone = toTurn(trail), right = !!chosen && chosen.length === gone.length && gone.every(id => chosen.includes(id));
  const result = { right, clue: clueOf(trail), step: trail.step, gone, kept: (chosen ?? []).filter(id => !gone.includes(id)) };
  s[right ? 'right' : 'wrong']++;
  if (!right) trail.missed++;
  trail.turned.push(...gone);
  trail.step++;
  delete trail.since;
  if (over(trail)) {
    s.chased++;
    result.caught = caught(trail);
    result.fresh = result.caught && !s.found.includes(trail.animal);
    if (result.fresh) s.found.push(trail.animal);
  }
  return result;
}

export function close(s) {
  if (!s.trail || !over(s.trail)) return false;
  s.trail = null;
  return true;
}

// Puts right what an older version may have saved in another way: a footprint that no longer makes sense is left behind.
export function prepare(s) {
  const { trail } = s, known = id => ANIMALS.includes(id);
  s.found = s.found.filter(known);
  if (!trail) return;
  const good = trail.table.every(known) && trail.clues.every(c => c.own ? known(c.own) : CLUES[c.id]) && trail.clues.every(c => fits(c, trail.animal));
  let left = trail.table;
  const works = good && trail.clues.every((c, i) => {
    if (i === trail.step && left.join() !== standing(trail).join()) return false;
    const all = left.map(id => fits(c, id));
    left = left.filter((_, k) => all[k]);
    return !all.includes(null) && all.includes(false);
  }) && left.length === 1;
  if (!works) s.trail = null;
}
