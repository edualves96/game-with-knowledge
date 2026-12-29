// What the robot does in a match of Tactical Knowledge (js/together/home.js). It chooses a side without knowing yours, like anybody else.

import { rival, say } from './together.js';

export function think(g, seat) {
  if (g.over || g.answers[seat]) return null;
  const waited = !!g.answers[rival(g, seat)];
  return { task: `${g.moment} ${waited}`, wait: waited ? [900, 2200] : [6000, 14_000], move: sure => say(g.moment, Math.random() < .5 ? 0 : 1, Math.random() < sure) };
}
