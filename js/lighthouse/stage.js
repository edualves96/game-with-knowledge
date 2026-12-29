// What is seen of Word Lighthouse above the panel: the night, the lighthouse, and a lamp for each letter tried.

import { TRIES, marks, next, plain } from './engine.js';
import { LAMP, TALL, beam, lighthouse, moon } from './art.js';

const CONFETTI = ['#ffc531', '#d9382f', '#3f9be8', '#3fae6b', '#d6336c', '#ffffff'];

export class Stage {
  // free: the part of the screen not covered by anything. words: the texts of the game.
  constructor(stage, free, words) {
    Object.assign(this, { stage, free, words, view: null });
    stage.innerHTML = `<svg class="lh-night" aria-hidden="true"></svg><div class="lh-lamps" role="group" aria-label="${words.row}"></div>
      <div class="confetti" aria-hidden="true">${Array.from({ length: 40 }, (_, i) => `<i style="left:${(i * 37) % 100}%;--c:${CONFETTI[i % CONFETTI.length]};animation-delay:${-(i * 0.73) % 5}s;animation-duration:${3.6 + (i % 5) * 0.5}s"></i>`).join('')}</div>`;
    this.night = stage.querySelector('.lh-night');
    this.lamps = stage.querySelector('.lh-lamps');
    for (const el of [free, stage]) new ResizeObserver(() => this.place()).observe(el);
  }

  // view: { round, draft: the try being put together, fresh: whether the last one was just lit, party } or { } for the lighthouse alone
  show(view) {
    this.view = view;
    const { round, draft, fresh } = view, W = this.words;
    this.stage.classList.toggle('champion', !!view.party);
    this.lamps.hidden = !round;
    this.lamps.innerHTML = round ? round.tries.map((letters, n) => {
      const shown = marks(round.word, letters), said = letters ? shown.map((mark, i) => `${letters[i]} ${W.marks[mark]}`).join(', ') : W.empty;
      return `<div role="img" aria-label="${W.step(n + 1, TRIES)}: ${said}" class="${fresh && n === round.tries.length - 1 ? 'lh-new' : ''}">${shown.map((mark, i) => `<b class="lh-${mark}" style="--i:${i}">${letters[i] ?? ''}</b>`).join('')}</div>`;
    }).join('') + (draft ? '<div aria-hidden="true"></div>' : '') : '';
    if (draft) this.write(draft);
    this.place();
  }

  // at: the lamp that has just got a letter
  write(draft, at = -1) {
    const now = next(draft);
    this.lamps.lastElementChild.innerHTML = draft.letters.map((ch, i) => `<b class="${draft.lit[i] ? 'lh-full' : ch ? 'lh-typed' : 'lh-blank'} ${i === now ? 'lh-now' : ''} ${i === at ? 'lh-bump' : ''}">${ch}</b>`).join('');
  }

  place() {
    const room = this.free.getBoundingClientRect(), all = this.stage.getBoundingClientRect();
    if (!room.width || !room.height || !this.view) return;
    const { width, height } = all, left = room.left - all.left, top = room.top - all.top, { round, draft } = this.view, rows = draft ? TRIES : Math.max(3, round?.tries.length ?? 0), size = round ? plain(round.word).length : 0;
    // The lighthouse on the left and the lamps beside it, with room for all the tries; or the lighthouse in the middle.
    const wide = Math.min(room.width, 720), column = round ? Math.min(150, Math.max(50, wide * .2)) : 0;
    const step = round ? Math.min(66, (wide - column - 8) / size, (room.height - 6) / rows) : 0, group = column + 8 + step * size, from = left + (room.width - group) / 2;
    const tall = Math.min(room.height * (round ? .97 : .9), 520), s = round ? Math.min(tall / (TALL + 34), column / 76) : tall / (TALL + 34);
    const x = round ? from + column / 2 : left + room.width / 2 - Math.min(60, room.width * .12), base = round ? Math.min(top + room.height - 34 * s, top + room.height / 2 + (TALL * s) / 2 + 20) : top + room.height * .95 - 34 * s, line = base + 6 * s, light = base - LAMP * s;
    this.lamps.style.cssText = `--step:${step.toFixed(2)}px;left:${(from + column + 8).toFixed(1)}px;top:${(top + (room.height - step * rows) / 2).toFixed(1)}px`;
    const last = round?.tries.at(-1), lit = last ? marks(round.word, last).filter(m => m === 'full').length / size : round ? 0 : 1;
    const stars = Array.from({ length: 34 }, (_, i) => `<circle cx="${((i * 211 + 30) % width).toFixed(0)}" cy="${((i * 97 + 18) % Math.max(1, line - 40)).toFixed(0)}" r="${1.3 + (i % 3) * .6}"/>`).join('');
    const waves = Array.from({ length: 18 }, (_, i) => `<path d="M${((i * 137 + 40) % width).toFixed(0)} ${(line + 34 + (i * 61) % Math.max(1, height - line)).toFixed(0)}q8 -7 16 0t16 0"/>`).join('');
    this.night.setAttribute('viewBox', `0 0 ${width} ${height}`);
    this.night.innerHTML = `<g fill="#fff" opacity=".8">${stars}</g>${round && top + (room.height + step * rows) / 2 > line - 54 && from + group > left + room.width - 64 ? '' : `<g transform="translate(${(left + room.width - 34).toFixed(1)} ${(round ? line - 26 : top + 50).toFixed(1)})">${moon}</g>`}
      <g class="${this.view.fresh ? 'lh-flash' : round ? '' : 'lh-sweep'}" style="transform-origin:${x.toFixed(1)}px ${light.toFixed(1)}px"><path d="${beam(+x.toFixed(1), light, Math.ceil(width) + 60, Math.min(230, height * .3))}" fill="#ffe28a" opacity="${(.1 + lit * .26).toFixed(2)}"/></g>
      <path d="M0 ${line.toFixed(1)}q${(width / 4).toFixed(1)} -16 ${(width / 2).toFixed(1)} 0t${(width / 2).toFixed(1)} 0V${height}H0Z" fill="#1f5a7d"/><g fill="none" stroke="#3f7ea3" stroke-width="3" stroke-linecap="round">${waves}</g>
      <g transform="translate(${x.toFixed(1)} ${base.toFixed(1)}) scale(${s.toFixed(3)})">${lighthouse}</g>`;
  }
}
