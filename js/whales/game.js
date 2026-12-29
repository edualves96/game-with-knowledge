// The screens of Times Table Ahoy: the sea, the sums and the player's own table. Loaded when the game is first opened (js/main.js).

import * as E from './engine.js';
import { TABLE, WHALES, loadWhales } from './save.js';
import { Stage } from './stage.js';
import en from './words/en.js';
import pt from './words/pt.js';
import { Clock, begin, clockRow, left, seconds } from '../clock.js';
import { T } from '../i18n.js';
import { rightAnswer } from '../player.js';
import { createDoor } from '../together/door.js';
import { $, gameBar, lookButton, num, opening, plus } from '../ui.js';

const W = { en, pt }[T.code];

// openMenu: called by the menu button. invited: gives the code of the invitation that brought the player here, once.
export function createWhales({ openMenu, invited = () => null }) {
  const panel = $('#wh-panel'), bar = $('#wh-bar'), clock = new Clock();
  let state = loadWhales(), playing = false, stage = null;
  let screen = null;  // ask, home, choose, question, done or table
  let last = null;    // the answer just given
  const door = createDoor({
    F: W.friends, id: 'wh', place: TABLE, playing: () => playing, show: () => { screen = 'ask'; draw(); }, alone: () => actions.alone(), going: () => clock.stop(),
    load: async back => (await import('./friends.js')).createFriends({ W, stage, solo: () => state, back }),
  });

  function save() {
    if (state) try { localStorage.setItem(WHALES, JSON.stringify(state)); } catch { /* private mode: play on, unsaved */ }
  }

  /* Always-visible parts */

  function drawBar() {
    const { sea } = state;
    bar.innerHTML = gameBar('wh', T.whales.title, sea && !['ask', 'table'].includes(screen) ? W.step(E.count(sea), sea.whales.length) : '');
  }

  /* Panels */

  const title = (text, big = '') => `<h2 class="${big}" id="wh-title" tabindex="-1">${text}</h2>`;
  const progress = () => { const n = state.known.length, all = E.total(state.band); return `<div class="progress"><div class="meter" aria-hidden="true"><i style="width:${n / all * 100}%"></i></div><p>${W.have(n, all)}</p></div>`; };
  const table = () => `<button class="btn quiet" data-wh="table">${W.table}</button>`;

  // The sum just done: when it is wrong, with a way to get there.
  const verdict = () => {
    const { a, b, right, choice } = last, sum = `${a} × ${b} = ${a * b}`, together = text => text.replaceAll(' × ', '\u00a0×\u00a0');
    return `<p class="verdict ${right ? 'good' : 'bad'}" role="status">${opening(choice, last)}${together(right ? W.right(sum) : `${E.way(a, b) ?? sum}.`)}${plus(last)}</p>`;
  };
  const seen = () => !last.right ? E.foggy(state.sea, last.at) ? W.fog : W.again : last.whole ? `<b>${W.found(last.whale)}</b> ${W.alone}` : last.whale >= 0 ? W.part : last.bubbles ? W.bubbles : W.empty;

  const panels = {
    ask: door.panel,

    home: () => `${state.seas ? progress() : `<p>${W.how(seconds(state.band))}</p>`}
      <button class="btn" data-wh="start">${state.seas ? W.another : W.start}</button>${lookButton()}${state.seas ? table() : ''}`,

    choose: () => last ? `${verdict()}<p>${seen()}</p><p class="onward">${W.onward}</p>` : `${title(W.where)}<p>${W.hint}</p><p class="soft">${W.signs}</p>`,

    question() {
      const { at, opts } = state.sea.ask;
      return `${clockRow()}${title(W.ask(...E.factors(state.sea, at)))}<div class="answers">${opts.map((n, i) => `<button class="answer" data-wh="say:${i}">${n}</button>`).join('')}</div><p class="soft">${W.stakes}</p>`;
    },

    done() {
      const { asked, seen: { length: right }, fresh } = state.sea, full = E.whole(state) && fresh;
      return `${last ? verdict() : ''}${title(full ? W.whole : W.done, 'title')}
        <p>${full ? W.wholeBody(E.total(state.band), num(state.right), num(state.right + state.wrong)) : `${W.score(right, asked)}${fresh ? ` ${W.added(fresh)}` : ''}`}</p>${full ? '' : progress()}
        <button class="btn" data-wh="start">${W.another}</button>${table()}`;
    },

    table() {
      const { rows, cols } = E.table(state.band), { known, missed } = state;
      const cell = (a, b) => {
        const id = E.key(a, b);
        return missed.includes(id) ? `<td class="due"><span aria-hidden="true">?</span><span class="unseen">${W.missed}</span></td>` : known.includes(id) ? `<td class="sure">${a * b}</td>` : `<td><span class="unseen">${W.missing}</span></td>`;
      };
      return `${title(W.table)}${progress()}<p>${W.look}</p>
        <table class="times"><caption class="unseen">${W.times}</caption><thead><tr><td aria-hidden="true">×</td>${cols.map(b => `<th scope="col">${b}</th>`).join('')}</tr></thead>
        <tbody>${rows.map(a => `<tr><th scope="row">${a}</th>${cols.map(b => cell(a, b)).join('')}</tr>`).join('')}</tbody></table>
        ${missed.length ? `<p>${W.review(missed.length)}</p>` : ''}<div class="foot"><button class="btn" data-wh="home">${W.ready}</button></div>`;
    },
  };

  /* Putting a screen up */

  function draw(focus = '#wh-title') {
    clock.stop();
    drawBar();
    panel.innerHTML = `<div class="body wh-${screen}">${panels[screen]()}</div>`;
    panel.scrollTop = 0;
    const { sea } = state, over = screen === 'done';
    stage.show(['choose', 'question', 'done'].includes(screen) ? { sea, asking: screen === 'question', near: last?.at ?? null, over, party: over && E.whole(state) && sea.fresh > 0 } : {});
    if (focus) $('#whales').querySelector(focus)?.focus({ focusVisible: false, preventScroll: true });
    else stage.focus();
  }

  // Works out where the game is and shows it.
  function go() {
    E.prepare(state);
    const { sea } = state;
    screen = !sea ? 'home' : E.over(sea) ? 'done' : sea.ask ? 'question' : 'choose';
    if (screen === 'question') begin(sea.ask, Date.now());
    save();
    draw({ home: '[data-wh="start"]', choose: null, question: '#wh-title', done: '#wh-title' }[screen]);
    if (screen === 'question') clock.run(panel, sea.ask, state.band, () => answer(null));
  }

  // choice: null when the time ran out.
  function answer(choice) {
    if (screen !== 'question') return;
    if (left(state.sea.ask, state.band, Date.now()) <= 0) choice = null;
    last = { ...E.answer(state, choice), choice };
    save();
    if (last.right) rightAnswer();
    go();
  }

  const actions = {
    menu: () => openMenu(),
    alone: () => go(),
    ...door.actions,
    start() { last = null; E.close(state); E.sail(state); go(); },
    look(square) {
      if (screen !== 'choose' || !E.pick(state, +square)) return;
      last = null;
      go();
    },
    say: choice => answer(+choice),
    table() { screen = 'table'; draw(); },
    home() { last = null; E.close(state); go(); },
  };

  $('#whales').addEventListener('click', e => {
    const button = e.target.closest('button');
    if (!button || button.disabled) return;
    if (door.on && button.dataset.wh !== 'menu') return door.tap(button);
    const [action, ...args] = (button.dataset.wh ?? '').split(':');
    actions[action]?.(...args);
  });

  return {
    key: WHALES,
    get game() { return state; },

    open() {
      playing = true;
      last = null;
      stage ??= new Stage($('#wh-stage'), $('#wh-free'), W);
      if (door.welcome(invited())) return;
      if (state.sea && !E.over(state.sea)) go(); // left halfway
      else door.ask();
    },
    leave() { playing = false; clock.stop(); door.pause(); },
    // The game with friends, while it is on the screen.
    get together() { return door.on; },
    get home() { return door.home; },
    leaveFriends: () => door.leave(),
    ask: () => door.ask(),

    start(band) {
      state = E.newGame(band);
      save();
      this.open();
    },
    wipe() {
      localStorage.removeItem(WHALES);
      state = null;
    },
    // After a change of the save in another tab.
    reload() {
      state = loadWhales();
      last = null;
      if (playing && state && !door.on) go();
      return !!state;
    },
  };
}
