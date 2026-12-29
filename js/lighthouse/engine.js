// The rules of Word Lighthouse, without any screen. A hidden word, a clue, and five tries: each lamp says whether its letter is right.
// There is one word a day, the same for everyone of that age and language, and the ones of the days before can be played too.
// The lists of words are in words/, one for each language, and each language keeps its own words found.

import { SLOW } from './save.js';

export { SLOW };
export const TRIES = 5;
const GIVEN = { b1: 1 };     // letters lit from the start, for the youngest
const STRIDE = 37;           // so that words written one after the other in the list do not come on days in a row

export const plain = word => word.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase(); // how a word is written on the lamps
export const read = list => list.trim().split('\n').map(line => { const [word, clue] = line.split('|'); return { word, clue }; });
export const wordOf = (list, day) => list[((day * STRIDE) % list.length + list.length) % list.length];

export const newGame = band => ({
  v: 1, band, right: 0, wrong: 0, // words found and not found
  found: {},   // by language, the words found: { pt: ['barco'] }
  done: {},    // by language, the last day whose word was played to the end
  round: {},   // by language, the word being looked for: { word, clue, day, daily, tries: ['CARRO'], since, slow }
});

export const foundIn = (s, lang) => s.found[lang] ?? [];
export const complete = (s, lang, list) => list.every(({ word }) => foundIn(s, lang).includes(word));

// The word of today, or, when that one is done, the one of the nearest day before that is still to be found.
export function start(s, lang, list, today, other = false) {
  if (s.round[lang]) return s.round[lang];
  const daily = !other && s.done[lang] !== today;
  let day = today;
  if (!daily) {
    const back = Array.from({ length: list.length - 1 }, (_, i) => today - 1 - i);
    day = back.find(d => !foundIn(s, lang).includes(wordOf(list, d).word)) ?? back[s.right % back.length]; // all found: round again
  }
  return s.round[lang] = { ...wordOf(list, day), day, daily, tries: [], slow: SLOW };
}

export const given = (s, round) => plain(round.word).slice(0, GIVEN[s.band] ?? 0);

// What each lamp shows: full (the letter is there), half (it is in another place) or off. A letter does not light more lamps than it has places.
export function marks(word, letters) {
  const hidden = [...plain(word)], shown = hidden.map((ch, i) => letters[i] === ch ? 'full' : 'off'), rest = hidden.filter((_, i) => shown[i] !== 'full');
  return shown.map((mark, i) => {
    const at = mark === 'full' ? -1 : rest.indexOf(letters[i]);
    if (at < 0) return mark;
    rest.splice(at, 1);
    return 'half';
  });
}

// What is known of each letter so far: the best that any lamp has shown.
export function known(round) {
  const best = {}, rank = { off: 1, half: 2, full: 3 };
  for (const letters of round.tries) marks(round.word, letters).forEach((mark, i) => { if (letters[i] && rank[mark] > (rank[best[letters[i]]] ?? 0)) best[letters[i]] = mark; });
  return best;
}
// The letters already in their place, to remember them while writing the next try.
export const placed = (s, round) => [...plain(round.word)].map((ch, i) => i < given(s, round).length || round.tries.some(t => t[i] === ch) ? ch : '');

export const solved = round => round.tries.includes(plain(round.word));
export const over = round => solved(round) || round.tries.length >= TRIES;

/* Putting a try together. The lamps already in their place stay lit, and what is written goes to the others. */

// lit: the letters in their place. typed: what was written. letters: what the lamps show.
export const blank = (s, round) => { const lit = placed(s, round); return { lit, typed: [], letters: [...lit] }; };
export const full = draft => draft.letters.every(Boolean);
const gaps = lit => lit.flatMap((ch, i) => ch ? [] : [i]);

// Some write only the letters missing, others the whole word. It is the whole word when it agrees with the lit letters,
// and with more of them than the one just written, which could also be meant for the next gap.
function whole({ lit, typed }) {
  const met = typed.filter((_, i) => lit[i]).length;
  return typed.length <= lit.length && typed.every((ch, i) => !lit[i] || lit[i] === ch) && (met > 1 || (met === 1 && !lit[typed.length - 1]));
}
const spot = (draft, i) => whole(draft) ? i : gaps(draft.lit)[i];
function settle(draft) {
  draft.letters = [...draft.lit];
  draft.typed.forEach((ch, i) => { draft.letters[spot(draft, i)] = ch; });
}

// The lamp the next letter goes to
export const next = draft => whole(draft) ? draft.lit.findIndex((ch, i) => !ch && i >= draft.typed.length) : gaps(draft.lit)[draft.typed.length] ?? -1;

// Returns the lamp where the letter went, or -1 when there is no room for it.
export function write(draft, letter) {
  draft.typed.push(letter);
  if (!whole(draft) && draft.typed.length > gaps(draft.lit).length) {
    draft.typed.pop();
    return -1;
  }
  settle(draft);
  return spot(draft, draft.typed.length - 1);
}
// The last letter that is not one of the lit ones
export function erase(draft) {
  const all = whole(draft), skip = () => { while (all && draft.typed.length && draft.lit[draft.typed.length - 1]) draft.typed.pop(); };
  skip();
  draft.typed.pop();
  skip();
  settle(draft);
}

// letters: as many as the word has, or null when the time ran out. That try is spent, with every lamp off.
export function light(s, lang, letters) {
  const round = s.round[lang];
  if (!round || over(round)) return null;
  const size = plain(round.word).length;
  if (letters !== null && (letters.length !== size || round.tries.includes(letters))) return { again: true, right: false };
  round.tries.push(letters ?? '');
  delete round.since;
  const result = { again: false, late: letters === null, right: solved(round), over: over(round), size };
  if (result.over) {
    if (result.right) {
      s.right++;
      if (!foundIn(s, lang).includes(round.word)) s.found[lang] = [...foundIn(s, lang), round.word];
    } else s.wrong++;
    if (round.daily) s.done[lang] = round.day;
  }
  return result;
}

export function close(s, lang) {
  if (!s.round[lang] || !over(s.round[lang])) return false;
  delete s.round[lang];
  return true;
}

// Puts right what an older version may have saved: words that are no longer in the lists, or a round that makes no sense.
export function prepare(s, lang, list) {
  s.found ??= {}; s.done ??= {}; s.round ??= {};
  const there = word => list.some(x => x.word === word), round = s.round[lang];
  if (s.found[lang]) s.found[lang] = [...new Set(s.found[lang].filter(there))];
  if (round && !(there(round.word) && Array.isArray(round.tries) && round.tries.every(t => t === '' || t.length === plain(round.word).length))) delete s.round[lang];
}
