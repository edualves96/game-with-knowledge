// What is seen of History Express above the panel: green hills with a long track that comes and goes, and the train on it.
// It is read like a page: the engine first, then the wagons from left to right, and on the next line.

import { ART, locomotive, picture } from './art.js';
import { FIRST, PLACED } from './engine.js';
import { eraOf } from './events.js';
import { COLOURS, person } from '../street/art.js';
import { esc } from '../ui.js';

const CONFETTI = ['#ffc531', '#d9382f', '#3f9be8', '#3fae6b', '#d6336c', '#ffffff'];
const HILLS = ['#b5dc93', '#a4d47f', '#93ca6c', '#84bf5e'];
const UNITS = 1 + FIRST + PLACED; // the engine and all the wagons of a whole train
const SMALL = 92;                 // below this height, the picture of a wagon goes beside the words
const LEAST = 74, NARROW = 130;    // no line is lower than this, nor a wagon with its place narrower, so that the words fit

export class Stage {
  // free: the part of the screen not covered by anything. words: the texts of the game.
  constructor(stage, free, words) {
    Object.assign(this, { stage, free, words });
    stage.innerHTML = `<svg class="hills" aria-hidden="true"></svg><div class="convoy" role="group"></div>
      <div class="confetti" aria-hidden="true">${Array.from({ length: 40 }, (_, i) => `<i style="left:${(i * 37) % 100}%;--c:${CONFETTI[i % CONFETTI.length]};animation-delay:${-(i * 0.73) % 5}s;animation-duration:${3.6 + (i % 5) * 0.5}s"></i>`).join('')}</div>`;
    this.hills = stage.querySelector('.hills');
    this.convoy = stage.querySelector('.convoy');
    for (const el of [free, stage]) new ResizeObserver(() => this.place()).observe(el);
  }

  // view: { wagons, whole: whether to leave room for a whole train, so that nothing changes size on the way, label, places: whether a place can be chosen, fresh: the one that just came in, good, chosen: a wrong place, leaving, party }
  // by: with friends, the seat of whoever placed each wagon right.
  // or { alone: an event shown by itself }, or { people: the seats of the friends in the waiting room, each one in a wagon }
  show(view) {
    const { wagons = [], places, fresh, good, chosen, alone, people, by = {} } = this.view = view.people ? { ...view, wagons: view.people } : view, W = this.words;
    this.stage.classList.toggle('champion', !!view.party);
    this.convoy.className = `convoy ${alone ? 'alone' : ''} ${view.leaving ? 'leaving' : ''}`;
    this.convoy.setAttribute('aria-label', view.label ?? W.train);
    const link = i => {
      const [before, after] = [wagons[i - 1], wagons[i]];
      if (places) return `<button class="unit gap" data-ex="pick:${i}" aria-pressed="false" aria-label="${esc(W.place(before, after))}"><i aria-hidden="true"></i></button>`;
      const no = i === chosen;
      return after || no ? `<span class="unit gap still ${no ? 'no' : ''}">${no ? `<i aria-hidden="true"></i><span class="unseen">${W.marks.chosen}</span>` : ''}</span>` : '';
    };
    const wagon = id => {
      const mark = id !== fresh ? '' : good ? 'good' : 'bad', long = W.date(id).length > 18 ? 'long' : '';
      const who = by[id] === undefined ? '' : `<i class="by" style="--who:${COLOURS[by[id]]}" aria-hidden="true"></i>`;
      return `<span class="unit wagon ${eraOf(id)} ${mark} ${long}">${who}<span class="load">${picture(id)}<span><b>${esc(W.label(id))}</b> <em>${W.date(id)}</em>${mark ? `<span class="unseen">, ${W.marks[mark]}</span>` : ''}</span></span></span>`;
    };
    const passenger = seat => `<span class="unit gap still"></span><span class="unit wagon rider" style="--era:${COLOURS[seat]}"><span class="load"><svg viewBox="-32 -34 64 64" aria-hidden="true"><g transform="translate(0 27) scale(1.25)">${person(seat)}</g></svg></span></span>`;
    this.convoy.innerHTML = people ? `<span class="unit engine" aria-hidden="true">${locomotive}</span>${people.map(passenger).join('')}` : alone ? `<span class="unit wagon big ${eraOf(alone)}" aria-hidden="true"><span class="load">${picture(alone)}</span></span>`
      : `<span class="unit engine" aria-hidden="true">${locomotive}</span>${wagons.map((id, i) => link(i) + wagon(id)).join('')}${link(wagons.length)}`;
    this.place();
  }

  // Marks the chosen place without drawing the train again, so that the keyboard stays where it is.
  choose(place) {
    for (const el of this.convoy.querySelectorAll('button')) {
      const on = el.dataset.ex === `pick:${place}`;
      el.setAttribute('aria-pressed', String(on));
      el.firstChild.innerHTML = on ? `<svg viewBox="-32 -32 64 64">${ART[this.view.next]}</svg>` : '';
    }
  }

  // The time for choosing is over: the chosen place stays lit.
  lock() { for (const el of this.convoy.querySelectorAll('button')) el.disabled = true; }

  place() {
    const room = this.free.getBoundingClientRect(), all = this.stage.getBoundingClientRect();
    if (!room.width || !room.height || !this.view) return;
    // As many in each line as gives the biggest wagons. If the lines do not all fit, the one that matters is in sight.
    const { wagons = [], whole, alone } = this.view, units = whole ? UNITS : 1 + wagons.length;
    const plan = [4, 3, 2].filter(across => across === 2 || room.width / across > NARROW).map(across => {
      const down = Math.ceil(units / across), w = Math.min((room.width - 4) / across, 236), fit = Math.min(room.height / down, w * .74);
      return { across, down, w, h: units > 1 ? Math.max(LEAST, fit) : fit, size: Math.min(w, fit * 1.7) };
    }).reduce((a, b) => b.size > a.size + 1 ? b : a);
    const { across, down, w, h } = plan, left = room.left - all.left + (room.width - w * across) / 2, spare = room.height - h * down, used = Math.ceil((1 + wagons.length) / across);
    const line = Math.floor((wagons.indexOf(this.view.fresh) + 1) / across), top = room.top - all.top + (spare >= 0 ? spare / 2 : Math.min(0, Math.max(room.height - h * used, room.height / 2 - h * (line + .5))));
    const gap = Math.max(30, Math.round(w * .2)), rail = alone && room.bottom - all.top - Math.max(14, (room.height - 300) / 2), track = row => alone ? rail : top + h * (row + 1) - 7;
    const tight = !alone && h - 26 < SMALL, over = tight ? 2 : 7;
    this.convoy.classList.toggle('tight', tight);
    const set = (el, x, y, wide, high) => { el.style.cssText = `left:${x.toFixed(1)}px;top:${y.toFixed(1)}px;width:${wide.toFixed(1)}px;height:${high.toFixed(1)}px`; };
    if (alone) {
      const wide = Math.min(room.width * .7, room.height * 1.05, 340), high = wide * .82;
      set(this.convoy.firstChild, room.left - all.left + (room.width - wide) / 2, rail - high + 3, wide, high);
    } else {
      let i = 0; // the place in the line: the engine takes a whole one, and each wagon has its gap before it
      for (const el of this.convoy.children) {
        const row = Math.floor(i / across), x = left + (i % across) * w, y = top + row * h + over, high = h - over - 4;
        if (el.classList.contains('gap')) set(el, x, y, gap, high);
        else if (el.classList.contains('engine')) { set(el, x, y, w, high); i++; }
        else { set(el, x + gap, y, w - gap, high); i++; }
      }
    }
    const { width, height } = all, hill = (y, bend) => `M0 ${(y + bend).toFixed(1)}C${width * .3} ${(y - bend * 1.6).toFixed(1)} ${width * .62} ${(y + bend * 1.9).toFixed(1)} ${width} ${(y - bend * .6).toFixed(1)}V${height}H0Z`;
    const rails = row => { const y = track(row).toFixed(1); return `<path d="M0 ${+y + 3.5}H${width}" stroke="#8a5a34" stroke-width="5" stroke-dasharray="6 9"/><path d="M0 ${y}H${width}" stroke="#5f6d7b" stroke-width="3.5"/>`; };
    this.hills.setAttribute('viewBox', `0 0 ${width} ${height}`);
    this.hills.innerHTML = Array.from({ length: down }, (_, row) => `<path d="${hill(track(row) - h * .42, (row % 2 ? -1 : 1) * Math.min(16, h * .13))}" fill="${HILLS[row]}"/>${rails(row)}`).join('');
  }
}
