// The moving pitch: places the players, plays each move, and follows the ball like a camera.

import { BOOTS, FIELD, KEEPERS, KITS, ball, cap, ground, hero, rivalKit, trophy } from './art.js';

const calm = matchMedia('(prefers-reduced-motion: reduce)');
const wait = ms => new Promise(done => setTimeout(done, ms));

// Our side is hero, left, right, back and keeper. Theirs is r1 (who carries the ball) to r4 and rkeeper.
const GOAL = [[124, 13], [176, 13]], OWN = [[124, 407], [176, 407]];
const CONFETTI = ['#ffc531', '#d9382f', '#3f9be8', '#3fae6b', '#d6336c', '#ffffff'];

// Where everybody stands with the ball at our feet...
function attack(step, steps) {
  const y = step === steps - 1 ? 116 : steps === 2 ? 236 : [252, 182][step];
  const shot = step === steps - 1;
  return {
    hero: [150, y], ball: [150, y - 23], keeper: [150, 386], back: [150, Math.min(330, y + 88)],
    left: shot ? [58, y + 4] : [68, y - 52], right: shot ? [242, y + 4] : [232, y - 52],
    r1: shot ? [106, y - 26] : [116, y - 44], r2: shot ? [194, y - 26] : [184, y - 44],
    r3: shot ? [72, y + 58] : [84, y - 96], r4: shot ? [228, y + 58] : [216, y - 96], rkeeper: [150, 36],
  };
}
// ...and at theirs.
function defend(step, steps) {
  const y = 176 + 134 * step / (steps - 1);
  return {
    r1: [150, y], ball: [150, y + 21], hero: [118, y + 42], back: [184, y + 46], left: [64, y + 44], right: [238, y + 44],
    r2: [84, y + 2], r3: [216, y + 2], r4: [150, y - 78], keeper: [150, 387], rkeeper: [150, 36],
  };
}
// With a friend, the other side attacks the way we do, only downwards...
const turned = ([x, y]) => [x, FIELD.h - y];
const SAME = { hero: 'r1', left: 'r2', right: 'r3', back: 'r4', keeper: 'rkeeper' }; // who does the same on each side
function mirror(spots) {
  const pairs = Object.entries(SAME).flatMap(([a, b]) => [[a, turned(spots[b])], [b, turned(spots[a])]]);
  return { ...Object.fromEntries(pairs), ball: turned(spots.ball) };
}
// ...and in a penalty everybody else waits in the middle.
const PENALTY = {
  hero: [150, 122], ball: [150, 98], rkeeper: [150, 30], keeper: [150, 386],
  left: [44, 224], back: [78, 224], right: [112, 224], r1: [154, 224], r2: [190, 224], r3: [222, 224], r4: [254, 224],
};
// facing: whether the other side is a friend.
function stance({ ball: who, step, facing, penalties }, { ours, theirs }) {
  const spots = penalties ? PENALTY : who === 'us' || facing ? attack(step, ours) : defend(step, theirs);
  return who === 'them' && facing ? mirror(spots) : spots;
}

export class Pitch {
  // free: the part of the screen not covered by anything, where the action should be.
  constructor(stage, free, onPick) {
    this.stage = stage;
    this.free = free;
    this.camera = { x: 150, y: 210, zoom: 1 };
    this.turn = 0;
    stage.innerHTML = `<svg id="field" viewBox="0 0 ${FIELD.w} ${FIELD.h}" width="${FIELD.w}" height="${FIELD.h}" aria-hidden="true"><g class="ground"></g><g class="marks"></g><g class="actors"></g></svg><div class="shout" aria-hidden="true"></div>
      <div class="confetti" aria-hidden="true">${Array.from({ length: 40 }, (_, i) => `<i style="left:${(i * 37) % 100}%;--c:${CONFETTI[i % CONFETTI.length]};animation-delay:${-(i * 0.73) % 5}s;animation-duration:${3.6 + (i % 5) * 0.5}s"></i>`).join('')}</div>`;
    this.svg = stage.querySelector('svg');
    this.svg.addEventListener('click', e => {
      const mark = e.target.closest('[data-pick]');
      if (mark) onPick(+mark.dataset.pick);
    });
    new ResizeObserver(() => this.aim()).observe(free);
    new ResizeObserver(() => this.aim()).observe(stage);
  }

  // Draws the ground and everybody on it, but only when something changed.
  // kits: { ours, theirs }, the colours of each side in a match with a friend, instead of those of the clubs.
  dress(career, rival = null) {
    const { club, look } = career, { kits } = this, sign = JSON.stringify([club, look, rival, kits]);
    if (this.club !== club) {
      this.svg.querySelector('.ground').innerHTML = ground(club);
      this.stage.dataset.club = club;
      this.club = club;
    }
    if (this.sign === sign) return;
    this.sign = sign;
    const kit = kits?.ours ?? KITS[club], theirs = rival === null ? null : kits?.theirs ?? rivalKit(club, rival), actors = {
      ...(theirs && { rkeeper: cap(KEEPERS.theirs, 2, 1), r4: cap(theirs, 3, 1), r3: cap(theirs, 1, 1), r2: cap(theirs, 0, 1), r1: cap(theirs, 4, 1) }),
      keeper: cap(KEEPERS.ours, 0), back: cap(kit, 2), left: cap(kit, 1), right: cap(kit, 4),
      cup: `<g class="lifted">${trophy}</g>`,
      hero: `<g class="me">${hero(kit, look)}</g>`,
      ball,
    };
    this.svg.querySelector('.actors').innerHTML = Object.entries(actors).map(([id, art]) => `<g class="actor" data-actor="${id}">${art}</g>`).join('');
    this.actors = Object.fromEntries([...this.svg.querySelectorAll('.actor')].map(el => [el.dataset.actor, el]));
    this.svg.style.setProperty('--boots', BOOTS[look.boots]);
  }

  place(spots, { jump = false } = {}) {
    if (jump) this.svg.classList.add('still');
    for (const [id, [x, y]] of Object.entries(spots)) {
      const el = this.actors[id];
      if (el) el.style.transform = `translate(${x}px, ${y}px)`;
    }
    if (jump) {
      void this.svg.getBoundingClientRect();
      this.svg.classList.remove('still');
    }
  }

  look(x, y, zoom = 1) {
    this.camera = { x, y, zoom };
    this.aim();
  }

  // Fills the width of a phone and follows the ball up and down. On bigger screens the whole pitch fits.
  aim() {
    const box = this.free.getBoundingClientRect(), stage = this.stage.getBoundingClientRect();
    if (!box.width || !box.height) return;
    const { x, y, zoom } = this.camera;
    const scale = Math.min(box.width / FIELD.w, Math.max(box.height / FIELD.h, 1.05)) * zoom;
    const along = (size, field, point) => {
      if (zoom > 1) return size / 2 - point * scale;
      return field * scale <= size ? (size - field * scale) / 2 : Math.min(0, Math.max(size - field * scale, size / 2 - point * scale));
    };
    const left = box.left - stage.left + along(box.width, FIELD.w, x), top = box.top - stage.top + along(box.height, FIELD.h, y);
    this.svg.style.transform = `translate(${left.toFixed(1)}px, ${top.toFixed(1)}px) scale(${scale.toFixed(3)})`;
    this.stage.style.setProperty('--middle', `${(box.left - stage.left + box.width / 2).toFixed(0)}px`);
    this.stage.style.setProperty('--centre', `${(box.top - stage.top + box.height / 2).toFixed(0)}px`);
  }

  // A close-up of you with the team around, between matches.
  gather(career, zoom = 1.9) {
    this.stop();
    this.dress(career);
    this.place({ hero: [150, 212], ball: [176, 227], cup: [-400, 212], left: [103, 206], right: [199, 202], back: [124, 175], keeper: [178, 174] }, { jump: this.gathered !== true });
    this.gathered = true;
    this.look(150, zoom > 2 ? 212 : 201, zoom);
  }

  // The match as it is now, at once.
  show(career, match, steps) {
    this.stop();
    this.dress(career, match.rival);
    const spots = stance(match, steps);
    this.place({ ...spots, cup: [-400, 210] }, { jump: this.gathered !== false });
    this.gathered = false;
    this.look(150, spots.ball[1]);
  }

  // Where the ball can go: rings on two team-mates, or on two corners of the goal. When a friend attacks, on theirs.
  offer(match, steps, shot) {
    const spots = stance(match, steps), rings = match.ball === 'us' ? shot ? GOAL : [spots.left, spots.right] : shot ? OWN : [spots.r2, spots.r3];
    this.svg.querySelector('.marks').innerHTML = match.options.map(({ cat }, i) => {
      const [x, y] = rings[i], [bx, by] = spots.ball;
      return `<g data-pick="${i}" data-cat="${cat}" class="mark"><line x1="${bx}" y1="${by}" x2="${x}" y2="${y}"/><circle cx="${x}" cy="${y}" r="${shot ? 13 : 22}"/></g>`;
    }).join('');
  }

  stop() {
    this.turn += 1;
    this.svg.querySelector('.marks').innerHTML = '';
    this.stage.classList.remove('party', 'champion');
    this.stage.querySelector('.shout').textContent = '';
    this.actors?.hero.firstChild.setAttribute('class', 'me');
    return this.turn;
  }

  shout(text) {
    const el = this.stage.querySelector('.shout');
    el.textContent = text;
    el.classList.remove('loud');
    void el.offsetWidth;
    el.classList.add('loud');
  }

  cheer(kind) {
    const me = this.actors.hero.firstChild;
    me.setAttribute('class', 'me');
    void me.getBoundingClientRect(); // so that the same celebration can start again
    me.setAttribute('class', `me cheer-${kind}`);
  }

  // Plays what an answer caused, ending with everybody ready for the next question.
  // before and after are { ball, step }, with no after if the match is over. side: as you see it. words has the shout for a goal.
  async play({ event, side, before, after, steps, cheer, words }) {
    const turn = this.stop(), from = stance(before, steps), to = after && stance(after, steps);
    const go = async (spots, ms, follow = spots.ball) => {
      if (turn !== this.turn) return true;
      this.place(spots);
      if (follow) this.look(150, follow[1]);
      await wait(ms);
      return turn !== this.turn;
    };
    if (calm.matches) { if (to) { this.place(to); this.look(150, to.ball[1]); } return; }

    const corner = GOAL[side ?? 0], mate = side ? 'right' : 'left';
    if (event === 'pass') {
      if (await go({ ball: from[mate], hero: [150, from.hero[1] - 30] }, 480)) return;
    } else if (event === 'goal') {
      if (await go({ ball: corner, rkeeper: [side ? 122 : 178, 32] }, 420)) return;
      this.shout(words.goal);
      this.stage.classList.add('party');
      this.cheer(cheer);
      if (await go({ left: [104, 118], right: [196, 118] }, 1900, [150, 90])) return;
      this.stage.classList.remove('party');
    } else if (event === 'saved') {
      if (await go({ ball: [corner[0], 34], rkeeper: [corner[0], 27] }, 900)) return;
    } else if (event === 'lost') {
      const cut = side ? 'r2' : 'r1', spot = [(from.ball[0] + from[mate][0]) / 2, (from.ball[1] + from[mate][1]) / 2];
      if (await go({ [cut]: spot, ball: [spot[0], spot[1] + 18] }, 650)) return;
    } else if (event === 'won') {
      if (await go({ hero: [from.r1[0] - 6, from.r1[1] + 24], ball: [from.r1[0] + 12, from.r1[1] + 40], r1: [from.r1[0] + 26, from.r1[1] - 14] }, 600)) return;
    } else if (event === 'closer') {
      if (await go({ r1: [178, from.r1[1] + 22], ball: [186, from.r1[1] + 42], hero: [104, from.hero[1]] }, 480)) return;
    } else if (event === 'conceded') {
      if (await go({ ball: OWN[side ?? 1], keeper: [side === 0 ? 172 : 128, 392] }, 1100)) return;
    } else if (event === 'passed') { // a friend, to one of their own
      if (await go({ ball: from[side ? 'r3' : 'r2'], r1: [150, from.r1[1] + 30] }, 480)) return;
    } else if (event === 'cut') {
      const to = from[side ? 'r3' : 'r2'], spot = [(from.ball[0] + to[0]) / 2, (from.ball[1] + to[1]) / 2];
      if (await go({ [side ? 'left' : 'hero']: spot, ball: [spot[0], spot[1] - 20] }, 650)) return;
    } else if (event === 'kept') {
      const [x] = OWN[side ?? 0];
      if (await go({ ball: [x, 384], keeper: [x, 393] }, 900)) return;
    }
    if (to) await go(to, 0);
  }

  // After the last whistle, or with the cup in the air.
  celebrate(career, cheer, withCup = false) {
    this.gather(career, 1.9);
    if (!calm.matches) this.stage.classList.add('party', ...(withCup ? ['champion'] : []));
    if (withCup) { this.place({ cup: [150, 170] }, { jump: true }); this.look(150, 192, 1.9); }
    this.cheer(cheer);
  }
}
