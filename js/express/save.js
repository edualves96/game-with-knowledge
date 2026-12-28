// Where History Express is kept. Apart from the game, so that the home page can look without loading it.

export const EXPRESS = 'history-express';

export function loadExpress() {
  try {
    const saved = JSON.parse(localStorage.getItem(EXPRESS));
    return saved?.v === 1 ? saved : null;
  } catch { return null; }
}
