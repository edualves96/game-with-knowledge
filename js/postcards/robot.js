// What the robot does in a trip of Postcard Trail (js/together/home.js): it takes the shortest way, now and then with a detour.

import { distances, near } from './engine.js';
import { DO, OPEN, at, finished, to } from './together.js';

const DETOUR = .12;
const any = list => list[Math.floor(Math.random() * list.length)];

export function way(g, seat) {
  const open = OPEN[g.map], steps = distances(to(g, seat), open), here = near(at(g, seat)).filter(id => open.includes(id)), least = Math.min(...here.map(id => steps[id]));
  return any(Math.random() < DETOUR ? here : here.filter(id => steps[id] === least));
}

// It never gets ahead of you by more than a day, so nobody has to hurry.
export function think(g, seat) {
  const other = g.seats.find(s => s !== seat), done = finished(g, other);
  if (g.over || finished(g, seat) || (!done && g.days[seat] > g.days[other])) return null;
  return { task: `day ${g.days[seat]} ${done}`, wait: done ? [1200, 2200] : [6000, 13_000], move: sure => Math.random() < sure ? DO.arrive + OPEN[g.map].indexOf(way(g, seat)) : DO.stay };
}
