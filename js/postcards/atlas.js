// The map on the screen: the countries, who is travelling, and a camera that shows what matters and nothing else.

import { COLOUR, LAND, PALETTE } from './facts.js';
import { CENTRES, LAND as AROUND, MAP, SHAPES } from './map.js';
import { boxOf } from './shapes.js';

const CONFETTI = ['#ffc531', '#d9382f', '#3f9be8', '#3fae6b', '#d6336c', '#ffffff'];
const c = (x, y, r, fill) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;

// Both stand on (0, 0).
export const postie = `<ellipse cy="1" rx="13" ry="4" fill="rgba(20,40,60,.25)" class="shadow"/><path d="M-19 -2H19L13 8H-13Z" fill="#8a5a34" class="boat"/>
  <path d="M-9 0L-7 -20Q0 -25 7 -20L9 0Z" fill="#c7533a"/>${c(0, -27, 8, '#e6b98a')}${c(-2.8, -26.5, 1.2, '#23303d')}${c(2.8, -26.5, 1.2, '#23303d')}
  <path d="M-2.5 -22.800q2.5 2 5 0" fill="none" stroke="#23303d" stroke-width="1.2" stroke-linecap="round"/><path d="M-10 -31Q0 -34 10 -31L8 -33Q7 -40 0 -40T-8 -33Z" fill="#2f6fb5"/>
  <path d="M-6 -20L8 -8" stroke="#6b4528" stroke-width="2"/><rect x="4" y="-12" width="13" height="10" rx="2" fill="#8a5a34"/><path d="M5 -11l5.5 4 5.5-4" fill="none" stroke="#f3e6c6" stroke-width="1.4"/>`;
export const postieIn = coat => coat ? postie.replace('#c7533a', coat) : postie; // with a coat of another colour
export const mailbox = `<ellipse cy="1" rx="9" ry="3" fill="rgba(20,40,60,.25)"/><rect x="-2" y="-18" width="4" height="19" fill="#7d5133"/>
  <path d="M-13 -17V-28A7 7 0 0 1 -6 -35H7A7 7 0 0 1 14 -28V-17Z" fill="#d8382f"/><path d="M-13 -17V-28A6.5 7 0 0 1 0 -28V-17Z" fill="#a92a25"/><path d="M7 -27V-41H15V-36H9.500V-27Z" fill="#ffc531"/>`;

export class Atlas {
  // free: the part of the screen not covered by anything. onPick: called with a country that was tapped.
  constructor(stage, free, onPick) {
    this.stage = stage;
    this.free = free;
    stage.innerHTML = `<svg id="world" viewBox="0 0 100 100" width="100" height="100" aria-hidden="true">
        <path class="around" d="${AROUND}"/><g class="countries">${Object.keys(SHAPES).map(id => `<path data-id="${id}" d="${SHAPES[id]}"/>`).join('')}</g>
        <g class="lit"></g><g class="route"></g><g class="others"></g><g class="signs"></g><g class="box"><g>${mailbox}</g></g><g class="postie"><g>${postie}</g></g></svg>
      <div class="confetti" aria-hidden="true">${Array.from({ length: 40 }, (_, i) => `<i style="left:${(i * 37) % 100}%;--c:${CONFETTI[i % CONFETTI.length]};animation-delay:${-(i * 0.73) % 5}s;animation-duration:${3.6 + (i % 5) * 0.5}s"></i>`).join('')}</div>`;
    this.world = stage.querySelector('#world');
    this.part = name => this.world.querySelector(`.${name}`);
    this.countries = Object.fromEntries([...this.world.querySelectorAll('.countries path')].map(el => [el.dataset.id, el]));
    this.world.addEventListener('click', e => {
      const spot = e.target.closest('[data-pick]');
      if (spot) onPick(spot.dataset.pick);
    });
    for (const el of [free, stage]) new ResizeObserver(() => this.aim()).observe(el);
  }

  // view: { been: countries in colour, fit: what must be in sight, here: where the postie is, or null to leave them out, names: countries with their name,
  //   lit: countries in yellow, good: the one with a green edge, pins: { country: letter }, picks: whether lit ones can be tapped,
  //   box: where the mailbox is, path: the way so far, party: whether to celebrate }
  // With friends, also { coat: the colour of the postie, others: [{ id, colour, at }], and routes: [{ path, colour }] instead of path }.
  show(view) {
    const before = this.view;
    this.view = { names: [], lit: [], pins: {}, others: [], routes: [{ path: view.path ?? [] }], ...view };
    if (before?.coat !== view.coat) this.part('postie').firstElementChild.innerHTML = postieIn(view.coat);
    const been = new Set(view.been);
    for (const [id, el] of Object.entries(this.countries)) el.style.fill = been.has(id) ? PALETTE[COLOUR[id]] : '';
    this.stage.classList.toggle('champion', !!view.party);
    const moved = before?.here && view.here && before.here !== view.here;
    this.world.classList.toggle('sailing', !!moved && !LAND[before.here].includes(view.here));
    if (!before) this.world.classList.add('still');
    this.aim();
    if (!before) { void this.world.getBoundingClientRect(); this.world.classList.remove('still'); }
    if (moved) {
      const walker = this.part('postie');
      walker.classList.remove('going');
      void walker.getBoundingClientRect();
      walker.classList.add('going');
    }
  }

  // The others went on, and nothing else changed.
  meet(others) {
    this.view.others = others;
    this.fellows();
  }

  // Finds the closest look that still has everything in the free part of the screen, and never beyond the edge of the map.
  aim() {
    const room = this.free.getBoundingClientRect(), stage = this.stage.getBoundingClientRect();
    if (!room.width || !room.height || !this.view) return;
    const free = { x: room.left - stage.left, y: room.top - stage.top, w: room.width, h: room.height }, REACH = 230;
    const boxes = this.view.fit.map(id => {
      const [x, y] = CENTRES[id], [l, t, w, h] = boxOf(id);
      return [Math.max(l, x - REACH), Math.max(t, y - REACH), Math.min(l + w, x + REACH), Math.min(t + h, y + REACH)];
    });
    const [left, top] = [0, 1].map(i => Math.min(...boxes.map(b => b[i]))), [right, bottom] = [2, 3].map(i => Math.max(...boxes.map(b => b[i])));
    const edge = { x: Math.min(34, free.w * 0.1), above: Math.min(46, free.h * 0.16), below: Math.min(30, free.h * 0.1) };
    // Behind the panel the map may end. Around it, it may not.
    const cover = Math.max(stage.width / (MAP.right - MAP.left), (free.y + free.h + 24) / (MAP.bottom - MAP.top));
    const z = Math.max(cover, Math.min(1.3, (free.w - 2 * edge.x) / (right - left), (free.h - edge.above - edge.below) / (bottom - top)));
    const along = (size, start, end, middle, centre) => Math.min(-start * z, Math.max(size - end * z, middle - centre * z));
    const x = along(stage.width, MAP.left, MAP.right, free.x + free.w / 2, (left + right) / 2);
    const y = along(free.y + free.h + 24, MAP.top, MAP.bottom, free.y + edge.above + (free.h - edge.above - edge.below) / 2, (top + bottom) / 2);
    this.camera = { x, y, z, free };
    this.world.style.setProperty('--z', z.toFixed(4));
    this.world.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) scale(${z.toFixed(4)})`;
    this.dress();
  }

  // Where something of a fixed size goes, a few pixels away from the middle of a country.
  at(id, dx = 0, dy = 0, size = 1) {
    const { z } = this.camera;
    return `translate(${(CENTRES[id][0] + dx / z).toFixed(1)}px, ${(CENTRES[id][1] + dy / z).toFixed(1)}px) scale(${(size / z).toFixed(4)})`;
  }

  // The others stand side by side when they are in the same country. Each one keeps their own figure, so that it walks to the next one.
  fellows() {
    const group = this.part('others'), { others, here } = this.view, taken = here ? [here] : [];
    for (const el of [...group.children]) if (!others.some(({ id }) => `${id}` === el.dataset.who)) el.remove();
    for (const { id, colour, at } of others) {
      let el = group.querySelector(`[data-who="${id}"]`);
      if (!el) {
        group.insertAdjacentHTML('beforeend', `<g class="fellow" data-who="${id}">${postieIn(colour)}</g>`);
        el = group.lastElementChild;
      }
      const beside = [0, -24, 24, -48][taken.filter(place => place === at).length];
      taken.push(at);
      el.style.transform = this.at(at, beside, 0, 0.85);
    }
  }

  // Everything that keeps its size on the screen, whatever the camera does.
  dress() {
    const { x, y, z, free } = this.camera, { here, box, names, lit, good, pins, picks, routes } = this.view, at = (...where) => this.at(...where);
    const onScreen = id => [CENTRES[id][0] * z + x, CENTRES[id][1] * z + y];
    const pick = id => picks && lit.includes(id) ? ` data-pick="${id}"` : '';

    // Among pins, the postie steps out of the way of the one that would be covered.
    const covered = !here || Object.keys(pins).some(id => { const [a, b] = [onScreen(id), onScreen(here)]; return Math.abs(a[0] - b[0]) < 28 && Math.abs(a[1] - b[1]) < 38; });
    if (here) this.part('postie').style.transform = at(here);
    this.part('postie').style.display = covered ? 'none' : '';
    this.fellows();
    this.part('box').style.transform = box ? at(box, box === here ? 27 : 0) : '';
    this.part('box').style.display = box ? '' : 'none';
    // The Vatican has no shape on this map, and others are hard to see, so they get a ring.
    this.part('lit').innerHTML = [...new Set([...lit, ...(good ? [good] : [])])].map(id => {
      const [, , w, h] = boxOf(id), small = Math.max(w, h) * z < 26, how = `class="${id === good ? 'good' : 'on'}"${pick(id)}`;
      return (SHAPES[id] ? `<path ${how} d="${SHAPES[id]}"/>` : '') + (small ? `<circle ${how} cx="${CENTRES[id][0]}" cy="${CENTRES[id][1]}" r="${(15 / z).toFixed(1)}"/>` : '');
    }).join('');
    // Two ways between the same countries bend differently, so that both can be seen.
    this.part('route').innerHTML = routes.map(({ path, colour }, n) => {
      const bend = 0.12 + 0.1 * n, line = path.slice(1).map((id, i) => {
        const [a, b] = [CENTRES[path[i]], CENTRES[id]], middle = [(a[0] + b[0]) / 2 + (b[1] - a[1]) * bend, (a[1] + b[1]) / 2 - (b[0] - a[0]) * bend];
        return `<path d="M${a}Q${middle.map(Math.round)} ${b}" stroke-width="${(4 / z).toFixed(1)}" stroke-dasharray="0 ${(9 / z).toFixed(1)}"/>`;
      }).join('') + [...new Set(path.slice(0, -1))].map(id => `<circle cx="${CENTRES[id][0]}" cy="${CENTRES[id][1]}" r="${(4.5 / z).toFixed(1)}"/>`).join('');
      return colour ? `<g style="--way:${colour}">${line}</g>` : line;
    }).join('');

    // Names look for a place where they cover nothing: first on the country, then around it.
    const taken = [], hits = r => taken.some(t => r[0] < t[2] && r[2] > t[0] && r[1] < t[3] && r[3] > t[1]);
    const stand = (id, dx, w, h) => { const [px, py] = onScreen(id); taken.push([px + dx - w / 2, py - h, px + dx + w / 2, py + 3]); };
    if (!covered) stand(here, 0, 26, 40);
    if (box) stand(box, box === here ? 27 : 0, 28, 42);
    const signs = Object.entries(pins).map(([id, letter]) => {
      stand(id, 0, 32, 40);
      return `<g class="sign" style="transform:${at(id)}"${pick(id)}><path class="pin" d="M0 0L-7 -10A15 15 0 1 1 7 -10Z"/><text y="-17.5">${letter}</text><circle cy="-20" r="25" fill="transparent"/></g>`;
    });
    for (const [id, text] of names) {
      const button = !!pick(id), w = text.length * 8.1 + (button ? 22 : 8), h = button ? 28 : 20, [px, py] = onScreen(id);
      if (px < free.x || px > free.x + free.w || py < free.y || py > free.y + free.h) continue; // out of the picture
      const under = (id === here && !covered) || id === box || pins[id];
      const spots = (under ? [[0, 16], [0, -52], [w / 2 + 20, -12], [-w / 2 - 20, -12]] : [[0, 0]]).concat([[0, 22], [0, -22], [w / 2 + 12, 0], [-w / 2 - 12, 0], [0, 40], [0, -44], [w / 2, 26], [-w / 2, 26], [w / 2, -26], [-w / 2, -26], [0, 62], [0, -66]]);
      const place = ([dx, dy]) => {
        const cx = Math.max(free.x + w / 2 + 2, Math.min(free.x + free.w - w / 2 - 2, px + dx)), cy = Math.max(free.y + h / 2, Math.min(free.y + free.h - h / 2, py + dy));
        return [cx, cy, [cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2]];
      };
      const [cx, cy, rect] = spots.map(place).find(p => !hits(p[2])) ?? place(spots[0]);
      taken.push(rect);
      const away = !under && Math.hypot(cx - px, cy - py) > 24; // a line shows whose name it is
      signs.push(`<g class="sign${button ? ' button' : ''}" style="transform:${at(id, cx - px, cy - py)}"${pick(id)}>${away ? `<path class="lead" d="M0 0L${(px - cx).toFixed(1)} ${(py - cy).toFixed(1)}"/>` : ''}${button ? `<rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="9"/>` : ''}<text>${text}</text></g>`);
    }
    this.part('signs').innerHTML = signs.join('');
  }
}
