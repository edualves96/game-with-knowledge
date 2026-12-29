// Small signs of what happens in the games, for js/visit.js to add up: "asked" is a new question, "correct" a right answer,
// and "friends" a game with friends that begins. Where nobody listens, as in a device that is not counted, nothing happens.
export const signal = what => globalThis.dispatchEvent?.(new Event(what));
