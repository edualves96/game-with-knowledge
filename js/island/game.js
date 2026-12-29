// The screens of Isle of Answers: the lands, the questions, and the end of each island. Loaded when the game is first opened (js/main.js).

import * as I from './engine.js';
import { ISLAND, loadIsland, tableWaits } from './save.js';
import { ICON, pieces } from './sheet.js';
import { Stage } from './stage.js';
import en from './words/en.js';
import pt from './words/pt.js';
import { Clock, begin, clockRow, left, seconds } from '../clock.js';
import { T } from '../i18n.js';
import { drawQuestion, wording } from '../questions/index.js';
import { rightAnswer } from '../player.js';
import { $, answerList, esc, icon, opening, plus } from '../ui.js';

const W = { en, pt }[T.code], { HARBOUR } = I;
const { bar: heading, subject, make } = pieces(W);

// which: what questions to draw (js/questions/index.js). openMenu: called by the menu button.
// invited: gives the code of the invitation that brought the player here, once.
export function createIsland({ which, openMenu, invited = () => null }) {
  const panel = $('#is-panel'), bar = $('#is-bar'), clock = new Clock();
  let state = loadIsland(), playing = false, stage = null;
  let screen = null;  // ask, land, walking, question, verdict, boat or full
  let picked = null;  // the land chosen on the map
  let last = null;    // the answer just given: { question, choice, result }
  let news = null;    // what was just built: { at, what: 'house' or 'path', path }
  let friends = null; // the game with friends, loaded when it is needed
  let notice = null;  // what happened to it, said once

  function save() {
    if (state) try { localStorage.setItem(ISLAND, JSON.stringify(state)); } catch { /* private mode: play on, unsaved */ }
  }
  const only = () => which().only;
  const cat = at => I.subjectOf(state, at, only());

  /* Panels */

  const title = text => `<h2 id="is-title" tabindex="-1">${text}</h2>`;
  const gives = (kind, n) => kind === 'harbour' ? W.gives.harbour(n) : W.gives.land(n, kind);
  const stakes = (kind, n) => kind === 'harbour' ? W.stakes.harbour(n) : W.stakes.land(n, kind);

  const panels = {
    ask: () => `${title(W.friends.ask)}${notice ? `<p class="heed" role="alert">${W.friends.problems[notice]}</p>` : ''}<p>${W.friends.about}</p>
      <button class="btn" data-is="alone">${W.friends.alone}</button><button class="btn quiet" data-is="together">${W.friends.together}</button>
      <button class="link" data-is="code">${W.friends.have}</button>`,

    land() {
      const at = picked, { kind, house } = state.lands[at], there = I.reached(state).has(at), near = I.wayTo(state, at) >= 0;
      const top = `<div class="line">${subject(cat(at))}<span class="soft">${W.have(I.houses(state), I.landsOf(state.island))}</span></div>${title(W.kind(kind))}
        ${news ? `<p class="verdict good" role="status">${news.what === 'house' ? W.built : W.opened}</p>` : ''}${state.right + state.wrong ? '' : `<p>${W.how(seconds(state.band))}</p>`}`;
      if (!there) return `${top}<p>${near ? W.noPath : W.far}</p>${near ? make('open', W.path, state, I.PATH, I.canOpen(state, at), true) : ''}`;
      const can = I.canBuild(state, at), more = [state.star === at ? W.shines : house ? W.home : ''].filter(Boolean).join(' ');
      return `${top}<p>${gives(kind, I.pay(state, at))}${more ? ` ${more}` : ''}</p>
        ${can ? make('build', W.house, state, I.HOUSE, true, true) : ''}<button class="btn ${can ? 'quiet' : ''}" data-is="visit">${W.answer}</button>
        ${I.wantsHouse(state, at) && !can ? make('build', W.house, state, I.HOUSE, false) : at !== HARBOUR && !house && !state.lands[at].flag && state.right + state.wrong ? `<p class="stakes">${W.plant}</p>` : ''}`;
    },

    walking: () => `<div role="status">${title(W.walking)}</div>`,

    question() {
      const { question } = state;
      return `<div class="line">${subject(question.cat)}</div>${clockRow()}<h2 id="is-title">${esc(wording(question, T).q)}</h2>${answerList(question)}<p class="stakes">${stakes(state.lands[question.at].kind, question.pay)}</p>`;
    },

    verdict() {
      const { question, choice, result } = last, boat = result.kind === 'harbour';
      const said = !result.right ? '' : boat ? W.boat(result.got) : `${W.got(result.got, result.kind)}${result.planted ? ` ${W.planted}` : ''}`;
      return `<div class="line">${subject(question.cat)}</div><p class="asked" id="is-title">${esc(wording(question, T).q)}</p>${answerList(question, choice, result, true)}
        <p class="verdict ${result.right ? 'good' : 'bad'}" role="status">${opening(choice, result)}${said}${plus(result)}</p>${state.cargo ? cargo() : `<button class="btn" data-is="next">${W.onward}</button>`}`;
    },

    // The page was closed before choosing.
    boat: () => `${title(W.boat(state.cargo))}${cargo()}`,

    full() {
      const n = state.island, whole = n === I.ISLANDS, lands = I.landsOf(n + 1);
      return `<h2 class="title" id="is-title" tabindex="-1">${whole ? W.whole : W.full}</h2>
        <p>${whole ? W.wholeBody(state.before + I.houses(state), state.right, state.right + state.wrong) : W.fullBody(n, state.asked)}</p>
        <p>${n >= I.ISLANDS ? W.another(n + 1, lands) : W.next(n + 1, lands)}</p><button class="btn" data-is="sail">${W.sail}</button>`;
    },
  };
  const cargo = () => `<div class="row cargo">${I.GOODS.map(good => `<button class="btn quiet" data-is="take:${good}">${icon(ICON[good])}<span>${W.goods[good]}</span></button>`).join('')}</div>`;

  /* What the stage shows on each screen */

  const builds = () => state.lands.map((_, i) => i).filter(at => I.canBuild(state, at) || I.canOpen(state, at));
  function look() {
    const base = { state, cat };
    if (screen === 'land') return { ...base, picked, taps: true, ready: builds(), fresh: news?.what === 'house' ? { at: news.at, what: 'house' } : null, path: news?.path };
    if (screen === 'walking' || screen === 'ask') return base;
    if (screen === 'question') return { ...base, near: state.question.at };
    if (screen === 'full') return { ...base, party: true };
    if (!last) return base; // the boat, after the page was closed
    const { result } = last;
    return { ...base, near: result.at, fresh: result.planted ? { at: result.at, what: 'flag' } : null, got: result.got && result.kind !== 'harbour' ? { at: result.at, n: result.got, kind: result.kind } : null };
  }

  /* Putting a screen up */

  function draw(focus = '#is-title') {
    clock.stop();
    bar.innerHTML = heading(W.island(state.island), state.goods);
    panel.innerHTML = `<div class="body">${panels[screen]()}</div>`;
    panel.scrollTop = 0;
    if (focus) panel.querySelector(focus)?.focus({ focusVisible: false, preventScroll: true });
    stage.show(look());
  }

  // Alone or with friends? Asked on arrival, unless a question was left halfway.
  function ask(why = null) {
    notice = why;
    last = null;
    screen = 'ask';
    draw();
    notice = null;
  }

  // how: 'open' a room, 'code' to type one, 'resume' the game that was going on, or the number of an invitation.
  let coming = false;
  async function together(how) {
    if (coming) return;
    coming = true;
    clock.stop();
    try {
      const { createFriends } = await import('./friends.js');
      friends ??= createFriends({
        W, stage, band: () => state.band, back: why => { if (playing) ask(why); },
        // Seen with friends is seen, so it does not come up again on your own island.
        ask: cat => { const question = drawQuestion(state, Math.random, { met: which().met, only: [cat] }); save(); return question; },
      });
    } catch { return playing && ask('offline'); } finally { coming = false; }
    if (!playing) return;
    screen = null;
    friends.open(how);
  }

  // Works out where the game is and shows it.
  function go(at = I.suggest(state)) {
    last = null;
    I.prepare(state);
    const { question } = state;
    screen = question ? 'question' : state.cargo ? 'boat' : state.full ? 'full' : 'land';
    if (screen === 'land') picked = at;
    if (question) begin(question, Date.now());
    save();
    draw(question ? '.answer' : '#is-title');
    if (question) clock.run(panel, question, state.band, () => answer(null));
  }

  async function visit() {
    if (screen !== 'land') return;
    const now = state, to = picked;
    news = null;
    screen = 'walking';
    draw();
    await stage.walk(state, to);
    if (!playing || screen !== 'walking' || state !== now) return;
    I.visit(state, to, which());
    go();
  }

  // choice: null when the time ran out.
  function answer(choice) {
    if (screen !== 'question') return;
    const { question } = state;
    if (left(question, state.band, Date.now()) <= 0) choice = null;
    const result = I.answer(state, choice);
    save();
    if (result.right) rightAnswer();
    last = { question, choice, result };
    screen = 'verdict';
    draw('.cargo .btn, [data-is="next"]');
  }

  function made(what, at, path = -1) {
    save();
    news = { what, at, path };
    go(at); // stays there, to see it
    news = null;
  }

  const actions = {
    menu: () => openMenu(),
    alone: () => go(),
    together: () => together('open'),
    code: () => together('code'),
    land(at) {
      if (screen !== 'land') return;
      picked = +at;
      draw(null);
    },
    visit: () => visit(),
    open() { const path = I.wayTo(state, picked); if (screen === 'land' && I.open(state, picked)) made('path', picked, path); },
    build() { if (screen === 'land' && I.build(state, picked)) made('house', picked); },
    take(good) { if (I.unload(state, good)) go(); },
    next: () => go(),
    sail: () => { if (I.sail(state)) go(); },
  };

  $('#island').addEventListener('click', e => {
    const button = e.target.closest('button');
    if (!button || button.disabled) return;
    if (friends?.on && button.dataset.is !== 'menu') return friends.tap(button);
    if (button.dataset.choice) return answer(+button.dataset.choice);
    const [action, ...args] = (button.dataset.is ?? '').split(':');
    actions[action]?.(...args);
  });

  return {
    key: ISLAND,
    get game() { return state; },

    open() {
      playing = true;
      stage ??= new Stage($('#is-stage'), $('#is-free'), {
        title: W.map, label: (i, there) => { const { kind, flag, house } = state.lands[i]; return W.land(kind, T.categories[cat(i)], { star: state.star === i, flag, house, there }); },
      });
      const code = invited();
      if (code || tableWaits()) together(code ?? 'resume');
      else if (state.question || state.cargo) go();
      else ask();
    },
    leave() { playing = false; clock.stop(); friends?.pause(); },
    // The game with friends, while it is on the screen.
    get together() { return !!friends?.on; },
    leaveFriends() { friends.leave(); },
    ask() { clock.stop(); ask(); },

    start(band) {
      state = I.newGame(band);
      save();
      this.open();
    },
    wipe() {
      localStorage.removeItem(ISLAND);
      state = null;
    },
    // After a change of the save in another tab, or of the subjects in the menu.
    reload() {
      state = loadIsland();
      if (playing && state && !friends?.on) go();
      return !!state;
    },
  };
}
