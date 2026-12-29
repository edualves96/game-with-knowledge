// The subjects of the questions: all of them, unless some were chosen in the menu of a game.
// The choice is the same for all the games and is kept on this device. An address can bring it too:
// .../?only=hist-geo#play-football opens the game with just those two, so a teacher can share one with a class.

import { CATEGORIES } from './config.js';
import { homework } from './homework.js';

const CHOICE = 'game-with-knowledge-subjects';
let chosen = CATEGORIES;

// Whatever does not exist is left out, and none at all means all of them.
export const valid = list => {
  const known = CATEGORIES.filter(cat => list.includes(cat));
  return known.length ? known : CATEGORIES;
};

export function subjects() {
  if (homework) return homework.only;
  try { chosen = valid((localStorage.getItem(CHOICE) ?? '').split('-')); } catch { /* private mode: until the page is closed */ }
  return chosen;
}
export const someOnly = () => subjects().length < CATEGORIES.length;

export function chooseSubjects(list) {
  chosen = valid(list);
  try { if (chosen.length < CATEGORIES.length) localStorage.setItem(CHOICE, chosen.join('-')); else localStorage.removeItem(CHOICE); } catch { /* as above */ }
}

// A tap on a subject: the first one leaves out the others, and the next ones join it or leave.
export function tapSubject(cat) {
  const now = someOnly() ? subjects() : [];
  chooseSubjects(cat === 'all' ? CATEGORIES : now.includes(cat) ? now.filter(c => c !== cat) : [...now, cat]);
}

/* The address */

export const inAddress = (address, list) => {
  const url = new URL(address), known = valid(list);
  if (known.length < CATEGORIES.length) url.searchParams.set('only', known.join('-')); else url.searchParams.delete('only');
  return url.href;
};
export function fromAddress(address) {
  const only = new URL(address).searchParams.get('only');
  if (only) chooseSubjects(only.split('-'));
}
