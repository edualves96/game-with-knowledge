// The screens of a trip of Postcard Trail with friends: the way, the questions and the end. Loaded when someone wants to play with friends
// (js/postcards/game.js). The rules are in together.js. The waiting room, and all that is the same in other games, is in
// js/together/table.js. Nobody has turns here: everybody travels at the same time, with the same postcards.

import { DAYS, makeQuestion, markOf, moveTo, ways as waysFrom } from './engine.js';
import { MAPS } from './facts.js';
import { createParts } from './parts.js';
import { think } from './robot.js';
import { TABLE } from './save.js';
import { DO, MOST, OPEN, RULES, at as placeOf, begin as deal, finished, follow, mapOf, ranking, to as addressOf } from './together.js';
import { Clock, begin, holdTaps, left } from '../clock.js';
import { T } from '../i18n.js';
import { rightAnswer } from '../player.js';
import { COLOURS } from '../street/art.js';
import { SILENT } from '../together/room.js';
import { createTable } from '../together/table.js';
import { $, gameBar, opening, plus, toast } from '../ui.js';

const EVERY = 8000;   // milliseconds between looks, in case someone's device cannot tell the others that something happened
const IDLE = 60_000;  // milliseconds without touching anything until you no longer count as being here
const AROUND_HOME = { eu: ['pt', 'es', 'fr', 'gb'], af: ['ma', 'dz', 'ml', 'tn'] }; // what the map shows while they wait for each other
const LETTER = '<svg viewBox="0 0 20 14" aria-hidden="true"><rect width="20" height="14" rx="2.500" fill="currentColor"/><path d="M2 2.500l8 6 8-6" fill="none" stroke="#fff" stroke-width="1.800" stroke-linecap="round" stroke-linejoin="round"/></svg>';

// solo: gives your own game, for the age range and for what you still have to learn, which nobody else is told. known: whether you know where
// a country is, from your own game. back: returns to the first screen of the game, with a reason or not.
export function createFriends({ W, atlas, solo, known, back }) {
  const F = W.friends, { names, answers, lost, ways, question: asking, postcard, lessons, views: sees } = createParts(W);
  const panel = $('#pc-panel'), bar = $('#pc-bar'), clock = new Clock(), band = () => solo().band;
  let g = null, done = 0;       // the game with all the moves so far, and how many moves that is
  let soon = null, sending = 0; // the game as it will be when your answers get to the database, and how many are on their way
  let screen = null;            // one of js/together/table.js, or choose, question, verdict, rest or end
  let last = null;              // your last answer: { question, choice, result, to, path, day }
  let room = null, me = null;   // see js/together/room.js, and your seat

  const game = () => soon ?? g, at = () => placeOf(game(), me), to = () => addressOf(game(), me), path = () => game().path[me], days = () => game().days[me];
  const map = () => mapOf(table.room?.rules) ?? 'eu'; // where the trip is, as whoever opened the room wanted
  const others = () => g.seats.filter(seat => seat !== me), here = () => !['choose', 'verdict'].includes(screen) || table.idle < IDLE;
  const named = id => known(id) || id === to() || !!room.notes.learnt?.includes(`${id}.place`);
  // Your own game as if it were here, on the same map, with what you have already got right on this trip.
  function mine() {
    const s = structuredClone(solo()), { learnt = [], asked = null } = room.notes;
    for (const key of learnt) {
      const [id, mark] = key.split('.');
      if (!s.marks[id]?.includes(mark)) (s.marks[id] ??= []).push(mark);
      delete s.again[key];
    }
    s.trip = s.report = null;
    moveTo(s, g.map);
    return { ...s, at: at(), to: to(), last: asked };
  }

  /* Panels */

  const people = () => `<ul class="owners">${[me, ...others()].map(seat => { const n = game().cards[seat]; return `<li>${table.chip(seat)}${seat === me ? F.you : table.brief(seat, g.seats)} <span class="unseen">${F.cards(n)}</span><span aria-hidden="true">${n}</span>${LETTER}${g.away.includes(seat) ? ` <span class="soft">(${F.left})</span>` : ''}</li>`; }).join('')}</ul>`;
  const travelling = () => F.rest(others().filter(seat => !finished(g, seat) && !g.away.includes(seat)).map(seat => table.name(seat)));

  const panels = {
    choose: () => `${ways({ at: at(), to: to(), options: room.notes.way.options })}${people()}`,
    question: () => asking(room.notes.ask.question, at(), to()),

    verdict() {
      const { question, choice, result } = last, { kind, of } = question;
      const said = result.delivered ? W.delivered(of) : result.right ? W.arrived(of) : W.stay(result.from);
      return `<p class="asked" id="pc-title">${W.questions[kind](of)}</p>${answers(question, result.from, choice, result)}
        <p class="verdict ${result.right ? 'good' : 'bad'}" role="status">${opening(choice, result)}${said}${plus(result)}</p>
        ${result.delivered ? postcard(of, 'h2') : ''}${people()}
        <div class="foot"><button class="btn" data-pc="next">${W.onward}</button></div>`;
    },

    rest: () => `<div role="status">${table.title(travelling())}</div><p>${F.restAbout(game().cards[me])}</p>${people()}`,

    end() {
      const list = ranking(g), best = list.filter(p => p.first), total = list.reduce((sum, p) => sum + p.cards, 0), been = new Set(Object.values(g.path).flat()).size;
      return `<h2 class="title" id="pc-title" tabindex="-1">${best.length > 1 ? F.draw : best[0].seat === me ? F.youWon : F.whoWon(table.split(best[0].seat))}</h2>
        <ol class="seats">${list.map(({ seat, cards, right }) => `<li>${table.chip(seat)}<b>${table.name(seat)}</b><span class="soft">${seat === me ? `${F.you} · ` : ''}${F.did(cards, right)}</span></li>`).join('')}</ol>
        <p>${best.length < 2 && list[0].cards === list[1].cards ? `${F.closer} ` : ''}${F.both(total, been)}</p>
        ${lessons(room.notes.missed ?? [], F.learn)}${table.foot()}`;
    },
  };

  /* What the map shows on each screen */

  const figure = seat => ({ id: seat, at: placeOf(g, seat) });
  const fellows = () => others().map(figure);
  const views = {
    waiting: () => ({ fit: AROUND_HOME[map()], others: table.room.view.seats.map(({ seat }) => ({ id: seat, at: MAPS[map()].home })) }),
    choose: () => ({ ...sees.ways({ at: at(), to: to(), options: room.notes.way.options, path: path() }, named), others: fellows() }),
    question: () => sees.question(room.notes.ask.question, at(), path()),
    verdict: () => sees.verdict(last.question, last.result, last.to, last.path),
    rest: () => ({ fit: g.seats.flatMap(seat => [placeOf(g, seat), addressOf(g, seat)]), path: path(), others: fellows(), names: names(g.seats.map(seat => placeOf(g, seat))) }),
    end() {
      const places = lost(room.notes.missed ?? []);
      return { fit: [...Object.values(g.path).flat(), ...places], here: null, others: g.seats.map(figure), routes: g.seats.map(seat => ({ path: g.path[seat], colour: COLOURS[seat] })), lit: places, names: names(places), party: ranking(g).find(p => p.seat === me).first };
    },
  };

  /* Putting a screen up */

  function drawBar() {
    const trip = ['choose', 'question', 'verdict'].includes(screen);
    bar.innerHTML = trip ? gameBar('pc', W.address(screen === 'verdict' ? last.to : to()), W.day(screen === 'verdict' ? last.day : days() + 1, DAYS))
      : gameBar('pc', T.postcards.title, screen === 'waiting' ? W.maps[map()] : screen === 'end' ? F.over : '');
  }
  function look() {
    if (views[screen]) atlas.show({ been: g ? Object.values(game().path).flat() : [], here: g ? at() : null, me, ...views[screen]() });
    else if (!g) atlas.show({ been: [], here: null, fit: AROUND_HOME[map()] });
  }
  function draw(focus = '#pc-title', inside = panels[screen]()) {
    clock.stop();
    drawBar();
    panel.innerHTML = `<div class="body">${inside}</div>`;
    panel.scrollTop = 0;
    table.warn();
    look();
    if (focus) panel.querySelector(focus)?.focus({ focusVisible: false, preventScroll: true });
  }
  // Only what the others did: the rest stays as it is, and so does the keyboard.
  function refresh() {
    const list = panel.querySelector('.owners');
    if (list) list.outerHTML = people();
    if (screen === 'choose') atlas.meet(fellows());
    if (screen !== 'rest') return;
    const line = panel.querySelector('#pc-title'), text = travelling();
    if (line.innerHTML !== text) line.innerHTML = text;
    look();
  }

  /* News from the room */

  const table = createTable({
    F, id: 'pc', root: '#postcards', game: 'postcards', rules: Object.values(RULES), places: MOST, place: TABLE, back, robot: { begin: (seats, luck, rules) => deal(seats, luck, mapOf(rules)), follow, think, band },
    on: {
      draw(what, inside, focus) { screen = what; draw(focus, inside); },
      clear() { [g, soon, sending, last] = [null, null, 0, null]; },
      deal(seats, luck) {
        ({ room, me } = table);
        [g, done, soon, sending, last, screen] = [deal(seats, luck, map()), 0, null, 0, null, null];
      },
      news(returned) {
        const news = [];
        while (done < room.moves.length) news.push(...follow(g, room.moves[done++]));
        if (!room.view.in) return;
        if ((returned || here()) && g.away.includes(me) && !g.over && !document.hidden) room.move(DO.back, { still: () => g.away.includes(me) });
        const needed = seat => !g.over && !g.away.includes(seat) && !finished(g, seat), gone = others().find(seat => needed(seat) && table.quiet(seat) > SILENT);
        table.cover(gone, g.seats.filter(seat => seat !== gone && !g.away.includes(seat)), DO.playFor + gone, () => needed(gone));
        if (screen === null) return settle();
        if (news.length) show(news);
      },
      over: () => !g || g.over,
      ended: () => screen === 'end',
      stop: () => clock.stop(),
      pace: () => ({ every: EVERY, here: here() }),
    },
  });

  function show(news) {
    if (screen === 'end') return;
    if (g.over && screen !== 'verdict' && !sending) { holdTaps(); return settle(); } // your last answer stays for as long as you want
    for (const { kind, who, place } of news) if (who !== null && who !== me && F.news[kind]) toast(F.news[kind](table.room.view.seats.find(s => s.seat === who)?.name ?? '', place));
    refresh();
  }

  // Works out where the trip is and shows it.
  function settle() {
    table.touch();
    if (g.over && !sending) return finish();
    const { sent } = room.notes;
    if (!sending && sent?.n === days()) send(sent); // the page was closed before the answer got through
    if (finished(game(), me)) { screen = 'rest'; return draw(); }
    const n = days();
    if (room.notes.ask?.n !== n) {
      if (room.notes.way?.n !== n) room.keep({ ...room.notes, ask: null, way: { n, options: waysFrom(mine(), OPEN[g.map]) } });
      screen = 'choose';
      return draw();
    }
    const { question } = room.notes.ask;
    begin(question, Date.now());
    room.keep();
    screen = 'question';
    draw('.answer');
    clock.run(panel, question, band(), () => answer(null));
  }
  function finish() {
    room.keep({ ...room.notes, ask: null, way: null, over: true });
    $('#toasts').replaceChildren();
    screen = 'end';
    draw();
    table.wants();
  }

  /* Travelling */

  // how: 'name' if it was chosen by its name, 'map' if it was pointed at on the map.
  function way(id, how) {
    if (screen !== 'choose' || !room.notes.way.options.includes(id)) return;
    room.keep({ ...room.notes, ask: { n: days(), question: makeQuestion(mine(), id, how) } });
    settle();
  }

  // Shows it at once, before the database has it. sent: { n, what }, the days already gone and the move.
  function send({ n, what }) {
    const mine = room, it = g, next = structuredClone(game()), told = follow(next, { seat: me, what }).find(e => ['go', 'card', 'stay'].includes(e.kind));
    soon = next;
    sending++;
    room.move(what, { still: () => !g.over && g.days[me] === n }).then(() => {
      if (room !== mine || g !== it || !table.on) return;
      if (--sending === 0) soon = null;
      if (g.over && screen === 'rest') settle();
    });
    return told;
  }

  // choice: null when the time ran out.
  function answer(choice) {
    if (screen !== 'question') return;
    const { ask: { n, question }, learnt = [], missed = [] } = room.notes, { kind, of } = question, from = at(), goal = to();
    if (left(question, band(), Date.now()) <= 0) choice = null;
    const right = choice === question.right, mark = markOf(kind), key = `${of}.${mark ?? kind}`, add = (list, yes) => yes && mark && !list.includes(key) ? [...list, key] : list;
    const sent = { n, what: right ? DO.arrive + OPEN[g.map].indexOf(of) : DO.stay };
    room.keep({ ...room.notes, sent, ask: null, asked: key, learnt: add(learnt, right), missed: add(missed, !right) });
    if (right) rightAnswer();
    const told = send(sent);
    last = { question, choice, result: { right, correct: question.right, from, delivered: told?.kind === 'card' ? of : null }, to: goal, path: path(), day: n + 1 };
    screen = 'verdict';
    draw('[data-pc="next"]');
  }

  const actions = {
    way: id => way(id, 'name'),
    tapped(id) {
      if (screen === 'choose') way(id, named(id) ? 'name' : 'map');
      else if (screen === 'question') answer(room.notes.ask.question.opts.indexOf(id));
    },
    next: () => settle(),
  };

  return {
    get on() { return table.on; },
    get home() { return table.home; },
    // where: the part of the world for a new room. With an invitation, the room says it.
    open: (how, where = 'eu') => table.open(how, [RULES[where], ...Object.values(RULES)]),
    pause: () => table.pause(),
    leave: () => table.leave(),
    tap(button) {
      if (button.dataset.room) return table.tap(button);
      if (button.dataset.choice) return answer(+button.dataset.choice);
      const [action, ...args] = (button.dataset.pc ?? '').split(':');
      actions[action]?.(...args);
    },
  };
}
