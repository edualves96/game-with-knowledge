// Where Isle of Answers is kept. Apart from the game, so that the home page can look without loading it.

export const ISLAND = 'isle-of-answers';

export function loadIsland() {
  try {
    const saved = JSON.parse(localStorage.getItem(ISLAND));
    return saved?.v === 1 ? saved : null;
  } catch { return null; }
}
