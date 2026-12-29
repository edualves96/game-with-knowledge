// What is seen of Mystery Footprint above the panel: a clearing in the woods with the animals on the table, or one of them alone.

import { animal, paw } from './art.js';
import { esc } from '../ui.js';
import { at, person, tree } from '../street/art.js';

const CONFETTI = ['#ffc531', '#d9382f', '#3f9be8', '#3fae6b', '#d6336c', '#ffffff'];
const GAP = 9, TALL = 1.12, WIDE = 1.25, BIGGEST = 176; // between the cards, how tall and how wide they can be for their size, and the widest they get

export class Stage {
  // free: the part of the screen not covered by anything. words: the texts of the game.
  constructor(stage, free, words) {
    Object.assign(this, { stage, free, words });
    stage.innerHTML = `<svg class="woods" aria-hidden="true"></svg><div class="table" role="group"></div>
      <div class="confetti" aria-hidden="true">${Array.from({ length: 40 }, (_, i) => `<i style="left:${(i * 37) % 100}%;--c:${CONFETTI[i % CONFETTI.length]};animation-delay:${-(i * 0.73) % 5}s;animation-duration:${3.6 + (i % 5) * 0.5}s"></i>`).join('')}</div>`;
    this.woods = stage.querySelector('.woods');
    this.table = stage.querySelector('.table');
    for (const el of [free, stage]) new ResizeObserver(() => this.place()).observe(el);
  }

  // view: { label, cards, turned, chosen, picks: whether they can be chosen, gone: just turned over, kept: chosen by mistake, party }
  // or { alone: the animal, or null for nobody knows who, ran, party }
  // With a friend, also { people: the seats of whoever is in the waiting room } and { met: the animals of the game: { animal, caught }, party }
  show(view) {
    this.view = view;
    this.stage.classList.toggle('champion', !!view.party);
    this.table.setAttribute('aria-label', view.label ?? this.words.table);
    if (view.cards || view.people || view.met) {
      this.table.className = 'table';
      this.table.innerHTML = view.people ? [0, 1].map(i => this.detective(view.people[i])).join('') : view.met ? view.met.map(a => this.met(a)).join('') : view.cards.map(id => this.card(id)).join('');
    } else {
      this.table.className = `table alone ${view.ran ? 'ran' : ''}`;
      this.table.innerHTML = `<span class="figure" aria-hidden="true">${view.alone ? animal(view.alone) : `<b>?</b>`}</span>${[1, 2, 3, 4].map(i => `<span class="print n${i}" aria-hidden="true">${paw}</span>`).join('')}`;
    }
    this.place();
    this.choose(view.chosen ?? []);
  }

  card(id) {
    const { turned, gone = [], kept = [], missed = [], picks } = this.view, name = esc(this.words.name(id));
    if (gone.includes(id)) return `<span class="beast back now ${missed.includes(id) ? 'missed' : ''}">${animal(id)}<b>${name}</b><span class="unseen">, ${this.words.marks.gone}</span></span>`;
    if (turned.includes(id)) return `<span class="beast back">${paw}<span class="unseen">${esc(this.words.turned(id))}</span></span>`;
    const inside = `${animal(id)}<b>${name}</b>`;
    return picks ? `<button class="beast" data-fp="pick:${id}" aria-pressed="false">${inside}</button>` : `<span class="beast ${kept.includes(id) ? 'kept' : ''}">${inside}${kept.includes(id) ? `<span class="unseen">, ${this.words.marks.kept}</span>` : ''}</span>`;
  }

  detective(seat) {
    return seat === undefined ? `<span class="beast back" aria-hidden="true">${paw}</span>` : `<span class="beast sleuth" aria-hidden="true"><svg viewBox="-22 -48 44 50">${person(seat)}</svg></span>`;
  }

  met({ animal: id, caught }) {
    const { marks, name } = this.words;
    return `<span class="beast ${caught ? '' : 'fled'}">${animal(id)}<b>${esc(name(id))}</b><span class="unseen">, ${caught ? marks.caught : marks.fled}</span></span>`;
  }

  // Marks the chosen ones without drawing the cards again, so that the keyboard stays where it is.
  choose(chosen) {
    if (this.view.cards) for (const el of this.table.querySelectorAll('button')) el.setAttribute('aria-pressed', String(chosen.includes(el.dataset.fp.split(':')[1])));
  }

  place() {
    const room = this.free.getBoundingClientRect(), all = this.stage.getBoundingClientRect();
    if (!room.width || !room.height || !this.view) return;
    const { people, met } = this.view, cols = people ? 2 : !met ? 3 : room.width > room.height * 1.7 ? 4 : 2, rows = people ? 1 : met ? 4 / cols : 3;
    const across = (room.width - 12 - GAP * (cols - 1)) / cols, down = (room.height - 12 - GAP * (rows - 1)) / rows;
    const wide = Math.floor(Math.min(across, down * WIDE, BIGGEST)), high = Math.floor(Math.min(down, wide * TALL)), w = wide * cols + GAP * (cols - 1), h = high * rows + GAP * (rows - 1);
    this.table.style.cssText = `--cols:${cols};--w:${wide}px;--side:${Math.min(w, h)}px;--h:${high}px;left:${(room.left - all.left + (room.width - w) / 2).toFixed(1)}px;top:${(room.top - all.top + (room.height - h) / 2).toFixed(1)}px;width:${w}px;height:${h}px`;
    // Trees on both sides, and one row of them at the back, never behind the names.
    const trees = [[.02, .16, 1.5], [.97, .2, 1.3], [.05, .44, 1.2], [.98, .52, 1.6], [.01, .72, 1.5], [.96, .8, 1.2], [.09, .97, 1.4], [.9, 1, 1.5]];
    this.woods.setAttribute('viewBox', `0 0 ${all.width} ${all.height}`);
    this.woods.innerHTML = trees.map(([x, y, s], i) => at(x * all.width, y * all.height, tree(s, i % 2 ? '#4b9a57' : '#3f8d4d'))).join('');
  }
}
