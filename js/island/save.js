// Where Isle of Answers is kept. Apart from the game, so that the home page can look without loading it.
// The room of a game with friends has a place of its own (js/together/room.js), so your island stays as it was.

export const ISLAND = 'isle-of-answers', TABLE = 'isle-of-answers-friends';

export function loadIsland() {
  try {
    const saved = JSON.parse(localStorage.getItem(ISLAND));
    return saved?.v === 1 ? saved : null;
  } catch { return null; }
}
