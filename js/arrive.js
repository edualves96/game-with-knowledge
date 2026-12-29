// Until December 2026 the games lived at edualves96.github.io/age-of-quests/. A browser keeps the saves of each address apart,
// so the old address sends its players here with theirs (tools/old-address/moved.js), after the # of the address:
// that part never leaves the browser. Nothing here is replaced without asking.

import { BANDS } from './config.js';
import { place } from './homework.js';
import { codeFromTown, townFromCode } from './backup.js';
import { upgrade } from './engine.js';
import { CLUBS } from './football/config.js';
import { PLAYER, join } from './player.js';

export const TOWN = place('age-of-quests'), CAREER = place('tactical-knowledge'); // where the games keep their saves
const RECEIVED = 'game-with-knowledge-moved'; // what already came. The old address sends the same every time it is opened

const GOOD = {
  [TOWN]: town => {
    const same = townFromCode(codeFromTown(upgrade(structuredClone(town)))); // a code only holds what is possible
    return same?.age === town.age && same.band === town.band;
  },
  [CAREER]: ({ band, club, seen }) => BANDS.some(b => b.id === band) && !!CLUBS[club] && Array.isArray(seen),
  [PLAYER]: ({ name, points }) => !!name && Number.isInteger(points) && points >= 0,
};

// Anyone can make up an address, so only words like those the games write are let in: nothing that could change the page.
const WORD = /^[\p{L}\p{N}:-]*$/u;
export function unpack(text) {
  const bytes = Uint8Array.from(atob(text.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
  return JSON.parse(new TextDecoder().decode(bytes), (key, value) => {
    if ([key, value].some(x => typeof x === 'string' && !WORD.test(x))) throw new Error('This is not a save');
    return value;
  });
}

const markOf = save => [...JSON.stringify(save)].reduce((h, c) => ((h * 33) ^ c.charCodeAt(0)) >>> 0, 5381).toString(36);
const received = () => JSON.parse(localStorage.getItem(RECEIVED)) ?? {};
const remember = (part, save) => localStorage.setItem(RECEIVED, JSON.stringify({ ...received(), [part]: markOf(save) }));

// Which of the two to keep, when there was already a game here: { part, theirs, ours }
export function keep({ part, theirs }, which) {
  if (which === 'theirs') localStorage.setItem(part, JSON.stringify(theirs));
  remember(part, theirs);
}

// Puts away what was sent, before the games read their saves. Returns null when there is nothing to say, or
// { came: parts now here, both: games to choose between, failed: whether something could not be read }
export function arrive() {
  const sent = new URLSearchParams(location.hash.slice(1));
  if (!sent.has('moved')) return null;
  history.replaceState(null, '', location.pathname + location.search);

  const arrival = { came: [], both: [], failed: false };
  try {
    for (const [part, theirs] of Object.entries(unpack(sent.get('moved')))) {
      if (!GOOD[part] || received()[part] === markOf(theirs)) continue;
      let good = false;
      try { good = theirs.v === 1 && GOOD[part](theirs); } catch { /* it is not */ }
      const here = localStorage.getItem(part);
      if (!good) arrival.failed = true;
      else if (part !== PLAYER && here && here !== JSON.stringify(theirs)) arrival.both.push({ part, theirs, ours: JSON.parse(here) });
      else {
        if (part === PLAYER) join(theirs); else keep({ part, theirs }, 'theirs');
        remember(part, theirs);
        arrival.came.push(part);
      }
    }
  } catch { arrival.failed = true; }
  if (arrival.came.length || arrival.both.length || arrival.failed) return arrival;

  // Nothing new, so on to the page that was asked for at the old address.
  const site = new URL('../', import.meta.url), to = new URL(sent.get('to') ?? '', site);
  if (!to.href.startsWith(site.href)) return null;
  if (to.pathname !== location.pathname) location.replace(to);
  else if (to.hash) history.replaceState(null, '', to);
  return null;
}
