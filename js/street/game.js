// The screens of Sum Street: the street, the shops and the end of the day. Loaded when the game is first opened (js/main.js).

import { COLOURS } from './art.js';
import * as S from './engine.js';
import { STREET, loadStreet, tableWaits } from './save.js';
import { pieces } from './sheet.js';
import { Stage } from './stage.js';
import { steps } from './sums.js';
import en from './words/en.js';
import pt from './words/pt.js';
import { Clock, begin, clockRow, left, seconds } from '../clock.js';
import { T } from '../i18n.js';
import { rightAnswer } from '../player.js';
import { $, opening, plus } from '../ui.js';

const W = { en, pt }[T.code];
const SKY = { street: '#95ca6b', shop: '#c6e8f4', evening: '#ffd9ae' };
const { format, bar: heading, wording, answers } = pieces(W);

// invited: gives the code of the invitation that brought the player here, once.
export function createStreet({ openMenu, invited = () => null }) {
  const panel = $('#st-panel'), bar = $('#st-bar'), clock = new Clock();
  let state = loadStreet(), playing = false, stage = null;
  let screen = null; // ask, home, ready, rolling, offer, question, verdict, report or full
  let last = null;   // the answer just given: { question, choice, result, spot, before }
  let friends = null; // the game with friends, loaded when it is needed
  let notice = null, asked = false; // what happened to it, said once; and whether you have just said that you want to play alone

  function save() {
    if (state) try { localStorage.setItem(STREET, JSON.stringify(state)); } catch { /* private mode: play on, unsaved */ }
  }

  /* Always-visible parts */

  function drawBar() {
    bar.innerHTML = heading(W.street(state.street), state.days && screen !== 'home' && screen !== 'ask' ? W.day(state.days) : '', state.coins);
  }

  /* Panels */

  const shopAt = plot => state.shops[plot];
  const owners = () => { const count = who => state.owners.filter(o => o === who).length; return `<ul class="owners">${W.people.map((name, who) => `<li style="--who:${COLOURS[who]}"><i aria-hidden="true"></i>${name} ${count(who)}</li>`).join('')}${S.free(state) ? `<li><i class="free" aria-hidden="true"></i>${W.forSale} ${S.free(state)}</li>` : ''}</ul>`; };
  const progress = () => { const n = S.mine(state), all = state.shops.length; return `<div class="progress"><div class="meter" aria-hidden="true"><i style="width:${n / all * 100}%"></i></div><p>${W.have(n, all)}</p></div>`; };
  const gossip = news => news.length ? `<ul class="gossip">${news.map(({ who, what, plot, coins }) => `<li>${what === 'paid' ? W.paid(who, shopAt(plot), coins) : W.took(who, shopAt(plot))}</li>`).join('')}</ul>` : '';

  const throwButton = () => `<button class="btn" data-st="roll">${W.roll}</button>`;

  const panels = {
    ask: () => `<h2 id="st-title" tabindex="-1">${W.friends.ask}</h2>${notice ? `<p class="notice" role="alert">${W.friends.problems[notice]}</p>` : ''}<p>${W.friends.about}</p>
      <button class="btn" data-st="alone">${W.friends.alone}</button><button class="btn quiet" data-st="together">${W.friends.together}</button>
      <button class="link" data-st="code">${W.friends.have}</button>`,

    home() {
      const { days, best, before } = state;
      return `${days ? `${progress()}${owners()}${before ? `<p>${W.before(before)}</p>` : ''}${best ? `<p class="soft">${W.best(best)}</p>` : ''}` : `<p>${W.how(seconds(state.band), S.THROWS)}</p>`}
        <button class="btn" data-st="go">${days ? W.another(days + 1) : W.start}</button>${asked ? '' : `<button class="btn quiet" data-st="together">${W.friends.together}</button>`}`;
    },

    ready() {
      const { throws, news } = state.day;
      return `<h2 id="st-title" tabindex="-1">${throws ? W.again : W.day(state.days)}</h2>${gossip(news)}
        <p>${state.owners[state.at] === null ? '' : `${W.standing(shopAt(state.at))} `}${W.left(S.THROWS - throws)}</p><p class="unseen">${W.ahead(S.ahead(state))}</p>${owners()}${throwButton()}`;
    },

    rolling: () => `<div role="status"><h2 id="st-title" tabindex="-1">${W.rolling}</h2></div>${owners()}`,

    offer() {
      const { die, plot, what, pay } = state.day.spot, id = shopAt(plot), owner = state.owners[plot];
      const title = owner === null ? W.forSaleNow(die, id) : W.arrived(die, id, owner);
      const about = { buy: () => W.offer(pay), build: () => W.tooDear(state.prices[plot], state.coins, pay), help: () => W.help(pay, S.fee(state, plot), W.payee(owner)), works: () => W.works(pay, S.fee(state, plot), W.payee(owner)), serve: () => W.serve(pay) }[what]();
      return `<h2 id="st-title" tabindex="-1">${title}</h2><p>${about}</p>
        <button class="btn" data-st="ask">${{ buy: W.buy, serve: W.serveNow }[what] ?? W.helpNow}</button>${what === 'buy' ? `<button class="btn quiet" data-st="pass">${W.pass}</button>` : ''}`;
    },

    question() {
      const { question, spot: { plot, what, pay } } = state.day;
      return `${clockRow()}<h2 id="st-title">${wording(question, shopAt(plot))}</h2>${answers(question)}
        <p class="stakes">${question.back ? `${W.fromBefore} ` : ''}${what === 'buy' ? W.stakesBuy(shopAt(plot)) : W.stakes(pay, S.fee(state, plot), W.payee(state.owners[plot]))}</p>`;
    },

    verdict() {
      const { question, choice, result, spot: { plot, what } } = last, id = shopAt(plot), news = (state.day ?? state.report).news;
      const said = result.right ? (what === 'buy' ? W.bought(id) : W.earned(result.got)) : what === 'buy' ? W.stillForSale(id) : result.fee ? W.feePaid(result.fee, W.payee(state.owners[plot])) : '';
      return `<p class="asked" id="st-title">${wording(question, shopAt(plot))}</p>${answers(question, choice, result)}
        <p class="verdict ${result.right ? 'good' : 'bad'}" role="status">${opening(choice, result)}${said}${plus(result)}</p>
        ${result.right ? '' : `<div class="working"><p>${W.steps}</p>${steps(question, format).map(line => `<b>${line}</b>`).join('')}</div>`}
        ${gossip(news)}
        <div class="foot">${result.over ? `<button class="btn" data-st="next">${W.endDay}</button>` : throwButton()}</div>`;
    },

    report() {
      const R = W.report, { earned, sales, fees, missed, record } = state.report;
      return `<h2 id="st-title" tabindex="-1">${R.title(state.days)}</h2><p>${R.earned(earned, sales)}${fees ? ` ${R.fees(fees)}` : ''}</p>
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
    ask: () => ({ scene: 'street', state }),
    home: () => ({ scene: 'street', state }),
    ready: () => ({ scene: 'street', state }),
    offer: () => ({ scene: 'street', state, die: state.day.spot.die }),
    question: () => ({ scene: 'shop', state, ...state.day.spot }),
    // As it was when you answered: what the neighbours did next is seen back on the street.
    verdict() {
      const { result, spot: { plot, what }, before } = last;
      return { scene: 'shop', state: { ...state, owners: result.right && what === 'buy' ? before.map((o, i) => i === plot ? S.ME : o) : before }, plot, what, won: result.right && what === 'buy', got: result.got, paid: result.fee };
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

  // Alone or with friends? Asked on arrival, unless a day was left halfway.
  function ask(why = null) {
    notice = why;
    screen = 'ask';
    draw('#st-title');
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
      friends ??= createFriends({ W, stage, band: () => state.band, back: why => { if (playing) ask(why); } });
    } catch { return playing && ask('offline'); } finally { coming = false; }
    if (!playing) return;
    screen = null;
    friends.open(how);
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
    const there = await stage.roll(state, { from, die }, () => { if (screen === 'rolling') $('#st-title').textContent = W.walking(die); });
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
    alone: () => { asked = true; go(); asked = false; },
    together: () => together('open'),
    code: () => together('code'),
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
    if (friends?.on && button.dataset.st !== 'menu') return friends.tap(button);
    if (button.dataset.choice) return answer(+button.dataset.choice);
    actions[button.dataset.st]?.();
  });

  return {
    key: STREET,
    get game() { return state; },

    open() {
      playing = true;
      stage ??= new Stage($('#st-stage'), $('#st-free'));
      const code = invited();
      if (code || tableWaits()) together(code ?? 'resume');
      else if (S.phase(state) === 'home') ask();
      else go();
    },
    leave() { playing = false; clock.stop(); friends?.pause(); },
    // The game with friends, while it is on the screen.
    get together() { return !!friends?.on; },
    leaveFriends() { friends.leave(); },
    ask() { clock.stop(); ask(); },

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
      if (playing && state && !friends?.on) go();
      return !!state;
    },
  };
}
