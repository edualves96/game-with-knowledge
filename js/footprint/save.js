// Where Mystery Footprint is kept. Apart from the game, so that the home page can look without loading it.

export const FOOTPRINT = 'mystery-footprint';

export function loadFootprint() {
  try {
    const saved = JSON.parse(localStorage.getItem(FOOTPRINT));
    return saved?.v === 1 ? saved : null;
  } catch { return null; }
}
