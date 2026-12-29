// The drawings of Word Lighthouse: the lighthouse on its rock, the moon and the light it throws.

// It stands on 0, and its lamp is LAMP above it.
export const LAMP = 316, TALL = 356;
export const lighthouse = `<path d="M-104 34C-88 6 -62 -16 -36 -18H34C64 -14 92 8 118 34Z" fill="#4d5a66"/><path d="M-62 4L-40 -10M58 6L78 18" stroke="#66747f" stroke-width="5" stroke-linecap="round"/>
  <path d="M-37 -10L-23 -286H23L37 -10Z" fill="#fff"/><path d="M-33.400 -80L-30.300 -142H30.300L33.400 -80ZM-27.300 -202L-24.200 -263H24.200L27.300 -202Z" fill="#d9382f"/><path d="M12 -286H23L37 -10H20Z" fill="#1d2b3a" opacity=".12"/>
  <path d="M-9 -10V-35a9 9 0 0 1 18 0V-10Z" fill="#33414f"/><rect x="-5" y="-180" width="10" height="17" rx="5" fill="#33414f"/>
  <rect x="-33" y="-296" width="66" height="11" rx="3" fill="#33414f"/><rect x="-20" y="-337" width="40" height="41" fill="#ffe28a"/><path d="M-7 -337V-296M7 -337V-296" stroke="#33414f" stroke-width="3"/><path d="M-27 -336C-20 -352 -8 -357 0 -357S20 -352 27 -336Z" fill="#d9382f"/>`;

export const moon = '<path d="M9 -22A23 23 0 1 1 -20 11A19 19 0 0 0 9 -22Z" fill="#f5ecd0"/>';

// The light, from a lamp at x, y to the right edge.
export const beam = (x, y, width, opening) => `M${x} ${(y - 9).toFixed(1)}L${width} ${(y - opening * .55).toFixed(1)}V${(y + opening).toFixed(1)}L${x} ${(y + 9).toFixed(1)}Z`;
