// Where Times Table Ahoy is kept. Apart from the game, so that the home page can look without loading it.

export const WHALES = 'times-table-ahoy';

export function loadWhales() {
  try {
    const saved = JSON.parse(localStorage.getItem(WHALES));
    return saved?.v === 1 ? saved : null;
  } catch { return null; }
}
