// Where Sum Street is kept. Apart from the game, so that the home page can look without loading it.
// The room of a game with friends has a place of its own (js/together/room.js), so your street stays as it was.

export const STREET = 'sum-street', TABLE = 'sum-street-friends';

export function loadStreet() {
  try {
    const saved = JSON.parse(localStorage.getItem(STREET));
    return saved?.v === 1 ? saved : null;
  } catch { return null; }
}
