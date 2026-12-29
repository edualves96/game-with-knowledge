// What Postcard Trail knows about each country, without any words: those are in words/en.js and words/pt.js.

// The parts of the world, each with trips of its own. home: where the first trip begins. levels: the countries that take part from each
// age range on. Whoever knows most of a group well also gets the next one. rivers: the ones to choose from in a question.
// edges: countries that show the whole of it.
export const MAPS = {
  eu: {
    home: 'pt', edges: 'pt no tr ua', rivers: 'thames seine tagus danube spree vistula tiber vltava dnieper manzanares amstel liffey',
    levels: ['pt es fr it de gb ie nl be ch at gr pl no se fi dk is tr ua ru ro hr cz hu', 'sk si rs bg al lt lv ee by ba mk me md lu mt cy xk', 'ad mc li sm va'],
  },
  af: {
    home: 'ma', edges: 'ma cv so mg za', rivers: 'nile niger chari ubangi congo zambezi senegal volta limpopo orange',
    levels: ['ma dz tn ly eg sd et so ke tz mz za na ao zm cd cm td ng gh ci ml sn gw cv st mg', 'mr ne bf gn gm sl lr bj tg cf cg ga gq ss ug rw bi mw zw bw er dj', 'km mu sc ls sz'],
  },
};
for (const map of Object.values(MAPS)) {
  for (const list of ['edges', 'rivers']) map[list] = map[list].split(' ');
  map.levels = map.levels.map(ids => ids.split(' '));
  map.countries = map.levels.flat();
}
export const LEVEL_OF_BAND = { b1: 1, b2: 2, b3: 3, b4: 3 };
export const COUNTRIES = Object.values(MAPS).flatMap(map => map.countries);
export const TINY = Object.values(MAPS).flatMap(map => map.levels[2]).concat('st'); // too small to look for on the map, unless the question is about them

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
  it-si it-sm it-va lt-lv lt-pl lt-ru lv-ru md-ro md-ua me-rs me-xk mk-rs mk-xk no-ru no-se pl-ru pl-sk pl-ua ro-rs ro-ua rs-xk ru-ua sk-ua

  ao-cd ao-cg ao-na ao-zm bf-bj bf-ci bf-gh bf-ml bf-ne bf-tg bi-cd bi-rw bi-tz bj-ne bj-ng bj-tg bw-na bw-za bw-zw cd-cf cd-cg cd-rw cd-ss
  cd-tz cd-ug cd-zm cf-cg cf-cm cf-sd cf-ss cf-td cg-cm cg-ga ci-gh ci-gn ci-lr ci-ml cm-ga cm-gq cm-ng cm-td dj-er dj-et dj-so dz-ly dz-ma
  dz-ml dz-mr dz-ne dz-tn eg-ly eg-sd er-et er-sd et-ke et-sd et-so et-ss ga-gq gh-tg gm-sn gn-gw gn-lr gn-ml gn-sl gn-sn gw-sn ke-so ke-ss
  ke-tz ke-ug lr-sl ls-za ly-ne ly-sd ly-td ly-tn ml-mr ml-ne ml-sn mr-sn mw-mz mw-tz mw-zm mz-sz mz-tz mz-za mz-zm mz-zw na-za na-zm ne-ng
  ne-td ng-td rw-tz rw-ug sd-ss sd-td ss-ug sz-za tz-ug tz-zm za-zw zm-zw`);
export const SEA = pairs(`
  pt-gb pt-ie es-it es-gb fr-gb fr-ie gb-nl gb-be gb-is gb-no ie-is is-no is-dk dk-se dk-no de-se pl-se fi-ee se-ee se-lv se-lt
  it-mt it-gr it-al it-hr it-me gr-mt gr-cy tr-cy tr-ua
  ma-mr ma-sn ma-cv cv-sn cv-gw cv-mr gh-ng st-ng st-cm st-ga st-gq st-ao mg-mz mg-tz mg-km mg-mu mg-sc km-mz km-tz sc-tz sc-ke sc-so sc-mu`);
// Neither neighbours nor a fair wrong answer: a bridge, a tunnel, or a border far away from here.
export const ALMOST = pairs('dk-se fr-gb es-gb cy-gb fr-nl ma-mr bw-zm na-zw');

// The name of the country already says the capital, so there is nothing to ask.
export const SAME_NAME = ['lu', 'mc', 'sm', 'va', 'dj', 'gw', 'st'];

// The first one is the wrong answer for other countries. In Africa, others that many people speak there are never a wrong answer either.
export const LANGUAGES = {
  ad: 'ca', al: 'sq', at: 'de', ba: 'bs hr sr', be: 'nl fr de', bg: 'bg', by: 'be ru', ch: 'de fr it rm', cy: 'el tr', cz: 'cs', de: 'de', dk: 'da',
  ee: 'et', es: 'es', fi: 'fi sv', fr: 'fr', gb: 'en', gr: 'el', hr: 'hr', hu: 'hu', ie: 'ga en', is: 'is', it: 'it', li: 'de', lt: 'lt',
  lu: 'lb fr de', lv: 'lv', mc: 'fr', md: 'ro', me: 'cnr', mk: 'mk sq', mt: 'mt en', nl: 'nl', no: 'no', pl: 'pl', pt: 'pt', ro: 'ro', rs: 'sr',
  ru: 'ru', se: 'sv', si: 'sl', sk: 'sk', sm: 'it', tr: 'tr', ua: 'uk', va: 'it la', xk: 'sq sr',

  ao: 'pt', bf: 'fr', bi: 'rn fr en sw', bj: 'fr', bw: 'en', cd: 'fr sw', cf: 'fr', cg: 'fr', ci: 'fr', cm: 'fr en', cv: 'pt', dj: 'fr ar so', dz: 'ar fr', eg: 'ar', er: 'ti ar en',
  et: 'am so ti en', ga: 'fr', gh: 'en', gm: 'en', gn: 'fr', gq: 'es fr pt', gw: 'pt', ke: 'sw en so', km: 'ar fr sw', lr: 'en', ls: 'st en', ly: 'ar', ma: 'ar fr es', mg: 'mg fr en',
  ml: 'fr ar', mr: 'ar fr', mu: 'en fr', mw: 'en', mz: 'pt sw', na: 'en', ne: 'ha fr ar', ng: 'en ha', rw: 'rw fr en sw', sc: 'en fr', sd: 'ar en', sl: 'en', sn: 'fr', so: 'so ar en sw',
  ss: 'en ar', st: 'pt', sz: 'ss en', td: 'fr ar', tg: 'fr', tn: 'ar fr', tz: 'sw en ar', ug: 'en sw', za: 'zu en st ss', zm: 'en', zw: 'en',
};
for (const id in LANGUAGES) LANGUAGES[id] = LANGUAGES[id].split(' ');
// Only asked where the name of the country does not give it away.
export const ASK_LANGUAGE = { ad: 'ca', at: 'de', be: 'nl fr', by: 'ru', ch: 'de fr it', cy: 'el', fi: 'sv', ie: 'en ga', li: 'de', lu: 'fr de', mc: 'fr', md: 'ro', mt: 'en', sm: 'it', xk: 'sq',
  ao: 'pt', bj: 'fr', bw: 'en', cd: 'fr', cf: 'fr', cg: 'fr', ci: 'fr', cm: 'fr en', cv: 'pt', dj: 'fr ar', dz: 'ar', eg: 'ar', et: 'am', ga: 'fr', gh: 'en', gm: 'en', gn: 'fr',
  gq: 'es', gw: 'pt', ke: 'sw en', lr: 'en', ly: 'ar', ma: 'ar', mg: 'mg', mr: 'ar', mw: 'en', mz: 'pt', na: 'en', ng: 'en', sd: 'ar', sl: 'en', sn: 'fr', ss: 'en', st: 'pt',
  td: 'fr ar', tg: 'fr', tn: 'ar', tz: 'sw', ug: 'en', za: 'zu en', zm: 'en', zw: 'en',
};
for (const id in ASK_LANGUAGE) ASK_LANGUAGE[id] = ASK_LANGUAGE[id].split(' ');

// The river of each capital, first the best known, and then others that must not be a wrong answer there.
export const RIVERS = {
  gb: 'thames', fr: 'seine', pt: 'tagus', at: 'danube', hu: 'danube', sk: 'danube', rs: 'danube sava', de: 'spree', pl: 'vistula', it: 'tiber', cz: 'vltava', ua: 'dnieper',
  es: 'manzanares', hr: 'sava', ch: 'aare', ie: 'liffey', nl: 'amstel', lv: 'daugava', lt: 'neris',
  eg: 'nile', sd: 'nile', ss: 'nile', ml: 'niger', td: 'chari', cf: 'ubangi',
};
for (const id in RIVERS) RIVERS[id] = RIVERS[id].split(' ');
export const FAMOUS_RIVERS = 'gb fr pt at hu sk rs de pl it cz ua eg sd ml'.split(' ');

// Flags that look alike, for harder questions, and those too much alike to ask at the same time.
export const FLAG_FAMILIES = ['fr it ie be ro md ad', 'nl lu ru sk si rs hr', 'dk no se fi is', 'de at hu bg lt ee lv li by es', 'pl mc mt at', 'ch gb gr tr dk', 'al me mk xk ba cy', 'ua se xk ba sm va',
  'ml gn sn cm', 'gh bf et bj tg gw st', 'ga sl ng ci ne', 'ke mw ly ss', 'eg sd', 'dz tn mr ma', 'tz na cd cg sc', 'mz zw za ss gq', 'so ss lr cv', 'er dj km gq', 'rw ga gm mu', 'bw ls gm sz ke'].map(f => f.split(' '));
export const TWINS = pairs('nl-lu ro-md mc-pl ml-gn');

// The picture on the postcard of each country (scenes.js).
export const SCENES = {
  ad: 'peaks', al: 'peaks', at: 'music', ba: 'bridge', be: 'music', bg: 'flowers', by: 'forest', ch: 'peaks', cy: 'beach', cz: 'robot', de: 'houses', dk: 'houses',
  ee: 'forest', es: 'mill', fi: 'lake', fr: 'tower', gb: 'clock', gr: 'isles', hr: 'isles', hu: 'bridge', ie: 'harp', is: 'volcano', it: 'ruins', li: 'castle', lt: 'beach',
  lu: 'castle', lv: 'music', mc: 'harbour', md: 'river', me: 'peaks', mk: 'lake', mt: 'stones', nl: 'mill', no: 'fjord', pl: 'science', pt: 'castle', ro: 'birds', rs: 'castle',
  ru: 'domes', se: 'ice', si: 'cave', sk: 'river', sm: 'castle', tr: 'bridge', ua: 'flowers', va: 'domes', xk: 'peaks',

  ao: 'waterfall', bf: 'film', bi: 'drums', bj: 'stilts', bw: 'elephants', cd: 'okapi', cf: 'elephants', cg: 'capitals', ci: 'cocoa', cm: 'shrimps', cv: 'guitar', dj: 'salt', dz: 'dunes',
  eg: 'pyramids', er: 'station', et: 'coffee', ga: 'jungle', gh: 'cloth', gm: 'palms', gn: 'waterfall', gq: 'newcity', gw: 'hippo', ke: 'herd', km: 'deep', lr: 'harbour', ls: 'peaks',
  ly: 'ruins', ma: 'vats', mg: 'lemur', ml: 'adobe', mr: 'train', mu: 'dodo', mw: 'fish', mz: 'harbour', na: 'dunes', ne: 'giraffes', ng: 'newcity', rw: 'hills', sc: 'tortoise', sd: 'steep',
  sl: 'bay', sn: 'lighthouse', so: 'dhow', ss: 'birds', st: 'beach', sz: 'hills', td: 'arch', tg: 'towers', tn: 'arena', tz: 'summit', ug: 'gorilla', za: 'penguins', zm: 'waterfall', zw: 'walls',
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
