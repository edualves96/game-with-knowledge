// Homework: a teacher chooses the game, the age, the subjects and the time to answer, and whoever opens the link cannot change them.
// The page for teachers makes the links (js/assign.js), such as .../pt/?homework=football.b2.45.geo-hist

import { BANDS, CATEGORIES } from './config.js';

export const TIMES = [20, 30, 45, 60, 90, 120]; // seconds for each answer
export const ANY_SUBJECT = ['football', 'island', 'town'];
export const HOMEWORK = [...ANY_SUBJECT, 'street', 'whales', 'postcards', 'express', 'footprint', 'lighthouse']; // the others are always about one subject

const known = list => CATEGORIES.filter(cat => list.includes(cat));

// What goes in the address. All the subjects are the same as none.
export function write({ game, band, time, only = [] }) {
  const some = ANY_SUBJECT.includes(game) ? known(only) : [];
  return [game, band, time, ...(some.length && some.length < CATEGORIES.length ? [some.join('-')] : [])].join('.');
}

// The homework in an address: null without any, false if a piece of it is missing or wrong.
export function read(address) {
  const text = new URL(address).searchParams.get('homework');
  if (text === null) return null;
  const [game, band, time, list = ''] = text.trim().split('.'), only = known(list.split('-'));
  if (!HOMEWORK.includes(game) || !BANDS.some(b => b.id === band) || !TIMES.includes(+time) || only.length !== list.split('-').filter(Boolean).length) return false;
  const found = { game, band, time: +time, only: only.length ? only : CATEGORIES };
  return { ...found, sign: write(found) };
}

const here = globalThis.location?.href ? read(location.href) : null;
export const homework = here || null, broken = here === false;

// Homework is kept apart, so that your own games stay as they were. The same link goes on from where it was.
export const place = key => homework ? `${key}:${homework.sign}` : key;
