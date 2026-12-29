// Luck that is the same on every device: it all comes from one number, drawn in the database.

export const lucky = seed => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
export const int = (rng, lo, hi) => lo + Math.floor(rng() * (hi - lo + 1));
