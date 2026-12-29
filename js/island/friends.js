// The screens of a game of Isle of Answers with friends: the lands, the questions and the end. Loaded when someone wants to play with
// friends (js/island/game.js). The rules are in together.js. The waiting room, and all that is the same in other games, is in
// js/together/table.js. Nobody has turns here, so the news of the others arrive in the middle of whatever you are doing.

import * as I from './engine.js';
import { think } from './robot.js';
import { TABLE } from './save.js';
import { pieces } from './sheet.js';
import { DO, MOST, RULES, answering, begin as deal, follow, suggest } from './together.js';
import { Clock, begin, clockRow, holdTaps, left } from '../clock.js';
import { T } from '../i18n.js';
import { exists, wording } from '../questions/index.js';
import { rightAnswer } from '../player.js';
import { SILENT } from '../together/room.js';
import { createTable } from '../together/table.js';
import { $, answerList, esc, opening, plus, toast } from '../ui.js';

const EVERY = 8000; // milliseconds between looks, in case someone's device cannot tell the others that something happened
const LONG = 6;     // more news than this is not shown one by one
const { HARBOUR } = I;
const HOUSES = '<svg viewBox="0 0 20 18" aria-hidden="true"><path d="M10 1L0 10h3v8h5v-5h4v5h5v-8h3Z" fill="currentColor"/></svg>'; // after how many each one built

// band: gives the age range, which only this device knows. ask: a question of a subject for this player.
// back: returns to the first screen of the game, with a reason or not.
export function createFriends({ W, stage, band, ask, back }) {
  const F = W.friends, { bar: heading, subject, make } = pieces(W);
  const panel = $('#is-panel'), bar = $('#is-bar'), clock = new Clock();
  let g = null, done = 0;      // the game with all the moves so far, and how many moves that is
  let room = null, me = null;  // see js/together/room.js, and your seat
  let screen = null;           // one of js/together/table.js, or land, walking, question, verdict, sending or end
  let picked = null;           // the land chosen on the map
  let going = null;            // the land you are walking to
  let last = null;             // the answer just given: { question, choice, result, got }
  let note = null;             // how the last thing you built went: { text, good }
  let sending = false, made = false;
  let onItsWay = null;           // your answer, until the database has it

  const preview = deal([0, 1], 5); // the island behind the waiting room
  const answered = () => g.right[me] + g.wrong[me];
  const count = list => Object.values(list).reduce((a, b) => a + b);

  /* Panels */

  const title = text => table.title(text);
  const total = () => `<div class="stock"><div class="meter" aria-hidden="true"><i style="width:${g.left / g.all * 100}%"></i></div><b>${F.questions(g.left)}</b></div>`;
  const people = () => `<ul class="owners">${[...g.seats].sort((a, b) => (b === me) - (a === me) || a - b).map(seat =>
    `<li>${table.chip(seat)}${seat === me ? F.you : table.brief(seat, g.seats)} <span class="unseen">${F.built(g.built[seat])}</span><span aria-hidden="true">${g.built[seat]}</span>${HOUSES}${g.away.includes(seat) ? ` <span class="soft">(${F.left})</span>` : ''}</li>`).join('')}</ul>`;
  const gives = (at, n) => at === HARBOUR ? F.gives.harbour(n) : F.gives.land(n, g.lands[at].kind);

  const panels = {
    land() {
      const at = picked, { kind, house, flag, cat } = g.lands[at], there = I.reached(g).has(at), near = I.wayTo(g, at) >= 0;
      const top = `${total()}<div class="line">${subject(cat)}<span class="soft">${W.have(I.houses(g), I.landsOf(g.island))}</span></div>${title(W.kind(kind))}
        ${note ? `<p class="verdict ${note.good ? 'good' : 'even'}" role="status">${note.text}</p>` : ''}`;
      if (!there) return `${top}<p>${near ? W.noPath : W.far}</p>${near ? make('open', W.path, g, I.PATH, !sending && I.canOpen(g, at), true) : ''}${people()}`;
      const more = [g.star === at ? W.shines : house ? F.home : ''].filter(Boolean).join(' '), can = !sending && I.canBuild(g, at);
      // The buttons stay where they are when something changes, because the others are playing too.
      return `${top}${g.left ? `<p>${gives(at, I.pay(g, at))}${more ? ` ${more}` : ''}</p><button class="btn" data-is="visit" ${sending ? 'disabled' : ''}>${W.answer}</button>` : `<p>${F.last(answering(g).map(table.name))}</p>`}
        ${I.wantsHouse(g, at) ? make('build', W.house, g, I.HOUSE, can, false) : at !== HARBOUR && !flag && g.left ? `<p class="stakes">${F.plant}</p>` : ''}${people()}`;
    },

    walking: () => `${table.aloud(W.walking, 'status')}${people()}`,
    sending: () => `${table.aloud(F.sending, 'status')}${people()}`,

    question() {
      const { question } = room.notes, { at, pay } = g.asked[me];
      return `<div class="line">${subject(question.cat)}</div>${clockRow()}<h2 id="is-title">${esc(wording(question, T).q)}</h2>${answerList(question)}<p class="stakes">${at === HARBOUR ? F.stakes.harbour(pay) : F.stakes.land(pay, g.lands[at].kind)}</p>`;
    },

    verdict() {
      const { question, choice, result, got } = last;
      return `<div class="line">${subject(question.cat)}</div><p class="asked" id="is-title">${esc(wording(question, T).q)}</p>${answerList(question, choice, result, true)}
        <p class="verdict ${result.right ? 'good' : 'bad'}" role="status">${opening(choice, result)}${result.right ? `${F.got(got.n, got.kind)}${got.planted ? ` ${W.planted}` : ''}` : ''}${plus(result)}</p>
        <button class="btn" data-is="next">${W.onward}</button>`;
    },

    end() {
      const lands = I.landsOf(g.island), right = count(g.right), missed = (room.notes.missed ?? []).filter(exists);
      return `<h2 class="title" id="is-title" tabindex="-1">${g.full ? F.full : F.ended}</h2>
        <p>${g.full ? F.fullBody(lands, g.left) : F.endedBody(I.houses(g), lands)} ${F.both(right, right + count(g.wrong))}</p>
        <ul class="seats">${[...g.seats].sort((a, b) => (b === me) - (a === me) || a - b).map(seat => `<li>${table.chip(seat)}<b>${table.name(seat)}</b><span class="soft">${seat === me ? `${F.you} · ` : ''}${F.did(g.built[seat], g.right[seat])}</span></li>`).join('')}</ul>
        ${missed.length ? `<h3>${F.learn}</h3><ul class="practise">${missed.map(q => { const { q: text, opts } = wording(q, T); return `<li><p>${esc(text)}</p><p>${esc(opts[q.right])}</p></li>`; }).join('')}</ul>` : ''}
        ${table.foot()}`;
    },
  };

  /* What the stage shows on each screen */

  const label = (i, there) => { const { kind, flag, house, cat } = g.lands[i]; return W.land(kind, T.categories[cat], { star: g.star === i, flag, house, there }); };
  const shown = () => ({ state: g, cat: i => g.lands[i].cat, me, label, places: going === null ? g.places : { ...g.places, [me]: going } });
  const views = {
    waiting: () => ({ state: preview, cat: i => preview.lands[i].cat, near: HARBOUR, me: table.me, places: Object.fromEntries(table.room.view.seats.map(s => [s.seat, HARBOUR])) }),
    land: () => ({ ...shown(), picked, taps: true, ready: g.lands.map((_, i) => i).filter(at => I.canBuild(g, at) || I.canOpen(g, at)) }),
    walking: shown,
    sending: shown,
    question: () => ({ ...shown(), near: g.asked[me].at }),
    verdict: () => ({ ...shown(), near: last.question.at }),
    end: () => ({ ...shown(), party: g.full }),
  };
  // news: what has just happened, to be seen on the island.
  function look(news = []) {
    const of = kind => news.filter(e => e.kind === kind);
    stage.show({
      ...views[screen](),
      fresh: [...of('house').map(({ at }) => ({ at, what: 'house' })), ...of('right').filter(e => e.planted).map(({ at }) => ({ at, what: 'flag' }))],
      path: of('path').map(e => e.path), got: of('right').map(({ at, n, good }) => ({ at, n, kind: good })),
    });
    for (const { who, at, from } of of('go')) if (who !== me) stage.walk(g, at, from, who);
  }

  /* Putting a screen up */

  function drawBar() {
    const open = g && screen !== 'waiting';
    bar.innerHTML = heading(open ? W.island(g.island) : T.island.title, open ? g.goods : null, screen === 'waiting' ? F.waiting : '');
  }

  function draw(focus = '#is-title', inside = panels[screen](), news = []) {
    clock.stop();
    drawBar();
    panel.innerHTML = `<div class="body">${inside}</div>`;
    panel.scrollTop = 0;
    table.warn();
    if (focus) panel.querySelector(focus)?.focus({ focusVisible: false, preventScroll: true });
    if (views[screen]) look(news); // while coming in, the island stays as it was
  }

  // The same screen, after something the others did. Whoever uses the keyboard stays where they were.
  function refresh(news) {
    drawBar();
    if (screen === 'land') {
      const focused = document.activeElement?.closest('#is-panel [data-is]')?.dataset.is, body = panel.firstElementChild, now = document.createElement('div');
      now.innerHTML = panels.land();
      const fresh = [...now.children], old = [...body.children].filter(el => !el.matches('.trouble'));
      // Only what changed, so that a button does not go away in the middle of a tap.
      fresh.forEach((el, i) => { if (!old[i]) body.append(el); else if (!old[i].isEqualNode(el)) old[i].replaceWith(el); });
      for (const el of old.slice(fresh.length)) el.remove();
      if (focused && !panel.contains(document.activeElement)) (panel.querySelector(`[data-is="${focused}"]:not(:disabled)`) ?? $('#is-title')).focus({ focusVisible: false, preventScroll: true });
    }
    look(news);
  }

  /* News from the room */

  const table = createTable({
    F, id: 'is', root: '#island', game: 'island', rules: RULES, places: MOST, place: TABLE, back, robot: { begin: deal, follow, think, band },
    on: {
      draw(name, inside, focus) { screen = name; draw(focus, inside); },
      clear() { [g, last, going, note, sending] = [null, null, null, null, false]; },
      deal(seats, luck) {
        ({ room, me } = table);
        [g, done, last, going, note, sending] = [deal(seats, luck), 0, null, null, null, false];
        screen = null;
      },
      news() {
        const news = [];
        while (done < room.moves.length) news.push(...follow(g, room.moves[done++]));
        made ||= news.some(e => (e.kind === 'house' || e.kind === 'path') && e.who === me);
        if (!room.view.in) return;
        if (g.away.includes(me) && !g.over && !document.hidden) room.move(DO.back, { still: () => g.away.includes(me) });
        const silent = g.over ? null : g.seats.find(seat => seat !== me && !g.away.includes(seat) && table.quiet(seat) > SILENT);
        table.cover(silent, g.seats.filter(seat => seat !== silent && !g.away.includes(seat)), DO.playFor + silent, () => !g.over && !g.away.includes(silent));
        if (screen === null) return settle();
        if (news.length) show(news);
      },
      over: () => !g || g.over,
      ended: () => screen === 'end',
      stop: () => clock.stop(),
      pace: () => ({ every: EVERY, here: true }), // nobody waits for anybody: whoever has the page open is here
    },
  });

  function show(news) {
    if (g.over) {
      if (screen === 'end') return;
      if (screen === 'verdict') return refresh([]); // your answer stays for as long as you want
      holdTaps(); // a tap meant for something else
      return finish(news);
    }
    // The question went back to the others, while this device was asleep.
    if (screen === 'question' && !g.asked[me]) { note = { text: F.returned }; return settle(); }
    if (news.length <= LONG) for (const { kind, who } of news) if (who !== me && F.news[kind]) toast(F.news[kind](table.name(who)));
    // What you did yourself has mostly been seen already.
    const seen = news.filter(e => e.who !== me || !['go', 'wrong', 'back'].includes(e.kind)).map(e => e.who === me && e.kind === 'right' && e.at !== HARBOUR ? { ...e, n: 0 } : e);
    if (!seen.length && screen !== 'land') return drawBar();
    refresh(news.length > LONG ? [] : seen);
  }

  // Works out where the game is and shows it.
  function settle() {
    going = last = null;
    if (g.over) return finish();
    const asked = g.asked[me], { sent } = room.notes;
    if (!asked) {
      if (sent || room.notes.question) room.keep({ ...room.notes, sent: null, question: null });
      screen = 'land';
      picked = suggest(g, me);
      return draw();
    }
    if (sent?.n === answered()) { // the page was closed before the answer got through
      screen = 'sending';
      draw();
      return send(sent.what).then(ok => { if (ok) settle(); });
    }
    let { question } = room.notes;
    if (question?.n !== answered() || question.at !== asked.at || !exists(question)) question = { ...ask(g.lands[asked.at].cat), at: asked.at, n: answered() };
    begin(question, Date.now());
    room.keep({ ...room.notes, question });
    screen = 'question';
    draw('.answer');
    clock.run(panel, question, band(), () => answer(null));
  }

  function finish(news = []) {
    going = last = null;
    $('#toasts').replaceChildren(); // the island is all there is to see now
    room.keep({ ...room.notes, question: null, over: true });
    screen = 'end';
    draw(undefined, undefined, news);
    table.wants();
  }

  /* What you do */

  // Ends when the database has it. still: whether it still makes sense, asked right before sending. False if you are no longer there.
  async function send(what, still) {
    const mine = room, it = g;
    sending = true;
    made = false;
    await room.move(what, { still });
    if (room !== mine || g !== it || !table.on) return false;
    sending = false;
    return true;
  }

  async function visit() {
    if (screen !== 'land' || sending || !g.left) return;
    const to = picked;
    note = null;
    screen = 'walking';
    draw();
    going = to;
    const [ok] = await Promise.all([send(DO.go + to, () => g.left > 0 && !g.over && !g.asked[me]), stage.walk(g, to, g.places[me], me)]);
    if (ok && screen === 'walking') settle();
  }

  // what: 'build' or 'open'. Somebody else may have been faster, because the pile is the same for all.
  async function construct(what) {
    const at = picked, can = { build: I.canBuild, open: I.canOpen }[what];
    if (screen !== 'land' || sending || !can(g, at)) return;
    const sent = send(DO[what] + at, () => !g.over && can(g, at));
    note = null;
    refresh([]);
    if (!await sent || screen !== 'land') return;
    note = made ? { text: what === 'build' ? W.built : W.opened, good: true } : { text: F.faster };
    refresh([]);
  }

  // choice: null when the time ran out.
  function answer(choice) {
    if (screen !== 'question') return;
    const { question } = room.notes, { at, pay } = g.asked[me], here = g.lands[at], missed = room.notes.missed ?? [];
    if (left(question, band(), Date.now()) <= 0) choice = null;
    const result = { right: choice === question.right, correct: question.right }, sent = { n: question.n, what: result.right ? DO.right : DO.wrong };
    last = { question, choice, result, got: { n: pay, kind: at === HARBOUR ? null : here.kind, planted: at !== HARBOUR && !here.flag } };
    room.keep({ ...room.notes, sent, question: null, missed: result.right ? missed : [...missed, question] });
    if (result.right) rightAnswer();
    screen = 'verdict';
    draw('[data-is="next"]', undefined, result.right && at !== HARBOUR ? [{ kind: 'right', at, n: pay, good: here.kind }] : []);
    onItsWay = send(sent.what);
  }

  const actions = {
    land(at) {
      if (screen !== 'land') return;
      if (picked !== +at) note = null;
      picked = +at;
      draw(null);
    },
    visit: () => visit(),
    build: () => construct('build'),
    open: () => construct('open'),
    // The answer may still be on its way.
    async next(button) {
      button.disabled = true;
      const mine = room, it = g;
      await onItsWay;
      if (room !== mine || g !== it || !table.on || screen !== 'verdict') return;
      if (answered() === last.question.n) note = { text: F.returned }; // it got there too late
      settle();
    },
  };

  return {
    get on() { return table.on; },
    get home() { return table.home; },
    open: how => table.open(how),
    pause: () => table.pause(),
    leave: () => table.leave(),
    tap(button) {
      if (button.dataset.room) return table.tap(button);
      if (button.dataset.choice) return answer(+button.dataset.choice);
      const [action, ...args] = (button.dataset.is ?? '').split(':');
      actions[action]?.(...args, button);
    },
  };
}
