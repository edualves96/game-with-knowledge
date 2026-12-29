// What the robot does in a game of Mystery Footprint (js/together/home.js), where it is on your side.

import { DO } from './together.js';

export function think(g, seat) {
  if (g.over || g.answers[seat] !== null) return null;
  const waited = g.seats.some(s => s !== seat && g.answers[s] !== null);
  return { task: `${g.clue} ${waited}`, wait: waited ? [900, 2200] : [7000, 15_000], move: sure => (Math.random() < sure ? DO.right : DO.wrong) + g.clue };
}
