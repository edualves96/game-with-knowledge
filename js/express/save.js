// Where History Express is kept. Apart from the game, so that the home page can look without loading it.
// The room of a game with friends has a place of its own (js/together/room.js), so your timeline stays as it was.

import { place } from '../homework.js';

export const EXPRESS = place('history-express'), TABLE = 'history-express-friends';

export function loadExpress() {
  try {
    const saved = JSON.parse(localStorage.getItem(EXPRESS));
    return saved?.v === 1 ? saved : null;
  } catch { return null; }
}
