// The living map: lays out the town, draws it, and repaints only what changed.

import { BUILDINGS } from './config.js';
import { IDS, FULL_TIME, maxLevel, progress } from './engine.js';
import { T } from './i18n.js';
import { emptyPlot, grove, peg, scaffold, soldier, tree } from './art.js';
import { building } from './buildings.js';

// x, y: where a building stands. lane: the side street that leads to it from the hall.
// exit: where the soldiers leave the map on their way to a hunt or a raid.
export const LAYOUTS = {
  portrait: {
    w: 460, h: 640, horizon: 84, shore: 582, exit: -60,
    at: {
      keep: [90, 168, 116], library: [230, 160, 230], windmill: [370, 168, 344],
      quarry: [59, 302], barracks: [173, 302], hall: [287, 302], mason: [401, 302],
      woodcutter: [90, 434, 160], market: [230, 434, 160], farm: [370, 434, 300],
      sawmill: [90, 568, 160], fishing: [230, 568, 160], harbour: [370, 568, 300],
    },
  },
  landscape: {
    w: 860, h: 480, horizon: 84, shore: 428, exit: 960,
    at: {
      quarry: [86, 166, 171], keep: [257, 166, 343], library: [429, 160, 343], barracks: [600, 166, 515], windmill: [772, 166, 686],
      woodcutter: [86, 292], mason: [257, 292], hall: [429, 292], market: [600, 292], farm: [772, 292],
      sawmill: [190, 414, 343], fishing: [429, 414, 343], harbour: [668, 414, 515],
    },
  },
};

const STREET = 13; // streets run this far in front of the buildings
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const time = ms => {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};

export function road(from, to) {
  const [hx, hy] = from, [x, y, lane] = to;
  const y0 = hy + STREET, y1 = y + STREET;
  if (lane === undefined) return `M${hx} ${y0}H${x}`;
  const turn = 12, down = Math.sign(y1 - y0), a = Math.sign(lane - hx), b = Math.sign(x - lane);
  return `M${hx} ${y0}H${lane - a * turn}Q${lane} ${y0} ${lane} ${y0 + down * turn}`
    + `V${y1 - down * turn}Q${lane} ${y1} ${lane + b * turn} ${y1}H${x}`;
}

// Someone walking along a street and back, by CSS transforms only. Moving them with <animateMotion> looks the same, but the
// browser then draws the whole town again for every step, which warms up a cheap phone and holds back updates of the game.
export function walk(name, d, art, { seconds, delay, there, rest, back }) {
  const spots = [];
  let x = 0, y = 0;
  for (const [, kind, numbers] of d.matchAll(/([MHVQ])([^MHVQ]*)/g)) {
    const n = numbers.trim().split(/\s+/).map(Number);
    if (kind === 'Q') { // two points are enough for a small corner
      spots.push([(x + 2 * n[0] + n[2]) / 4, (y + 2 * n[1] + n[3]) / 4]);
      [x, y] = [n[2], n[3]];
    } else [x, y] = kind === 'M' ? n : kind === 'H' ? [n[0], y] : [x, n[0]];
    spots.push([x, y]);
  }
  const far = spots.map((p, i) => i ? Math.hypot(p[0] - spots[i - 1][0], p[1] - spots[i - 1][1]) : 0);
  far.forEach((_, i) => { if (i) far[i] += far[i - 1]; });
  const at = ([x, y]) => `transform:translate(${+x.toFixed(1)}px,${+y.toFixed(1)}px)`, percent = n => `${+(n * 100).toFixed(2)}%`;
  const go = spots.map((p, i) => [far[i] / far.at(-1), p]);
  const frames = [...go.map(([part, p]) => [part * there, p]), ...go.toReversed().map(([part, p]) => [rest + (1 - part) * (back - rest), p]), [1, spots[0]]];
  return `<style>@keyframes ${name}{${frames.map(([when, p]) => `${percent(when)}{${at(p)}}`).join('')}}</style>`
    + `<g style="${at(spots[spots.length >> 1])};animation:${name} ${seconds}s linear ${delay}s infinite">${art}</g>`;
}

function seeded(seed) {
  let x = seed;
  return () => (x = (x * 16807) % 2147483647) / 2147483647;
}

// edge: how far to draw past the map. On a screen, far enough for any shape of window.
export function backdrop({ w, h, horizon, shore }, edge = 1600) {
  const rng = seeded(42), far = 1600;
  const hills = Array.from({ length: 15 }, (_, i) => {
    const x = -far + i * ((w + 2 * far) / 14);
    return `<ellipse cx="${x.toFixed(0)}" cy="${horizon + 26}" rx="${(170 + rng() * 90).toFixed(0)}" ry="${(44 + rng() * 34).toFixed(0)}" fill="var(--hill)"/>`;
  }).join('');
  // Trees and tufts fill the land on both sides, however wide the screen is.
  const wild = [];
  for (let i = 0; i < 90; i++) {
    const side = rng() < 0.5 ? -1 : 1;
    const gap = 26 + rng() * rng() * 800;
    const x = side < 0 ? -gap : w + gap;
    wild.push([x, horizon + 26 + rng() * (shore - horizon - 40), 0.8 + rng() * 0.6, rng() < 0.4 ? 1 : 0]);
  }
  wild.sort((a, b) => a[1] - b[1]);
  const tufts = Array.from({ length: 45 }, () => {
    const x = -300 + rng() * (w + 600), y = horizon + 34 + rng() * (shore - horizon - 50);
    return `<path d="M${x.toFixed(0)} ${y.toFixed(0)}l-3 -6m3 6v-8m0 8l3 -6" stroke="var(--leaf2)" stroke-width="1.6" stroke-linecap="round" opacity=".55"/>`;
  }).join('');
  const waves = Array.from({ length: 22 }, (_, i) => {
    const x = -500 + rng() * (w + 1000), y = shore + 16 + (i % 9) * 15;
    return `<path class="wave" style="animation-delay:${(-rng() * 6).toFixed(1)}s" d="M${x.toFixed(0)} ${y}q6 -5 12 0t12 0" stroke="#fff" stroke-opacity=".5" stroke-width="2" fill="none" stroke-linecap="round"/>`;
  }).join('');
  const clouds = [[-40, 26, 1, 95], [260, 6, .75, 130], [640, 34, 1.15, 110], [-420, 12, .9, 120], [1050, 18, 1, 105]].map(([x, y, s, d]) =>
    `<g transform="translate(${x} ${y}) scale(${s})"><g class="cloud" style="animation-duration:${d}s"><path d="M0 20a12 12 0 0 1 4-23 17 17 0 0 1 32-4 14 14 0 0 1 24 8 10 10 0 0 1 2 19z" fill="var(--cloud)"/></g></g>`).join('');
  const near = ([x]) => x > -edge && x < w + edge;
  return `<circle class="sun" cx="${w * 0.78}" cy="${horizon - 34}" r="25" fill="var(--sun)"/>${clouds}${hills}`
    + `<rect x="${-far}" y="${horizon + 14}" width="${w + 2 * far}" height="${shore - horizon}" fill="var(--ground)"/>`
    + `<ellipse cx="${w * 0.3}" cy="${h * 0.42}" rx="${w * 0.42}" ry="60" fill="var(--ground2)"/><ellipse cx="${w * 0.8}" cy="${h * 0.72}" rx="${w * 0.36}" ry="48" fill="var(--ground2)"/>`
    + `<rect x="${-far}" y="${shore - 5}" width="${w + 2 * far}" height="1200" fill="var(--sand)"/><rect x="${-far}" y="${shore + 3}" width="${w + 2 * far}" height="1200" fill="var(--water)"/>`
    + tufts + waves
    + wild.filter(near).map(([x, y, s, k]) => `<g transform="translate(${x.toFixed(0)} ${y.toFixed(0)})">${tree(+s.toFixed(2), k)}</g>`).join('');
}

export class Scene {
  constructor(svg, onPick) {
    this.svg = svg;
    this.signs = {};
    const pick = e => {
      const spot = e.target.closest('[data-id]');
      if (spot) onPick(spot.dataset.id);
    };
    svg.addEventListener('click', pick);
    svg.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(e); }
    });
    calm.addEventListener('change', () => this.redraw());
    new ResizeObserver(() => { if (this.state && this.pickLayout() !== this.layout) this.redraw(); }).observe(svg);
  }

  pickLayout() {
    const box = this.svg.getBoundingClientRect();
    return LAYOUTS[box.width / box.height > 1.1 ? 'landscape' : 'portrait'];
  }

  redraw() { this.layout = null; if (this.state) this.draw(this.state, this.now); }

  draw(state, now) {
    this.state = state;
    this.now = now;
    const layout = this.pickLayout();
    if (layout !== this.layout) {
      this.layout = layout;
      this.signs = {};
      this.svg.setAttribute('viewBox', `0 0 ${layout.w} ${layout.h}`);
      const order = [...IDS].sort((a, b) => layout.at[a][1] - layout.at[b][1]);
      this.svg.innerHTML = backdrop(layout) + '<g class="roads"></g>'
        + order.map(id => `<g data-id="${id}" class="plot" role="button" tabindex="0" transform="translate(${layout.at[id][0]} ${layout.at[id][1]})"></g>`).join('')
        + '<g class="folk"></g><g class="pops"></g>';
      this.parts = Object.fromEntries(IDS.map(id => [id, this.svg.querySelector(`[data-id="${id}"]`)]));
    }
    for (const id of IDS) this.drawPlot(id);
    this.drawStreets();
    this.tick(now);
  }

  drawPlot(id) {
    const { state } = this, { lvl, work } = state.b[id], info = BUILDINGS[id];
    const open = info.age <= state.age, canEvolve = lvl > 0 && lvl < maxLevel(state);
    const soldiers = id === 'barracks' && !work ? state.soldiers : 0;
    const sign = [lvl, work?.kind, open, canEvolve, state.age, T.code, soldiers].join();
    if (this.signs[id] === sign) return;
    this.signs[id] = sign;

    let art, label;
    if (!open) {
      art = grove();
      label = T.plot.locked(id);
    } else if (work?.kind === 'build') {
      const drawing = building(id, 1, state.age);
      art = `<clipPath id="rise-${id}"><rect x="-70" y="0" width="140" height="40"/></clipPath><g opacity=".22">${drawing}</g>`
        + `<g clip-path="url(#rise-${id})">${drawing}</g>${scaffold(IDS.indexOf(id))}`;
      label = T.plot.working(id);
    } else if (lvl === 0) {
      art = emptyPlot();
      label = T.plot.empty(id);
    } else {
      art = building(id, lvl, state.age) + (work?.kind === 'age' ? scaffold(1) : '')
        + [-46, 46, -34, 34, -22, 22].slice(0, soldiers).map((x, i) => `<g transform="translate(${x} ${8 + i % 4})">${soldier(i)}</g>`).join('');
      label = T.plot.level(id, lvl);
    }

    const tag = work
      ? `<g class="tag" transform="translate(0 24)"><rect x="-27" y="-9" width="54" height="18" rx="5" fill="#fff"/><rect class="bar" x="-27" y="-9" width="0" height="18" rx="5" fill="var(--go)"/><text class="clock" y="4.5" text-anchor="middle"></text></g>`
      : lvl > 0
        ? `<g class="tag" transform="translate(0 24)"><rect x="${canEvolve ? -19 : -11}" y="-9" width="${canEvolve ? 38 : 22}" height="18" rx="5" fill="#fff"/><text x="${canEvolve ? -7 : 0}" y="4.5" text-anchor="middle">${lvl}</text>${canEvolve ? '<rect x="2" y="-6.5" width="14" height="13" rx="3" fill="var(--go)"/><path d="M9 -3.5l4 5h-8z" fill="#23303d"/>' : ''}</g>`
        : open ? `<g class="tag name" transform="translate(0 24)"><text y="4.5" text-anchor="middle">${T.name(id)}</text></g>` : '';

    const part = this.parts[id];
    part.innerHTML = `<rect x="-58" y="-92" width="116" height="126" fill="transparent"/><g class="art">${art}</g>${tag}`;
    part.setAttribute('aria-label', label);
    part.classList.toggle('locked', !open);
  }

  drawStreets() {
    const { at } = this.layout;
    const built = IDS.filter(id => id !== 'hall' && (this.state.b[id].lvl || this.state.b[id].work));
    const away = this.state.b.barracks.work?.loot ? Math.min(5, this.state.soldiers) : 0;
    const sign = built.join() + calm.matches + away;
    if (this.signs.streets === sign) return;
    this.signs.streets = sign;
    const paths = built.map(id => road(at.hall, at[id]));
    this.svg.querySelector('.roads').innerHTML = paths.map(d =>
      `<path d="${d}" fill="none" stroke="var(--road)" stroke-width="13" stroke-linecap="round"/>`).join('');
    this.svg.querySelector('.folk').innerHTML = calm.matches ? '' : paths.map((d, i) => {
      const seconds = 16 + (i * 5) % 11;
      return walk(`street-${i}`, d, `<g class="step" style="animation-delay:${-i * 0.13}s">${peg(i)}</g>`, { seconds, delay: -i * 3, there: .42, rest: .5, back: .92 });
    }).join('') + this.march(away);
  }

  // Soldiers on their way: in a line along the street, off the map, and back again.
  march(count) {
    const [x, y] = this.layout.at.barracks;
    return Array.from({ length: count }, (_, i) =>
      walk(`march-${i}`, `M${x} ${y + STREET + 6}H${this.layout.exit}`, `<g class="step" style="animation-delay:${-i * 0.2}s">${soldier(i)}</g>`,
        { seconds: 16, delay: +(-1.5 - (count - i) * 0.6).toFixed(1), there: .45, rest: .55, back: 1 })).join('');
  }

  // Called twice a second: only countdowns and rising walls move here.
  tick(now) {
    this.now = now;
    for (const id of IDS) {
      const { work } = this.state.b[id];
      const part = this.parts[id], clock = part.querySelector('.clock');
      if (!work || !clock) continue;
      const done = progress(work, now);
      clock.textContent = time(work.endsAt - now);
      part.querySelector('.bar').setAttribute('width', (54 * done).toFixed(1));
      const rise = part.querySelector('clipPath rect');
      if (rise) {
        rise.setAttribute('y', (-98 * done).toFixed(1));
        rise.setAttribute('height', (98 * done + 40).toFixed(1));
      }
    }
  }

  // "+4" floating up from a building.
  pop(id, amounts) {
    if (calm.matches || document.hidden) return;
    const [x, y] = this.layout.at[id];
    const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    g.setAttribute('transform', `translate(${x} ${y - 62})`);
    g.innerHTML = `<g class="pop">${amounts.map(([res, n], i) =>
      `<g transform="translate(${(i - (amounts.length - 1) / 2) * 40} 0)"><use href="#i-${res}" x="-20" y="-9" width="17" height="17"/><text x="0" y="4.5">+${n}</text></g>`).join('')}</g>`;
    this.svg.querySelector('.pops').append(g);
    g.firstChild.addEventListener('animationend', () => g.remove());
  }

  celebrate(id) {
    const art = this.parts[id].querySelector('.art');
    art.classList.remove('land');
    void art.getBoundingClientRect();
    art.classList.add('land');
  }

  focus(id) { this.parts[id]?.focus({ preventScroll: true }); }
}

export { time, FULL_TIME };
