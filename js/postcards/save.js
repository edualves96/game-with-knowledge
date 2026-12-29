// Where Postcard Trail is kept. Apart from the game, so that the home page can look without loading it.
// The room of a game with friends has a place of its own (js/together/room.js), so your passport stays as it was.

export const TRAIL = 'postcard-trail', TABLE = 'postcard-trail-friends';

export function loadTrail() {
  try {
    const saved = JSON.parse(localStorage.getItem(TRAIL));
    return saved?.v === 1 ? saved : null;
  } catch { return null; }
}
