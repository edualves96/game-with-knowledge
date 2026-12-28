// The screens of Sum Street: the street, the shops and the end of the day. Loaded when the game is first opened (js/main.js).

import { COLOURS, coin } from './art.js';
import * as S from './engine.js';
import { STREET, loadStreet } from './save.js';
import { Stage } from './stage.js';
import { KINDS, steps } from './sums.js';
import en from './words/en.js';
import pt from './words/pt.js';
import { Clock, begin, clockRow, left, seconds } from '../clock.js';
import { T } from '../i18n.js';
import { rightAnswer } from '../player.js';
import { $, opening, plus } from '../ui.js';

const W = { en, pt }[T.code];
const SKY = { street: '#95ca6b', shop: '#c6e8f4', evening: '#ffd9ae' };
const purse = `<svg viewBox="-11 -11 22 22" aria-hidden="true">${coin}</svg>`;

export function createStreet({ openMenu }) {
  const panel = $('#st-panel'), bar = $('#st-bar'), clock = new Clock();
  let state = loadStreet(), playing = false, stage = null;
  let screen = null; // home, ready, rolling, offer, question, verdict, report or full
  let last = null;   // the answer just given: { question, choice, result, spot, before }

  function save() {
    if (state) try { localStorage.setItem(STREET, JSON.stringify(state)); } catch { /* private mode: play on, unsaved */ }
  }

  /* Always-visible parts */

  function drawBar() {
    bar.innerHTML = `<div class="club"><h1>${W.street(state.street)}</h1>${state.days && screen !== 'home' ? `<span class="soft">${W.day(state.days)}</span>` : ''}
      <span class="purse">${purse}<span aria-hidden="true">${W.number(state.coins)}</span><span class="unseen">${W.coins(state.coins)}</span></span></div>
      <button class="square" data-st="menu" aria-label="${T.menu}"><svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true"><path d="M3 5h14M3 10h14M3 15h14" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg></button>`;
  }

  /* Panels */

  const shopAt = plot => state.shops[plot];
  const owners = () => { const count = who => state.owners.filter(o => o === who).length; return `<ul class="owners">${W.people.map((name, who) => `<li style="--who:${COLOURS[who]}"><i aria-hidden="true"></i>${name} ${count(who)}</li>`).join('')}${S.free(state) ? `<li><i class="free" aria-hidden="true"></i>${W.forSale} ${S.free(state)}</li>` : ''}</ul>`; };
  const progress = () => { const n = S.mine(state), all = state.shops.length; return `<div class="progress"><div class="meter" aria-hidden="true"><i style="width:${n / all * 100}%"></i></div><p>${W.have(n, all)}</p></div>`; };
  const gossip = news => news.length ? `<ul class="gossip">${news.map(({ who, what, plot, coins }) => `<li>${what === 'paid' ? W.paid(who, shopAt(plot), coins) : W.took(who, shopAt(plot))}</li>`).join('')}</ul>` : '';

  // How the numbers of a sum are written. If one answer has cents, they all do.
  const format = { n: W.number, e: cents => W.euro(cents), x: W.number, by: W.divide };
  function figure({ kind, opts }, n) {
    const { unit } = KINDS[kind];
    return unit === '€' ? W.euro(n, opts.some(o => o % 100)) : unit === '%' ? `${n}%` : unit === 'cm' ? `${W.number(n / 100)}\u00a0m` : unit ? `${W.number(n)}\u00a0${unit}` : W.number(n);
  }
  const wording = ({ kind, args }, plot) => W.sums[kind](shopAt(plot))(...args);

  function answers(question, choice, result) {
    return `<div class="answers ${result ? 'told' : ''}">${question.opts.map((n, i) => {
      const mark = !result ? '' : i === result.correct ? 'good' : i === choice ? 'bad' : '';
      if (result && !mark) return '';
      return `<button class="answer ${mark}" data-choice="${i}" ${result ? 'disabled' : ''}><span>${figure(question, n)}</span>${mark ? `<em>${mark === 'good' ? T.correct : T.yourAnswer}</em>` : ''}</button>`;
    }).join('')}</div>`;
  }
  const throwButton = () => `<button class="btn" data-st="roll">${W.roll}</button>`;

  const panels = {
    home() {
      const { days, best, before } = state;
      return `${days ? `${progress()}${owners()}${before ? `<p>${W.before(before)}</p>` : ''}${best ? `<p class="soft">${W.best(best)}</p>` : ''}` : `<p>${W.how(seconds(state.band), S.THROWS)}</p>`}
        <button class="btn" data-st="go">${days ? W.another(days + 1) : W.start}</button>`;
    },

    ready() {
      const { throws, news } = state.day;
      return `<h2 id="st-title" tabindex="-1">${throws ? W.again : W.day(state.days)}</h2>${gossip(news)}
        <p>${state.owners[state.at] === null ? '' : `${W.standing(shopAt(state.at))} `}${W.left(S.THROWS - throws)}</p><p class="unseen">${W.ahead(S.ahead(state))}</p>${owners()}${throwButton()}`;
    },

    rolling: () => `<h2 id="st-title" tabindex="-1" role="status">${W.rolling}</h2>${owners()}`,

    offer() {
      const { die, plot, what, pay } = state.day.spot, id = shopAt(plot), owner = state.owners[plot];
      const title = owner === null ? W.forSaleNow(die, id) : W.arrived(die, id, owner);
      const about = { buy: () => W.offer(pay), build: () => W.tooDear(state.prices[plot], state.coins, pay), help: () => W.help(pay), works: () => W.works(pay), serve: () => W.serve(pay) }[what]();
      return `<h2 id="st-title" tabindex="-1">${title}</h2><p>${about}</p>
        <button class="btn" data-st="ask">${{ buy: W.buy, serve: W.serveNow }[what] ?? W.helpNow}</button>${what === 'buy' ? `<button class="btn quiet" data-st="pass">${W.pass}</button>` : ''}`;
    },

    question() {
      const { question, spot: { plot, what, pay } } = state.day;
      return `${clockRow()}<h2 id="st-title">${wording(question, plot)}</h2>${answers(question)}
        <p class="stakes">${question.back ? `${W.fromBefore} ` : ''}${what === 'buy' ? W.stakesBuy(shopAt(plot)) : W.stakes(pay)}</p>`;
    },

    verdict() {
      const { question, choice, result, spot: { plot, what } } = last, id = shopAt(plot), news = (state.day ?? state.report).news;
      const said = result.right ? (what === 'buy' ? W.bought(id) : W.earned(result.got)) : what === 'buy' ? W.stillForSale(id) : '';
      return `<p class="asked" id="st-title">${wording(question, plot)}</p>${answers(question, choice, result)}
        <p class="verdict ${result.right ? 'good' : 'bad'}" role="status">${opening(choice, result)}${said}${plus(result)}</p>
        ${result.right ? '' : `<div class="working"><p>${W.steps}</p>${steps(question, format).map(line => `<b>${line}</b>`).join('')}</div>`}
        ${gossip(news)}
        <div class="foot">${result.over ? `<button class="btn" data-st="next">${W.endDay}</button>` : throwButton()}</div>`;
    },

    report() {
      const R = W.report, { earned, sales, missed, record } = state.report;
      return `<h2 id="st-title" tabindex="-1">${R.title(state.days)}</h2><p>${R.earned(earned, sales)}</p>
        ${record ? `<p class="verdict good">${R.record}</p>` : ''}${progress()}
        ${missed.length ? `<h3>${R.learn}</h3><ul class="practise">${missed.map(sum => `<li>${steps(sum, format).map(line => `<span>${line}</span>`).join('')}</li>`).join('')}</ul><p class="soft">${R.back}</p>` : ''}
        <div class="foot"><button class="btn" data-st="done">${W.onward}</button></div>`;
    },

    full() {
      const { street, right, wrong, days, before } = state, n = S.mine(state), whole = street === S.STREETS;
      return `<h2 class="title" id="st-title" tabindex="-1">${whole ? W.whole : W.full}</h2>${owners()}
        <p>${whole ? W.wholeBody(days, before + n, right, right + wrong) : W.fullBody(street, n, state.shops.length)}</p>
        <p>${whole ? W.wholeNext(street + 1, S.plots(street + 1)) : W.next(street + 1, S.plots(street + 1))} ${W.bring(S.welcome(state.band, street + 1))}</p>
        <div class="foot"><button class="btn" data-st="move">${W.move}</button></div>`;
    },
  };

  /* What the stage shows on each screen */

  const views = {
    home: () => ({ scene: 'street', state }),
    ready: () => ({ scene: 'street', state }),
    offer: () => ({ scene: 'street', state, die: state.day.spot.die }),
    question: () => ({ scene: 'shop', state, ...state.day.spot }),
    // As it was when you answered: what the neighbours did next is seen back on the street.
    verdict() {
      const { result, spot: { plot, what }, before } = last;
      return { scene: 'shop', state: { ...state, owners: result.right && what === 'buy' ? before.map((o, i) => i === plot ? S.ME : o) : before }, plot, what, won: result.right && what === 'buy', got: result.got };
    },
    report: () => ({ scene: 'evening', state }),
    full: () => ({ scene: 'evening', state, party: true }),
  };

  /* Putting a screen up */

  function draw(focus = null) {
    clock.stop();
    drawBar();
    panel.innerHTML = `<div class="body">${panels[screen]()}</div>`;
    panel.scrollTop = 0;
    if (focus) panel.querySelector(focus)?.focus({ focusVisible: false, preventScroll: true });
    if (screen === 'rolling') return;
    const view = views[screen]();
    document.querySelector('meta[name="theme-color"]').content = view.party ? SKY.shop : SKY[view.scene];
    stage.show(view);
  }

  // Works out where the day is and shows it.
  function go() {
    last = null;
    S.prepare(state);
    const phase = S.phase(state);
    if (phase !== 'day') {
      screen = phase;
      return draw(phase === 'home' ? '[data-st="go"]' : '#st-title');
    }
    const { question, spot } = state.day;
    screen = question ? 'question' : spot ? 'offer' : 'ready';
    if (question) begin(question, Date.now());
    save();
    draw(question ? '.answer' : spot ? '#st-title' : '[data-st="roll"]');
    if (question) clock.run(panel, question, state.band, () => answer(null));
  }

  async function roll() {
    if (screen === 'rolling' || !state.day || state.day.spot) return;
    const from = state.at, { die } = S.roll(state), now = state;
    save();
    last = null;
    screen = 'rolling';
    draw('#st-title');
    document.querySelector('meta[name="theme-color"]').content = SKY.street;
    const there = await stage.roll(state, from, () => { if (screen === 'rolling') $('#st-title').textContent = W.walking(die); });
    if (there && playing && screen === 'rolling' && state === now) go();
  }

  // choice: null when the time ran out.
  function answer(choice) {
    if (screen !== 'question') return;
    const { question, spot } = state.day, before = [...state.owners];
    if (left(question, state.band, Date.now()) <= 0) choice = null;
    const result = S.answer(state, choice);
    save();
    if (result.right) rightAnswer();
    last = { question, choice, result, spot, before };
    screen = 'verdict';
    draw('.foot .btn');
  }

  const actions = {
    menu: () => openMenu(),
    go: () => { S.startDay(state); go(); },
    roll: () => roll(),
    ask: () => { if (screen === 'offer') { S.ask(state); go(); } },
    pass: () => { if (screen === 'offer' && S.pass(state)) { save(); go(); } },
    next: () => go(),
    done: () => { S.closeReport(state); save(); go(); },
    move: () => { S.move(state); save(); go(); },
  };

  $('#street').addEventListener('click', e => {
    const button = e.target.closest('button');
    if (!button || button.disabled) return;
    if (button.dataset.choice) return answer(+button.dataset.choice);
    actions[button.dataset.st]?.();
  });

  return {
    key: STREET,
    get game() { return state; },

    open() {
      playing = true;
      stage ??= new Stage($('#st-stage'), $('#st-free'));
      go();
    },
    leave() { playing = false; clock.stop(); },

    start(band) {
      state = S.newGame(band);
      save();
      this.open();
    },
    wipe() {
      localStorage.removeItem(STREET);
      state = null;
    },
    // After a change of the save in another tab.
    reload() {
      state = loadStreet();
      if (playing && state) go();
      return !!state;
    },
  };
}
