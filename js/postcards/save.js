// Where Postcard Trail is kept. Apart from the game, so that the home page can look without loading it.
// The room of a game with friends has a place of its own (js/together/room.js), so your passport stays as it was.

import { place } from '../homework.js';

export const TRAIL = place('postcard-trail'), TABLE = 'postcard-trail-friends';

export function loadTrail() {
  try {
    const saved = JSON.parse(localStorage.getItem(TRAIL));
    return saved?.v === 1 ? { map: 'eu', apart: {}, ...saved } : null; // at first there was only Europe
  } catch { return null; }
}
