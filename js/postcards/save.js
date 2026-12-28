// Where Postcard Trail keeps its save. The home page looks here too, without loading the whole game.
export const TRAIL = 'postcard-trail';
export function loadTrail() {
  try {
    const saved = JSON.parse(localStorage.getItem(TRAIL));
    return saved?.v === 1 ? saved : null;
  } catch { return null; }
}
