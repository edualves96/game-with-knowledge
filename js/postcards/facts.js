// What Postcard Trail knows about each country, without any words: those are in words/en.js and words/pt.js.

// The countries that take part from each age range on. Whoever knows most of a group well also gets the next one.
export const LEVELS = [
  'pt es fr it de gb ie nl be ch at gr pl no se fi dk is tr ua ru ro hr cz hu',
  'sk si rs bg al lt lv ee by ba mk me md lu mt cy xk',
  'ad mc li sm va',
].map(ids => ids.split(' '));
export const LEVEL_OF_BAND = { b1: 1, b2: 2, b3: 3, b4: 3 };
export const COUNTRIES = LEVELS.flat();
export const HOME = 'pt'; // where the first trip begins

// Neighbours by land, as in the map (tools/make-map.js), and the crossings by sea.
const pairs = text => {
  const map = Object.fromEntries(COUNTRIES.map(id => [id, []]));
  for (const pair of text.trim().split(/\s+/)) { const [a, b] = pair.split('-'); map[a].push(b); map[b].push(a); }
  return map;
};
export const LAND = pairs(`
  ad-es ad-fr al-gr al-me al-mk al-xk at-ch at-cz at-de at-hu at-it at-li at-si at-sk ba-hr ba-me ba-rs be-de be-fr be-lu be-nl
  bg-gr bg-mk bg-ro bg-rs bg-tr by-lt by-lv by-pl by-ru by-ua ch-de ch-fr ch-it ch-li cz-de cz-pl cz-sk de-dk de-fr de-lu de-nl de-pl
  ee-lv ee-ru es-fr es-pt fi-no fi-ru fi-se fr-it fr-lu fr-mc gb-ie gr-mk gr-tr hr-hu hr-me hr-rs hr-si hu-ro hu-rs hu-si hu-sk hu-ua
  it-si it-sm it-va lt-lv lt-pl lt-ru lv-ru md-ro md-ua me-rs me-xk mk-rs mk-xk no-ru no-se pl-ru pl-sk pl-ua ro-rs ro-ua rs-xk ru-ua sk-ua`);
export const SEA = pairs(`
  pt-gb pt-ie es-it es-gb fr-gb fr-ie gb-nl gb-be gb-is gb-no ie-is is-no is-dk dk-se dk-no de-se pl-se fi-ee se-ee se-lv se-lt
  it-mt it-gr it-al it-hr it-me gr-mt gr-cy tr-cy tr-ua`);
// Neither neighbours nor a fair wrong answer: a bridge, a tunnel, or a border far away from here.
export const ALMOST = pairs('dk-se fr-gb es-gb cy-gb fr-nl');

// Their capital has the name of the country, so there is nothing to ask.
export const SAME_NAME = ['lu', 'mc', 'sm', 'va'];

export const LANGUAGES = {
  ad: 'ca', al: 'sq', at: 'de', ba: 'bs hr sr', be: 'nl fr de', bg: 'bg', by: 'be ru', ch: 'de fr it rm', cy: 'el tr', cz: 'cs', de: 'de', dk: 'da',
  ee: 'et', es: 'es', fi: 'fi sv', fr: 'fr', gb: 'en', gr: 'el', hr: 'hr', hu: 'hu', ie: 'ga en', is: 'is', it: 'it', li: 'de', lt: 'lt',
  lu: 'lb fr de', lv: 'lv', mc: 'fr', md: 'ro', me: 'cnr', mk: 'mk sq', mt: 'mt en', nl: 'nl', no: 'no', pl: 'pl', pt: 'pt', ro: 'ro', rs: 'sr',
  ru: 'ru', se: 'sv', si: 'sl', sk: 'sk', sm: 'it', tr: 'tr', ua: 'uk', va: 'it la', xk: 'sq sr',
};
for (const id in LANGUAGES) LANGUAGES[id] = LANGUAGES[id].split(' ');
// Only asked where the name of the country does not give it away.
export const ASK_LANGUAGE = { ad: 'ca', at: 'de', be: 'nl fr', by: 'ru', ch: 'de fr it', cy: 'el', fi: 'sv', ie: 'en ga', li: 'de', lu: 'fr de', mc: 'fr', md: 'ro', mt: 'en', sm: 'it', xk: 'sq' };
for (const id in ASK_LANGUAGE) ASK_LANGUAGE[id] = ASK_LANGUAGE[id].split(' ');

// The river of each capital, first the best known, and then others that must not be a wrong answer there.
export const RIVERS = {
  gb: 'thames', fr: 'seine', pt: 'tagus', at: 'danube', hu: 'danube', sk: 'danube', rs: 'danube sava', de: 'spree', pl: 'vistula', it: 'tiber', cz: 'vltava', ua: 'dnieper',
  es: 'manzanares', hr: 'sava', ch: 'aare', ie: 'liffey', nl: 'amstel', lv: 'daugava', lt: 'neris',
};
for (const id in RIVERS) RIVERS[id] = RIVERS[id].split(' ');
export const FAMOUS_RIVERS = ['gb', 'fr', 'pt', 'at', 'hu', 'sk', 'rs', 'de', 'pl', 'it', 'cz', 'ua'];

// Flags that look alike, for harder questions, and those too much alike to ask at the same time.
export const FLAG_FAMILIES = ['fr it ie be ro md ad', 'nl lu ru sk si rs hr', 'dk no se fi is', 'de at hu bg lt ee lv li by es', 'pl mc mt at', 'ch gb gr tr dk', 'al me mk xk ba cy', 'ua se xk ba sm va'].map(f => f.split(' '));
export const TWINS = pairs('nl-lu ro-md mc-pl');

// The picture on the postcard of each country (scenes.js).
export const SCENES = {
  ad: 'peaks', al: 'peaks', at: 'music', ba: 'bridge', be: 'music', bg: 'flowers', by: 'forest', ch: 'peaks', cy: 'beach', cz: 'robot', de: 'houses', dk: 'houses',
  ee: 'forest', es: 'mill', fi: 'lake', fr: 'tower', gb: 'clock', gr: 'isles', hr: 'isles', hu: 'bridge', ie: 'harp', is: 'volcano', it: 'ruins', li: 'castle', lt: 'beach',
  lu: 'castle', lv: 'music', mc: 'harbour', md: 'river', me: 'peaks', mk: 'lake', mt: 'stones', nl: 'mill', no: 'fjord', pl: 'science', pt: 'castle', ro: 'birds', rs: 'castle',
  ru: 'domes', se: 'ice', si: 'cave', sk: 'river', sm: 'castle', tr: 'bridge', ua: 'flowers', va: 'domes', xk: 'peaks',
};

// The colour of each country on the map, never the same as a neighbour's. The first ones are chosen, the others follow.
export const PALETTE = ['#f08a3c', '#ffc531', '#7fb8ec', '#8fce5a', '#f2a0b5', '#b9a0ea', '#ee8072'];
const given = { pt: 0, es: 1, fr: 2, it: 3, gr: 4, de: 1, gb: 6 };
export const COLOUR = {};
for (const id of COUNTRIES) {
  const taken = LAND[id].map(n => COLOUR[n] ?? given[n]);
  const free = PALETTE.map((_, i) => i).filter(i => !taken.includes(i)), used = i => Object.values(COLOUR).filter(c => c === i).length;
  COLOUR[id] = given[id] ?? free.sort((a, b) => used(a) - used(b))[0];
}
