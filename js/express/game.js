// The screens of History Express: the train, the timeline and each event. Loaded when the game is first opened (js/main.js).

import { ALL, ERAS, eraOf, inTime } from './events.js';
import { picture } from './art.js';
import * as E from './engine.js';
import { EXPRESS, TABLE, loadExpress } from './save.js';
import { Stage } from './stage.js';
import en from './words/en.js';
import pt from './words/pt.js';
import { Clock, begin, clockRow, left, seconds } from '../clock.js';
import { T } from '../i18n.js';
import { rightAnswer } from '../player.js';
import { createDoor } from '../together/door.js';
import { $, esc, gameBar, num, opening, plus } from '../ui.js';

const W = { en, pt }[T.code];

// openMenu: called by the menu button. invited: gives the code of the invitation that brought the player here, once.
export function createExpress({ openMenu, invited = () => null }) {
  const panel = $('#ex-panel'), bar = $('#ex-bar'), clock = new Clock();
  let state = loadExpress(), playing = false, stage = null;
  let screen = null;  // ask, home, question, verdict, left, timeline or event
  let chosen = null;  // the place tapped
  let last = null;    // the answer just given
  let shown = null;   // the event whose page is open
  const door = createDoor({
    F: W.friends, id: 'ex', place: TABLE, playing: () => playing, show: () => { screen = 'ask'; draw(); }, alone: () => actions.alone(), going: () => clock.stop(),
    load: async back => (await import('./friends.js')).createFriends({ W, stage, solo: () => state, back }),
  });

  function save() {
    if (state) try { localStorage.setItem(EXPRESS, JSON.stringify(state)); } catch { /* private mode: play on, unsaved */ }
  }

  /* Always-visible parts */

  function drawBar() {
    const step = screen === 'question' ? state.train.done + 1 : screen === 'verdict' ? state.train.done : 0;
    bar.innerHTML = gameBar('ex', T.express.title, step ? W.step(step, E.PLACED) : '');
  }

  /* Panels */

  const title = (text, big = '') => `<h2 class="${big}" id="ex-title" tabindex="-1">${text}</h2>`;
  const progress = () => { const n = state.found.length, all = ALL.length; return `<div class="progress"><div class="meter" aria-hidden="true"><i style="width:${n / all * 100}%"></i></div><p>${W.have(n, all)}</p></div>`; };
  const timeline = () => `<button class="btn quiet" data-ex="timeline">${W.timeline}</button>`;

  const panels = {
    ask: door.panel,

    home: () => `${state.trains ? progress() : `<p>${W.how(seconds(state.band))}</p>`}
      <button class="btn" data-ex="start">${state.trains ? W.another : W.start}</button>${state.trains ? timeline() : ''}`,

    question: () => `${clockRow()}<div class="arriving"><span class="icon">${picture(state.train.next)}</span>${title(esc(W.ask(state.train.next)))}</div>
      <p class="where" role="status">${W.hint}</p><button class="btn" data-ex="put" disabled>${W.waiting}</button>`,

    verdict() {
      const { wagons } = state.train, { id, to, right } = last, said = right ? W.right(id) : W.wrong(id, wagons[to - 1], wagons[to + 1]);
      return `<div class="arriving again"><span class="icon">${picture(id)}</span><p><b>${esc(W.name(id))}</b></p></div>
        <p class="verdict ${right ? 'good' : 'bad'}" role="status">${opening(last.place, last)}${esc(said)}${plus(last)}</p>
        <p>${esc(W.fact(id))}</p><button class="btn" data-ex="next">${E.over(state.train) ? W.leave : W.onward}</button>`;
    },

    left() {
      const { got, fresh } = state.train, full = E.whole(state) && fresh.length;
      return `${title(full ? W.whole : W.left, 'title')}
        <p>${full ? W.wholeBody(ALL.length, num(state.right), num(state.right + state.wrong)) : `${W.score(got.length, E.PLACED)}${fresh.length ? ` ${W.added(fresh.length, got.length)}` : ''}`}</p>${full ? '' : progress()}
        <button class="btn" data-ex="start">${W.another}</button>${timeline()}`;
    },

    timeline() {
      const row = id => `<li><button class="moment ${eraOf(id)}" data-ex="event:${id}">${picture(id)}<span><em>${W.date(id)}</em> <b>${esc(W.name(id))}</b></span></button></li>`;
      return `${title(W.timeline)}${progress()}${state.found.length ? `<p class="stakes">${W.look}</p>` : ''}
        ${Object.keys(ERAS).map(era => {
          const all = ALL.filter(id => eraOf(id) === era), have = all.filter(id => state.found.includes(id)), rest = all.length - have.length;
          return `<section><h3>${W.eras[era]}</h3>${have.length ? `<ol class="moments">${have.map(row).join('')}</ol>` : ''}${rest ? `<p class="soft">${W.missing(rest)}</p>` : ''}</section>`;
        }).join('')}
        <div class="foot"><button class="btn" data-ex="home">${W.ready}</button></div>`;
    },

    event: () => `<p class="soft">${W.eras[eraOf(shown)]}</p>${title(esc(W.name(shown)))}<p>${W.when(shown)} ${esc(W.fact(shown))}</p>
      <button class="btn" data-ex="timeline:${shown}">${W.ready}</button>`,
  };

  /* What the stage shows on each screen */

  function look() {
    const { train } = state;
    if (screen === 'question') return { wagons: train.wagons, whole: true, next: train.next, places: true, label: W.ask(train.next) };
    if (screen === 'verdict') {
      const { id, right, place, to } = last;
      return { wagons: train.wagons, whole: true, fresh: id, good: right, chosen: right || place === null ? null : place < to ? place : place + 1 };
    }
    if (screen === 'left') return { wagons: train.wagons, whole: true, leaving: true, party: E.whole(state) && train.fresh.length };
    return screen === 'event' ? { alone: shown } : { wagons: screen === 'home' || screen === 'ask' ? inTime(state.found.slice(-5)) : [], label: W.latest };
  }

  /* Putting a screen up */

  function draw(focus = '#ex-title') {
    clock.stop();
    drawBar();
    panel.innerHTML = `<div class="body">${panels[screen]()}</div>`;
    panel.scrollTop = 0;
    stage.show(look());
    $('#express').querySelector(focus)?.focus({ focusVisible: false, preventScroll: true });
  }

  // Works out where the game is and shows it.
  function go() {
    E.prepare(state);
    const { train } = state;
    chosen = last = null;
    screen = !train ? 'home' : E.over(train) ? 'left' : 'question';
    if (screen === 'question') { E.call(state); begin(train, Date.now()); }
    save();
    draw({ home: '[data-ex="start"]', question: 'button.gap', left: '#ex-title' }[screen]);
    if (screen === 'question') clock.run(panel, train, state.band, () => answer(null));
  }

  // place: null when the time ran out.
  function answer(place) {
    if (screen !== 'question') return;
    if (left(state.train, state.band, Date.now()) <= 0) place = null;
    last = E.answer(state, place);
    save();
    if (last.right) rightAnswer();
    screen = 'verdict';
    draw('[data-ex="next"]');
  }

  const actions = {
    menu: () => openMenu(),
    alone: () => go(),
    ...door.actions,
    start() { E.close(state); E.start(state); go(); },
    pick(place) {
      if (screen !== 'question') return;
      chosen = +place;
      const { wagons } = state.train, button = panel.querySelector('[data-ex="put"]');
      stage.choose(chosen);
      panel.querySelector('.where').textContent = `${W.place(wagons[chosen - 1], wagons[chosen])}.`;
      button.disabled = false;
      button.textContent = W.button;
    },
    put: () => answer(chosen),
    next: () => go(),
    home() { E.close(state); go(); },
    // from: the event just looked at, where the list goes on from.
    timeline(from) {
      screen = 'timeline';
      draw();
      const button = from && panel.querySelector(`[data-ex="event:${from}"]`);
      button?.scrollIntoView({ block: 'center' });
      button?.focus({ focusVisible: false, preventScroll: true });
    },
    event(id) { screen = 'event'; shown = id; draw(); },
  };

  $('#express').addEventListener('click', e => {
    const button = e.target.closest('button');
    if (!button || button.disabled) return;
    if (door.on && button.dataset.ex !== 'menu') return door.tap(button);
    const [action, ...args] = (button.dataset.ex ?? '').split(':');
    actions[action]?.(...args);
  });

  return {
    key: EXPRESS,
    get game() { return state; },

    open() {
      playing = true;
      stage ??= new Stage($('#ex-stage'), $('#ex-free'), W);
      if (door.welcome(invited())) return;
      if (state.train && !E.over(state.train)) go(); // left halfway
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
      localStorage.removeItem(EXPRESS);
      state = null;
    },
    // After a change of the save in another tab.
    reload() {
      state = loadExpress();
      if (playing && state && !door.on) go();
      return !!state;
    },
  };
}
