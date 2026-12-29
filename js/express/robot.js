// What the robot does in a game of History Express (js/together/home.js). The wagons it calls are for your age, because you guess where they go.

import { choose } from './engine.js';
import { CALLS, DO, playing } from './together.js';

const LOOKS = { b1: 24_000, b2: 18_000, b3: 15_000, b4: 13_000 }; // how long it looks at a wagon while you have not guessed, in milliseconds

// solo: your own game, for your age and for the events you do not have yet. notes: with your guess, which it waits for but does not use.
export function think(g, seat, notes, solo) {
  if (playing(g) !== seat) return null;
  if (!g.next) return { task: `call ${g.turn}`, wait: [1500, 2800], move: () => DO.call + CALLS.indexOf(choose(solo, g.wagons, Math.random, g.used)) };
  const guessed = notes.guess?.turn === g.turn && notes.guess.place !== null, look = LOOKS[solo.band];
  return { task: `place ${g.turn} ${guessed}`, wait: guessed ? [2500, 4000] : [look, look * 1.3], move: sure => Math.random() < sure ? DO.right : DO.wrong };
}
