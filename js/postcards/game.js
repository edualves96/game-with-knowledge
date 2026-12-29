// The screens of Postcard Trail: the trip, the passport and the postcards. Loaded when the game is first opened (js/main.js).

import { Atlas, mailbox } from './atlas.js';
import * as P from './engine.js';
import { COUNTRIES } from './facts.js';
import { flag } from './flags.js';
import { createParts, tint } from './parts.js';
import { TABLE, TRAIL, loadTrail } from './save.js';
import { scene } from './scenes.js';
import { outline } from './shapes.js';
import en from './words/en.js';
import pt from './words/pt.js';
import { Clock, begin, left, seconds } from '../clock.js';
import { T } from '../i18n.js';
import { rightAnswer } from '../player.js';
import { createDoor } from '../together/door.js';
import { $, menuButton, opening, plus } from '../ui.js';

const W = { en, pt }[T.code], { names, answers, lost, ways, question: asking, postcard, lessons, views: sees } = createParts(W);
const SEA = '#8ecbe8';

// openMenu: called by the menu button. invited: gives the code of the invitation that brought the player here, once.
export function createPostcards({ openMenu, invited = () => null }) {
  const panel = $('#pc-panel'), bar = $('#pc-bar'), clock = new Clock();
  let state = loadTrail(), playing = false, atlas = null;
  let screen = null; // ask, home, passport, country, choose, question, verdict, report or whole
  let last = null;   // the answer just given: { question, choice, result, to, path, day }
  let shown = null;  // the country whose page is open
  const door = createDoor({
    F: W.friends, id: 'pc', place: TABLE, playing: () => playing, show: () => { screen = 'ask'; draw('#pc-title'); }, going: () => clock.stop(),
    load: async back => (await import('./friends.js')).createFriends({ W, atlas, solo: () => state, known, back }),
  });

  function save() {
    if (state) try { localStorage.setItem(TRAIL, JSON.stringify(state)); } catch { /* private mode: play on, unsaved */ }
  }

  const young = () => state.band === 'b1' || state.band === 'b2';
  const placed = id => !!state.marks[id]?.includes('place');
  // The youngest see the names of the countries on offer. Others only see those they know.
  const known = id => young() || placed(id), named = id => known(id) || id === state.to;

  /* Always-visible parts */

  function drawBar() {
    const trip = state.trip ?? (screen === 'verdict' && last), to = screen === 'verdict' ? last.to : state.to;
    bar.innerHTML = `<div class="club">${trip && !['ask', 'report', 'whole'].includes(screen)
      ? `<h1>${W.address(to)}</h1><span class="soft">${W.day(Math.min(P.DAYS, screen === 'verdict' ? last.day : state.trip.day + 1), P.DAYS)}</span>`
      : `<svg viewBox="-18 -44 36 48" aria-hidden="true">${mailbox}</svg><h1>${T.postcards.title}</h1>`}</div>
      ${menuButton('pc')}`;
  }

  /* Panels */

  const dots = id => `<span class="dots" aria-hidden="true">${P.marksFor(id).map(m => `<i class="${state.marks[id]?.includes(m) ? 'on' : ''}"></i>`).join('')}</span>`;
  const progress = () => { const n = P.earned(state), all = P.possible(); return `<div class="progress"><div class="meter" aria-hidden="true"><i style="width:${n / all * 100}%"></i></div><p>${W.stamps(n, all)}</p></div>`; };

  const panels = {
    ask: door.panel,

    home() {
      const { trips, best, to } = state;
      return `${trips ? `${progress()}${best ? `<p class="soft">${W.best(best)}</p>` : ''}` : `<p>${W.how(seconds(state.band), P.DAYS)}</p>`}
        ${trips && to ? `<p>${W.carrying(to)}</p>` : ''}
        <button class="btn" data-pc="go">${trips ? W.another : W.start}</button>
        <div class="row"><button class="btn quiet" data-pc="passport">${W.passport}</button></div>`;
    },

    passport() {
      const open = P.openTo(state), been = state.been, rest = COUNTRIES.filter(id => open.includes(id) && !been.includes(id)), more = COUNTRIES.length - open.length;
      const card = id => `<button class="visa ${been.includes(id) ? 'been' : ''}" data-pc="country:${id}" style="--tint:${tint(id)}">${outline(id)}<b lang="${T.html}">${W.name(id)}</b>${dots(id)}<span class="unseen">${W.stamped(state.marks[id] ?? [])}</span></button>`;
      return `<h2 id="pc-title" tabindex="-1">${W.passport}</h2>${progress()}<p>${W.delivery(state.cards.length, COUNTRIES.length)}</p>
        <p class="stakes">${W.legend}</p>
        <div class="visas">${been.map(card).join('')}</div>
        ${rest.length ? `<h3>${W.toVisit}</h3><div class="visas">${rest.map(card).join('')}</div>` : ''}
        ${more ? `<p class="soft">${W.more(more)}</p>` : ''}
        <div class="foot"><button class="btn" data-pc="home">${W.ready}</button></div>`;
    },

    country() {
      const id = shown, has = m => state.marks[id]?.includes(m), marks = P.marksFor(id);
      const row = (name, value) => `<li><span>${name}</span><span class="${value ? '' : 'soft'}">${value || W.unknown}</span></li>`;
      return `<h2 id="pc-title" tabindex="-1">${W.name(id)}</h2>
        <ul class="need">${marks.includes('capital') ? row(W.capital, has('capital') && W.cities[id][0]) : ''}${row(W.flag, has('flag') && flag(id, W.flags[id]))}</ul>
        ${state.cards.includes(id) ? postcard(id) : `<p class="soft">${W.noCard(id)}</p>`}
        <button class="btn" data-pc="passport:${id}">${W.ready}</button>`;
    },

    choose: () => ways({ at: state.at, to: state.to, options: state.trip.options }),
    question: () => asking(state.trip.question, state.at, state.to),

    verdict() {
      const { question, choice, result } = last, { kind, of } = question;
      const said = result.delivered ? W.delivered(of) : result.right ? W.arrived(of) : W.stay(state.at);
      return `<p class="asked" id="pc-title">${W.questions[kind](of)}</p>${answers(question, result.from, choice, result)}
        <p class="verdict ${result.right ? 'good' : 'bad'}" role="status">${opening(choice, result)}${said}${result.stamp ? ` ${W.stamp(result.stamp)}` : ''}${plus(result)}</p>
        ${result.delivered ? postcard(of, 'h2') : ''}
        ${result.opened ? `<p class="verdict even">${W.opened}</p>` : ''}
        <div class="foot"><button class="btn" data-pc="next">${W.onward}</button></div>`;
    },

    report() {
      const R = W.report, { done, news, missed, record } = state.report;
      return `<h2 id="pc-title" tabindex="-1">${R.title(done.length)}</h2>
        ${done.length ? `<ul class="sent">${done.map(id => `<li>${scene(id)}<b>${W.name(id)}</b></li>`).join('')}</ul>` : `<p>${R.none}</p>`}
        ${record ? `<p class="verdict good">${R.record}</p>` : ''}
        ${news.length ? `<p>${R.stamps(news.length)}</p>` : ''}${progress()}
        ${lessons(missed, R.learn)}
        <p class="soft">${R.waiting(state.to)}</p>
        <div class="foot"><button class="btn" data-pc="done">${W.onward}</button></div>`;
    },

    whole() {
      return `<h2 class="title" id="pc-title" tabindex="-1">${W.whole}</h2>
        <p>${W.wholeBody(P.possible(), state.trips)}</p><p>${W.wholeNext}</p>
        <button class="btn" data-pc="done">${W.onward}</button>`;
    },
  };

  /* What the map shows on each screen */

  const views = {
    ask: () => views.home(),
    home: () => ({ fit: [...state.been, state.at], names: names([state.at]) }),
    passport: () => ({ fit: state.been, names: [] }),
    country: () => ({ fit: [shown], lit: state.been.includes(shown) ? [] : [shown], names: names([shown]) }),

    choose: () => sees.ways({ at: state.at, to: state.to, options: state.trip.options, path: state.trip.path }, named),
    question: () => sees.question(state.trip.question, state.at, state.trip.path),
    verdict: () => sees.verdict(last.question, last.result, last.to, last.path),
    report() { const places = lost(state.report.missed); return { fit: [...state.report.path, ...places], path: state.report.path, lit: places, names: names([...places, ...state.report.done, state.at]) }; },
    whole: () => ({ fit: ['pt', 'no', 'tr', 'ua'], names: [], party: true }),
  };

  /* Putting a screen up */

  function draw(focus = null) {
    clock.stop();
    drawBar();
    panel.innerHTML = `<div class="body">${panels[screen]()}</div>`;
    panel.scrollTop = 0;
    if (focus) panel.querySelector(focus)?.focus({ focusVisible: false, preventScroll: true });
    document.querySelector('meta[name="theme-color"]').content = SEA;
    atlas.show({ been: state.been, here: state.at, ...views[screen]() });
  }

  // Works out where the trip is and shows it.
  function go() {
    last = null;
    const phase = P.phase(state);
    if (phase === 'trip') {
      P.prepare(state);
      const { question } = state.trip;
      screen = question ? 'question' : 'choose';
      if (question) begin(question, Date.now());
      save();
      draw(question ? '.answer' : '#pc-title');
      if (question) clock.run(panel, question, state.band, () => answer(null));
      return;
    }
    screen = phase === 'report' ? (state.report.whole ? 'whole' : 'report') : 'home';
    draw(screen === 'home' ? '[data-pc="go"]' : '#pc-title');
  }

  function way(id, how) {
    if (screen !== 'choose') return;
    P.choose(state, id, how);
    save();
    go();
  }

  // choice: null when the time ran out.
  function answer(choice) {
    if (screen !== 'question') return;
    const { question, path } = state.trip, { to } = state;
    if (left(question, state.band, Date.now()) <= 0) choice = null;
    const result = P.answer(state, choice);
    save();
    if (result.right) rightAnswer();
    last = { question, choice, result, to, path, day: state.trip?.day ?? P.DAYS };
    screen = 'verdict';
    draw('[data-pc="next"]');
  }

  // A country was tapped on the map.
  function tapped(id) {
    if (door.on) return door.tap({ dataset: { pc: `tapped:${id}` } });
    if (screen === 'choose') return way(id, named(id) ? 'name' : 'map');
    if (screen === 'question') answer(state.trip.question.opts.indexOf(id));
  }

  const actions = {
    menu: () => openMenu(),
    alone: () => go(),
    ...door.actions,
    go: () => { P.setOff(state); go(); },
    way: id => way(id, 'name'),
    next: () => go(),
    done: () => { P.closeReport(state); save(); go(); },
    home: () => go(),
    // from: the country just looked at, where the list goes on from.
    passport: from => {
      screen = 'passport';
      draw('#pc-title');
      const button = from && panel.querySelector(`[data-pc="country:${from}"]`);
      button?.scrollIntoView({ block: 'center' });
      button?.focus({ focusVisible: false, preventScroll: true });
    },
    country: id => { screen = 'country'; shown = id; draw('#pc-title'); },
  };

  $('#postcards').addEventListener('click', e => {
    const button = e.target.closest('button');
    if (!button || button.disabled) return;
    if (door.on && button.dataset.pc !== 'menu') return door.tap(button);
    if (button.dataset.choice) return answer(+button.dataset.choice);
    const [action, ...args] = (button.dataset.pc ?? '').split(':');
    actions[action]?.(...args);
  });

  return {
    key: TRAIL,
    get game() { return state; },

    open() {
      playing = true;
      atlas ??= new Atlas($('#pc-stage'), $('#pc-free'), tapped);
      if (door.welcome(invited())) return;
      if (P.phase(state) === 'passport') door.ask();
      else go(); // left halfway
    },
    leave() { playing = false; clock.stop(); door.pause(); },
    // The game with friends, while it is on the screen.
    get together() { return door.on; },
    leaveFriends: () => door.leave(),
    ask: () => door.ask(),

    start(band) {
      state = P.newGame(band);
      save();
      this.open();
    },
    wipe() {
      localStorage.removeItem(TRAIL);
      state = null;
    },
    // After a change of the save in another tab.
    reload() {
      state = loadTrail();
      if (playing && state && !door.on) go();
      return !!state;
    },
  };
}
