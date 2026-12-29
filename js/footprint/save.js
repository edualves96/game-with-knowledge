// Where Mystery Footprint is kept. Apart from the game, so that the home page can look without loading it.
// The room of a game with a friend has a place of its own (js/together/room.js), so your notebook stays as it was.

import { place } from '../homework.js';

export const FOOTPRINT = place('mystery-footprint'), TABLE = 'mystery-footprint-friends';

export function loadFootprint() {
  try {
    const saved = JSON.parse(localStorage.getItem(FOOTPRINT));
    return saved?.v === 1 ? saved : null;
  } catch { return null; }
}
