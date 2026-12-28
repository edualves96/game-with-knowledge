// The events of History Express and when each one happened. Negative years are before Christ.
// The ones marked "about" have no exact date, and the game says so.

const about = year => ({ year, about: true }), exact = year => ({ year, about: false });

// The best known ones come first. How many of these lists take part grows with what the player has placed (js/express/engine.js).
export const LEVELS = [
  {
    dinosaurs: about(-66000000), people: about(-300000), farming: about(-9500), wheel: about(-3500), pyramid: about(-2560), colosseum: exact(80),
    portugal: exact(1143), columbus: exact(1492), india: exact(1498), earthquake: exact(1755), balloon: exact(1783), train: exact(1825),
    phone: exact(1876), bulb: exact(1879), car: exact(1886), eiffel: exact(1889), plane: exact(1903), titanic: exact(1912), moon: exact(1969),
    april: exact(1974), web: exact(1991), euro: exact(2002), smartphone: exact(2007), champions: exact(2016), covid: exact(2020),
  },
  {
    caves: about(-22000), writing: about(-3300), olympics: exact(-776), augustus: exact(-27), pompeii: exact(79), muslims: exact(711), vikings: about(1000),
    aljubarrota: exact(1385), printing: about(1455), brazil: exact(1500), monalisa: about(1503), world: exact(1522), lusiadas: exact(1572),
    jupiter: exact(1610), restoration: exact(1640), france: exact(1789), vaccine: exact(1796), photo: about(1826), carregado: exact(1856),
    cinema: exact(1895), republic: exact(1910), war: exact(1914), peace: exact(1945), everest: exact(1953), sputnik: exact(1957), gagarin: exact(1961),
    bridge: exact(1966), wall: exact(1989), expo: exact(1998),
  },
  {
    democracy: exact(-508), china: exact(-221), rome: exact(476), marcopolo: exact(1271), plague: exact(1347), machupicchu: about(1450), gravity: exact(1687),
    america: exact(1776), napoleon: exact(1815), ipiranga: exact(1822), darwin: exact(1859), slavery: exact(1865), vote: exact(1893), penicillin: exact(1928),
    pessoa: exact(1934), europe: exact(1986), mandela: exact(1994), dolly: exact(1996),
  },
];
export const EVENTS = Object.assign({}, ...LEVELS);
export const yearOf = id => EVENTS[id].year;
export const inTime = ids => [...ids].sort((a, b) => yearOf(a) - yearOf(b));
export const ALL = inTime(Object.keys(EVENTS));

// The chapters of the timeline: each one goes until this year.
export const ERAS = { prehistory: -3400, ancient: 476, middle: 1400, modern: 1800, century19: 1900, century20: 2000, century21: Infinity };
export const eraOf = id => Object.keys(ERAS).find(era => yearOf(id) <= ERAS[era]);

// How far apart two events feel. Ten years are a lot near our days and nothing in the time of the pyramids,
// so what counts is how many times longer ago one was than the other: 1 is twice as long ago.
const NOW = 2030;
export const apart = (a, b) => Math.abs(Math.log2((NOW - yearOf(a)) / (NOW - yearOf(b))));
