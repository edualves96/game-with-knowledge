// What the robot does in a game of Times Table Ahoy (js/together/home.js). It only knows of your sea what it has seen there.

import { SIDE, WHALES, beside, bubbles, found, open, whaleAt } from './engine.js';
import { DO, finished, hidden, ready, rival, room, searched } from './together.js';

const any = list => list[Math.floor(Math.random() * list.length)];

// Where to look next: near what it found of a whale, then near the bubbles, and otherwise wherever a whale can still be.
export function guess(sea) {
  const free = Array.from({ length: SIDE * SIDE }, (_, at) => at).filter(at => open(sea, at)), seen = sea.seen.map(at => ({ at, whale: sea.whales[whaleAt(sea, at)] }));
  const whole = seen.filter(({ whale }) => whale && found(sea, whale)).map(({ at }) => at), parts = seen.filter(({ whale }) => whale && !found(sea, whale)).map(({ at }) => at);
  const water = seen.filter(({ at, whale }) => !whale && !bubbles(sea, at)).map(({ at }) => at), foam = seen.filter(({ at }) => bubbles(sea, at)).map(({ at }) => at);
  const may = free.filter(at => !beside(at).some(x => whole.includes(x) || water.includes(x))); // whales do not touch, and there would be bubbles
  const inLine = may.filter(at => beside(at).some(x => parts.includes(x) && parts.includes(2 * x - at) && beside(x).includes(2 * x - at)));
  const near = may.filter(at => beside(at).some(x => parts.includes(x))), bubbly = may.filter(at => beside(at).some(x => foam.includes(x)));
  return any([inLine, near, bubbly, may, free].find(list => list.length));
}

// All the whales, with the ones already hidden first. If the others do not fit any more, it goes back and tries another place.
export function place(mine) {
  if (mine.length === WHALES.length) return mine;
  const size = WHALES[mine.length], spots = [false, size > 1].flatMap((down, i, two) => i && !two[1] ? [] : Array.from({ length: SIDE * SIDE }, (_, at) => ({ at, down, size }))).filter(whale => room(mine, whale));
  while (spots.length) {
    const all = place([...mine, spots.splice(Math.floor(Math.random() * spots.length), 1)[0]]);
    if (all) return all;
  }
  return null;
}

// It never gets ahead of you by more than one sum, so nobody has to hurry.
export function think(g, seat) {
  const mine = g.seas[seat].whales;
  if (g.over) return null;
  if (!hidden(g, seat)) return { task: `hide ${mine.length}`, wait: mine.length ? [300, 900] : [3000, 6000], move: () => { const { at, down } = place(mine)[mine.length]; return (down ? DO.down : DO.hide) + at; } };
  const sea = searched(g, seat), other = rival(g, seat), done = finished(g, other);
  if (!ready(g) || finished(g, seat) || (!done && sea.asked > searched(g, other).asked)) return null;
  return { task: `look ${sea.asked} ${done}`, wait: done ? [900, 1800] : [5000, 11_000], move: sure => (Math.random() < sure ? DO.right : DO.wrong) + guess(sea) };
}
