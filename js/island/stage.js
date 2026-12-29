// What is seen of Isle of Answers above the panel: the island from above, with a button over each land, and closer while there is a question.

import { GOOD, SEA, island, person } from './art.js';
import { mapOf, reached } from './engine.js';
import { at } from '../street/art.js';

const CONFETTI = ['#ffc531', '#d9382f', '#3f9be8', '#3fae6b', '#d6336c', '#ffffff'];
const WALK = 420; // milliseconds from one land to the next
const EDGE = 18;  // of sea around the coast
const AROUND = [[-22, 20], [-37, 12], [20, 29], [3, 33]]; // where people stand on a land, from its middle
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

export class Stage {
  // free: the part of the screen not covered by anything. label: gives the name of a land for whoever hears the screen.
  constructor(stage, free, { label, title }) {
    Object.assign(this, { stage, free, label });
    stage.style.background = SEA;
    stage.innerHTML = `<svg id="island-view" aria-hidden="true"><g class="isle"><g class="ground"></g><g class="people"></g><g class="gifts"></g></g></svg><div class="spots" role="group" aria-label="${title}"></div>
      <div class="confetti" aria-hidden="true">${Array.from({ length: 40 }, (_, i) => `<i style="left:${(i * 37) % 100}%;--c:${CONFETTI[i % CONFETTI.length]};animation-delay:${-(i * 0.73) % 5}s;animation-duration:${3.6 + (i % 5) * 0.5}s"></i>`).join('')}</div>`;
    this.svg = stage.querySelector('svg');
    for (const part of ['isle', 'ground', 'people', 'gifts']) this[part] = stage.querySelector(`.${part}`);
    this.spots = stage.querySelector('.spots');
    for (const el of [free, stage]) new ResizeObserver(() => this.draw()).observe(el);
  }

  // view: { state, cat, picked, ready, near: a land to look at closely, fresh, path, got: { at, n, kind } or a list of them, taps: whether the
  // lands can be chosen, party }. With friends also { places: where each one is, by the number of their seat; me: which one is you; label }
  show(view) {
    this.view = view;
    this.stage.classList.toggle('champion', !!view.party);
    this.draw(true);
  }

  draw(fresh = false) {
    const room = this.free.getBoundingClientRect(), all = this.stage.getBoundingClientRect(), { view } = this;
    if (!room.width || !room.height || !view) return;
    const { state, near = null, got } = view, map = mapOf(state.island), { lands } = map;
    const xs = map.coast.map(p => p[0]), ys = map.coast.map(p => p[1]), left = Math.min(...xs) - EDGE, top = Math.min(...ys) - EDGE, wide = Math.max(...xs) + EDGE - left, high = Math.max(...ys) + EDGE - top;
    const fit = Math.min(room.width / wide, room.height / high, 2), scale = near === null ? fit : Math.max(fit, Math.min(room.width / 190, room.height / 120, 3.4));
    const [cx, cy] = near === null ? [left + wide / 2, top + high / 2] : [lands[near][0], lands[near][1] - 8];
    const x = room.left - all.left + room.width / 2 - cx * scale, y = room.top - all.top + room.height / 2 - cy * scale;
    this.svg.setAttribute('viewBox', `0 0 ${all.width} ${all.height}`);
    this.ground.innerHTML = island(state, map, { ...view, fresh: fresh ? view.fresh : null, path: fresh ? view.path : -1 });
    if (fresh) this.gifts.innerHTML = [got ?? []].flat().map(gift => this.floating(gift, lands[gift.at])).join('');
    this.settle(lands);
    this.isle.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scale(${scale.toFixed(3)})`;
    this.buttons(view.taps && near === null, lands, [x, y, scale]);
  }

  floating({ n, kind }, [x, y]) {
    return Array.from({ length: Math.min(n, 6) }, (_, i) => at(x + (i - (Math.min(n, 6) - 1) / 2) * 17, y - 18, `<g class="given" style="animation-delay:${i * .12}s">${GOOD[kind]}</g>`, .95)).join('');
  }

  // Puts everybody in their place. When there is more than one person on a land, you are in front and the others around.
  settle(lands) {
    const { places = { 0: this.view.state.at }, me = 0 } = this.view, all = Object.keys(places).map(Number).sort((a, b) => (a === me) - (b === me) || a - b);
    if (String(all) !== this.all) this.people.innerHTML = all.map(who => `<g class="islander" data-who="${who}"><g>${person(who, 'land')}</g></g>`).join('');
    this.all = String(all);
    this.where = places;
    for (const el of this.people.children) {
      const who = +el.dataset.who, here = all.filter(other => places[other] === places[who]).sort((a, b) => (b === me) - (a === me) || a - b);
      el.style.transform = this.spot(lands[places[who]], here.indexOf(who));
    }
  }
  spot([x, y], place = 0) { const [dx, dy] = AROUND[place]; return `translate(${x + dx}px,${y + dy}px)`; }

  // Real buttons, so that the keyboard and screen readers can choose a land too.
  buttons(shown, lands, [x, y, scale]) {
    this.spots.hidden = !shown;
    if (!shown) return;
    const { state, picked } = this.view, order = lands.map((_, i) => i).sort((a, b) => lands[b][1] - lands[a][1] || lands[a][0] - lands[b][0]);
    if (this.spots.childElementCount !== lands.length) this.spots.innerHTML = order.map(i => `<button data-is="land:${i}"></button>`).join('');
    const there = reached(state);
    for (const el of this.spots.children) {
      const i = +el.dataset.is.split(':')[1], w = Math.max(44, 92 * scale), h = Math.max(44, 66 * scale);
      el.style.cssText = `left:${(x + lands[i][0] * scale - w / 2).toFixed(1)}px;top:${(y + (lands[i][1] - 5) * scale - h / 2).toFixed(1)}px;width:${w.toFixed(1)}px;height:${h.toFixed(1)}px`;
      el.setAttribute('aria-label', (this.view.label ?? this.label)(i, there.has(i)));
      el.setAttribute('aria-pressed', String(i === picked));
    }
  }

  // Walks from land to land by the paths there are, and ends when it gets there.
  async walk(state, to, from = state.at, who = 0) {
    const { lands, ways } = mapOf(state.island), before = { [from]: from }, line = [from];
    while (line.length && !(to in before)) {
      const here = line.shift();
      for (const i of state.paths) if (ways[i].includes(here)) { const next = ways[i].find(n => n !== here); if (!(next in before)) { before[next] = here; line.push(next); } }
    }
    const walker = this.people.querySelector(`[data-who="${who}"]`);
    if (calm() || from === to || !(to in before) || !walker) return;
    const way = [to];
    while (way[0] !== from) way.unshift(before[way[0]]);
    const steps = way.length - 1, each = Math.min(WALK, 1200 / steps);
    walker.firstChild.animate([{ transform: 'none' }, { transform: 'translateY(-6px) rotate(-5deg)' }, { transform: 'none' }], { duration: each / 2, iterations: steps * 2 });
    const end = this.where[who] === to ? walker.style.transform : this.spot(lands[to]), stops = [...way.slice(0, -1).map(i => this.spot(lands[i])), end];
    walker.style.transform = end;
    await walker.animate(stops.map(transform => ({ transform })), { duration: each * steps }).finished.catch(() => null);
  }
}
