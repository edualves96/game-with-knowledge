// Whether a game with friends was going on when the page was closed. Apart from the room, so that a game can ask before loading it.
// place: where that game remembers its room (js/together/room.js).

export const apart = place => `${place}-robot`; // where a game with a robot is remembered (js/together/home.js)
export function waits(place) {
  try {
    const saved = JSON.parse(localStorage.getItem(place));
    return saved?.v === 1 && !saved.left && !saved.notes?.over;
  } catch { return false; }
}
