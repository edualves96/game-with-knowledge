// The screens of a game of History Express with friends: the turns, the guesses and the end. Loaded when someone wants to play with friends
// (js/express/game.js). The rules are in together.js. The waiting room, and all that is the same in other games, is in js/together/table.js.

import { picture } from './art.js';
import { choose, rightPlace } from './engine.js';
import { think } from './robot.js';
import { TABLE } from './save.js';
import { CALLS, DO, EACH, GUESSED, MOST, PLACED, RULES, TRAINS, begin as deal, follow, mayGuess, playing, ranking, trainOf } from './together.js';
import { Clock, begin, clockRow, left } from '../clock.js';
import { T } from '../i18n.js';
import { rightAnswer } from '../player.js';
import { SILENT } from '../together/room.js';
import { createTable } from '../together/table.js';
import { $, esc, gameBar, opening, plus } from '../ui.js';

const IDLE = 60_000;       // milliseconds without touching anything in your turn until the game may play for you
const READ = 4200;         // to read how it went for someone else
const DEPART = 3300;       // for the train to leave (css/express.css)
const LONG = 5;            // more news than this is not shown one by one
const OTHERS_TURN = 6000;  // milliseconds between looks, in case someone's device cannot tell the others that something happened
const TICKET = '<svg viewBox="0 0 22 16" aria-hidden="true"><path d="M2 1H20V5.500a2.500 2.500 0 0 0 0 5V15H2V10.500a2.500 2.500 0 0 0 0 -5Z" fill="currentColor"/><path d="M14 3.500V12.500" stroke="#fff" stroke-width="1.600" stroke-dasharray="2 1.700"/></svg>';
const wait = ms => new Promise(done => setTimeout(done, ms));

// solo: gives your own game, for the age range, which only this device knows, and for the events you do not have yet.
// back: returns to the first screen of the game, with a reason or not.
export function createFriends({ W, stage, solo, back }) {
  const F = W.friends, panel = $('#ex-panel'), bar = $('#ex-bar'), clock = new Clock(), band = () => solo().band;
  let g = null, done = 0;      // the game with all the moves so far, and how many moves that is
  let now = null, news = [];   // the game as it is on the screen, and what is still to be shown
  let screen = null;           // one of js/together/table.js, or ready, question, verdict, sending, away, watch, guess, told, leaving or end
  let chosen = null;           // the place tapped, in your turn
  let last = null;             // your answer: { id, place, to, right, wagons }
  let told = null;             // how it went for someone else: { event, guess: where you would have put it, or nothing }
  let sending = false, busy = false;
  let room = null, me = null;  // see js/together/room.js, and your seat

  /* Panels */

  const title = text => table.title(text), name = seat => table.name(seat);
  const people = () => `<ul class="owners">${[...now.order].sort((a, b) => (b === me) - (a === me) || a - b).map(seat =>
    `<li>${table.chip(seat)}${seat === me ? F.you : table.brief(seat, now.order)} <span class="unseen">${F.tickets(now.tickets[seat])}</span><span aria-hidden="true">${now.tickets[seat]}</span>${TICKET}${now.away.includes(seat) ? ` <span class="soft">(${F.left})</span>` : ''}</li>`).join('')}</ul>`;
  const event = (id, heading) => `<div class="arriving"><span class="icon">${picture(id)}</span>${heading}</div>`;
  const small = id => `<div class="arriving again"><span class="icon">${picture(id)}</span><p><b>${esc(W.name(id))}</b></p></div>`;
  const placeName = place => W.place(now.wagons[place - 1], now.wagons[place]);

  const panels = {
    ready: () => `${title(F.yours)}<p>${F.callAbout(PLACED)}</p>${people()}<button class="btn" data-ex="call">${F.call}</button>`,
    sending: () => `${table.aloud(F.sending, 'status')}${people()}`,

    question: () => `${clockRow()}${event(now.next, title(esc(W.ask(now.next))))}
      <p class="where" role="status">${W.hint}</p><button class="btn" data-ex="put" disabled>${W.waiting}</button>`,

    verdict() {
      const { id, place, to, right, wagons } = last;
      return `${small(id)}<p class="verdict ${right ? 'good' : 'bad'}" role="status">${opening(place, last)}${esc(right ? W.right(id) : W.wrong(id, wagons[to - 1], wagons[to + 1]))}${right ? ` ${F.won(PLACED)}` : ''}${plus(last)}</p>
        <p>${esc(W.fact(id))}</p><button class="btn" data-ex="next">${W.onward}</button>`;
    },

    watch() {
      const who = playing(now);
      return `${table.aloud(F.turn(name(who)), 'status')}<p>${now.away.includes(who) ? F.gone(name(who)) : F.calling}</p>${people()}`;
    },

    guess: () => `${clockRow()}${event(now.next, title(esc(W.ask(now.next))))}<p class="where" role="status"></p>
      <p class="soft">${F.guessAbout(name(playing(now)), GUESSED)}</p>${people()}`,

    told() {
      const { event: { who, id, to, right, how }, guess } = told, mine = guess === to;
      return `${small(id)}<div class="telling" role="status">${title(how === 'auto' ? F.auto : right ? F.placed(name(who)) : F.missed(name(who)))}<p>${W.when(id)}</p>
        ${guess === null ? '' : `<p class="verdict ${mine ? 'good' : 'even'}">${mine ? `${F.guessed(GUESSED)}${plus({ right: true })}` : F.notGuessed}</p>`}</div>${people()}`;
    },

    leaving: () => `${table.aloud(W.left, 'status')}${now.over ? '' : `<p>${F.another}</p>`}${people()}`,
    away: () => `${title(F.away)}<p>${F.awayAbout}</p>${people()}<button class="btn" data-ex="return">${F.comeBack}</button>`,

    end() {
      const list = ranking(now), best = list.filter(p => p.first), missed = room.notes.missed ?? [], right = list.reduce((sum, p) => sum + p.right, 0);
      return `<h2 class="title" id="ex-title" tabindex="-1">${best.length > 1 ? F.draw : best[0].seat === me ? F.youWon : F.whoWon(table.split(best[0].seat))}</h2>
        <ol class="seats">${list.map(({ seat, tickets }) => `<li>${table.chip(seat)}<b>${name(seat)}</b><span class="soft">${seat === me ? `${F.you} · ` : ''}${F.tickets(tickets)}</span></li>`).join('')}</ol>
        <p>${F.both(right, TRAINS * EACH)}</p>
        ${missed.length ? `<h3>${F.learn}</h3><ul class="practise">${missed.map(id => `<li>${esc(W.name(id))}: <b>${W.date(id)}</b></li>`).join('')}</ul>` : ''}
        ${table.foot()}`;
    },
  };

  /* What the stage shows on each screen */

  const train = (more = {}) => ({ wagons: now.wagons, by: now.by, whole: true, ...more });
  const views = {
    waiting: () => ({ people: table.room.view.seats.map(s => s.seat) }),
    question: () => train({ next: now.next, places: true, label: W.ask(now.next) }),
    guess: () => train({ next: now.next, places: true, label: W.ask(now.next) }),
    verdict: () => train({ wagons: last.wagons, by: last.right ? { ...now.by, [last.id]: me } : now.by, fresh: last.id, good: last.right, chosen: wrongPlace(last.place, last.to) }),
    told: () => train({ fresh: told.event.id, good: told.event.right, chosen: wrongPlace(told.guess, told.event.to) }),
    leaving: () => train({ leaving: true }),
    end: () => train({ party: true }),
  };
  // Where a wrong place is, now that the wagon is on the train.
  const wrongPlace = (place, to) => place === null || place === to ? null : place < to ? place : place + 1;

  /* Putting a screen up */

  function drawBar() {
    bar.innerHTML = gameBar('ex', T.express.title, screen === 'waiting' ? F.waiting : !g ? '' : screen === 'end' ? F.over : F.train(trainOf(now), TRAINS));
  }
  function draw(focus = '#ex-title', inside = panels[screen]()) {
    clock.stop();
    drawBar();
    panel.innerHTML = `<div class="body">${inside}</div>`;
    panel.scrollTop = 0;
    table.warn();
    if (views[screen] || g) stage.show((views[screen] ?? train)()); // while coming in, it stays as it was
    else if (!stage.view) stage.show({});
    if (focus) $('#express').querySelector(focus)?.focus({ focusVisible: false, preventScroll: true });
  }
  function show(what, focus) {
    if (screen === what) return refresh();
    table.touch();
    screen = what;
    draw(focus);
  }
  // Only the tickets, and who is there: the rest stays as it is, and so does the keyboard.
  function refresh() {
    const list = panel.querySelector('.owners');
    if (list) list.outerHTML = people();
  }

  /* News from the room */

  // How often to look for news, and whether anybody is here in their turn.
  function pace() {
    if (playing(g) === me) return { every: 15_000, here: screen === 'question' || table.idle < IDLE };
    const quiet = Math.min(table.quiet(playing(g)), SILENT + 1);
    return { every: quiet > SILENT ? OTHERS_TURN : Math.min(OTHERS_TURN, (SILENT + 1 - quiet) * 1000), here: true };
  }

  const table = createTable({
    F, id: 'ex', root: '#express', game: 'express', rules: RULES, places: MOST, place: TABLE, back, robot: { begin: deal, follow, think: (game, seat, notes) => think(game, seat, notes, solo()), band },
    on: {
      draw(what, inside, focus) { screen = what; draw(focus, inside); },
      clear() {
        [g, now, news, last, told] = [null, null, [], null, null];
        sending = busy = false;
      },
      deal(seats, luck, late) {
        ({ room, me } = table);
        g = deal(seats, luck);
        [now, news, done, last, told, sending, busy] = [structuredClone(g), [], 0, null, null, false, false];
        catchUp(late);
        if (late) { now = structuredClone(g); news = []; } // back after a while: straight to how it is now
        screen = null;
      },
      news(returned) {
        catchUp();
        if (!room.view.in) return;
        if (returned && g.away.includes(me) && !g.over) room.move(DO.back);
        // Plays for whoever is not there in their turn.
        const turn = playing(g), at = g.turn;
        table.cover(turn === me || g.away.includes(me) ? null : turn, g.order.filter(s => s !== turn && !g.away.includes(s)), DO.playFor + turn, () => g.turn === at);
        run();
      },
      over: () => !g || g.over,
      ended: () => screen === 'end',
      stop: () => clock.stop(),
      reading: () => screen === 'verdict' || busy,
      pace,
    },
  });
  // late: these are old news.
  function catchUp(late = false) {
    while (done < room.moves.length) for (const event of follow(g, room.moves[done++])) {
      news.push(event);
      const { guess } = room.notes;
      if (late || event.kind !== 'done' || event.who === me || guess?.turn !== event.about) continue;
      event.guess = guess.place;
      if (guess.place !== event.to) continue;
      rightAnswer();
      room.move(DO.guess + event.about % 2, { quietly: !g.over, still: () => mayGuess(g, me, event.about) });
    }
  }

  /* Showing what happened, one thing after the other */

  // Your own answer stays on the screen for as long as you want to look at it.
  const held = () => !table.on || !g || screen === 'verdict' || (screen === 'away' && !g.over) || (screen === 'question' && !news.some(e => e.how === 'auto' && e.who === me));

  async function run() {
    if (busy || held()) return;
    busy = true;
    const mine = room, it = g;
    try {
      while (news.length && table.on && room === mine && g === it && !held()) {
        if (news.length > LONG) { now = news.shift().game; continue; }
        await tell(news.shift());
      }
    } finally { if (room === mine && g === it) busy = false; }
    if (table.on && room === mine && g === it && !held()) settle();
  }

  async function tell(event) {
    const { kind, who, how, guess = null } = event;
    now = event.game;
    if (kind === 'left') {
      show('leaving');
      return wait(DEPART);
    }
    if (kind !== 'done' || (who === me && how !== 'auto')) return refresh(); // you have already seen it
    told = { event, guess };
    screen = 'told';
    draw();
    await wait(READ);
  }

  // What to do now that there is nothing more to show.
  function settle() {
    now = structuredClone(g);
    const turn = playing(g), { question, sent } = room.notes;
    if (g.over) {
      if (screen === 'end') return refreshEnd();
      room.keep({ ...room.notes, question: null, guess: null, over: true });
      screen = 'end';
      draw();
      table.wants();
      return;
    }
    if (sending) return show('sending');
    if (g.away.includes(me)) return show('away');
    if (turn !== me) return g.next ? guessing() : show('watch');
    if (!g.next) return show('ready', '[data-ex="call"]');
    if (sent?.turn === g.turn) { // the page was closed before the answer got through
      send(sent.what);
      return show('sending');
    }
    const mine = question?.turn === g.turn ? question : { turn: g.turn };
    begin(mine, Date.now());
    room.keep({ ...room.notes, question: mine });
    chosen = null;
    table.touch();
    screen = 'question';
    draw('button.gap');
    clock.run(panel, mine, band(), () => answer(null));
  }
  // Somebody guessed the last wagon of all right.
  function refreshEnd() {
    const list = panel.querySelector('.seats'), fresh = document.createElement('div');
    fresh.innerHTML = panels.end();
    if (list && !list.isEqualNode(fresh.querySelector('.seats'))) { list.replaceWith(fresh.querySelector('.seats')); $('#ex-title').textContent = fresh.querySelector('.title').textContent; }
  }

  /* While someone else is playing */

  function guessing() {
    if (screen === 'guess' && room.notes.guess?.turn === g.turn) return refresh();
    const mine = room.notes.guess?.turn === g.turn ? room.notes.guess : { turn: g.turn, place: null };
    begin(mine, Date.now());
    room.keep({ ...room.notes, guess: mine });
    screen = 'guess';
    draw(null);
    $('#ex-title').focus({ focusVisible: false, preventScroll: true });
    if (mine.place !== null) stage.choose(mine.place);
    say(false);
    if (left(mine, band(), Date.now()) <= 0) return lock();
    clock.run(panel, mine, band(), lock);
  }
  // The time for guessing is over, but the other may have more.
  function lock() {
    if (screen !== 'guess') return;
    clock.stop();
    stage.lock();
    say(true);
  }
  function say(late) {
    const { place } = room.notes.guess;
    panel.querySelector('.where').textContent = place === null ? late ? F.noGuess : F.guessHint : F.yourGuess(placeName(place));
  }

  /* What you do */

  // Until the database has the move, nothing else can be done with it.
  async function send(what) {
    const mine = room, at = g.turn, next = g.next, it = g;
    sending = true;
    await room.move(what, { still: () => playing(g) === me && g.turn === at && g.next === next });
    if (room !== mine || g !== it) return;
    sending = false;
    run();
  }

  // place: null when the time ran out.
  function answer(place) {
    if (screen !== 'question') return;
    if (left(room.notes.question, band(), Date.now()) <= 0) place = null;
    const id = now.next, to = rightPlace(now), right = place === to, wagons = now.wagons.toSpliced(to, 0, id), sent = { turn: g.turn, what: right ? DO.right : DO.wrong };
    last = { id, place, to, right, wagons };
    room.keep({ ...room.notes, sent, question: null, missed: right ? room.notes.missed : [...room.notes.missed ?? [], id] });
    if (right) rightAnswer();
    screen = 'verdict';
    draw('[data-ex="next"]');
    send(sent.what);
  }

  const actions = {
    call() {
      if (screen !== 'ready' || playing(g) !== me || g.next || sending) return;
      const id = choose(solo(), g.wagons, Math.random, g.used);
      screen = 'sending';
      draw();
      send(DO.call + CALLS.indexOf(id));
    },
    pick(at) {
      const place = +at;
      if (screen === 'guess') {
        room.keep({ ...room.notes, guess: { ...room.notes.guess, place } });
        stage.choose(place);
        return say(false);
      }
      if (screen !== 'question') return;
      chosen = place;
      stage.choose(place);
      const button = panel.querySelector('[data-ex="put"]');
      panel.querySelector('.where').textContent = `${placeName(place)}.`;
      button.disabled = false;
      button.textContent = W.button;
    },
    put: () => answer(chosen),
    next() { screen = null; run(); },
    return() { screen = null; now = structuredClone(g); news = []; table.touch(); room.move(DO.back); },
  };

  return {
    get on() { return table.on; },
    get home() { return table.home; },
    open: how => table.open(how),
    pause: () => table.pause(),
    leave: () => table.leave(),
    tap(button) {
      if (button.dataset.room) return table.tap(button);
      const [action, ...args] = (button.dataset.ex ?? '').split(':');
      actions[action]?.(...args);
    },
  };
}
