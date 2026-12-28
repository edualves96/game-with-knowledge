// The screens of Tactical Knowledge: the club, the match, and everything around them.

import { CLUBS, CUP, LOOKS, MATCH, SKINS, STARS_NEEDED } from './config.js';
import * as F from './engine.js';
import { KITS, crest, portrait, rivalKit, skinColour, surroundings } from './art.js';
import { Pitch } from './pitch.js';
import { Clock, begin, clockRow, left, seconds } from '../clock.js';
import { T } from '../i18n.js';
import { wording } from '../questions/index.js';
import { rightAnswer } from '../player.js';
import { $, answerList, esc, icon, num, opening, plus } from '../ui.js';

const SAVE = 'tactical-knowledge';

// which: what questions to draw (js/questions/index.js). openMenu: called by the menu button.
export function createFootball({ which, openMenu }) {
  const panel = $('#fb-panel'), bar = $('#fb-bar'), clock = new Clock();
  let state = load(), playing = false, pitch = null;
  let screen = null; // club, look, choose, question, verdict, report, invited or cup
  let last = null;   // the answer just given: { question, choice, result, match }
  let note = '';     // a line under the looks, such as missing coins

  function load() {
    try {
      const saved = JSON.parse(localStorage.getItem(SAVE));
      return saved?.v === 1 ? saved : null;
    } catch { return null; }
  }
  function save() {
    if (state) try { localStorage.setItem(SAVE, JSON.stringify(state)); } catch { /* private mode: play on, unsaved */ }
  }

  const W = () => T.football;
  const rivalName = (club, rival) => W().rivals[club][rival % W().rivals[club].length];

  /* Always-visible parts */

  function drawBar() {
    const match = screen === 'verdict' ? last.match : ['choose', 'question'].includes(screen) ? state.match : screen === 'report' ? state.report : null;
    const club = screen === 'report' ? state.report.club : state.club;
    const middle = match
      ? `<div class="score"><span class="team">${crest(KITS[club])}<b>${W().clubs[club]}</b></span>
          <strong role="img" aria-label="${W().score(W().clubs[club], match.us, rivalName(club, match.rival), match.them)}">${match.us} – ${match.them}</strong>
          <span class="team away"><b>${rivalName(club, match.rival)}</b>${crest(rivalKit(club, match.rival))}</span></div>`
      : `<div class="club">${crest(KITS[club])}<h1>${W().clubs[club]}</h1><span class="coins" role="img" aria-label="${W().coins(num(state.coins))}">${icon('coin')}<b>${num(state.coins)}</b></span></div>`;
    bar.innerHTML = `${middle}<button class="square" data-fb="menu" aria-label="${T.menu}"><svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true"><path d="M3 5h14M3 10h14M3 15h14" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg></button>`;
  }

  const counter = match => {
    const n = match.asked + 1;
    return n > MATCH.questions ? W().golden : W()[screen === 'question' ? 'count' : 'moment'](n, MATCH.questions);
  };

  /* Panels */

  const starRow = (have, fresh = 0) => `<div class="stars" role="img" aria-label="${W().starsOf(have, STARS_NEEDED)}">${Array.from({ length: STARS_NEEDED }, (_, i) =>
    `<svg class="${i < have ? 'on' : ''} ${i < have && i >= have - fresh ? 'fresh' : ''}" style="animation-delay:${(i - have + fresh) * 0.18}s"><use href="#i-star"/></svg>`).join('')}</div>`;
  const cupRow = won => `<ol class="rounds">${W().rounds.map((name, i) => `<li class="${i < won ? 'done' : i === won ? 'now' : ''}">${name}</li>`).join('')}</ol>`;

  const panels = {
    club() {
      const cup = F.inCup(state), rival = F.nextRival(state);
      const goal = cup
        ? `${cupRow(state.cup.won)}${state.cup.lost ? `<p class="soft">${W().helped}</p>` : ''}${state.cups ? `<p class="soft">${W().cupsWon(state.cups)}</p>` : ''}`
        : `${starRow(state.stars)}<p class="soft">${W().starsNote(STARS_NEEDED - state.stars)}</p>`;
      return `${state.played ? '' : `<p>${W().how(seconds(state.band))}</p>`}${goal}
        <div class="next"><span class="soft">${cup ? W().rounds[state.cup.won] : W().nextMatch}</span><b>${rivalName(state.club, rival)}</b>${crest(rivalKit(state.club, rival))}</div>
        <button class="btn" data-fb="kickoff">${W().play}</button>
        <div class="row"><button class="btn quiet" data-fb="look">${W().myPlayer}</button></div>
        <p class="stakes">${W().salaryNow(num(CLUBS[state.club].salary))}</p>`;
    },

    look() {
      const options = (kind, ids) => ids.map(id => {
        const price = LOOKS[kind][id], mine = F.has(state, kind, id), look = { ...state.look, [kind]: id };
        const box = { hair: '-20 -23 40 40', boots: '-17 2 34 24', cheer: '-24 -24 48 50' }[kind];
        return `<button class="item" data-fb="wear:${kind}:${id}" aria-pressed="${state.look[kind] === id}">
          ${kind === 'cheer' ? `<b>${W().looks.cheer[id]}</b>` : `<span class="unseen">${W().looks[kind][id]} </span>${portrait(KITS[state.club], look, box)}`}
          <small class="${mine ? '' : 'price'}">${mine ? (state.look[kind] === id ? W().wearing : W().yours) : `${icon('coin')}<span aria-hidden="true">${num(price)}</span><span class="unseen">${W().coins(num(price))}</span>`}</small></button>`;
      }).join('');
      return `<h2 id="fb-title" tabindex="-1">${W().myPlayer}</h2>
        <h3>${W().skin}</h3><div class="items skins">${Array.from({ length: SKINS }, (_, i) =>
          `<button class="item" data-fb="skin:${i}" aria-pressed="${state.look.skin === i}" aria-label="${W().skinTone(i + 1)}"><i style="background:${skinColour(i)}"></i></button>`).join('')}</div>
        ${['hair', 'boots', 'cheer'].map(kind => `<h3>${W()[kind]}</h3><div class="items">${options(kind, Object.keys(LOOKS[kind]))}</div>`).join('')}
        <p class="verdict even" role="status" ${note ? '' : 'hidden'}>${note}</p>
        <p class="stakes">${W().looksNote}</p>
        <button class="btn" data-fb="club">${W().ready}</button>`;
    },

    choose() {
      const { match } = state, shot = F.isShot(state);
      return `<div class="line"><span class="soft">${counter(match)}</span></div>
        <h2 id="fb-title" tabindex="-1">${shot ? W().whereShoot : W().whoPass}</h2>
        <div class="row sides">${match.options.map(({ cat }, side) =>
          `<button class="side" data-fb="side:${side}" data-cat="${cat}"><small>${W().sides[side]}</small><span class="subject">${T.categories[cat]}</span></button>`).join('')}</div>
        <p class="stakes">${shot ? W().stakes.shot : W().stakes.pass}</p>`;
    },

    question() {
      const { match } = state, { question } = match, { theirs } = F.steps(state);
      const what = match.ball === 'them' ? 'tackle' : F.isShot(state) ? 'shot' : 'pass';
      const stakes = what === 'tackle' ? W().stakes.tackle(theirs - match.step) : W().stakes[what];
      return `<div class="line"><span class="subject" data-cat="${question.cat}">${T.categories[question.cat]} <span class="soft">${W().moves[what]}</span></span><span class="soft">${counter(match)}</span></div>
        ${clockRow()}<h2 id="fb-title">${esc(wording(question, T).q)}</h2>${answerList(question)}<p class="stakes">${stakes}</p>`;
    },

    verdict() {
      const { question, choice, result, near } = last;
      return `<div class="line"><span class="subject" data-cat="${question.cat}">${T.categories[question.cat]}</span></div>
        <p class="asked" id="fb-title">${esc(wording(question, T).q)}</p>${answerList(question, choice, result, true)}
        <p class="verdict ${result.right ? 'good' : 'bad'}" role="status">${opening(choice, result)}${result.over ? W().whistle[result.event] ?? W().whistle[result.right ? 'right' : 'wrong'] : W().verdict[result.event](near)}${plus(result)}</p>
        <button class="btn" data-fb="next">${W().next}</button>`;
    },

    report() {
      const { us, them, result, pay, stars, cup, round, club } = state.report, total = pay.salary + pay.goals + pay.win;
      const line = (name, n) => n ? `<li><span>${name}</span><span>${icon('coin')}${num(n)}</span></li>` : '';
      const after = cup ? `${cupRow(cup === 'again' ? round : round + 1)}<p>${cup === 'again' ? W().cupAgain : W().cupThrough(round + 1)}</p>`
        : `${starRow(state.stars, stars)}<p class="soft">${W().starsWon(stars)}</p>`;
      return `<h2 id="fb-title" tabindex="-1">${W().result[result](us, them, rivalName(club, state.report.rival))}</h2>${after}
        <ul class="need pay">${line(W().pay.salary, pay.salary)}${line(W().pay.goals, pay.goals)}${line(W().pay.win, pay.win)}<li class="total"><span>${W().pay.total}</span><span>${icon('coin')}${num(total)}</span></li></ul>
        <button class="btn" data-fb="done">${W().next}</button>`;
    },

    invited() {
      const next = state.club + 1, national = next === CLUBS.length - 1;
      return `<div class="line invite">${crest(KITS[next])}<h2 id="fb-title" tabindex="-1">${national ? W().calledUp : W().wanted(W().clubs[next])}</h2></div>
        ${national ? `<p>${W().calledUpNote(CUP.rounds)}</p>` : ''}
        <ul class="need"><li><span>${W().salary}</span><span>${icon('coin')}${num(CLUBS[state.club].salary)} → ${num(CLUBS[next].salary)}</span></li></ul>
        ${CLUBS[next].steps > CLUBS[state.club].steps ? `<p class="soft">${W().harder}</p>` : ''}
        <button class="btn" data-fb="sign">${national ? W().accept : W().sign}</button>`;
    },

    cup() {
      return `<h2 class="title" id="fb-title" tabindex="-1">${W().champion}</h2>
        <p>${W().championBody(state.right, state.right + state.wrong, state.goals, state.played)}</p>
        <p>${W().championNext}</p>
        <button class="btn" data-fb="done">${W().next}</button>`;
    },
  };

  /* Putting a screen up */

  function draw(focus = null) {
    clock.stop();
    drawBar();
    panel.innerHTML = `<div class="body">${panels[screen]()}</div>`;
    panel.scrollTop = 0;
    if (focus) panel.querySelector(focus)?.focus({ focusVisible: false, preventScroll: true });
    document.querySelector('meta[name="theme-color"]').content = surroundings(state.club);
  }

  // Works out where the career is and shows it.
  function go() {
    last = null;
    note = '';
    const phase = F.phase(state);
    if (phase === 'match') {
      F.prepare(state, Math.random, which());
      const { question } = state.match;
      screen = question ? 'question' : 'choose';
      if (question) begin(question, Date.now());
      save();
      draw(screen === 'question' ? '.answer' : '#fb-title');
      pitch.show(state, state.match, F.steps(state));
      if (question) clock.run(panel, question, state.band, () => answer(null));
      else pitch.offer(state.match, F.steps(state), F.isShot(state));
      return;
    }
    if (phase === 'report') {
      const { result, cup } = state.report;
      screen = cup === 'champion' ? 'cup' : 'report';
      draw('#fb-title');
      if (result === 'win') pitch.celebrate(state, state.look.cheer, cup === 'champion'); else pitch.gather(state);
      return;
    }
    screen = phase;
    draw(phase === 'club' ? '[data-fb="kickoff"]' : '#fb-title');
    pitch.gather(state);
  }

  function side(i) {
    if (screen !== 'choose') return;
    F.choose(state, i);
    save();
    go();
  }

  // choice: null when the time ran out.
  function answer(choice) {
    if (screen !== 'question') return;
    if (left(state.match.question, state.band, Date.now()) <= 0) choice = null;
    const { question } = state.match, steps = F.steps(state), before = { ball: state.match.ball, step: state.match.step }, match = state.match;
    const result = F.answer(state, choice), after = { ball: match.ball, step: match.step };
    if (state.match) F.prepare(state, Math.random, which()); // saved together, so two open windows never disagree
    save();
    if (result.right) rightAnswer();
    // One more thing worth saying: a shot comes next, or one more miss lets them score.
    const near = after.step === (result.event === 'pass' ? steps.ours : steps.theirs) - 1;
    last = { question, choice, result, near, match };
    screen = 'verdict';
    draw('[data-fb="next"]');
    pitch.play({ event: result.event, side: result.side, before, after: result.over ? null : after, steps, cheer: state.look.cheer, words: { goal: W().goalShout } });
  }

  const actions = {
    menu: () => openMenu(),
    kickoff: () => { F.kickOff(state); go(); },
    side: i => side(+i),
    next: () => go(),
    done: () => { F.closeReport(state); save(); go(); },
    sign: () => { F.sign(state); save(); go(); },
    club: () => go(),
    look: () => { screen = 'look'; note = ''; draw('#fb-title'); pitch.gather(state, 2.4); },
    skin: i => { state.look.skin = +i; changed(`[data-fb="skin:${i}"]`); },
    wear: (kind, id) => {
      const done = F.wear(state, kind, id);
      note = done ? '' : W().missing(num(LOOKS[kind][id] - state.coins));
      changed(`[data-fb="wear:${kind}:${id}"]`);
      if (done && kind === 'cheer') pitch.cheer(id);
    },
  };

  function changed(button) {
    save();
    const { scrollTop } = panel;
    draw();
    panel.scrollTop = scrollTop;
    panel.querySelector(button)?.focus({ focusVisible: false, preventScroll: !note });
    if (note) panel.querySelector('.verdict').scrollIntoView({ block: 'nearest' });
    pitch.gather(state, 2.4);
  }

  $('#football').addEventListener('click', e => {
    const button = e.target.closest('button');
    if (!button || button.disabled) return;
    if (button.dataset.choice) return answer(+button.dataset.choice);
    const [action, ...args] = (button.dataset.fb ?? '').split(':');
    actions[action]?.(...args);
  });

  return {
    key: SAVE,
    get career() { return state; },
    seen: () => state?.seen ?? [],
    clubName: () => W().clubs[state.club],

    open() {
      playing = true;
      pitch ??= new Pitch($('#fb-stage'), $('#fb-free'), side);
      go();
    },
    leave() { playing = false; clock.stop(); pitch?.stop(); },

    start(band) {
      state = F.newCareer(band);
      save();
      this.open();
      actions.look();
    },
    wipe() {
      localStorage.removeItem(SAVE);
      state = null;
    },
    // Other subjects were chosen: the two on offer may have to change.
    newSubjects() { if (playing && screen === 'choose') go(); },
    // After a change of the save in another tab.
    reload() {
      state = load();
      if (playing && state) go();
      return !!state;
    },
  };
}
