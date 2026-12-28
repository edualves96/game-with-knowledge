// What is seen of Sum Street above the panel: the street from above, the shop where you are, the end of the day, and friends arriving.

import { COLOURS, NOBODY, at, board, builder, coin, die, dots, layout, person, pile, scaffold, shop, site, tree } from './art.js';

const CONFETTI = ['#ffc531', '#d9382f', '#3f9be8', '#3fae6b', '#d6336c', '#ffffff'];
const STEP = 230, THROW = 750; // milliseconds: from stone to stone, and the die in the air
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const wait = ms => new Promise(done => setTimeout(done, ms));
// Where everybody is. Alone, you are 0 and the neighbours are 1 and 2. With friends the game says who is where, by colour, and which one is you.
const placesOf = state => state.places ?? { 0: state.at, ...Object.fromEntries(state.others.map((plot, i) => [i + 1, plot])) };
const placed = (state, who, plot) => state.places ? { ...state, places: { ...state.places, [who]: plot } } : { ...state, at: plot };

export class Stage {
  // free: the part of the screen not covered by anything.
  constructor(stage, free) {
    this.stage = stage;
    this.free = free;
    stage.innerHTML = `<svg id="street-view" aria-hidden="true"></svg>
      <div class="confetti" aria-hidden="true">${Array.from({ length: 40 }, (_, i) => `<i style="left:${(i * 37) % 100}%;--c:${CONFETTI[i % CONFETTI.length]};animation-delay:${-(i * 0.73) % 5}s;animation-duration:${3.6 + (i % 5) * 0.5}s"></i>`).join('')}</div>`;
    this.svg = stage.querySelector('svg');
    this.turn = 0;      // changes whenever something else is shown, so that what was moving knows it must stop
    this.where = null;  // where each person was last seen on the street
    for (const el of [free, stage]) new ResizeObserver(() => this.draw()).observe(el);
  }

  // view: { scene: 'street', 'shop', 'evening' or 'waiting', and what that scene needs }
  show(view) {
    this.turn++;
    this.view = view;
    this.stage.dataset.scene = view.scene;
    this.stage.classList.toggle('champion', !!view.party);
    this.draw(true);
  }

  draw(fresh = false) {
    const room = this.free.getBoundingClientRect(), all = this.stage.getBoundingClientRect();
    if (!room.width || !room.height || !this.view) return;
    const box = { x: room.left - all.left, y: room.top - all.top, w: room.width, h: room.height, W: all.width, H: all.height };
    this.svg.setAttribute('viewBox', `0 0 ${box.W} ${box.H}`);
    this.svg.innerHTML = this[this.view.scene](box, this.view);
    if (this.view.scene === 'street') this.settle(fresh);
  }

  /* From above */

  street(box, { state, die: face, fresh }) {
    const plan = this.plan = layout(state.shops.length, box.w, box.h), { scale, box: b } = plan;
    const x = box.x + box.w / 2 - (b.left + b.width / 2) * scale, y = box.y + box.h / 2 - (b.top + b.height / 2) * scale;
    return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${scale.toFixed(3)})">${board(state, plan, fresh)}
      <g class="die">${at(0, 4, `<g class="cube">${die(face ?? 6)}</g>`, 1.25)}</g>${Object.keys(placesOf(state)).map(Number).sort((a, b) => (a === this.me) - (b === this.me)).map(who => `<g class="walker" data-who="${who}"><g>${person(who)}</g></g>`).join('')}</g>`;
  }

  get me() { return this.view.state.me ?? 0; }

  // A little aside when someone else is on the same stone. You are always in front.
  spot(plot, who, all) {
    const [x, y] = this.plan.spots[plot].stone, here = Object.keys(all).map(Number).filter(p => all[p] === plot), others = here.filter(p => p !== this.me);
    const [dx, dy] = here.length < 2 || who === this.me ? [0, 5] : [[-13, 0], [13, 0], [0, -7]][others.indexOf(who)];
    return `translate(${(x + dx).toFixed(1)}px, ${(y + dy).toFixed(1)}px)`;
  }

  // Puts everybody in their place. The neighbours walk there from where they were last seen.
  settle(fresh) {
    const { state } = this.view, now = placesOf(state), before = this.where?.street === state.street ? this.where.plots : now;
    for (const el of this.svg.querySelectorAll('.walker')) {
      const who = +el.dataset.who;
      el.style.transform = this.spot(now[who], who, now);
      if (fresh && who !== this.me && before[who] !== now[who]) this.walk(el, who, before[who], now[who]);
    }
    this.where = { street: state.street, plots: now };
  }

  walk(el, who, from, to) {
    if (calm()) return Promise.resolve();
    const n = this.plan.spots.length, steps = (to - from + n) % n, way = Array.from({ length: steps + 1 }, (_, i) => (from + i) % n);
    el.firstChild.animate([{ transform: 'none' }, { transform: 'translateY(-7px) rotate(-4deg)' }, { transform: 'none' }], { duration: STEP, iterations: steps });
    const stops = way.map((plot, i) => i === steps ? el.style.transform : this.spot(plot, who, {}));
    return el.animate(stops.map(transform => ({ transform })), { duration: STEP * steps }).finished.catch(() => null);
  }

  // The throw of the die and the walk to where it takes you. onLand is called when the die stops.
  // Ends with false if something else was shown meanwhile. state: with everybody already in their new place.
  async roll(state, { who = 0, from, die: number }, onLand) {
    this.show({ scene: 'street', state: placed(state, who, from), die: 6 });
    const turn = this.turn, cube = this.svg.querySelector('.cube'), face = cube?.querySelector('g');
    if (cube && !calm()) {
      cube.animate([{ transform: 'none' }, { transform: 'translateY(-34px) rotate(200deg) scale(1.15)', offset: .45 }, { transform: 'rotate(360deg)', offset: .85 }, { transform: 'rotate(360deg) scale(1.06)', offset: .93 }, { transform: 'rotate(360deg)' }], { duration: THROW, easing: 'ease-out' });
      for (let i = 1; i <= 5; i++) { await wait(THROW / 6); if (turn !== this.turn) return false; face.innerHTML = dots(1 + (number + i) % 6); }
      await wait(THROW / 6);
      if (turn !== this.turn) return false;
    }
    onLand();
    this.view = { scene: 'street', state, die: number };
    this.draw();
    const walker = this.svg.querySelector(`[data-who="${who}"]`);
    if (walker) await this.walk(walker, who, from, placesOf(state)[who]);
    if (turn === this.turn && !calm()) await wait(250);
    return turn === this.turn;
  }

  /* In front of a shop. what: 'buy', 'build', 'help', 'works' or 'serve'. who: the one doing the sum. */

  shop(box, { state, plot, what, won, got, paid, who = 0 }) {
    const n = state.shops.length, floor = box.y + box.h * .84, scale = Math.max(1.2, Math.min(6.5, box.h * .8 / 62, box.w / 74)), mid = box.x + box.w / 2;
    const drawn = i => state.owners[i] === null ? null : shop(state.shops[i], COLOURS[state.owners[i]]);
    const owner = state.owners[plot], colour = owner === null ? NOBODY : COLOURS[owner];
    const beside = [-1, 1].map(side => { const art = drawn((plot + side + n) % n); return art && at(mid + side * 58 * scale * .82, floor - 5 * scale * .5, art, scale * .56); }).filter(Boolean).join('');
    const main = what === 'build' ? site : shop(state.shops[plot], colour) + (what === 'works' ? scaffold : '');
    const host = what === 'build' || what === 'works' ? builder : owner === null || owner === who ? null : person(owner);
    return `<rect width="${box.W}" height="${box.H}" fill="#c6e8f4"/>${hill(box, floor, '#6fb287')}<circle cx="${mid + box.w * .36}" cy="${box.y + box.h * .16}" r="${Math.min(28, box.h * .09)}" fill="#fff6c9"/>
      <rect y="${floor - 6}" width="${box.W}" height="${box.H}" fill="#dfc896"/><rect y="${floor - 10}" width="${box.W}" height="9" fill="#cdb27c"/>${beside}
      ${at(mid, floor, `<g class="${won ? 'new' : ''}">${main}</g>`, scale)}${what === 'works' || what === 'build' ? at(mid + 24 * scale, floor + 5 * scale, pile, scale * .5) : ''}
      ${host ? at(mid + 14 * scale, floor + 5 * scale, `<g class="nod">${host}</g>`, scale * .48) : ''}${at(mid - 19 * scale, floor + 6 * scale, `<g class="${got || won ? 'glad' : ''}">${person(who)}</g>`, scale * .48)}
      ${got ? [0, 1, 2].map(i => at(mid + (i - 1) * 9 * scale - 19 * scale, floor - 18 * scale, `<g class="rise" style="animation-delay:${i * .14}s">${coin}</g>`, scale * .32)).join('') : ''}
      ${paid ? [0, 1, 2].map(i => at(mid - 19 * scale, floor - 10 * scale, `<g class="hand-over" style="animation-delay:${.3 + i * .18}s">${coin}</g>`, scale * .32)).join('') : ''}`;
  }

  /* At the end of the day, in front of your shops. With friends, in front of the shops of whoever has the most, with the others around. */

  evening(box, { state, party, who = 0, friends = [] }) {
    const mine = state.shops.filter((_, i) => state.owners[i] === who), rows = mine.length > 5 ? 2 : 1, each = Math.ceil(mine.length / rows) || 1;
    const floor = box.y + box.h * .82, scale = Math.min(3.8, box.w / (each * 54 + 6), box.h * .72 / (rows * 50 + 14)), mid = box.x + box.w / 2;
    const sky = party ? ['#c6e8f4', '#fff6c9', '#95ca6b', '#dfc896'] : ['#ffd9ae', '#ffe9b0', '#a2b863', '#e6c592'];
    const row = (list, y) => list.map((id, i) => at(mid + (i - (list.length - 1) / 2) * 54 * scale, y, shop(id, COLOURS[who]), scale)).join(''), size = Math.max(.9, scale * .75);
    return `<rect width="${box.W}" height="${box.H}" fill="${sky[0]}"/><circle cx="${mid}" cy="${floor - box.h * .5}" r="${Math.min(70, box.h * .13)}" fill="${sky[1]}"/>${hill(box, floor - 20 * scale * (rows - 1) * 2, sky[2])}
      <rect y="${floor - 4}" width="${box.W}" height="${box.H}" fill="${sky[3]}"/>${rows > 1 ? row(mine.slice(each), floor - 52 * scale) : ''}${row(mine.slice(0, each), floor)}
      ${mine.length ? '' : at(mid - 60, floor, tree(2)) + at(mid + 70, floor, tree(1.7, '#56a75c'))}${friends.map((other, i) => at(mid + [-34, 34, 62][i] * size, floor + 12 * scale * .7 + 6, person(other), size * .82)).join('')}${at(mid, floor + 12 * scale * .7 + 6, `<g class="${party ? 'glad' : ''}">${person(who)}</g>`, size)}`;
  }

  /* While friends arrive, in front of shops nobody has yet. people: who is here, by colour. */

  waiting(box, { people, seats }) {
    const floor = box.y + box.h * .66, scale = Math.min(3.2, box.w / 186, box.h / 96), mid = box.x + box.w / 2, place = i => mid + (i - (seats - 1) / 2) * 42 * scale;
    return `<rect width="${box.W}" height="${box.H}" fill="#c6e8f4"/><circle cx="${mid + box.w * .36}" cy="${box.y + box.h * .16}" r="${Math.min(28, box.h * .09)}" fill="#fff6c9"/>${hill(box, floor - 8, '#6fb287')}
      <rect y="${floor - 6}" width="${box.W}" height="${box.H}" fill="#dfc896"/>${['bakery', 'toys', 'fish'].map((id, i) => at(mid + (i - 1) * 60 * scale, floor, shop(id, NOBODY), scale)).join('')}
      ${Array.from({ length: seats }, (_, i) => at(place(i), floor + 20 * scale, people.includes(i) ? person(i) : `<ellipse rx="14" ry="5" fill="none" stroke="#7d5133" stroke-width="1.500" stroke-dasharray="4 3"/>`, scale * .95)).join('')}`;
  }
}

const hill = ({ W, H, h }, floor, fill) => { const up = h * .3; return `<path d="M0 ${floor - up * .5}Q${W * .23} ${floor - up * 1.1} ${W * .51} ${floor - up * .7}T${W} ${floor - up * .85}V${H}H0Z" fill="${fill}"/>`; };
