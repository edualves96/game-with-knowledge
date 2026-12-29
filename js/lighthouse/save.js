// Where Word Lighthouse is kept, and which day it is. Apart from the game, so that the home page can look without loading it.

import { place } from '../homework.js';

export const LIGHTHOUSE = place('word-lighthouse');
export const SLOW = 2; // putting a word together takes longer than choosing an answer: this many times the usual time

// A number for each day, which changes at midnight where the player is.
export function today(now = new Date()) { return Math.floor(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 864e5); }

export function loadLighthouse() {
  try {
    const saved = JSON.parse(localStorage.getItem(LIGHTHOUSE));
    return saved?.v === 1 ? saved : null;
  } catch { return null; }
}
