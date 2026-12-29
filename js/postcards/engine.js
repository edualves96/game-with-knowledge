// The rules of Postcard Trail, without any screen. A trip lasts DAYS days, one question a day: a right answer takes you to
// the country you chose, a wrong one only costs the day. Nothing already earned is ever lost.
// Questions are kept as ids, never as text, so a saved one can be shown in any language.

import { ALMOST, ASK_LANGUAGE, COUNTRIES, FAMOUS_RIVERS, FLAG_FAMILIES, LAND, LANGUAGES, LEVEL_OF_BAND, MAPS, RIVERS, SAME_NAME, SEA, TINY, TWINS } from './facts.js';
import { CENTRES } from './map.js';

export const DAYS = 12;
export const OPTIONS = 3;         // countries on offer at each stop
export const FAR = { b1: 3 };     // the longest way to a mailbox, in countries, or else:
const FURTHEST = 4;
const NEXT_LEVEL = 0.8;           // the share of the stamps of a group that opens the next one
const EXTRA = 0.3;                // how often older players get a question with no stamp
export const MARKS = ['place', 'capital', 'flag'];
export const KINDS = ['find', 'name', 'capital', 'flag', 'border', 'language', 'river', 'shape'];
export const markOf = kind => kind === 'find' || kind === 'name' ? 'place' : MARKS.includes(kind) ? kind : null;

const shuffle = (list, rng) => {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};
const pick = (list, rng) => list[Math.floor(rng() * list.length)];

/* The map */

export const marksFor = id => SAME_NAME.includes(id) ? MARKS.filter(m => m !== 'capital') : MARKS;
export const near = id => [...LAND[id], ...SEA[id]];
const apart = (a, b) => Math.hypot(CENTRES[a][0] - CENTRES[b][0], CENTRES[a][1] - CENTRES[b][1]);
const closest = (id, list) => [...list].sort((a, b) => apart(id, a) - apart(id, b));

// 0 is north, 1 north-east, and so on clockwise. The map is drawn so that north is straight up.
export function wind(from, to) {
  const [x, y] = CENTRES[from], [u, v] = CENTRES[to];
  return (Math.round(Math.atan2(u - x, y - v) / (Math.PI / 4)) + 8) % 8;
}

// How many countries away each one is, passing only through those that take part.
export function distances(from, open) {
  const steps = { [from]: 0 }, queue = [from];
  for (const id of queue) for (const n of near(id)) if (open.includes(n) && !(n in steps)) { steps[n] = steps[id] + 1; queue.push(n); }
  return steps;
}

/* The passport */

export const world = s => MAPS[s.map]; // the part of the world of the trips of now

const has = (s, id, mark) => !!s.marks[id]?.includes(mark);
export const earned = (s, ids = world(s).countries) => ids.reduce((n, id) => n + (s.marks[id]?.length ?? 0), 0);
export const possible = ids => ids.reduce((n, id) => n + marksFor(id).length, 0);
export const knows = (s, id) => marksFor(id).every(m => has(s, id, m));

// 1 to 3: which groups of countries take part.
export function level(s) {
  const { levels } = world(s);
  let l = LEVEL_OF_BAND[s.band];
  while (l < levels.length && levels.slice(0, l).every(ids => earned(s, ids) >= NEXT_LEVEL * possible(ids))) l++;
  return l;
}
export const openTo = s => world(s).levels.slice(0, level(s)).flat();

/* A game */

// What each map has for itself. The passport is one for the whole world.
const untouched = map => ({ at: MAPS[map].home, to: null, trips: 0, best: 0, whole: false });

export const newGame = (band, map = 'eu') => ({
  v: 1, band, map, right: 0, wrong: 0, ...untouched(map),
  apart: {},       // how the trips on the other maps were left: { eu: { at, to, trips, best, whole } }
  been: [MAPS[map].home], // countries, in the order of the first visit
  marks: {},       // the stamps of the passport: { fr: ['place', 'flag'] }
  again: {},       // mixed up, and in which trip: { 'fr.capital': 2 }
  cards: [],       // countries where a postcard was delivered
  last: null,      // the last thing asked
  trip: null, report: null,
});

export const phase = s => s.report ? 'report' : s.trip ? 'trip' : 'passport';

// Goes to another part of the world, between two trips. There everything is as it was left.
export function moveTo(s, map) {
  if (!MAPS[map] || map === s.map || phase(s) !== 'passport') return false;
  const own = s.apart[map] ?? untouched(map);
  s.apart[s.map] = Object.fromEntries(Object.keys(own).map(key => [key, s[key]]));
  delete s.apart[map];
  Object.assign(s, own, { map });
  if (!s.been.includes(s.at)) s.been.push(s.at);
  return true;
}

// What there is still to learn about a country. Something mixed up only counts from the next trip on.
const waiting = (s, id) => MARKS.filter(m => s.again[`${id}.${m}`] < s.trips);
const missing = (s, id) => marksFor(id).filter(m => !has(s, id, m));
const need = (s, id) => 3 * waiting(s, id).length + missing(s, id).length;

// Where the next postcard goes: not too close, and rather somewhere new or with something to learn.
function address(s, rng) {
  const open = openTo(s), steps = distances(s.at, open), far = FAR[s.band] ?? FURTHEST;
  const all = open.filter(id => steps[id] >= 2 && steps[id] <= far);
  const worth = id => (s.cards.includes(id) ? 0 : 4) + need(s, id) + 2 * rng();
  // The first one is close, to see how it works.
  const within = s.cards.length ? all : all.filter(id => steps[id] === 2), fresh = within.filter(id => need(s, id) || !s.cards.includes(id)), list = fresh.length ? fresh : within;
  const some = shuffle(list.length ? list : open.filter(id => id !== s.at), rng).slice(0, 8);
  return some.sort((a, b) => worth(b) - worth(a))[0];
}

export function setOff(s, rng = Math.random) {
  if (phase(s) !== 'passport') return false;
  s.trips++;
  s.trip = { day: 0, path: [s.at], done: [], news: [], missed: [], options: null, question: null };
  s.to ??= address(s, rng);
  prepare(s, rng);
  return true;
}

// Makes sure that there is something to choose from, or a question to answer. Asking twice changes nothing.
export function prepare(s, rng = Math.random) {
  const { trip } = s;
  if (!trip) return null;
  if (trip.question && !exists(trip.question)) trip.question = null;
  const open = openTo(s), good = id => near(s.at).includes(id) && open.includes(id);
  if (trip.question || (trip.options?.length && trip.options.every(good))) return trip;
  trip.options = ways(s, open, rng);
  return trip;
}

// The countries on offer from here: always one on the shortest way to the mailbox, and then rather those with something to learn.
// open: the countries that take part.
export function ways(s, open, rng = Math.random) {
  const around = near(s.at).filter(id => open.includes(id)), steps = distances(s.to, open);
  const best = Math.min(...around.map(id => steps[id]));
  const way = around.includes(s.to) ? s.to : shuffle(around.filter(id => steps[id] === best), rng).sort((a, b) => need(s, b) - need(s, a))[0];
  const others = shuffle(around.filter(id => id !== way), rng).sort((a, b) => Math.sign(need(s, b)) - Math.sign(need(s, a)));
  return shuffle([way, ...others.slice(0, OPTIONS - 1)], rng);
}

// how: 'name' if it was chosen by its name, 'map' if it was pointed at on the map.
export function choose(s, id, how = 'name', rng = Math.random) {
  if (!s.trip?.options?.includes(id) || s.trip.question) return null;
  return s.trip.question = makeQuestion(s, id, how, rng);
}

/* Questions */

// Some more countries to go with one: from those that take part, never the ones in not.
function company(s, id, not, rng, { of = 6, big = true } = {}) {
  const open = openTo(s).filter(x => x !== id && !not.includes(x) && !(big && TINY.includes(x)));
  return shuffle(closest(id, open).slice(0, of), rng);
}

const make = {
  // Which of the four on the map is it? They must not be on top of each other.
  find(s, id, rng) {
    const list = [id], open = company(s, id, [s.at], rng, { of: 14, big: !TINY.includes(id) });
    for (let gap = 0.24; list.length < 4; gap /= 1.5) {
      for (const x of open) {
        if (list.length === 4 || list.includes(x)) continue;
        const all = [...list, x], between = all.flatMap((a, i) => all.slice(i + 1).map(b => apart(a, b)));
        if (Math.min(...between) >= gap * Math.max(...between)) list.push(x);
      }
    }
    return list;
  },
  name: (s, id, rng) => [id, ...company(s, id, [s.at], rng).slice(0, 3)],
  // The other cities of the country for older players, other capitals for younger ones.
  capital(s, id, rng) {
    if (s.band === 'b3' || s.band === 'b4') return [0, ...shuffle([1, 2, 3], rng)].map(n => `${id}.${n}`);
    return [id, ...company(s, id, SAME_NAME, rng, { of: s.band === 'b1' ? 20 : 9 }).slice(0, 3)].map(x => `${x}.0`);
  },
  flag(s, id, rng) {
    const list = [id], alike = s.band === 'b1' ? 0 : s.band === 'b2' ? 1 : 2, fits = x => !list.includes(x) && !list.some(y => TWINS[y].includes(x));
    const family = shuffle(FLAG_FAMILIES.filter(f => f.includes(id)).flat(), rng), all = shuffle(openTo(s), rng);
    for (const x of family) if (list.length <= alike && fits(x)) list.push(x);
    for (const x of all) if (list.length < 4 && fits(x)) list.push(x);
    return list;
  },
  border(s, id, rng) {
    const here = [...LAND[id]], open = openTo(s);
    const right = pick(here.filter(x => open.includes(x)), rng);
    return right && [right, ...company(s, id, [...here, ...ALMOST[id], s.at], rng, { of: 9 }).slice(0, 3)];
  },
  language(s, id, rng) {
    const right = ASK_LANGUAGE[id] && pick(ASK_LANGUAGE[id], rng);
    const others = [...new Set(closest(id, world(s).countries).map(x => LANGUAGES[x][0]))].filter(l => !LANGUAGES[id].includes(l));
    return right && [right, ...shuffle(others.slice(0, 8), rng).slice(0, 3)];
  },
  river(s, id, rng) {
    if (!RIVERS[id] || !has(s, id, 'capital') || (s.band === 'b3' && !FAMOUS_RIVERS.includes(id))) return null;
    const others = world(s).rivers.filter(r => !RIVERS[id].includes(r));
    return [RIVERS[id][0], ...shuffle(others, rng).slice(0, 3)];
  },
  shape: (s, id, rng) => id === 'ru' || TINY.includes(id) ? null : [id, ...company(s, id, ['ru'], rng, { of: 12 }).slice(0, 3)],
};
const EXTRAS = ['border', 'language', 'river', 'shape'];

export function makeQuestion(s, id, how, rng = Math.random) {
  const older = s.band === 'b3' || s.band === 'b4', build = kind => {
    const opts = make[kind](s, id, rng);
    if (!opts) return null;
    const order = shuffle(opts, rng);
    return { cat: 'geo', kind, of: id, opts: order, right: order.indexOf(opts[0]) };
  };
  const place = how === 'map' ? 'name' : 'find', kindOf = mark => mark === 'place' ? place : mark;
  const fresh = marks => { const other = marks.filter(m => `${id}.${m}` !== s.last); return other.length ? other : marks; }; // not the same thing twice in a row
  const extras = () => older ? shuffle(EXTRAS, rng).filter(k => `${id}.${k}` !== s.last).map(build).find(Boolean) : null;

  const again = fresh(waiting(s, id)), todo = fresh(missing(s, id));
  if (again.length) return build(kindOf(pick(again, rng)));
  if (todo.length) {
    // Children begin with the map and the flag. The capital comes last.
    const first = s.band === 'b1' && todo.length > 1 ? todo.filter(m => m !== 'capital') : todo;
    return (rng() < EXTRA && extras()) || build(kindOf(pick(first, rng)));
  }
  return (rng() < 2 * EXTRA && extras()) || build(kindOf(pick(fresh(marksFor(id)), rng)));
}

// False for a question saved by an older version that this one cannot show.
export const exists = q => KINDS.includes(q.kind) && COUNTRIES.includes(q.of) && q.opts?.length === 4 && q.right >= 0;

/* Answers */

// choice: the number of the option, or null when the time ran out.
export function answer(s, choice, rng = Math.random) {
  const { trip } = s, q = trip?.question;
  if (!q) return null;
  const right = choice === q.right, mark = markOf(q.kind), key = `${q.of}.${mark ?? q.kind}`;
  const result = { right, correct: q.right, from: s.at, stamp: null, delivered: null, first: false, opened: false, over: false };
  const before = level(s);
  s[right ? 'right' : 'wrong']++;
  s.last = key;
  trip.day++;
  trip.question = trip.options = null;

  if (right) {
    s.at = q.of;
    trip.path.push(q.of);
    if (!s.been.includes(q.of)) s.been.push(q.of);
    if (mark) {
      delete s.again[key];
      if (!has(s, q.of, mark)) { (s.marks[q.of] ??= []).push(mark); trip.news.push(key); result.stamp = mark; }
    }
    if (s.at === s.to) {
      result.delivered = s.to;
      result.first = !s.cards.includes(s.to);
      if (result.first) s.cards.push(s.to);
      trip.done.push(s.to);
      s.to = null;
      s.to = address(s, rng);
    }
  } else {
    if (mark) s.again[key] = s.trips;
    if (mark && !trip.missed.includes(key)) trip.missed.push(key);
  }
  result.opened = level(s) > before;

  if (trip.day >= DAYS) {
    result.over = true;
    const { path, done, news, missed } = trip, record = done.length > s.best;
    s.best = Math.max(s.best, done.length);
    const whole = !s.whole && earned(s) === possible(world(s).countries);
    s.whole ||= whole;
    s.report = { path, done, news, missed, record: record && s.trips > 1, whole };
    s.trip = null;
  } else prepare(s, rng);
  return result;
}

export function closeReport(s) { s.report = null; }
