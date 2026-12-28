// The screens of Mystery Footprint: the clues, who it was, and the notebook. Loaded when the game is first opened (js/main.js).

import { ANIMALS, GROUPS, kindOf } from './animals.js';
import { animal, paw } from './art.js';
import * as F from './engine.js';
import { FOOTPRINT, loadFootprint } from './save.js';
import { Stage } from './stage.js';
import en from './words/en.js';
import pt from './words/pt.js';
import { Clock, begin, clockRow, left, seconds } from '../clock.js';
import { T } from '../i18n.js';
import { rightAnswer } from '../player.js';
import { $, esc, num, opening, plus } from '../ui.js';

const W = { en, pt }[T.code];

// openMenu: called by the menu button.
export function createFootprint({ openMenu }) {
  const panel = $('#fp-panel'), bar = $('#fp-bar'), clock = new Clock();
  let state = loadFootprint(), playing = false, stage = null;
  let screen = null;  // home, clue, verdict, reveal, notebook or animal
  let chosen = [];    // the animals tapped for this clue
  let last = null;    // the answer just given: { chosen, result }
  let shown = null;   // the animal whose page is open

  function save() {
    if (state) try { localStorage.setItem(FOOTPRINT, JSON.stringify(state)); } catch { /* private mode: play on, unsaved */ }
  }

  /* Always-visible parts */

  function drawBar() {
    const step = screen === 'clue' ? state.trail.step : screen === 'verdict' ? last.result.step : null;
    bar.innerHTML = `<div class="club"><h1>${T.footprint.title}</h1>${step === null ? '' : `<span class="soft">${W.step(step + 1, F.STEPS)}</span>`}</div>
      <button class="square" data-fp="menu" aria-label="${T.menu}"><svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true"><path d="M3 5h14M3 10h14M3 15h14" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg></button>`;
  }

  /* Panels */

  const title = text => `<h2 id="fp-title" tabindex="-1">${text}</h2>`;
  const progress = () => { const n = state.found.length, all = ANIMALS.length; return `<div class="progress"><div class="meter" aria-hidden="true"><i style="width:${n / all * 100}%"></i></div><p>${W.have(n, all)}</p></div>`; };
  const clueRow = (clue, tag = 'h2') => `<div class="clue"><span class="icon">${paw}</span><${tag} id="fp-title">${esc(W.hint(W.clue(clue)))}</${tag}></div>`;
  const notebook = () => `<button class="btn quiet" data-fp="notebook">${W.notebook}</button>`;

  const panels = {
    home: () => `${state.chased ? progress() : `<p>${W.how(seconds(state.band))}</p>`}
      <button class="btn" data-fp="follow">${state.chased ? W.another : W.start}</button>${state.chased ? notebook() : ''}`,

    clue() {
      const { trail } = state, n = F.toTurn(trail).length;
      return `${clockRow()}${clueRow(F.clueOf(trail))}<p>${W.turn(n)}</p>
        <button class="btn" data-fp="turn" disabled>${W.chosen(0, n)}</button>
        <p class="soft">${W.stakes(trail.missed)}</p><span class="unseen" role="status"></span>`;
    },

    verdict() {
      const { result, chosen: tapped } = last, { trail } = state;
      const said = result.right ? W.right(F.standing(trail).length) : W.gone(result.gone);
      return `${clueRow(result.clue, 'p')}<p class="verdict ${result.right ? 'good' : 'bad'}" role="status">${opening(tapped, result)}${said}${plus(result)}</p>
        <button class="btn" data-fp="next">${F.over(trail) ? W.reveal : W.onward}</button>`;
    },

    reveal() {
      const { trail } = state, id = trail.animal, caught = F.caught(trail), full = caught && F.whole(state) && last?.result.fresh;
      return `<h2 class="title" id="fp-title" tabindex="-1">${caught ? W.found(id) : W.ran(id)}</h2>
        <p>${W.fact(id)}</p><p class="soft">${caught ? last && !last.result.fresh ? W.known : W.kept : W.again}</p>
        ${full ? `<p><b>${W.whole}</b> ${W.wholeBody(ANIMALS.length, num(state.right), num(state.right + state.wrong))}</p>` : progress()}
        <button class="btn" data-fp="follow">${W.another}</button>${notebook()}`;
    },

    notebook() {
      const card = id => `<button class="page" data-fp="animal:${id}">${animal(id)}<b lang="${T.html}">${esc(W.name(id))}</b></button>`;
      return `${title(W.notebook)}${progress()}${state.found.length ? `<p class="stakes">${W.look}</p>` : ''}
        ${Object.entries(GROUPS).map(([group, ids]) => {
          const have = ids.filter(id => state.found.includes(id)), rest = ids.length - have.length;
          return `<section><h3>${W.groups[group]}</h3>${have.length ? `<div class="pages">${have.map(card).join('')}</div>` : ''}${rest ? `<p class="soft">${W.missing(rest)}</p>` : ''}</section>`;
        }).join('')}
        <div class="foot"><button class="btn" data-fp="home">${W.ready}</button></div>`;
    },

    animal: () => `<p class="soft">${W.kinds[kindOf(shown)]}</p>${title(esc(W.name(shown)))}<p>${esc(W.own(shown))}</p><p>${W.fact(shown)}</p>
      <button class="btn" data-fp="notebook:${shown}">${W.ready}</button>`,
  };

  /* What the stage shows on each screen */

  function look() {
    const { trail } = state;
    if (screen === 'clue') return { cards: trail.table, turned: trail.turned, chosen, picks: true, label: W.hint(W.clue(F.clueOf(trail))) };
    if (screen === 'verdict') {
      const { result, chosen: tapped } = last;
      return { cards: trail.table, turned: trail.turned, gone: result.gone, kept: result.kept, missed: result.gone.filter(id => !tapped?.includes(id)) };
    }
    if (screen === 'reveal') return { alone: trail.animal, ran: !F.caught(trail), party: F.caught(trail) && F.whole(state) && last?.result.fresh };
    return { alone: screen === 'animal' ? shown : null };
  }

  /* Putting a screen up */

  function draw(focus = '#fp-title') {
    clock.stop();
    drawBar();
    panel.innerHTML = `<div class="body">${panels[screen]()}</div>`;
    panel.scrollTop = 0;
    stage.show(look());
    $('#footprint').querySelector(focus)?.focus({ focusVisible: false, preventScroll: true });
  }

  // Works out where the game is and shows it.
  function go() {
    F.prepare(state);
    const { trail } = state;
    chosen = [];
    screen = !trail ? 'home' : F.over(trail) ? 'reveal' : 'clue';
    if (screen !== 'reveal') last = null;
    if (screen === 'clue') begin(trail, Date.now());
    save();
    draw({ home: '[data-fp="follow"]', clue: 'button.beast', reveal: '#fp-title' }[screen]);
    if (screen === 'clue') clock.run(panel, trail, state.band, () => answer(null));
  }

  // tapped: null when the time ran out.
  function answer(tapped) {
    if (screen !== 'clue') return;
    if (left(state.trail, state.band, Date.now()) <= 0) tapped = null;
    const result = F.answer(state, tapped);
    save();
    if (result.right) rightAnswer();
    last = { chosen: tapped, result };
    screen = 'verdict';
    draw('[data-fp="next"]');
  }

  const actions = {
    menu: () => openMenu(),
    follow() { F.close(state); F.follow(state); go(); },
    pick(id) {
      if (screen !== 'clue') return;
      const n = F.toTurn(state.trail).length;
      chosen = chosen.includes(id) ? chosen.filter(x => x !== id) : [...chosen, id].slice(-n); // one too many takes the place of the first
      stage.choose(chosen);
      const button = panel.querySelector('[data-fp="turn"]'), ready = chosen.length === n;
      button.disabled = !ready;
      button.textContent = ready ? W.button(n) : W.chosen(chosen.length, n);
      panel.querySelector('.unseen[role]').textContent = W.chosen(chosen.length, n);
    },
    turn: () => answer(chosen),
    next: () => go(),
    home() { F.close(state); go(); },
    // from: the animal just looked at, where the list goes on from.
    notebook(from) {
      screen = 'notebook';
      draw();
      const button = from && panel.querySelector(`[data-fp="animal:${from}"]`);
      button?.scrollIntoView({ block: 'center' });
      button?.focus({ focusVisible: false, preventScroll: true });
    },
    animal(id) { screen = 'animal'; shown = id; draw(); },
  };

  $('#footprint').addEventListener('click', e => {
    const button = e.target.closest('button');
    if (!button || button.disabled) return;
    const [action, ...args] = (button.dataset.fp ?? '').split(':');
    actions[action]?.(...args);
  });

  return {
    key: FOOTPRINT,
    get game() { return state; },

    open() {
      playing = true;
      stage ??= new Stage($('#fp-stage'), $('#fp-free'), W);
      go();
    },
    leave() { playing = false; clock.stop(); },

    start(band) {
      state = F.newGame(band);
      save();
      this.open();
    },
    wipe() {
      localStorage.removeItem(FOOTPRINT);
      state = null;
    },
    // After a change of the save in another tab.
    reload() {
      state = loadFootprint();
      if (playing && state) go();
      return !!state;
    },
  };
}
