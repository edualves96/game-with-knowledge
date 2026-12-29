// The rules of History Express, without any screen. A train leaves with its wagons in the order of time, and each wagon is an event.
// Two are already there. The player finds the place of the next ones, and those placed right go into the timeline.
// Everything is kept as ids and numbers, never as text, so a saved game can be shown in any language.

import { ALL, EVENTS, LEVELS, apart, inTime, yearOf } from './events.js';

export const FIRST = 2, PLACED = 5;           // wagons already on the train, and wagons to place
const OPEN = { b1: 1, b2: 2, b3: 3, b4: 3 };  // how many of the lists of events each age begins with
const NEXT = 0.6;                             // the share of the open events already placed that opens the next list
const CLOSE = { b1: .45, b2: .25, b3: .12, b4: .05 }; // no two wagons closer in time than this (see apart, in js/express/events.js)
const UNSURE = .1;                            // and at least this, when one of the two has no exact date
const HARD = { b1: 0, b2: .2, b3: .5, b4: .8 }; // how much the next wagon looks for places where the others are close

export const newGame = band => ({
  v: 1, band, right: 0, wrong: 0,
  found: [],   // the events in the timeline, the newest at the end
  trains: 0,   // how many trains left
  recent: [],  // the last events asked about
  train: null, // the one being put together: { wagons, next, done, got, fresh, since }
});

/* The events */

export function level(s) {
  let l = OPEN[s.band];
  while (l < LEVELS.length) {
    const open = LEVELS.slice(0, l).flatMap(Object.keys);
    if (open.filter(id => s.found.includes(id)).length < NEXT * open.length) break;
    l++;
  }
  return l;
}
export const openTo = s => LEVELS.slice(0, level(s)).flatMap(Object.keys);
export const whole = s => s.found.length === ALL.length;

const any = (list, rng) => list[Math.floor(rng() * list.length)];
const nearest = (id, wagons) => Math.min(...wagons.map(w => apart(id, w)));
export const clear = (id, wagons, close) => wagons.every(w => apart(id, w) >= (EVENTS[id].about || EVENTS[w].about ? Math.max(close, UNSURE) : close));

// The next event: one still missing in the timeline, if there is any that keeps its distance from the wagons. used: those that cannot come.
export function choose(s, wagons, rng, used = wagons) {
  const rest = openTo(s).filter(id => !used.includes(id));
  for (let close = CLOSE[s.band]; close > .0001; close *= .7) {
    const fit = rest.filter(id => clear(id, wagons, close));
    if (!fit.length) continue;
    const fresh = fit.filter(id => !s.found.includes(id)), wanted = fresh.length ? fresh : fit;
    const notNow = wanted.filter(id => !s.recent.includes(id)), list = notNow.length ? notNow : wanted;
    const ends = id => yearOf(id) < yearOf(wagons[0]) || yearOf(id) > yearOf(wagons.at(-1)); // less fun than a place in the middle
    const taste = list.map(id => (.2 + rng()) * (ends(id) ? .7 : 1) / nearest(id, wagons) ** HARD[s.band]);
    return list[taste.indexOf(Math.max(...taste))];
  }
  return ALL.find(id => !used.includes(id) && nearest(id, wagons) > 0);
}

/* A train */

export function start(s, rng = Math.random) {
  if (s.train) return s.train;
  const open = openTo(s), missing = open.filter(id => !s.found.includes(id)), known = open.filter(id => s.found.includes(id));
  // Two events far from each other, and not in the way of the ones still missing. Known ones, if there are enough.
  let best = null;
  for (let i = 0; i < 30; i++) {
    const from = known.length > 7 ? known : open, pair = inTime([any(from, rng), any(from, rng)]);
    if (pair[0] === pair[1] || !clear(pair[0], [pair[1]], CLOSE[s.band])) continue;
    const room = missing.filter(id => !pair.includes(id) && clear(id, pair, CLOSE[s.band])).length;
    const worth = Math.min(room, PLACED) + Math.min(apart(...pair), 2) + rng();
    if (!best || worth > best.worth) best = { pair, worth };
  }
  s.train = { wagons: best.pair, next: null, done: 0, got: [], fresh: [] };
  return s.train;
}

export const over = train => train.done >= PLACED;
// Gets the next wagon ready, unless there is one already.
export function call(s, rng = Math.random) {
  const { train } = s;
  if (!train || over(train) || train.next) return train?.next ?? null;
  train.next = choose(s, train.wagons, rng);
  s.recent = [...s.recent, train.next].slice(-8);
  return train.next;
}

// Places are counted from the engine: place 0 is before the first wagon, place 1 between the first and the second, and so on.
export const rightPlace = train => train.wagons.filter(id => yearOf(id) < yearOf(train.next)).length;

// place: null when the time ran out. Right or wrong, the wagon ends up where it belongs.
export function answer(s, place) {
  const { train } = s;
  if (!train?.next) return null;
  const id = train.next, to = rightPlace(train), right = place === to;
  s[right ? 'right' : 'wrong']++;
  const fresh = right && !s.found.includes(id);
  if (right) train.got.push(id);
  if (fresh) { s.found.push(id); train.fresh.push(id); }
  train.wagons.splice(to, 0, id);
  train.next = null;
  train.done++;
  delete train.since;
  if (over(train)) s.trains++;
  return { id, right, place, to, fresh };
}

export function close(s) {
  if (!s.train || !over(s.train)) return false;
  s.train = null;
  return true;
}

// Puts right what an older version may have saved in another way: a train that no longer makes sense is left behind.
export function prepare(s) {
  const known = id => Object.hasOwn(EVENTS, id), { train } = s;
  s.found = s.found.filter(known);
  if (!train) return;
  const works = [...train.wagons, ...train.got, ...train.fresh, ...(train.next ? [train.next] : [])].every(known)
    && train.wagons.length === FIRST + train.done && inTime(train.wagons).join() === train.wagons.join() && !train.wagons.includes(train.next);
  if (!works) s.train = null;
}
