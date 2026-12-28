// Where Sum Street is kept. Apart from the game, so that the home page can look without loading it.

export const STREET = 'sum-street';

export function loadStreet() {
  try {
    const saved = JSON.parse(localStorage.getItem(STREET));
    return saved?.v === 1 ? saved : null;
  } catch { return null; }
}
