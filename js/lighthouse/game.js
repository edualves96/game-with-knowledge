// The screens of Word Lighthouse: the lamps, the letters and the words found. Loaded when the game is first opened (js/main.js).

import * as E from './engine.js';
import { LIGHTHOUSE, loadLighthouse, today } from './save.js';
import { Stage } from './stage.js';
import en from './words/en.js';
import pt from './words/pt.js';
import { Clock, begin, clockRow, left, seconds } from '../clock.js';
import { POINTS } from '../config.js';
import { T } from '../i18n.js';
import { rightAnswer } from '../player.js';
import { pageOf, send, shareButton } from '../share.js';
import { $ } from '../ui.js';

const LANG = T.code, W = { en, pt }[LANG];
const LISTS = Object.fromEntries(Object.entries(W.lists).map(([band, text]) => [band, E.read(text)]));

// openMenu: called by the menu button. homework: whether this is homework, which is not for sharing.
export function createLighthouse({ openMenu, homework = false }) {
  const panel = $('#lh-panel'), bar = $('#lh-bar'), clock = new Clock();
  let state = loadLighthouse(), playing = false, stage = null;
  let screen = null;  // home, guess, dark (the time ran out), done or words
  let last = null;    // the try just made
  let draft = null;   // the one being put together

  const list = () => LISTS[state.band], round = () => state.round[LANG], found = () => E.foundIn(state, LANG);
  const waiting = () => state.done[LANG] !== today(); // the word of today

  function save() {
    if (state) try { localStorage.setItem(LIGHTHOUSE, JSON.stringify(state)); } catch { /* private mode: play on, unsaved */ }
  }

  /* Always-visible parts */

  function drawBar() {
    const tries = round()?.tries.length;
    bar.innerHTML = `<div class="club"><h1>${T.lighthouse.title}</h1>${screen === 'guess' ? `<span class="soft">${W.step(tries + 1, E.TRIES)}</span>` : ''}</div>
      <button class="square" data-lh="menu" aria-label="${T.menu}"><svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true"><path d="M3 5h14M3 10h14M3 15h14" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg></button>`;
  }

  /* Panels */

  const title = (text, big = '') => `<h2 class="${big}" id="lh-title" tabindex="-1">${text}</h2>`;
  const progress = () => { const n = found().length, all = list().length; return `<div class="progress"><div class="meter" aria-hidden="true"><i style="width:${n / all * 100}%"></i></div><p>${W.have(n, all)}</p></div>`; };
  const begins = () => `<button class="btn" data-lh="start">${waiting() ? W.today : W.other}</button>`;
  const book = () => found().length ? `<button class="btn quiet" data-lh="words">${W.words}</button>` : '';

  const share = () => homework ? '' : shareButton('data-lh="share"', W.share);

  const panels = {
    home: () => state.right + state.wrong
      ? `<p>${waiting() ? W.waiting : W.todayDone}</p>${progress()}${begins()}${book()}`
      : `<p>${W.how(E.TRIES, seconds(state.band) * E.SLOW)}</p><button class="btn" data-lh="start">${W.start}</button>`,

    guess() {
      const { clue, tries, word } = round(), seen = E.known(round()), given = E.given(state, round());
      for (const ch of given) seen[ch] ??= 'full';
      const before = tries.at(-1), shown = before && E.marks(word, before), count = mark => shown.filter(m => m === mark).length;
      const note = before ? W.result(count('full'), count('half')) : tries.length ? W.late : given ? W.first : W.signs;
      return `${clockRow()}<h2 id="lh-title" tabindex="-1"><small>${W.clue}</small> ${clue}</h2><p class="soft" id="lh-note" tabindex="-1">${note}</p>
        <div class="lh-letters" style="--row:${Math.ceil((W.letters.length + 1) / 3)}">${[...W.letters].map(ch => `<button class="${seen[ch] ? `lh-${seen[ch]}` : ''}" data-lh="type:${ch}"${seen[ch] ? ` aria-label="${ch}, ${W.marks[seen[ch]]}"` : ''}>${ch}</button>`).join('')}
          <button class="lh-erase" data-lh="erase" aria-label="${W.erase}"><svg viewBox="0 0 28 20" width="28" height="20" aria-hidden="true"><path d="M9 2H26V18H9L2 10ZM13 6.500L20 13.500M20 6.500L13 13.500" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></button></div>
        <button class="btn" data-lh="light" disabled>${W.button}</button><span class="unseen" role="status" id="lh-typed"></span>`;
    },

    dark: () => `<p class="verdict bad" role="status">${W.late}</p><button class="btn" data-lh="go">${W.go}</button>`,

    done() {
      const { word, clue, tries } = round(), right = E.solved(round()), whole = right && last && E.complete(state, LANG, list());
      return `<p class="verdict ${right ? 'good' : 'bad'}" role="status">${right ? W.right(tries.length) : last?.late ? W.late : W.dark}${right && last ? ` <b class="plus">${T.player.plus(last.size * POINTS)}</b>` : ''}</p>
        ${title(right ? word : W.was(word), 'title')}<p>${clue}.${right ? '' : ` ${W.back}`}</p>
        ${whole ? `<p><b>${W.whole}</b> ${W.wholeBody(list().length)}</p>` : progress()}${begins()}${share()}${book()}`;
    },

    words() {
      const clues = Object.fromEntries(list().map(x => [x.word, x.clue]));
      return `${title(W.words)}${progress()}<p>${W.book}</p><dl class="lh-book">${found().toReversed().map(word => `<div><dt>${word}</dt><dd>${clues[word]}</dd></div>`).join('')}</dl>
        <div class="foot"><button class="btn" data-lh="home">${W.ready}</button></div>`;
    },
  };

  /* Putting a screen up */

  function draw(focus = '#lh-title') {
    clock.stop();
    drawBar();
    panel.innerHTML = `<div class="body lh-${screen}">${panels[screen]()}</div>`;
    panel.scrollTop = 0;
    const playingOne = ['guess', 'dark', 'done'].includes(screen);
    stage.show(playingOne ? { round: round(), draft: screen === 'guess' ? draft : null, fresh: !!last, party: screen === 'done' && last?.right && E.complete(state, LANG, list()) } : {});
    $('#lighthouse').querySelector(focus)?.focus({ focusVisible: false, preventScroll: true });
  }

  // Works out where the game is and shows it.
  function go() {
    E.prepare(state, LANG, list());
    const now = round();
    screen = !now ? 'home' : E.over(now) ? 'done' : last?.late ? 'dark' : 'guess';
    if (screen === 'guess') {
      begin(now, Date.now());
      draft = E.blank(state, now);
    }
    save();
    draw({ home: '[data-lh="start"]', guess: last ? '#lh-note' : '#lh-title', dark: '[data-lh="go"]', done: '#lh-title' }[screen]);
    if (screen === 'guess') clock.run(panel, now, state.band, () => light(null));
  }

  // The letters written so far
  function written(at) {
    stage.write(draft, at);
    panel.querySelector('[data-lh="light"]').disabled = !E.full(draft);
    $('#lh-typed').textContent = W.typed(draft.letters.filter(Boolean).join(' '));
  }

  // letters: null when the time ran out.
  function light(letters) {
    if (screen !== 'guess') return;
    if (left(round(), state.band, Date.now()) <= 0) letters = null;
    const result = E.light(state, LANG, letters);
    if (result.again) {
      $('#lh-note').textContent = W.twice;
      return $('#lh-note').focus({ focusVisible: false, preventScroll: true });
    }
    last = result;
    save();
    if (last.right) rightAnswer(last.size); // each letter counts as an answer
    go();
  }

  const actions = {
    menu: () => openMenu(),
    // The clue goes along, but never the word.
    share(button) {
      const { word, clue, tries, daily } = round();
      send(button, W.message({ letters: E.plain(word).length, clue, tries: E.solved(round()) ? tries.length : 0, daily }), pageOf('lighthouse'), W.shared);
    },
    start() { last = null; E.close(state, LANG); E.start(state, LANG, list(), today()); go(); },
    go() { last = null; go(); },
    type: letter => { if (screen === 'guess') written(E.write(draft, letter)); },
    erase() { if (screen === 'guess') { E.erase(draft); written(); } },
    light() { if (screen === 'guess' && E.full(draft)) light(draft.letters.join('')); },
    words() { screen = 'words'; draw(); },
    home() { last = null; E.close(state, LANG); go(); },
  };

  const box = $('#lighthouse');
  box.addEventListener('click', e => {
    const button = e.target.closest('button');
    if (!button || button.disabled) return;
    const [action, ...args] = (button.dataset.lh ?? '').split(':');
    actions[action]?.(...args, button);
  });
  // Tapping a letter does not take the keyboard there, so that Enter still lights the lamps for whoever does both.
  box.addEventListener('mousedown', e => { if (e.target.closest('.lh-letters')) e.preventDefault(); });
  // A real keyboard writes too.
  document.addEventListener('keydown', e => {
    if (!playing || screen !== 'guess' || e.ctrlKey || e.metaKey || e.altKey || document.querySelector('dialog[open]')) return;
    const letter = e.key.length === 1 ? E.plain(e.key) : '';
    if (letter && W.letters.includes(letter)) { if (!e.repeat) actions.type(letter); }
    else if (e.key === 'Backspace') actions.erase();
    else if (e.key === 'Enter' && !e.target.closest?.('button')) { if (!e.repeat) actions.light(); }
    else return;
    e.preventDefault();
  });

  return {
    key: LIGHTHOUSE,
    get game() { return state; },

    open() {
      playing = true;
      last = null;
      stage ??= new Stage($('#lh-stage'), $('#lh-free'), W);
      go();
    },
    leave() { playing = false; clock.stop(); },

    start(band) {
      state = E.newGame(band);
      save();
      this.open();
    },
    wipe() {
      localStorage.removeItem(LIGHTHOUSE);
      state = null;
    },
    // After a change of the save in another tab.
    reload() {
      state = loadLighthouse();
      last = null;
      if (playing && state) go();
      return !!state;
    },
  };
}
