// What is seen of Times Table Ahoy above the panel: the sea in squares, with the numbers to multiply along two sides,
// or the boat and a whale when there is no sea to look into. The squares are real buttons.

import { SIDE, bubbles, factors, found, foggy, open, whaleAt } from './engine.js';
import { STEP, boat, hidden, inSquare, long, whale } from './art.js';

const CONFETTI = ['#ffc531', '#d9382f', '#3f9be8', '#3fae6b', '#d6336c', '#ffffff'];
const ALL = Array.from({ length: SIDE * SIDE }, (_, i) => i), HEAD = .52; // the numbers along the sides, compared to a square
const KEYS = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] };

export class Stage {
  // free: the part of the screen not covered by anything. words: the texts of the game.
  constructor(stage, free, words) {
    Object.assign(this, { stage, free, words, view: null });
    stage.innerHTML = `<svg class="ocean" aria-hidden="true"></svg><div class="chart" role="group"></div>
      <div class="confetti" aria-hidden="true">${Array.from({ length: 40 }, (_, i) => `<i style="left:${(i * 37) % 100}%;--c:${CONFETTI[i % CONFETTI.length]};animation-delay:${-(i * 0.73) % 5}s;animation-duration:${3.6 + (i % 5) * 0.5}s"></i>`).join('')}</div>`;
    this.ocean = stage.querySelector('.ocean');
    this.chart = stage.querySelector('.chart');
    this.chart.addEventListener('keydown', e => this.move(e));
    for (const el of [free, stage]) new ResizeObserver(() => this.place()).observe(el);
  }

  // view: { sea, asking: whether a sum is on the screen, near: the square just looked at, party } or { } for the boat
  show(view) {
    this.view = view;
    const { sea, asking, near } = view, W = this.words;
    this.stage.classList.toggle('champion', !!view.party);
    this.chart.hidden = !sea;
    if (sea) {
      const ask = sea.ask?.at, [row, col] = asking ? [Math.floor(ask / SIDE), ask % SIDE] : [], heads = (list, on) => list.map((n, i) => `<b class="${i === on ? 'on' : ''}">${n}</b>`).join('');
      const whole = sea.whales.map(w => found(sea, w)), free = ALL.filter(i => open(sea, i));
      // One stop for the Tab key. The arrows move from there, starting beside the square just looked at.
      const from = near ?? 14, far = i => Math.abs(Math.floor(i / SIDE) - Math.floor(from / SIDE)) + Math.abs(i % SIDE - from % SIDE), stop = free.reduce((a, b) => far(b) < far(a) ? b : a, free[0]);
      const what = i => {
        const w = whaleAt(sea, i);
        return sea.seen.includes(i) ? w >= 0 ? whole[w] ? 'found' : 'part' : bubbles(sea, i) ? 'bubbles' : 'empty' : i === ask ? 'looking' : foggy(sea, i) ? 'fog' : 'closed';
      };
      this.chart.setAttribute('aria-label', W.sea);
      this.chart.innerHTML = `<div class="along" aria-hidden="true">${heads(sea.cols, col)}</div><div class="downward" aria-hidden="true">${heads(sea.rows, row)}</div>
        <div class="squares">${ALL.map(i => {
          const [a, b] = factors(sea, i), kind = what(i), label = `${a} × ${b}${W.squares[kind] ? `: ${W.squares[kind]}` : ''}`;
          return kind === 'closed' && !asking && !view.over ? `<button data-wh="look:${i}" aria-label="${label}" tabindex="${i === stop ? 0 : -1}"></button>` : `<span class="${kind}" role="img" aria-label="${label}"></span>`;
        }).join('')}</div>
        <svg viewBox="0 0 ${long(SIDE)} ${long(SIDE)}" aria-hidden="true">${ALL.map(i => {
          const kind = { bubbles: 'bubbles', empty: 'wave', fog: 'cloud', looking: 'ask' }[what(i)];
          return kind ? `<g class="${i === near ? 'latest' : ''}">${inSquare(i, kind)}</g>` : '';
        }).join('')}${sea.whales.map((w, i) => `<g class="${near !== null && whaleAt(sea, near) === i ? 'latest' : ''}">${hidden(i, w, sea.seen, whole[i], `wh-whale-${i}`)}</g>`).join('')}</svg>`;
    }
    this.place();
  }

  focus() { this.chart.querySelector('button[tabindex="0"]')?.focus({ focusVisible: false, preventScroll: true }); }

  // The arrows go to the next square that can still be opened, in that direction.
  move(e) {
    const step = KEYS[e.key], here = e.target.closest('button');
    if (!step || !here) return;
    e.preventDefault();
    const cells = [...here.parentNode.children], i = cells.indexOf(here);
    for (let x = i % SIDE + step[0], y = Math.floor(i / SIDE) + step[1]; x >= 0 && x < SIDE && y >= 0 && y < SIDE; x += step[0], y += step[1]) {
      const to = cells[y * SIDE + x];
      if (to.tagName !== 'BUTTON') continue;
      here.tabIndex = -1;
      to.tabIndex = 0;
      return to.focus();
    }
  }

  place() {
    const room = this.free.getBoundingClientRect(), all = this.stage.getBoundingClientRect();
    if (!room.width || !room.height || !this.view) return;
    const { width, height } = all, left = room.left - all.left, top = room.top - all.top;
    const waves = from => Array.from({ length: 26 }, (_, i) => [(i * 137 + 40) % width, from + 26 + (i * 83) % Math.max(1, height - from)]).map(([x, y]) => `<path d="M${x.toFixed(0)} ${y.toFixed(0)}q8 -7 16 0t16 0"/>`).join('');
    this.ocean.setAttribute('viewBox', `0 0 ${width} ${height}`);
    if (this.view.sea) {
      const edge = 15, across = SIDE + HEAD + (SIDE - 1) * .08, cell = Math.min(84, (Math.min(room.width - 4, room.height - 8) - edge) / across), size = cell * across + edge; // edge: the frame, and the room for it
      this.chart.style.cssText = `--cell:${cell.toFixed(2)}px;left:${(left + (room.width - size) / 2).toFixed(1)}px;top:${(top + (room.height - size) / 2).toFixed(1)}px`;
      this.ocean.innerHTML = `<g fill="none" stroke="#8accec" stroke-width="3" stroke-linecap="round">${waves(0)}</g>`;
      return;
    }
    // The boat on one side, the whale on the other, both as big as the room allows
    const wide = Math.min(room.width, 620), s = Math.min(wide / 400, room.height / 250, 1.7), mid = left + room.width / 2, line = top + room.height / 2 - 26 * s;
    this.ocean.innerHTML = `<path d="M0 0H${width}V${line.toFixed(1)}H0Z" fill="#d3edf8"/><circle cx="${(mid + 120 * s).toFixed(1)}" cy="${(line - 62 * s).toFixed(1)}" r="${(20 * s).toFixed(1)}" fill="#ffd95e"/>
      <path d="M0 ${line.toFixed(1)}H${width}V${height}H0Z" fill="#5fb2dd"/><g fill="none" stroke="#8accec" stroke-width="3" stroke-linecap="round">${waves(line)}</g>
      <g transform="translate(${(mid + 96 * s).toFixed(1)} ${(line + 18 * s).toFixed(1)}) scale(${s.toFixed(3)})">${boat}<path d="M-72 9q12 -9 24 0t24 0t24 0t24 0t24 0t24 0" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/></g>
      <g transform="translate(${(mid - 172 * s).toFixed(1)} ${(line + 26 * s).toFixed(1)}) scale(${(s * .92).toFixed(3)})"><g class="bobbing">${whale(0, 2)}</g></g>`;
  }
}
