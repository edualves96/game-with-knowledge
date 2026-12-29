// Where Times Table Ahoy is kept. Apart from the game, so that the home page can look without loading it.
// The room of a game with a friend has a place of its own (js/together/room.js), so your times table stays as it was.

import { place } from '../homework.js';

export const WHALES = place('times-table-ahoy'), TABLE = 'times-table-ahoy-friends';

export function loadWhales() {
  try {
    const saved = JSON.parse(localStorage.getItem(WHALES));
    return saved?.v === 1 ? saved : null;
  } catch { return null; }
}
