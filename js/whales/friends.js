// The screens of a game of Times Table Ahoy with a friend: hiding the whales, the sums and the end. Loaded when someone wants to play with
// a friend (js/whales/game.js). The rules are in together.js. The waiting room, and all that is the same in other games, is in
// js/together/table.js. Nobody has turns here: while you look for whales in the other sea, the other looks for yours.

import { SIDE, WHALES, bubbles, count, factors, foggy, hide, open, options, sail, squares, way } from './engine.js';
import { think } from './robot.js';
import { TABLE } from './save.js';
import { DO, MOST, RULES, SUMS, begin as deal, finished, follow, hidden, ranking, ready, rival, room as fits, searched } from './together.js';
import { Clock, begin, clockRow, holdTaps, left } from '../clock.js';
import { T } from '../i18n.js';
import { rightAnswer } from '../player.js';
import { SILENT } from '../together/room.js';
import { createTable } from '../together/table.js';
import { $, gameBar, opening, plus, toast } from '../ui.js';

const EVERY = 8000;   // milliseconds between looks, in case the other device cannot tell this one that something happened
const IDLE = 60_000;  // milliseconds without touching anything until you no longer count as being here
const WHALE = '<svg viewBox="0 0 26 16" aria-hidden="true"><path d="M1 8C1 3 5 1 10 1C15 1 17 5 20 6C20 3 21 1 24 0C26 2 25 5 23 7C25 8 26 10 25 12C22 12 20 11 19 9C17 14 13 15 9 15C4 15 1 12 1 8Z" fill="currentColor"/></svg>';

// solo: gives your own game, for the age range, which only this device knows, and for the sums you still have to learn.
// back: returns to the first screen of the game, with a reason or not.
export function createFriends({ W, stage, solo, back }) {
  const F = W.friends, panel = $('#wh-panel'), bar = $('#wh-bar'), clock = new Clock(), band = () => solo().band;
  let g = null, done = 0;      // the game with all the moves so far, and how many moves that is
  let soon = null, sending = 0; // the game as it will be when your answers get to the database, and how many are on their way
  let screen = null;           // one of js/together/table.js, or hide, wait, choose, question, last, rest or end
  let whales = null, held = null, hint = null; // while hiding: where they are, the one you are moving, and what happened
  let last = null;             // your last answer
  let room = null, me = null;  // see js/together/room.js, and your seat

  const game = () => soon ?? g, looked = () => searched(game(), me), other = () => rival(g, me), name = () => table.name(other());
  const here = () => !['hide', 'choose'].includes(screen) || table.idle < IDLE; // on the other screens nobody has to touch anything
  const sea = () => ({ ...looked(), ...room.notes.numbers, ask: room.notes.ask });

  /* Panels */

  const title = text => table.title(text);
  const people = () => `<ul class="owners">${[me, other()].map(seat => { const n = count(searched(game(), seat)); return `<li>${table.chip(seat)}${seat === me ? F.you : table.brief(seat, g.seats)} <span class="unseen">${F.whales(n)}</span><span aria-hidden="true">${n}</span>${WHALE}${g.away.includes(seat) ? ` <span class="soft">(${F.left})</span>` : ''}</li>`; }).join('')}</ul>`;
  const verdict = () => {
    const { a, b, right, choice } = last, sum = `${a} × ${b} = ${a * b}`;
    return `<p class="verdict ${right ? 'good' : 'bad'}" role="status">${opening(choice, last)}${(right ? W.right(sum) : `${way(a, b) ?? sum}.`).replaceAll(' × ', '\u00a0×\u00a0')}${plus(last)}</p>`;
  };
  const seen = () => !last.right ? foggy(looked(), last.at) ? W.fog : W.again : last.whole ? `<b>${W.found(last.whale)}</b> ${W.alone}` : last.whale >= 0 ? W.part : last.bubbles ? W.bubbles : W.empty;

  const panels = {
    hide: () => `${title(F.hide)}<p>${F.hideHow}</p><p class="where-to" role="status">${hint ?? F.hideTap}</p>
      <button class="btn" data-wh="hidden">${F.hidden}</button><button class="btn quiet" data-wh="shuffle">${F.shuffle}</button>`,
    wait: () => `${table.aloud(F.waitHide(name()), 'status')}<p>${F.waitHideAbout(SUMS)}</p>`,
    choose: () => `${last ? `${verdict()}<p>${seen()}</p><p class="onward">${W.onward}</p>` : `${title(W.where)}<p>${F.search(name())} ${W.signs}</p>`}${people()}`,
    question: () => `${clockRow()}${title(W.ask(...factors(sea(), sea().ask.at)))}<div class="answers">${sea().ask.opts.map((n, i) => `<button class="answer" data-wh="say:${i}">${n}</button>`).join('')}</div><p class="soft">${W.stakes}</p>`,
    last: () => `${verdict()}<p>${last.right ? seen() : ''}</p>${title(count(looked()) === WHALES.length ? W.done : F.noMore)}<button class="btn" data-wh="next">${F.onward}</button>`,
    rest: () => `${table.aloud(F.rest(name()), 'status')}<p>${F.restAbout(name(), count(looked()), looked().asked)}</p>${people()}`,

    end() {
      const list = ranking(g), best = list.filter(p => p.first), missed = room.notes.missed ?? [], add = what => list.reduce((sum, p) => sum + p[what], 0);
      return `<h2 class="title" id="wh-title" tabindex="-1">${best.length > 1 ? F.draw : best[0].seat === me ? F.youWon : F.whoWon(table.split(best[0].seat))}</h2>
        <ol class="seats">${list.map(({ seat, whales: n, sums }) => `<li>${table.chip(seat)}<b>${table.name(seat)}</b><span class="soft">${seat === me ? `${F.you} · ` : ''}${F.did(n, sums)}</span></li>`).join('')}</ol>
        <p>${best.length < 2 && list[0].whales === list[1].whales ? `${F.fewer} ` : ''}${F.both(add('right'), add('sums'))}</p>
        ${missed.length ? `<h3>${F.practise}</h3><ul class="practise">${missed.map(([a, b]) => `<li>${way(a, b) ?? `${a} × ${b} = ${a * b}`}</li>`).join('')}</ul>` : ''}
        ${table.foot()}`;
    },
  };

  /* What the stage shows on each screen */

  const own = () => ({ own: hidden(g, me) ? g.seas[me] : { whales: room.notes.hidden ?? [], seen: [], fog: null } });
  const views = {
    waiting: () => ({ people: table.room.view.seats.map(s => s.seat) }),
    hide: () => ({ hiding: whales, held }),
    wait: own,
    rest: own,
    choose: () => ({ sea: sea(), near: last?.at ?? null }),
    question: () => ({ sea: sea(), asking: true, near: null }),
    last: () => ({ sea: sea(), near: last.at, over: true }),
    end: () => ({ sea: { ...sea(), ask: null }, over: true, reveal: true, near: null, party: ranking(g).find(p => p.seat === me).first }),
  };

  /* Putting a screen up */

  function drawBar() {
    bar.innerHTML = gameBar('wh', T.whales.title, screen === 'waiting' ? F.waiting : screen === 'end' ? F.over : ['choose', 'question', 'last', 'rest'].includes(screen) ? F.sums(SUMS - looked().asked) : '');
  }
  // focus: null for the sea.
  function draw(focus = '#wh-title', inside = panels[screen]()) {
    clock.stop();
    drawBar();
    panel.innerHTML = `<div class="body wh-${screen}">${inside}</div>`;
    panel.scrollTop = 0;
    table.warn();
    if (views[screen]) stage.show(views[screen]());
    else if (!stage.view) stage.show({});
    if (focus) panel.querySelector(focus)?.focus({ focusVisible: false, preventScroll: true });
    else if (views[screen] && screen !== 'waiting') stage.focus();
  }
  // Only what the other did: the rest stays as it is, and so does the keyboard.
  function refresh() {
    const list = panel.querySelector('.owners');
    if (list) list.outerHTML = people();
    if (screen === 'rest') stage.show(own());
  }

  /* News from the room */

  const table = createTable({
    F, id: 'wh', root: '#whales', game: 'whales', rules: RULES, places: MOST, place: TABLE, back, robot: { begin: deal, follow, think, band },
    on: {
      draw(what, inside, focus) { screen = what; draw(focus, inside); },
      clear() { [g, soon, sending, last, whales, held, hint] = [null, null, 0, null, null, null, null]; },
      deal(seats, luck) {
        ({ room, me } = table);
        [g, done, soon, sending, last, whales, held, hint] = [deal(seats, luck), 0, null, 0, null, null, null, null];
        screen = null;
      },
      news(returned) {
        const news = [];
        while (done < room.moves.length) news.push(...follow(g, room.moves[done++]));
        if (!room.view.in) return;
        if ((returned || here()) && g.away.includes(me) && !g.over && !document.hidden) room.move(DO.back, { still: () => g.away.includes(me) });
        const seat = other(), silent = !g.over && !g.away.includes(seat) && table.quiet(seat) > SILENT;
        table.cover(silent ? seat : null, [me], DO.playFor + seat, () => !g.over && !g.away.includes(seat));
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
    if (g.over && screen !== 'last' && !sending) { holdTaps(); return settle(); } // your last answer stays for as long as you want
    for (const { kind, who, whale, whole } of news) if (who === other()) {
      if (kind === 'look' && whole) toast(F.news.whole(name(), whale));
      else if (kind === 'hidden' ? screen === 'hide' : F.news[kind] && kind !== 'whole') toast(F.news[kind](name()));
    }
    if (screen === 'wait' && ready(g) || screen === 'hide' && hidden(g, me)) { holdTaps(); return settle(); }
    refresh();
  }

  // Works out where the game is and shows it.
  function settle() {
    table.touch();
    if (g.over && !sending) return finish();
    if (!hidden(g, me)) {
      if (room.notes.hidden) return void sendWhales(); // the page was closed before all of them got through
      whales ??= hide(Math.random, () => 0);
      screen = 'hide';
      return draw();
    }
    if (!room.notes.numbers) { const { rows, cols } = sail({ ...structuredClone(solo()), sea: null }); room.keep({ ...room.notes, numbers: { rows, cols } }); }
    if (!ready(g)) { screen = 'wait'; return draw(); }
    if (finished(game(), me)) { screen = 'rest'; return draw(); }
    const { ask, sent } = room.notes, { asked } = looked();
    if (!sending && sent?.n === asked) send(sent); // the page was closed before the answer got through
    if (ask?.n !== looked().asked) {
      if (ask) room.keep({ ...room.notes, ask: null });
      screen = 'choose';
      return draw(null);
    }
    begin(ask, Date.now());
    room.keep();
    screen = 'question';
    draw();
    clock.run(panel, ask, band(), () => answer(null));
  }
  function finish() {
    room.keep({ ...room.notes, ask: null, over: true });
    $('#toasts').replaceChildren();
    screen = 'end';
    draw();
    table.wants();
  }

  /* Hiding */

  const without = i => whales.filter((_, j) => j !== i);
  // Where a whale can be so that it covers a square, first as it is and then turned.
  function covering(i, at, downs) {
    const { size } = whales[i];
    for (const down of downs) for (let k = 0; k < size; k++) {
      const whale = { at: at - k * (down ? SIDE : 1), down, size };
      if (squares(whale).includes(at) && fits(without(i), whale) && (down || Math.floor(whale.at / SIDE) === Math.floor(at / SIDE))) return whale;
    }
    return null;
  }
  function put(at) {
    const here = whales.findIndex(w => squares(w).includes(at)), { size, down } = whales[held ?? 0];
    if (here >= 0 && here !== held) [held, hint] = [here, F.picked(here)];
    else if (held === null) hint = F.pickFirst;
    else {
      const to = here < 0 ? covering(held, at, [down, !down]) : size > 1 ? covering(held, whales[held].at, [!down]) : null;
      hint = to ? F.moved(held) : here >= 0 && size === 1 ? F.picked(held) : F.noRoom(held);
      if (to) whales = whales.map((w, i) => i === held ? to : w);
    }
    panel.querySelector('.where-to').textContent = hint;
    stage.show({ hiding: whales, held, near: at });
    stage.focus();
  }
  async function sendWhales() {
    const mine = room, it = g;
    screen = 'wait';
    draw('#wh-title', table.aloud(F.sending, 'status'));
    for (let i = g.seas[me].whales.length; i < WHALES.length; i++) {
      const { at, down } = room.notes.hidden[i];
      await room.move((down ? DO.down : DO.hide) + at, { still: () => !g.over && g.seas[me].whales.length === i });
      if (room !== mine || g !== it || !table.on) return;
    }
    if (screen === 'wait') settle();
  }

  /* Looking */

  // Shows it at once, before the database has it. sent: { n, what }, the number of the sum and the move.
  function send({ n, what }) {
    const mine = room, it = g, next = structuredClone(game()), [told] = follow(next, { seat: me, what, luck: 0 }).filter(e => e.kind === 'look');
    soon = next;
    sending++;
    room.move(what, { still: () => !g.over && searched(g, me).asked === n }).then(() => {
      if (room !== mine || g !== it || !table.on) return;
      if (--sending === 0) soon = null;
      if (g.over && screen === 'rest') settle();
    });
    return told;
  }

  // choice: null when the time ran out.
  function answer(choice) {
    if (screen !== 'question') return;
    const { ask, missed = [] } = room.notes, [a, b] = factors(sea(), ask.at);
    if (left(ask, band(), Date.now()) <= 0) choice = null;
    const right = ask.opts[choice] === a * b, sent = { n: ask.n, what: (right ? DO.right : DO.wrong) + ask.at };
    room.keep({ ...room.notes, sent, ask: null, missed: right || missed.some(([x, y]) => x === a && y === b) ? missed : [...missed, [a, b]] });
    if (right) rightAnswer();
    last = { ...send(sent), a, b, right, choice, at: ask.at, bubbles: right && bubbles(looked(), ask.at) };
    screen = finished(game(), me) ? 'last' : 'choose';
    draw(screen === 'last' ? '[data-wh="next"]' : null);
  }

  const actions = {
    put(at) { if (screen === 'hide') put(+at); },
    shuffle() {
      if (screen !== 'hide') return;
      [whales, held, hint] = [hide(Math.random, () => 0), null, null];
      draw('[data-wh="shuffle"]');
    },
    hidden() {
      if (screen !== 'hide') return;
      room.keep({ ...room.notes, hidden: whales });
      sendWhales();
    },
    look(at) {
      if (screen !== 'choose' || !open(looked(), +at)) return;
      last = null;
      room.keep({ ...room.notes, ask: { at: +at, opts: options(...factors(sea(), +at)), n: looked().asked } });
      settle();
    },
    say: choice => answer(+choice),
    next: () => settle(),
  };

  return {
    get on() { return table.on; },
    get home() { return table.home; },
    open: how => table.open(how),
    pause: () => table.pause(),
    leave: () => table.leave(),
    tap(button) {
      if (button.dataset.room) return table.tap(button);
      const [action, ...args] = (button.dataset.wh ?? '').split(':');
      actions[action]?.(...args);
    },
  };
}
