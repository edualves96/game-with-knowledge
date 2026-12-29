// The rules of Times Table Ahoy, without any screen. Four whales hide in a sea of squares. Each square is a row times a column:
// a right answer looks into it. The sea is done when all the whales are found, and every product known goes into the player's table.
// Everything is kept as numbers, never as text, so a saved game can be shown in any language.

export const SIDE = 6, WHALES = [3, 2, 2, 1];  // squares on each side of a sea, and how many each whale takes. The last one is a calf

// The table of each age, with its numbers in the order in which they come into play.
const TABLES = {
  b1: { rows: [1, 2, 3, 4, 5, 10], cols: [1, 2, 3, 4, 5, 10, 6, 7, 8, 9] },
  b2: { rows: [4, 5, 6, 7, 8, 9, 3, 10, 2, 1], cols: [4, 5, 6, 7, 8, 9, 3, 10, 2, 1] },
  b3: { rows: [5, 6, 7, 8, 9, 11, 12, 4, 3, 10], cols: [5, 6, 7, 8, 9, 11, 12, 4, 3, 10] },
  b4: { rows: [12, 13, 14, 15, 16, 11, 17, 18, 19, 20], cols: [4, 5, 6, 7, 8, 9, 3, 11, 12, 10] },
};
const TRIES = 60; // seas drawn, to keep the one with most to learn

const up = list => [...list].sort((a, b) => a - b);
export const table = band => ({ rows: up(TABLES[band].rows), cols: up(TABLES[band].cols) });
export const total = band => TABLES[band].rows.length * TABLES[band].cols.length;
export const key = (a, b) => `${a}x${b}`;
const inTable = (band, a, b) => TABLES[band].rows.includes(a) && TABLES[band].cols.includes(b);

export const newGame = band => ({
  v: 1, band, right: 0, wrong: 0,
  known: [],   // the products answered right at least once, such as '7x8'
  missed: [],  // those got wrong and not yet right again
  seas: 0,     // how many are done
  sea: null,   // { rows, cols, whales: [{ at, down, size }], seen: [squares], ask: { at, opts, since }, fog, asked, fresh }
});
export const whole = s => s.known.length === total(s.band);

const int = (rng, n) => Math.floor(rng() * n);
const shuffle = (rng, list) => {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) { const j = int(rng, i + 1); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};

/* The squares, counted from left to right and from top to bottom */

export const squares = ({ at, down, size }) => Array.from({ length: size }, (_, i) => at + i * (down ? SIDE : 1));
export const factors = (sea, at) => [sea.rows[Math.floor(at / SIDE)], sea.cols[at % SIDE]];
export const beside = at => [at >= SIDE && at - SIDE, at < SIDE * (SIDE - 1) && at + SIDE, at % SIDE > 0 && at - 1, at % SIDE < SIDE - 1 && at + 1].filter(x => x !== false);
export const whaleAt = (sea, at) => sea.whales.findIndex(w => squares(w).includes(at));
export const found = (sea, whale) => squares(whale).every(at => sea.seen.includes(at));
export const count = sea => sea.whales.filter(w => found(sea, w)).length;
export const over = sea => count(sea) === sea.whales.length;
// Bubbles in a square with nothing: a whale still to find is right next to it.
export const bubbles = (sea, at) => whaleAt(sea, at) < 0 && beside(at).some(x => whaleAt(sea, x) >= 0 && !found(sea, sea.whales[whaleAt(sea, x)]));
// A square just missed is in the fog until another one is answered, unless it is the last one left.
export const foggy = (sea, at) => sea.fog === at && sea.seen.length < SIDE * SIDE - 1;
export const open = (sea, at) => !sea.seen.includes(at) && !foggy(sea, at);

// Whales never touch, except at the corners. They like the products still to learn, above all the ones got wrong.
export function hide(rng, worth) {
  for (;;) {
    const whales = [], taken = new Set();
    for (const size of WHALES) {
      const free = [];
      for (const down of size > 1 ? [false, true] : [false]) for (let at = 0; at < SIDE * SIDE; at++) {
        const whale = { at, down, size }, room = down ? Math.floor(at / SIDE) + size <= SIDE : at % SIDE + size <= SIDE;
        if (room && squares(whale).every(x => !taken.has(x) && !beside(x).some(y => taken.has(y)))) free.push(whale);
      }
      if (!free.length) break;
      const like = free.map(w => (1 + squares(w).reduce((sum, x) => sum + worth(x), 0) / size) * (.3 + rng()));
      const whale = free[like.indexOf(Math.max(...like))];
      whales.push(whale);
      for (const x of squares(whale)) taken.add(x);
    }
    if (whales.length === WHALES.length) return whales;
  }
}

export function sail(s, rng = Math.random) {
  if (s.sea) return s.sea;
  const { rows, cols } = TABLES[s.band], worth = (a, b) => s.missed.includes(key(a, b)) ? 3 : s.known.includes(key(a, b)) ? 0 : 1;
  const some = list => up(shuffle(rng, list.slice(0, SIDE + s.seas)).slice(0, SIDE)); // one more number in every sea
  let best = null;
  for (let i = 0; i < TRIES; i++) {
    const sea = { rows: some(rows), cols: some(cols) };
    const learn = sea.rows.reduce((sum, a) => sum + sea.cols.reduce((n, b) => n + worth(a, b), 0), 0) + rng() * 4;
    if (!best || learn > best.learn) best = { sea, learn };
  }
  const { sea } = best;
  s.sea = { ...sea, whales: hide(rng, at => worth(...factors(sea, at))), seen: [], ask: null, fog: null, asked: 0, fresh: 0 };
  return s.sea;
}

/* The questions */

// Four answers: the right one, and the ones people get when they slip into the next line of the table.
export function options(a, b, rng = Math.random) {
  const r = a * b, swap = r > 9 && r < 100 ? r % 10 * 10 + Math.floor(r / 10) : 0;
  const near = shuffle(rng, [r - a, r + a, r - b, r + b]), last = [r + 1, r + 2, r + 3, r + 4];
  // One that is not in the line: above 40, one that ends in the same digit, so that the last digit does not give it away.
  const far = shuffle(rng, r > 40 ? [r + 10, r - 10] : [swap, r + 10, r - 10, a + b]);
  const list = [...new Set([...near.slice(0, 2), ...far.filter(x => x > r / 3).slice(0, 1), ...near, ...last])].filter(x => x > 0 && x !== r);
  return shuffle(rng, [r, ...list.slice(0, 3)]);
}

export function pick(s, at, rng = Math.random) {
  const { sea } = s;
  if (!sea || sea.ask || over(sea) || !open(sea, at)) return null;
  sea.ask = { at, opts: options(...factors(sea, at), rng) };
  return sea.ask;
}

// choice: which of the four answers, or null when the time ran out.
export function answer(s, choice) {
  const { sea } = s;
  if (!sea?.ask) return null;
  const { at, opts } = sea.ask, [a, b] = factors(sea, at), right = opts[choice] === a * b, id = key(a, b);
  s[right ? 'right' : 'wrong']++;
  sea.asked++;
  sea.ask = null;
  sea.fog = right ? null : at;
  const result = { at, a, b, right, fresh: 0, whale: -1, whole: false, bubbles: false, over: false };
  if (!right) {
    if (!s.missed.includes(id)) s.missed.push(id);
    return result;
  }
  // 7 × 8 and 8 × 7 are the same, so both are known.
  for (const [x, y] of [[a, b], [b, a]]) if (inTable(s.band, x, y)) {
    if (!s.known.includes(key(x, y))) { s.known.push(key(x, y)); result.fresh++; sea.fresh++; }
    s.missed = s.missed.filter(m => m !== key(x, y));
  }
  sea.seen.push(at);
  result.whale = whaleAt(sea, at);
  result.whole = result.whale >= 0 && found(sea, sea.whales[result.whale]);
  result.bubbles = bubbles(sea, at);
  result.over = over(sea);
  if (result.over) s.seas++;
  return result;
}

// A way to get there without knowing it by heart: only sums and numbers, the same in every language. null when it is easy.
export function way(a, b) {
  const r = a * b, start = `${a} × ${b}`;
  if ([1, 10].includes(a) || [1, 10].includes(b)) return null;
  if (a <= 4 && b <= 12) return `${start} = ${Array(a).fill(b).join(' + ')} = ${r}`;
  if (b <= 4) return `${start} = ${b} × ${a} = ${Array(b).fill(a).join(' + ')} = ${r}`;
  if (a === 9) return `${start} = 10 × ${b} − ${b} = ${10 * b} − ${b} = ${r}`;
  if (b === 9 && a < 10) return `${start} = ${a} × 10 − ${a} = ${10 * a} − ${a} = ${r}`;
  if (a === 5) return `${start} = ${Array(5).fill(b).join(' + ')} = ${r}`;
  const [first, rest] = a > 10 ? [10, a - 10] : [5, a - 5];
  return `${start} = ${first} × ${b} + ${rest > 1 ? `${rest} × ` : ''}${b} = ${first * b} + ${rest * b} = ${r}`;
}

export function close(s) {
  if (!s.sea || !over(s.sea)) return false;
  s.sea = null;
  return true;
}

// Puts right what an older version may have saved in another way: a sea that no longer makes sense is left behind.
export function prepare(s) {
  const { sea } = s, real = id => typeof id === 'string' && inTable(s.band, ...id.split('x').map(Number));
  s.known = [...new Set(s.known.filter(real))];
  s.missed = s.missed.filter(real);
  if (!sea) return;
  const square = at => Number.isInteger(at) && at >= 0 && at < SIDE * SIDE;
  const works = [sea.rows, sea.cols].every(list => list?.length === SIDE) && sea.rows.every(a => TABLES[s.band].rows.includes(a)) && sea.cols.every(b => TABLES[s.band].cols.includes(b))
    && sea.whales?.map(w => w.size).join() === WHALES.join() && sea.whales.every(w => squares(w).every(square)) && sea.seen.every(square)
    && (!sea.ask || (square(sea.ask.at) && sea.ask.opts.includes(factors(sea, sea.ask.at).reduce((a, b) => a * b))));
  if (!works) s.sea = null;
}
