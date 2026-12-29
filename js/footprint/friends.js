// The screens of a game of Mystery Footprint with a friend: the clues, how you both did, who it was and the end. Loaded when someone wants
// to play with a friend (js/footprint/game.js). The rules are in together.js. The waiting room, and all that is the same in other games, is
// in js/together/table.js. You both answer at the same time, and the next clue comes when you both have.

import { paw } from './art.js';
import { STEPS, toTurn } from './engine.js';
import { think } from './robot.js';
import { TABLE } from './save.js';
import { DO, MOST, RULES, TRAILS, begin as deal, clueOf, follow, goneAt, trailOf } from './together.js';
import { Clock, begin, clockRow, holdTaps, left } from '../clock.js';
import { T } from '../i18n.js';
import { rightAnswer } from '../player.js';
import { SILENT } from '../together/room.js';
import { createTable } from '../together/table.js';
import { $, esc, gameBar, opening, plus, toast } from '../ui.js';

const EVERY = 6000;   // milliseconds between looks, in case the other device cannot tell this one that something happened
const IDLE = 60_000;  // milliseconds without touching anything until you no longer count as being here

// solo: gives your own game, only for the age range, which nobody else is told. back: returns to the first screen of the game, with a reason or not.
export function createFriends({ W, stage, solo, back }) {
  const F = W.friends, panel = $('#fp-panel'), bar = $('#fp-bar'), clock = new Clock(), band = () => solo().band;
  let g = null, done = 0;  // the game with all the moves so far, and how many moves that is
  let screen = null;       // one of js/together/table.js, or clue, verdict, reveal or end
  let chosen = [];         // the animals tapped for this clue
  let last = null;         // your last answer: { clue, tapped, right, points, at, step, gone, table, turned }
  let theirs = {};         // the answers of the other: { clue: whether it was right }
  let room = null, me = null; // see js/together/room.js, and your seat

  const other = () => g.seats.find(seat => seat !== me), name = () => table.name(other());
  const waiting = () => screen === 'verdict' && !g.over && g.clue === last.clue; // for the other to answer
  const here = () => screen === 'clue' || waiting() || table.idle < IDLE;

  /* Panels */

  const title = text => table.title(text);
  const people = () => `<ul class="owners">${[me, other()].map(seat => `<li>${table.chip(seat)}${seat === me ? F.you : table.brief(seat, g.seats)} <span class="unseen">${F.clues(g.right[seat])}</span><span aria-hidden="true">${g.right[seat]}</span>${paw}${g.away.includes(seat) ? ` <span class="soft">(${F.left})</span>` : ''}</li>`).join('')}</ul>`;
  const clueRow = (clue, tag = 'h2') => `<div class="clue"><span class="icon">${paw}</span><${tag} id="fp-title" tabindex="-1">${esc(W.hint(W.clue(clue)))}</${tag}></div>`;
  // How the other did with the same clue.
  const mate = () => waiting() ? F.thinking(name()) : !(last.clue in theirs) ? F.absent(name()) : F.mate[last.right ? 'right' : 'wrong'][theirs[last.clue] ? 'right' : 'wrong'](name());
  const stakes = () => F.stakes[Math.min(2, trailOf(g).missed)];

  const panels = {
    clue() {
      const n = toTurn(trailOf(g)).length;
      return `${clockRow()}${clueRow(clueOf(trailOf(g)))}<p>${W.turn(n)}</p>
        <button class="btn" data-fp="turn" disabled>${W.chosen(0, n)}</button>
        <p class="soft">${stakes()}</p><p class="soft mate" role="status">${g.answers[other()] === null ? '' : F.answered(name())}</p><span class="unseen" role="status"></span>`;
    },

    verdict() {
      const { right, gone, tapped, table: cards, turned } = last, rest = cards.length - turned.length - gone.length;
      return `${clueRow(g.trails[last.at].clues[last.step], 'p')}<p class="verdict ${right ? 'good' : 'bad'}" role="status">${opening(tapped, last)}${right ? W.right(rest) : W.gone(gone)}${plus(last)}</p>
        <p class="mate" role="status">${mate()}</p>${onward()}${people()}`;
    },

    reveal() {
      const at = g.caught.length - 1, { animal } = g.trails[at], caught = g.caught[at];
      return `<h2 class="title" id="fp-title" tabindex="-1">${caught ? W.found(animal) : W.ran(animal)}</h2>
        <p>${W.fact(animal)}</p><p class="soft">${F.so(g.caught.filter(Boolean).length, g.caught.length)}</p>
        <button class="btn" data-fp="next">${at === TRAILS - 1 ? F.end : F.following}</button>`;
    },

    end() {
      const n = g.caught.filter(Boolean).length, missed = room.notes.missed ?? [];
      return `<h2 class="title" id="fp-title" tabindex="-1">${F.result(n, TRAILS)}</h2>
        <ol class="seats">${g.seats.map(seat => `<li>${table.chip(seat)}<b>${table.name(seat)}</b><span class="soft">${seat === me ? `${F.you} · ` : ''}${F.clues(g.right[seat])}</span></li>`).join('')}</ol>
        <p>${F.close[n === TRAILS ? 'all' : 'some']}</p>
        ${missed.length ? `<h3>${F.learn}</h3><ul class="practise">${missed.map(clue => { const trail = g.trails[Math.floor(clue / STEPS)], step = clue % STEPS; return `<li><b>${esc(W.hint(W.clue(trail.clues[step])))}.</b> ${W.gone(goneAt(trail, step))}</li>`; }).join('')}</ul>` : ''}
        ${table.foot()}`;
    },
  };
  const onward = () => waiting() ? `<button class="btn" data-fp="next" disabled>${F.wait}</button>` : `<button class="btn" data-fp="next">${last.step === STEPS - 1 ? W.reveal : W.onward}</button>`;

  /* What the stage shows on each screen */

  const views = {
    waiting: () => ({ people: table.room.view.seats.map(s => s.seat) }),
    clue() {
      const trail = trailOf(g);
      return { cards: trail.table, turned: trail.turned, chosen, picks: true, label: W.hint(W.clue(clueOf(trail))) };
    },
    verdict() {
      const { gone, tapped, table: cards, turned } = last;
      return { cards, turned, gone, kept: (tapped ?? []).filter(id => !gone.includes(id)), missed: gone.filter(id => !tapped?.includes(id)) };
    },
    reveal: () => ({ alone: g.trails[g.caught.length - 1].animal, ran: !g.caught.at(-1) }),
    end: () => ({ met: g.trails.map(({ animal }, i) => ({ animal, caught: g.caught[i] })), party: g.caught.every(Boolean) }),
  };

  /* Putting a screen up */

  function drawBar() {
    const at = screen === 'clue' ? g.clue : screen === 'verdict' ? last.clue : null;
    bar.innerHTML = gameBar('fp', T.footprint.title, screen === 'waiting' ? F.waiting : screen === 'end' ? F.over : at !== null ? F.step(Math.floor(at / STEPS) + 1, at % STEPS + 1) : screen === 'reveal' ? F.trail(g.caught.length, TRAILS) : '');
  }
  function draw(focus = '#fp-title', inside = panels[screen]()) {
    clock.stop();
    drawBar();
    panel.innerHTML = `<div class="body">${inside}</div>`;
    panel.scrollTop = 0;
    table.warn();
    if (views[screen]) stage.show(views[screen]());
    else if (!stage.view) stage.show({ alone: null });
    $('#footprint').querySelector(focus)?.focus({ focusVisible: false, preventScroll: true });
  }

  /* News from the room */

  const table = createTable({
    F, id: 'fp', root: '#footprint', game: 'footprint', rules: RULES, places: MOST, place: TABLE, back, robot: { begin: deal, follow, think, band },
    on: {
      draw(what, inside, focus) { screen = what; draw(focus, inside); },
      clear() { [g, last, theirs] = [null, null, {}]; },
      deal(seats, luck) {
        ({ room, me } = table);
        [g, done, last, theirs, screen] = [deal(seats, luck), 0, null, {}, null];
      },
      news(returned) {
        const news = [];
        while (done < room.moves.length) news.push(...follow(g, room.moves[done++]));
        for (const { kind, who, clue, right } of news) if (kind === 'answer' && who === other()) theirs[clue] = right;
        if (!room.view.in) return;
        if ((returned || here()) && g.away.includes(me) && !g.over && !document.hidden) room.move(DO.back, { still: () => g.away.includes(me) });
        const seat = other(), needed = () => !g.over && !g.away.includes(seat) && g.answers[seat] === null;
        table.cover(needed() && table.quiet(seat) > SILENT ? seat : null, [me], DO.playFor + seat, needed);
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
    for (const { kind, who } of news) if (who === other() && !g.over) (kind === 'away' || kind === 'back') && toast(F.news[kind](name()));
    if (screen === 'clue') {
      if (last?.asked !== g.clue) { holdTaps(); return settle(); } // the other went on, because you were not there
      panel.querySelector('.mate').textContent = g.answers[other()] === null ? '' : F.answered(name());
    } else if (screen === 'verdict') {
      const line = panel.querySelector('.mate'), text = mate(), button = panel.querySelector('[data-fp="next"]'), here = document.activeElement?.id === 'fp-title';
      if (line.textContent !== text) line.textContent = text;
      if (button.disabled && !waiting()) {
        button.outerHTML = onward();
        if (here) panel.querySelector('[data-fp="next"]').focus({ focusVisible: false, preventScroll: true });
      }
      panel.querySelector('.owners').outerHTML = people();
    }
  }

  // Works out where the game is and shows it.
  function settle() {
    table.touch();
    const { sent, shown = 0 } = room.notes;
    if (!g.over && sent?.clue === g.clue) { // you have already answered: the page was closed meanwhile, or the answer did not get through
      if (g.answers[me] === null) send(sent);
      return judge(sent);
    }
    if (g.caught.length > shown) { screen = 'reveal'; return draw(); }
    if (g.over) return finish();
    if (room.notes.ask?.clue !== g.clue) room.keep({ ...room.notes, ask: { clue: g.clue } });
    const { ask } = room.notes;
    begin(ask, Date.now());
    room.keep();
    chosen = [];
    last = { asked: g.clue };
    screen = 'clue';
    draw('button.beast');
    clock.run(panel, ask, band(), () => answer(null));
  }
  function finish() {
    room.keep({ ...room.notes, ask: null, over: true });
    $('#toasts').replaceChildren();
    screen = 'end';
    draw();
    table.wants();
  }

  /* Answering */

  const send = ({ clue, right }) => room.move((right ? DO.right : DO.wrong) + clue, { still: () => !g.over && g.clue === clue && g.answers[me] === null });

  function judge({ clue, tapped, right }, points = null) {
    const at = Math.floor(clue / STEPS), step = clue % STEPS, trail = g.trails[at], gone = goneAt(trail, step);
    last = { ...points, clue, tapped, right, at, step, gone, table: trail.table, turned: Array.from({ length: step }, (_, i) => goneAt(trail, i)).flat() };
    screen = 'verdict';
    draw(waiting() ? '#fp-title' : '[data-fp="next"]');
  }

  // tapped: null when the time ran out.
  function answer(tapped) {
    if (screen !== 'clue') return;
    const { ask, missed = [] } = room.notes, clue = ask.clue, gone = toTurn(trailOf(g));
    if (left(ask, band(), Date.now()) <= 0) tapped = null;
    const right = !!tapped && tapped.length === gone.length && gone.every(id => tapped.includes(id)), sent = { clue, tapped, right };
    room.keep({ ...room.notes, sent, ask: null, missed: right ? missed : [...missed, clue] });
    if (right) rightAnswer();
    send(sent);
    judge(sent);
  }

  const actions = {
    pick(id) {
      if (screen !== 'clue') return;
      const n = toTurn(trailOf(g)).length;
      chosen = chosen.includes(id) ? chosen.filter(x => x !== id) : [...chosen, id].slice(-n); // one too many takes the place of the first
      stage.choose(chosen);
      const button = panel.querySelector('[data-fp="turn"]'), ready = chosen.length === n;
      button.disabled = !ready;
      button.textContent = ready ? W.button(n) : W.chosen(chosen.length, n);
      panel.querySelector('.unseen[role]').textContent = W.chosen(chosen.length, n);
    },
    turn: () => answer(chosen),
    next() {
      if (screen === 'reveal') room.keep({ ...room.notes, shown: g.caught.length });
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
      const [action, ...args] = (button.dataset.fp ?? '').split(':');
      actions[action]?.(...args);
    },
  };
}
