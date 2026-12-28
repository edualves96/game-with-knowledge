// The screens of Postcard Trail: the trip, the passport and the postcards. Loaded when the game is first opened (js/main.js).

import { Atlas, mailbox } from './atlas.js';
import * as P from './engine.js';
import { COLOUR, COUNTRIES, PALETTE } from './facts.js';
import { flag } from './flags.js';
import { SHAPES } from './map.js';
import { TRAIL, loadTrail } from './save.js';
import { scene } from './scenes.js';
import { boxOf, outline } from './shapes.js';
import en from './words/en.js';
import pt from './words/pt.js';
import { Clock, begin, clockRow, left, seconds } from '../clock.js';
import { T } from '../i18n.js';
import { rightAnswer } from '../player.js';
import { $, opening, plus } from '../ui.js';

const W = { en, pt }[T.code];
const SEA = '#8ecbe8';

export function createPostcards({ openMenu }) {
  const panel = $('#pc-panel'), bar = $('#pc-bar'), clock = new Clock();
  let state = loadTrail(), playing = false, atlas = null;
  let screen = null; // home, passport, country, choose, question, verdict, report or whole
  let last = null;   // the answer just given: { question, choice, result, to, path, day }
  let shown = null;  // the country whose page is open

  function save() {
    if (state) try { localStorage.setItem(TRAIL, JSON.stringify(state)); } catch { /* private mode: play on, unsaved */ }
  }

  const young = () => state.band === 'b1' || state.band === 'b2';
  const placed = id => !!state.marks[id]?.includes('place');
  // The youngest see the names of the countries on offer. Others only see those they know.
  const named = id => young() || placed(id) || id === state.to;
  const names = ids => [...new Set(ids)].map(id => [id, W.name(id)]);

  /* Always-visible parts */

  function drawBar() {
    const trip = state.trip ?? (screen === 'verdict' && last), to = screen === 'verdict' ? last.to : state.to;
    bar.innerHTML = `<div class="club">${trip && !['report', 'whole'].includes(screen)
      ? `<h1>${W.address(to)}</h1><span class="soft">${W.day(Math.min(P.DAYS, screen === 'verdict' ? last.day : state.trip.day + 1), P.DAYS)}</span>`
      : `<svg viewBox="-18 -44 36 48" aria-hidden="true">${mailbox}</svg><h1>${T.postcards.title}</h1>`}</div>
      <button class="square" data-pc="menu" aria-label="${T.menu}"><svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true"><path d="M3 5h14M3 10h14M3 15h14" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg></button>`;
  }

  /* Panels */

  const tint = id => PALETTE[COLOUR[id]];
  const dots = id => `<span class="dots" aria-hidden="true">${P.marksFor(id).map(m => `<i class="${state.marks[id]?.includes(m) ? 'on' : ''}"></i>`).join('')}</span>`;
  const progress = () => { const n = P.earned(state), all = P.possible(); return `<div class="progress"><div class="meter" aria-hidden="true"><i style="width:${n / all * 100}%"></i></div><p>${W.stamps(n, all)}</p></div>`; };
  const postcard = (id, title = 'h3') => `<figure class="postcard"><span class="front">${scene(id)}<span class="stamp">${flag(id)}</span></span><figcaption><${title}>${W.postcard(id)}</${title}><p>${W.facts[id]}</p></figcaption></figure>`;

  // The four answers. Once there is a result, only the right one and the one chosen, with their names.
  const letter = i => 'ABCD'[i];
  const isles = id => SHAPES[id].split('M').length - 1, tall = id => { const [, , w, h] = boxOf(id); return h / w; };
  function answers({ kind, opts }, choice, result) {
    const steps = kind === 'find' && !result && P.distances(state.at, COUNTRIES);
    const face = {
      find: (id, i) => result ? `<span><b class="letter">${letter(i)}</b> ${W.name(id)}</span>` : `<b>${letter(i)}</b><span class="unseen">, ${W.spot(P.wind(state.at, id), steps[id])}</span>`,
      flag: id => result ? `<span class="pair">${flag(id)}${W.name(id)}</span>` : `${flag(id)}<span class="unseen">${W.flags[id]}</span>`,
      shape: id => result ? `<span class="pair">${outline(id)}${W.name(id)}</span>` : `${outline(id)}<span class="unseen">${W.outline(tall(id), isles(id))}</span>`,
      capital: o => { const [id, n] = o.split('.'); return `<span>${W.cities[id][n]}</span>`; },
      language: l => `<span>${W.languages[l]}</span>`,
      river: r => `<span>${W.rivers[r]}</span>`,
    }[kind] ?? (id => `<span>${W.name(id)}</span>`);
    const look = result ? '' : { find: 'letters', flag: 'pictures', shape: 'pictures' }[kind] ?? '';
    return `<div class="answers ${result ? 'told' : look}">${opts.map((o, i) => {
      const mark = !result ? '' : i === result.correct ? 'good' : i === choice ? 'bad' : '';
      if (result && !mark) return '';
      return `<button class="answer ${mark}" data-choice="${i}" ${result ? 'disabled' : ''}>${face(o, i)}${mark ? `<em>${mark === 'good' ? T.correct : T.yourAnswer}</em>` : ''}</button>`;
    }).join('')}</div>`;
  }

  const panels = {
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

    choose() {
      const { options } = state.trip, { at, to } = state, next = P.near(at).includes(to);
      return `<h2 id="pc-title" tabindex="-1">${W.where}</h2>
        <p>${W[next ? 'next' : 'hint'](to, P.wind(at, to))}${options.length === 1 ? ` ${W.only(options[0])}` : ''}</p>
        <div class="ways">${options.map(id => `<button class="btn" data-pc="way:${id}">${W.name(id)}</button>`).join('')}</div>`;
    },

    question() {
      const { question } = state.trip, { kind, of } = question;
      return `${clockRow()}<h2 id="pc-title">${W.questions[kind](of)}</h2>${answers(question)}<p class="stakes">${kind === 'name' ? W.stakesName : W.stakes(of, of === state.to)}</p>`;
    },

    verdict() {
      const { question, choice, result } = last, { kind, of } = question;
      const said = result.delivered ? W.delivered(of) : result.right ? W.arrived(of) : W.stay(state.at);
      return `<p class="asked" id="pc-title">${W.questions[kind](of)}</p>${answers(question, choice, result)}
        <p class="verdict ${result.right ? 'good' : 'bad'}" role="status">${opening(choice, result)}${said}${result.stamp ? ` ${W.stamp(result.stamp)}` : ''}${plus(result)}</p>
        ${result.delivered ? postcard(of, 'h2') : ''}
        ${result.opened ? `<p class="verdict even">${W.opened}</p>` : ''}
        <div class="foot"><button class="btn" data-pc="next">${W.onward}</button></div>`;
    },

    report() {
      const R = W.report, { done, news, missed, record } = state.report;
      const lesson = key => {
        const [id, mark] = key.split('.');
        return `<li>${mark === 'flag' ? flag(id) : outline(id, tint(id))}<span>${R[mark](id)}</span></li>`;
      };
      const places = lost(), others = missed.filter(key => !key.endsWith('.place'));
      return `<h2 id="pc-title" tabindex="-1">${R.title(done.length)}</h2>
        ${done.length ? `<ul class="sent">${done.map(id => `<li>${scene(id)}<b>${W.name(id)}</b></li>`).join('')}</ul>` : `<p>${R.none}</p>`}
        ${record ? `<p class="verdict good">${R.record}</p>` : ''}
        ${news.length ? `<p>${R.stamps(news.length)}</p>` : ''}${progress()}
        ${missed.length ? `<h3>${R.learn}</h3>${places.length ? `<p>${R.places(places)}</p>` : ''}${others.length ? `<ul class="lessons-learnt">${others.map(lesson).join('')}</ul>` : ''}` : ''}
        <p class="soft">${R.waiting(state.to)}</p>
        <div class="foot"><button class="btn" data-pc="done">${W.onward}</button></div>`;
    },

    whole() {
      return `<h2 class="title" id="pc-title" tabindex="-1">${W.whole}</h2>
        <p>${W.wholeBody(P.possible(), state.trips)}</p><p>${W.wholeNext}</p>
        <button class="btn" data-pc="done">${W.onward}</button>`;
    },
  };

  // The countries whose place on the map was missed on the trip that just ended.
  const lost = () => state.report.missed.filter(key => key.endsWith('.place')).map(key => key.split('.')[0]);

  /* What the map shows on each screen */

  const views = {
    home: () => ({ fit: [...state.been, state.at], names: names([state.at]) }),
    passport: () => ({ fit: state.been, names: [] }),
    country: () => ({ fit: [shown], lit: state.been.includes(shown) ? [] : [shown], names: names([shown]) }),

    choose() {
      const { options, path } = state.trip, unknown = options.filter(id => !named(id));
      return { fit: [state.at, state.to, ...options], lit: options, picks: true, box: state.to, path, names: names([state.at, state.to, ...options.filter(named)]), pins: Object.fromEntries(unknown.map(id => [id, '?'])) };
    },

    question() {
      const { question: { kind, of, opts }, path } = state.trip, here = names([state.at]);
      if (kind === 'find') return { fit: opts, lit: opts, picks: true, pins: Object.fromEntries(opts.map((id, i) => [id, letter(i)])), names: here };
      if (kind === 'name') return { fit: [of, state.at], lit: [of], pins: { [of]: '?' }, names: here };
      if (kind === 'shape') return { fit: path, names: here, path };
      return { fit: [of, state.at], lit: [of], names: names([state.at, of]), path };
    },

    verdict() {
      const { question: { kind, of, opts }, result, to } = last, map = ['find', 'name', 'border'].includes(kind);
      const fit = [of, result.from, ...(kind === 'find' ? opts : kind === 'border' ? [opts[result.correct]] : [])];
      const sure = kind === 'border' ? opts[result.correct] : of;
      return { fit, good: sure, box: result.delivered ?? (map ? null : to), path: last.path, names: names([...fit, sure]), party: !!result.delivered };
    },

    report: () => ({ fit: [...state.report.path, ...lost()], path: state.report.path, lit: lost(), names: names([...lost(), ...state.report.done, state.at]) }),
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
    if (screen === 'choose') return way(id, named(id) ? 'name' : 'map');
    if (screen === 'question') answer(state.trip.question.opts.indexOf(id));
  }

  const actions = {
    menu: () => openMenu(),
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
      go();
    },
    leave() { playing = false; clock.stop(); },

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
      if (playing && state) go();
      return !!state;
    },
  };
}
