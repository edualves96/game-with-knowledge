// Every rule and number in the game lives here. Change it, reload, done.
// Names and texts are in js/lang.

// Outside links used on the web pages.
export const LINKS = {
  code: 'https://github.com/edualves96/game-with-knowledge',
  report: 'https://github.com/edualves96/game-with-knowledge/issues',
  host: 'https://docs.github.com/site-policy/privacy-policies/github-general-privacy-statement',
  database: 'https://supabase.com/privacy',
};

export const POINTS = 10; // for each right answer, in any game (database/ranking.sql counts in tens too)

// Where the ranking and the statistics are: { url, key } of the Supabase project, or null to do without both.
// The key is the "publishable" one, made to be seen. Never put a secret key here.
export const DATABASE = {
  url: 'https://zvzijgbrewpxfqnzvqnm.supabase.co',
  key: 'sb_publishable_HOZFrbWsSCB1M4PGABtFrA_6YqoB9d-',
};

export const RULES = {
  buildMinutes: 10,        // how long any construction (or Age advance) takes
  speedUpRight: 0.25,      // right answer: minus 25% of the full build time
  slowDownWrong: 0.10,     // wrong answer: plus 10% of the full build time
  evolveWrongLoss: 0.15,   // wrong answer when evolving: lose 15% of that building's resource
  recruits: 2,             // soldiers who join for one right answer
  recruitCost: { grain: 40 },
  soldiersPerLevel: 2,     // room for soldiers at each level of the barracks
  huntGrain: 15,           // grain each soldier brings back from a hunt (twice as much in the 2nd Age, and so on)
  raidRounds: 3,           // questions in a raid: a right one brings more back, a wrong one sends a soldier home
  startResources: { grain: 60, timber: 60, stone: 0, coin: 0 },
};

export const RESOURCES = ['grain', 'timber', 'stone', 'coin'];

// maxLevel: how far buildings can evolve while you are in this Age.
// advance: what it costs to leave this Age (every building of the Age must also stand).
export const AGES = [
  { maxLevel: 3, advance: { grain: 260, timber: 260 } }, // Dark Age
  { maxLevel: 5, advance: { grain: 1200, timber: 900, stone: 350, coin: 250 } }, // Feudal Age
  { maxLevel: 7, advance: { grain: 4500, timber: 3600, stone: 2000, coin: 1800 } }, // Castle Age
  { maxLevel: 10, advance: null }, // Imperial Age
];

// makes: resources per minute at level 1. Level N makes N times as much.
export const BUILDINGS = {
  hall: { age: 0, cost: null, makes: { grain: 2, timber: 2 } },
  farm: { age: 0, cost: { timber: 40 }, makes: { grain: 6 } },
  woodcutter: { age: 0, cost: { grain: 40 }, makes: { timber: 6 } },
  fishing: { age: 0, cost: { grain: 50, timber: 90 }, makes: { grain: 8 } },
  barracks: { age: 0, cost: { grain: 60, timber: 60 }, makes: {} }, // makes soldiers, see RULES
  quarry: { age: 1, cost: { grain: 200, timber: 220 }, makes: { stone: 6 } },
  windmill: { age: 1, cost: { timber: 320, stone: 70 }, makes: { grain: 14 } },
  market: { age: 1, cost: { timber: 300, stone: 110 }, makes: { coin: 6 } },
  sawmill: { age: 2, cost: { timber: 900, stone: 350 }, makes: { timber: 20 } },
  mason: { age: 2, cost: { grain: 1000, timber: 800, coin: 200 }, makes: { stone: 15 } },
  keep: { age: 2, cost: { grain: 1200, stone: 900 }, makes: { coin: 15 } },
  harbour: { age: 3, cost: { timber: 5000, stone: 2200 }, makes: { coin: 30 } },
  library: {
    age: 3, cost: { grain: 9000, timber: 8000, stone: 6000, coin: 6000 },
    makes: { grain: 25, timber: 25, stone: 25, coin: 25 },
  },
};

export const FINAL_BUILDING = 'library';

// Who can be raided. soldiers: how many you need. loot: what each soldier brings back when every round is won.
// More soldiers than rounds, so that somebody always makes it back.
export const ENEMIES = {
  bandits: { age: 1, soldiers: 4, loot: { timber: 20, coin: 10 } },
  pirates: { age: 2, soldiers: 8, loot: { stone: 30, coin: 40 } },
  fortress: { age: 3, soldiers: 12, loot: { stone: 60, coin: 60 } },
};

// seconds: time to answer each question (js/clock.js).
// levels: chance of drawing from each question level (1 easiest, 4 hardest).
export const BANDS = [
  { id: 'b1', seconds: 60, levels: { 1: 1 } },
  { id: 'b2', seconds: 45, levels: { 2: 0.8, 1: 0.2 } },
  { id: 'b3', seconds: 30, levels: { 3: 0.75, 2: 0.2, 4: 0.05 } },
  { id: 'b4', seconds: 20, levels: { 4: 0.7, 3: 0.25, 2: 0.05 } },
];
export const MORE_TIME = 2; // times as long, for whoever chooses more time in the menu

export const CATEGORIES = ['geo', 'hist', 'sci', 'art', 'sport', 'nature', 'num'];
