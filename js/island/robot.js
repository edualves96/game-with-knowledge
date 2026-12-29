// What the robot does in a game of Isle of Answers (js/together/home.js), where it is on your side.

import { canBuild, canOpen } from './engine.js';
import { DO, suggest } from './together.js';

// It leaves most of the building to you, and never answers more than one question ahead of you.
export function think(g, seat) {
  if (g.over) return null;
  const answered = who => g.right[who] + g.wrong[who], other = g.seats.find(s => s !== seat), last = !g.left && !g.asked[other], done = `${answered(seat)} ${last}`;
  if (g.asked[seat]) return { task: `answer ${done}`, wait: last ? [900, 1800] : [6000, 12_000], move: sure => Math.random() < sure ? DO.right : DO.wrong };
  const at = suggest(g, seat), build = canBuild(g, at);
  if (build || canOpen(g, at)) return { task: `make ${at} ${build}`, wait: [9000, 14_000], move: () => (build ? DO.build : DO.open) + at };
  return g.left && answered(seat) <= answered(other) ? { task: `go ${done}`, wait: [2000, 4500], move: () => DO.go + suggest(g, seat) } : null;
}
