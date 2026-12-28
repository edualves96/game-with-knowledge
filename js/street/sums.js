// The sums of Sum Street. They are made on the spot, so they never run out, and get harder from street to street.
// A sum is kept as its kind and its numbers, never as text, so a saved one can be shown in any language.
// Money at the till is always in cents, so that nothing is ever rounded. The words are in js/street/words.

const int = (rng, lo, hi) => lo + Math.floor(rng() * (hi - lo + 1));
const pick = (rng, list) => list[int(rng, 0, list.length - 1)];
const shuffle = (rng, list) => {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) { const j = int(rng, 0, i); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};

/* The kinds. unit: what the answer is measured in: '' a number, '€' cents, 'm' metres, 'cm' centimetres shown in metres, 'm²', '%'.
   solve: the answer. slips: the answers people get when they make a mistake. steps: how to get there, each one a plain sum.
   In steps, f writes numbers as the page does: f.n(1200), f.e(cents), f.x(factor), and f.by is the sign of a division. */

const borrow = (a, b) => { // each digit apart, the small one from the big one
  let r = 0;
  for (let k = 1; k <= Math.max(a, b); k *= 10) r += Math.abs(Math.floor(a / k) % 10 - Math.floor(b / k) % 10) * k;
  return r;
};
const plus = { unit: '', solve: (a, b) => a + b, slips: r => [r - 10, r + 10, r - 1, r + 1], steps: (f, r, a, b) => [`${f.n(a)} + ${f.n(b)} = ${f.n(r)}`] };
const minus = { unit: '', solve: (a, b) => a - b, slips: (r, a, b) => [borrow(a, b), r + 10, r - 10, r + 1, r - 1], steps: (f, r, a, b) => [`${f.n(a)} − ${f.n(b)} = ${f.n(r)}`] };
const times = { unit: '', solve: (a, b) => a * b, slips: (r, a, b) => [r - a, r + a, r - b, r + b, r + 10, r - 10], steps: (f, r, a, b) => [`${f.n(b)} × ${f.n(a)} = ${f.n(r)}`] };
const cost = { unit: '€', solve: (price, n) => price * n, slips: (r, price, n) => [r - price, r + price, r + 100, r - 100, price + n * 100], steps: (f, r, price, n) => [`${n} × ${f.e(price)} = ${f.e(r)}`] };
const change = { unit: '€', solve: (small, big) => big - small, slips: (r, small, big) => [r + 100, r - 100, borrow(big / 100, small / 100) * 100, r + 10, r - 10], steps: (f, r, small, big) => [`${f.e(big)} − ${f.e(small)} = ${f.e(r)}`] };
const cut = { unit: '€', solve: (p, price) => price * (100 - p) / 100, slips: (r, p, price) => [price * p / 100, price - p * 100, price * (95 - p) / 100, price * (105 - p) / 100, price * (90 - p) / 100],
  steps: (f, r, p, price) => [`${p}% × ${f.e(price)} = ${f.e(price - r)}`, `${f.e(price)} − ${f.e(price - r)} = ${f.e(r)}`] };

export const KINDS = {
  /* At the till */
  sold: plus, left: minus, change, missing: change, boxes: times,
  coins: cost, bags: cost, each: cost, crates: { ...cost, slips: (r, price, n) => [r - price, r + price, r - 1000, r + 1000, r - (n % 10) * price] },
  twice: { unit: '', solve: a => 2 * a, slips: (r, a) => [r - 2, r + 2, a + 2, r + 10, r - 10], steps: (f, r, a) => [`2 × ${a} = ${r}`] },
  share: { unit: '', solve: (all, k) => all / k, slips: (r, all, k) => [r + 1, r - 1, all - k, r + 2, r - 2], steps: (f, r, all, k) => [`${f.n(all)} ${f.by} ${k} = ${f.n(r)}`] },
  two: { unit: '€', solve: (a, b) => a + b, slips: r => [r - 100, r + 100, r + 10, r - 10], steps: (f, r, a, b) => [`${f.e(a)} + ${f.e(b)} = ${f.e(r)}`] },
  part: { unit: '€', solve: (k, price) => price / k, slips: (r, k, price) => [price - r, price - k * 100, r + 100, r - 100, r + 200], steps: (f, r, k, price) => [`${f.e(price)} ${f.by} ${k} = ${f.e(r)}`] },
  off: cut,
  up: { unit: '€', solve: (p, price) => price * (100 + p) / 100, slips: (r, p, price) => [price + p * 100, price * (105 + p) / 100, price * (95 + p) / 100, price * (110 + p) / 100],
    steps: (f, r, p, price) => [`${p}% × ${f.e(price)} = ${f.e(r - price)}`, `${f.e(price)} + ${f.e(r - price)} = ${f.e(r)}`] },
  of: { unit: '', solve: (p, n) => n * p / 100, slips: (r, p, n) => [n - r, p, n * (p + 5) / 100, n * (p - 5) / 100, n * (p + 10) / 100], steps: (f, r, p, n) => [`${p}% × ${f.n(n)} = ${f.n(r)}`] },
  dropped: { unit: '%', solve: (from, to) => (from - to) * 100 / from, slips: (r, from, to) => [(from - to) / 100, (from - to) * 100 / to, 100 - r, r + 5, r - 5, r + 10],
    steps: (f, r, from, to) => [`${f.e(from)} − ${f.e(to)} = ${f.e(from - to)}`, `${f.e(from - to)} ${f.by} ${f.e(from)} = ${f.n(r)}%`] },
  rate: { unit: '€', solve: (a, total, b) => total / a * b, slips: (r, a, total, b) => [r + total / a, r - total / a, total + (b - a) * 100, r + 50, r - 50],
    steps: (f, r, a, total, b) => [`${f.e(total)} ${f.by} ${a} = ${f.e(total / a)}`, `${b} × ${f.e(total / a)} = ${f.e(r)}`] },
  average: { unit: '', solve: (a, b, c) => (a + b + c) / 3, slips: (r, a, b, c) => [b, r + 1, r - 1, r + 2, r - 2, (a + b + c) / 2], steps: (f, r, a, b, c) => [`${a} + ${b} + ${c} = ${3 * r}`, `${3 * r} ${f.by} 3 = ${r}`] },
  equal: { unit: '€', solve: (n, extra, total) => (total - extra) / n, slips: (r, n, extra, total) => [total / n, (total + extra) / n, r + 100, r - 100, r + 50, r - 50],
    steps: (f, r, n, extra, total) => [`${f.e(total)} − ${f.e(extra)} = ${f.e(total - extra)}`, `${f.e(total - extra)} ${f.by} ${n} = ${f.e(r)}`] },
  fraction: { unit: '', solve: (a, b, n) => n / b * a, slips: (r, a, b, n) => [n / b, n - r, n / a, r + n / b, r + 5, r - 5], steps: (f, r, a, b, n) => [`${n} ${f.by} ${b} = ${n / b}`, `${a} × ${n / b} = ${r}`] },
  twoOff: { unit: '€', solve: (p, q, price) => price * (100 - p) * (100 - q) / 10_000, slips: (r, p, q, price) => [price * (100 - p - q) / 100, price * (100 - p) / 100, price * (p + q) / 100, r + 200, r - 200],
    steps: (f, r, p, q, price) => { const once = price * (100 - p) / 100; return [`${p}% × ${f.e(price)} = ${f.e(price - once)}`, `${f.e(price)} − ${f.e(price - once)} = ${f.e(once)}`, `${q}% × ${f.e(once)} = ${f.e(once - r)}`, `${f.e(once)} − ${f.e(once - r)} = ${f.e(r)}`]; } },
  was: { unit: '€', solve: (p, now) => now * 100 / (100 - p), slips: (r, p, now) => [now * (100 + p) / 100, now + p * 100, r + 500, r - 500, r + 1000],
    steps: (f, r, p, now) => [`100% − ${p}% = ${100 - p}%`, `${f.e(now)} ${f.by} ${f.x((100 - p) / 100)} = ${f.e(r)}`] },
  vat: { unit: '€', solve: (p, price) => price * (100 + p) / 100, slips: (r, p, price) => [price + p * 100, ...[113, 125, 120, 132].map(x => price * x / 100)],
    steps: (f, r, p, price) => [`${p}% × ${f.e(price)} = ${f.e(r - price)}`, `${f.e(price)} + ${f.e(r - price)} = ${f.e(r)}`] },
  margin: { unit: '%', solve: (paid, price) => (price - paid) * 100 / paid, slips: (r, paid, price) => [(price - paid) * 100 / price, (price - paid) / 100, r + 5, r - 5, r + 10, r - 10],
    steps: (f, r, paid, price) => [`${f.e(price)} − ${f.e(paid)} = ${f.e(price - paid)}`, `${f.e(price - paid)} ${f.by} ${f.e(paid)} = ${f.n(r)}%`] },
  interest: { unit: '€', solve: (sum, p, years) => sum * p * years / 100, slips: (r, sum, p, years) => [r / years, r + r / years, r - r / years, r * 10, r / 10],
    steps: (f, r, sum, p, years) => [`${p}% × ${f.e(sum)} = ${f.e(r / years)}`, `${years} × ${f.e(r / years)} = ${f.e(r)}`] },
  split: { unit: '€', solve: (total, n) => total / n, slips: r => [r + 100, r - 100, r + 50, r - 50, r + 200], steps: (f, r, total, n) => [`${f.e(total)} ${f.by} ${n} = ${f.e(r)}`] },
  goal: { unit: '', solve: (mean, a, b, c) => 4 * mean - a - b - c, slips: (r, mean) => [mean, r + 5, r - 5, r + 10, r - 10], steps: (f, r, mean, a, b, c) => [`4 × ${mean} = ${4 * mean}`, `${a} + ${b} + ${c} = ${a + b + c}`, `${4 * mean} − ${a + b + c} = ${r}`] },

  /* On a building site */
  bricks: plus, wall: minus,
  fence: { unit: 'm', solve: side => 4 * side, slips: (r, side) => [side * side, 2 * side, 3 * side, r + 2, r - 2], steps: (f, r, side) => [`4 × ${side} = ${r}`] },
  area: { ...times, unit: 'm²', slips: (r, w, h) => [2 * (w + h), w + h, r - w, r + w, r + h] },
  around: { unit: 'm', solve: (w, h) => 2 * (w + h), slips: (r, w, h) => [w + h, w * h, r + 2, r - 2, 2 * w + h], steps: (f, r, w, h) => [`${w} + ${h} = ${w + h}`, `2 × ${w + h} = ${r}`] },
  triangle: { unit: 'm²', solve: (b, h) => b * h / 2, slips: (r, b, h) => [b * h, b + h, r + b, r - 2, r + 2], steps: (f, r, b, h) => [`${b} × ${h} = ${b * h}`, `${b * h} ${f.by} 2 = ${r}`] },
  floor: { unit: '€', solve: (w, h, price) => w * h * price, slips: (r, w, h, price) => [2 * (w + h) * price, r - w * price, r + w * price, r - h * price, r + 1000],
    steps: (f, r, w, h, price) => [`${w} × ${h} = ${w * h}`, `${w * h} × ${f.e(price)} = ${f.e(r)}`] },
  // mm on the plan, because it can have half centimetres.
  scale: { unit: 'cm', solve: (mm, k) => mm * k / 10, slips: r => [r * 10, r / 10, r * 2, r / 2, r + 100, r - 100], steps: (f, r, mm, k) => [`${f.x(mm / 10)} cm × ${k} = ${f.n(r)} cm`, `${f.n(r)} cm = ${f.x(r / 100)} m`] },

  /* Buying a shop, with the coins of the game */
  buy: minus, pay: { ...minus, solve: (price, given) => given - price, slips: (r, price, given) => minus.slips(r, given, price), steps: (f, r, price, given) => minus.steps(f, r, given, price) },
  buyOff: { ...cut, unit: '', slips: (r, p, price) => [price * p / 100, price - p, price * (95 - p) / 100, price * (105 - p) / 100, price * (90 - p) / 100],
    steps: (f, r, p, price) => [`${p}% × ${f.n(price)} = ${f.n(price - r)}`, `${f.n(price)} − ${f.n(price - r)} = ${f.n(r)}`] },
  minus, // what is left of a purchase that went wrong, for another day
};

/* What each age gets. For each kind: the street where it begins, and how to choose its numbers. l: 0 on the first street, up to 3. */

const by = (l, ...options) => options[Math.min(l, options.length - 1)];
const range = (rng, [lo, hi], step = 1) => int(rng, Math.ceil(lo / step), Math.floor(hi / step)) * step;
const euros = (rng, limits, step = 1) => 100 * range(rng, limits, step);
const less = (rng, [lo, hi], n) => range(rng, [lo, Math.min(hi, n - 1)]);
const from = (rng, big, small) => { const a = range(rng, big); return [a, less(rng, small, a)]; };
// Three numbers with a whole mean, and not all the same.
const three = (rng, mean, gap) => { const a = range(rng, [1, gap]), b = range(rng, [1, gap]); return shuffle(rng, [mean + a, mean + b, mean - a - b]); };
// Half centimetres only where the answer still has whole centimetres.
const plan = (rng, limits, scales) => { const k = pick(rng, scales); return [range(rng, limits, k % 2 ? 10 : 5), k]; };
const cuts = [[10, 20, 25, 50], [10, 15, 20, 25, 30, 40], [5, 15, 30, 35, 40, 60], [5, 15, 35, 45, 60, 70]];

const PLANS = {
  b1: {
    till: {
      sold: [1, (r, l) => [range(r, by(l, [3, 9], [11, 35], [15, 55], [30, 90])), range(r, by(l, [2, 9], [3, 9], [12, 40], [20, 90]))]],
      left: [1, (r, l) => from(r, by(l, [9, 18], [21, 50], [40, 99], [60, 150]), by(l, [2, 9], [3, 9], [12, 38], [15, 58]))],
      change: [1, (r, l) => [euros(r, by(l, [2, 9], [4, 18], [12, 48], [21, 95])), by(l, 1000, 2000, 5000, 10_000)]],
      missing: [1, (r, l) => { const bill = range(r, by(l, [7, 12], [12, 20], [25, 50], [40, 100])); return [100 * range(r, [Math.ceil(bill / 4), bill - 2]), 100 * bill]; }],
      coins: [1, (r, l) => by(l, () => [200, int(r, 2, 6)], () => pick(r, [[200, int(r, 3, 10)], [500, int(r, 2, 6)]]), () => [pick(r, [200, 500, 1000]), int(r, 3, 10)], () => [pick(r, [200, 500, 1000, 2000]), int(r, 3, 9)])()],
      twice: [2, (r, l) => [range(r, by(l, [3, 9], [5, 15], [11, 30], [15, 50]))]],
      share: [2, (r, l) => { const k = pick(r, by(l, [2], [2], [2, 5, 10], [2, 3, 4, 5, 10])); return [k * int(r, 2, 10), k]; }],
      bags: [2, (r, l) => [100 * pick(r, by(l, [2], [2, 10], [2, 5, 10], [2, 3, 4, 5, 10])), int(r, 2, 10)]],
    },
    site: {
      bricks: [1, (r, l) => [range(r, by(l, [3, 9], [11, 35], [15, 55], [30, 90])), range(r, by(l, [2, 9], [3, 9], [12, 40], [20, 90]))]],
      wall: [1, (r, l) => from(r, by(l, [9, 18], [21, 50], [40, 99], [60, 150]), by(l, [2, 9], [3, 9], [12, 38], [15, 58]))],
      fence: [1, (r, l) => [range(r, by(l, [2, 5], [3, 10], [5, 12], [8, 25]))]],
    },
  },
  b2: {
    till: {
      sold: [1, (r, l) => [range(r, by(l, [25, 89], [60, 190], [120, 380], [250, 690])), range(r, by(l, [14, 78], [35, 95], [65, 190], [120, 290]))]],
      left: [1, (r, l) => from(r, by(l, [70, 150], [120, 250], [200, 500], [400, 1000]), by(l, [25, 65], [45, 98], [65, 190], [125, 390]))],
      change: [1, (r, l) => [range(r, by(l, [110, 490], [250, 980], [620, 1980], [1250, 4950]), by(l, 10, 10, 5, 5)), by(l, 500, 1000, 2000, 5000)]],
      boxes: [1, (r, l) => [range(r, by(l, [3, 9], [4, 10], [6, 12], [12, 25])), range(r, by(l, [3, 9], [4, 9], [4, 12], [3, 9]))]],
      share: [1, (r, l) => { const k = range(r, by(l, [3, 9], [3, 9], [4, 12], [3, 9])); return [k * range(r, by(l, [3, 9], [4, 10], [6, 12], [12, 25])), k]; }],
      each: [1, (r, l) => [range(r, by(l, [20, 150], [50, 290], [35, 290], [105, 490]), by(l, 10, 10, 5, 5)), range(r, by(l, [2, 5], [3, 6], [3, 8], [3, 8]))]],
      two: [1, (r, l) => [range(r, by(l, [60, 290], [120, 490], [165, 990], [265, 1990]), by(l, 10, 5, 5, 5)), range(r, by(l, [30, 190], [65, 290], [85, 490], [165, 990]), by(l, 10, 5, 5, 5))]],
      part: [1, (r, l) => { const k = pick(r, by(l, [2, 4], [2, 3, 4, 5], [3, 4, 5, 6], [3, 4, 5, 8])); return [k, 100 * k * range(r, by(l, [3, 12], [4, 15], [6, 20], [11, 25]))]; }],
      off: [2, (r, l) => [pick(r, by(l, [50], [10, 50], [10, 20, 25, 50], [5, 20, 25, 30, 75])), euros(r, by(l, [20, 100], [20, 100], [20, 100], [20, 200]), 20)]],
      average: [3, r => three(r, int(r, 12, 30), 5)],
    },
    site: {
      area: [1, (r, l) => [range(r, by(l, [4, 9], [5, 10], [6, 12], [12, 25])), range(r, by(l, [3, 8], [3, 9], [4, 11], [3, 9]))]],
      around: [1, (r, l) => [range(r, by(l, [6, 12], [8, 20], [12, 35], [15, 60])), range(r, by(l, [3, 8], [5, 15], [6, 24], [11, 45]))]],
      triangle: [3, r => [2 * int(r, 3, 10), int(r, 3, 9)]],
    },
  },
  b3: {
    till: {
      off: [1, (r, l) => [pick(r, cuts[l]), euros(r, by(l, [20, 100], [40, 160], [40, 200], [60, 300]), 20)]],
      up: [1, (r, l) => [pick(r, by(l, [5, 10, 20, 50], [5, 10, 15, 25, 30], [5, 15, 25, 35], [15, 35, 45])), euros(r, by(l, [20, 100], [40, 160], [40, 200], [60, 300]), 20)]],
      of: [1, (r, l) => [pick(r, by(l, [10, 20, 25, 50, 75], [15, 30, 40, 60], [15, 35, 45, 80], [15, 35, 45, 65, 85])), range(r, by(l, [40, 200], [60, 300], [60, 400], [80, 600]), 20)]],
      dropped: [1, (r, l) => { const full = pick(r, by(l, [20, 50, 100], [20, 40, 50, 80, 200], [40, 60, 80, 120], [60, 80, 120, 160])), p = pick(r, by(l, [10, 20, 50], [10, 25, 30, 50], [10, 15, 25, 35, 40], [15, 35, 40, 45])); return [full * 100, full * (100 - p)]; }],
      rate: [1, (r, l) => { const a = int(r, 2, by(l, 4, 5, 6, 8)); let b = int(r, 3, 9); if (b === a) b++; return [a, a * range(r, by(l, [30, 150], [40, 250], [35, 350], [45, 450]), by(l, 10, 10, 5, 5)), b]; }],
      average: [1, (r, l) => three(r, range(r, by(l, [12, 30], [20, 60], [40, 110], [60, 240])), by(l, 5, 9, 14, 25))],
      equal: [1, (r, l) => { const n = int(r, 2, by(l, 4, 6, 8, 9)), extra = 50 * int(r, 1, 6); return [n, extra, n * range(r, by(l, [200, 900], [150, 950], [250, 1450], [350, 1950]), 50) + extra]; }],
      fraction: [1, (r, l) => { const [a, b] = pick(r, by(l, [[2, 3], [3, 4], [2, 5], [3, 5]], [[3, 4], [4, 5], [5, 6], [3, 8]], [[5, 6], [3, 8], [5, 8], [4, 7]], [[5, 8], [7, 8], [4, 9], [7, 12]])); return [a, b, b * int(r, 4, 15)]; }],
    },
    site: {
      floor: [1, (r, l) => [int(r, 3, 9), int(r, 3, 8), 100 * pick(r, by(l, [5, 10], [10, 15, 20], [12, 15, 25], [15, 18, 25]))]],
      scale: [1, (r, l) => plan(r, by(l, [20, 90], [25, 95], [25, 120], [35, 150]), by(l, [50, 100], [50, 100, 200], [20, 50, 200], [25, 50, 75, 200]))],
      triangle: [1, (r, l) => [2 * range(r, by(l, [3, 10], [4, 12], [6, 15], [8, 20])), range(r, by(l, [3, 9], [5, 12], [6, 15], [9, 19]))]],
    },
  },
  b4: {
    till: {
      off: [1, (r, l) => [pick(r, by(l, [15, 20, 25, 30, 40], [5, 15, 35, 45], [15, 35, 45, 65], [35, 45, 55, 65, 85])), euros(r, by(l, [40, 200], [40, 300], [60, 400], [120, 600]), 20)]],
      twoOff: [1, (r, l) => [...pick(r, by(l, [[10, 10], [20, 10], [50, 10], [20, 50]], [[20, 20], [30, 10], [25, 20], [50, 20]], [[20, 15], [30, 20], [40, 10], [25, 10]], [[15, 20], [30, 30], [40, 25], [35, 20]])), 100 * pick(r, by(l, [100, 200], [100, 200], [100, 200, 300], [200, 300, 400]))]],
      was: [1, (r, l) => { const p = pick(r, by(l, [10, 20, 25, 50], [10, 20, 25, 40], [15, 20, 30, 40, 60], [15, 35, 45, 60, 70])), full = euros(r, by(l, [20, 100], [40, 200], [40, 300], [60, 400]), 20); return [p, full * (100 - p) / 100]; }],
      vat: [1, (r, l) => [23, 100 * pick(r, by(l, [10, 20, 50, 100, 200], [20, 30, 40, 60, 200, 300], [30, 60, 70, 80, 150, 400], [70, 80, 90, 120, 150, 250]))]],
      margin: [1, (r, l) => { const paid = pick(r, by(l, [4, 5, 8, 10, 20], [8, 12, 16, 20, 40], [15, 20, 40, 60, 80], [25, 40, 60, 80, 120])), p = pick(r, by(l, [25, 50, 100], [25, 50, 75, 150], [20, 35, 40, 60, 75], [15, 35, 45, 60, 85])); return [paid * 100, paid * (100 + p)]; }],
      interest: [1, (r, l) => [euros(r, by(l, [200, 1000], [300, 2000], [500, 4000], [800, 8000]), 100), pick(r, by(l, [2, 3, 5], [2, 3, 4], [2, 3, 4, 6], [3, 4, 6, 7])), int(r, 2, by(l, 3, 4, 5, 6))]],
      split: [1, (r, l) => { const n = pick(r, by(l, [3, 4, 5, 6], [4, 6, 7, 8], [6, 7, 8, 9], [7, 8, 9, 12])); return [n * range(r, by(l, [650, 1550], [750, 1950], [1150, 2450], [1250, 3450]), 50), n]; }],
      crates: [1, (r, l) => [euros(r, by(l, [12, 25], [13, 29], [16, 38], [23, 49])), range(r, by(l, [11, 15], [12, 19], [13, 22], [14, 29]))]],
      goal: [1, (r, l) => { const mean = range(r, by(l, [30, 60], [40, 90], [50, 120], [80, 200]), 5), gap = by(l, 2, 3, 4, 5); return [mean, ...three(r, mean - int(r, 1, gap), 2 * gap)]; }],
    },
    site: {
      floor: [1, (r, l) => [int(r, 4, by(l, 9, 12, 15, 18)), int(r, 3, by(l, 8, 9, 11, 12)), 100 * pick(r, by(l, [15, 20, 25], [12, 18, 25], [16, 22, 35], [18, 24, 45]))]],
      scale: [1, (r, l) => plan(r, by(l, [25, 95], [25, 120], [35, 150], [45, 180]), by(l, [50, 200], [20, 50, 200], [25, 75, 200], [25, 75, 125, 250]))],
      triangle: [1, (r, l) => [2 * range(r, by(l, [6, 14], [8, 18], [9, 23], [12, 28])), range(r, by(l, [7, 15], [9, 19], [11, 24], [13, 28]))]],
    },
  },
};

// Where each kind can come up again after a mistake.
for (const [kind, k] of Object.entries(KINDS)) KINDS[kind] = { ...k, place: Object.values(PLANS).some(plan => kind in plan.site) ? 'site' : 'till' };

export const kindsFor = (band, street, place) => Object.entries(PLANS[band][place]).filter(([, [first]]) => street >= first).map(([kind]) => kind);

// The four answers: the right one, some that come from typical mistakes, and numbers close by if there are not enough of those.
function options(kind, args, rng) {
  const { unit, solve, slips } = KINDS[kind], right = solve(...args), money = unit === '€' || unit === 'cm';
  const round = !money ? 1 : right % 100 === 0 ? 100 : right % 5 === 0 ? 5 : 1; // when the answer has no cents, neither do the others
  const fits = n => Number.isInteger(n) && n > 0 && n !== right && n % round === 0;
  const wrong = shuffle(rng, [...new Set(slips(right, ...args).filter(n => fits(n) && n < right * 5 + 10 * round))]).slice(0, 3);
  const gap = !money ? (right < 30 ? 1 : right < 200 ? 5 : 10) : right % 100 ? (right < 200 ? 10 : 50) : right < 5000 ? 100 : 500;
  for (let k = 1; wrong.length < 3; k++) for (const n of shuffle(rng, [right + k * gap, right - k * gap])) if (wrong.length < 3 && fits(n) && !wrong.includes(n)) wrong.push(n);
  return shuffle(rng, [right, ...wrong]);
}

export function sum(kind, args, rng = Math.random) {
  const opts = options(kind, args, rng);
  return { cat: 'num', kind, args, opts, right: opts.indexOf(KINDS[kind].solve(...args)) };
}

// place: 'till' or 'site'. not: the kind asked just before.
export function makeSum(band, street, place, not = null, rng = Math.random) {
  const all = kindsFor(band, street, place), others = all.filter(k => k !== not), kind = pick(rng, others.length ? others : all);
  return sum(kind, PLANS[band][place][kind][1](rng, Math.min(street, 4) - 1), rng);
}

// Buying a shop. Whoever is older gets a discount. The others pay with what they have, or with a bank note when that would be too much to handle.
const MOST = { b1: [20, 50, 100, 100], b2: [100, 200, 500, 1000] };
export function makePurchase(band, street, price, coins, rng = Math.random) {
  const l = Math.min(street, 4) - 1;
  if (!MOST[band]) return sum('buyOff', [pick(rng, band === 'b3' ? cuts[l] : cuts[Math.min(l + 1, 3)]), price], rng);
  const note = [10, 20, 50, 100, 200, 500, 1000].find(n => n > price);
  return coins <= note || (coins <= MOST[band][l] && rng() < 0.6) ? sum(coins > price ? 'buy' : 'minus', coins > price ? [coins, price] : [note, price], rng) : sum('pay', [price, note], rng);
}

// What to ask on another day when a purchase goes wrong: by then the coins and the price are others.
export function forLater({ kind, args }) {
  if (kind === 'buy') return ['minus', args];
  if (kind === 'pay') return ['minus', [args[1], args[0]]];
  if (kind === 'buyOff') return ['off', [args[0], args[1] * 100]];
  return [kind, args];
}

export const answerTo = ({ kind, args }) => KINDS[kind].solve(...args);
export const steps = ({ kind, args }, f) => KINDS[kind].steps(f, answerTo({ kind, args }), ...args);
// False for a sum saved by an older version that this one cannot show.
export const exists = q => Object.hasOwn(KINDS, q?.kind) && Array.isArray(q.args) && q.opts?.length === 4 && q.opts[q.right] === answerTo(q);
