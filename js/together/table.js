// What is the same in every game played with friends: coming in, the invitation, the waiting room, playing for whoever is not there,
// playing again and leaving. The rules and the other screens are in the folder of each game (js/street/friends.js, js/island/friends.js),
// and the talking between devices in room.js.

import { HomeRoom, SURE } from './home.js';
import { Room, SILENT } from './room.js';
import { gather as dress, myLook } from '../figure.js';
import { T } from '../i18n.js';
import { COLOURS } from '../street/art.js';
import { signal } from '../signal.js';
import { $, esc, lookButton } from '../ui.js';

const WAITED = 600_000;            // a waiting room left open for this long looks less often
const ROOM = 5000;                 // milliseconds between looks there, in case someone's device cannot tell the others that they came
const CLOTHES = 700;               // after the last change of clothes, before the others are told
const TAKE = 1200, OTHERS = 2500;  // before playing for someone who left, and how long the next player waits in case the first one does not
const site = new URL('../../', import.meta.url);

// F: the words of the game (js/together/words, and its own "how" and "needed"). id: the start of its ids, such as "st".
// game, rules, places, place: see room.js. back: returns to the first screen of the game, with a reason or not.
// on: what the game does:
//   draw(screen, inside, focus)  puts up a screen of this file: coming, code, failed or waiting
//   deal(seats, luck, late)      begins a new game. late: some of it was already played
//   news(returned)               something happened. returned: this player has just come back
//   clear()                      there is no game any more
//   ended()                      whether the end of the game is on the screen
//   over()                       whether the game has ended, or there is none
//   pace()                       see room.js
//   stop()                       this player is going away
//   reading()                    with a robot: whether it should wait for this player to look at something
// robot: for the games that can also be played with one: { begin, follow, think, band }. See home.js.
export function createTable({ F, id, root, game, rules, places, place, back, on, robot }) {
  const panel = $(`#${id}-panel`);
  let active = false, room = null, screen = null; // screen: one of this file, or nothing while the game is on
  let names = {}, me = null, luck = null;
  let seated = [], host = null, returned = false, trouble = false, touched = 0, retry = null;
  let mirror = 0;
  const look = game === 'football' ? () => null : myLook; // there each one has a hero of their own
  let minder = 0, minding = null; // about to play for someone: when, and the move

  /* Who is who */

  const chip = seat => `<i style="--who:${COLOURS[seat]}" aria-hidden="true"></i>`;
  // On one line there is only room for a word: Penguin for SpeedyPenguin, but not if someone else is a Penguin too.
  function brief(seat, seats) {
    const word = full => (full.match(/\p{Lu}[^\p{Lu}]*/gu) ?? [full]).at(T.code === 'pt' ? 0 : -1), mine = word(names[seat] ?? '');
    return esc(seats.some(other => other !== seat && word(names[other] ?? '') === mine) ? names[seat] : mine);
  }

  /* Screens */

  const title = text => `<h2 id="${id}-title" tabindex="-1">${text}</h2>`;
  const aloud = (text, role) => `<div role="${role}">${title(text)}</div>`;
  const number = () => String(room.code).replace(/(...)(...)/, '$1 $2');

  const panels = {
    coming: () => aloud(F.coming, 'status'),

    code: problem => `<form class="body-form">${title(F.enter)}<p id="${id}-digits">${F.digits}</p>
      <input class="code digits" id="${id}-code" inputmode="numeric" autocomplete="off" maxlength="9" aria-labelledby="${id}-title" aria-describedby="${id}-digits">
      ${problem ? `<p class="heed" role="alert">${F.problems[problem]}</p>` : ''}
      <button class="btn">${F.go}</button><button type="button" class="btn quiet" data-room="back">${F.back}</button></form>`,

    failed: problem => `${aloud(F.problems[problem], 'alert')}<button class="btn" data-room="retry">${F.again}</button><button class="btn quiet" data-room="back">${F.back}</button>`,

    waiting() {
      const { seats, seat: mine, first } = room.view, free = places - seats.length;
      return `${title(F.invite(free))}
        ${free ? `<div class="joining"><p class="number"><span class="unseen">${F.code}: </span>${number()}</p><button class="btn quiet" data-room="send">${F.send}</button></div>` : ''}
        <ul class="seats">${Array.from({ length: places }, (_, i) => {
    const there = seats.find(s => s.seat === i);
    return there ? `<li>${chip(i)}<b>${esc(there.name)}</b><span class="soft">${i === mine ? F.you : F.in}</span></li>` : `<li class="empty"><i aria-hidden="true"></i><span>${F.free}</span></li>`;
  }).join('')}</ul><p class="unseen" role="status"></p>
        ${game === 'football' ? '' : lookButton()}
        <p class="soft small">${F.how} ${F.safe}</p>
        ${seats.length < 2 ? `<p>${F.needed}</p>` : mine === first ? '' : `<p>${F.host(esc(names[first]))}</p>`}
        <div class="foot two">${seats.length > 1 && mine === first ? `<button class="btn" data-room="start">${F.start(seats.length)}</button>` : ''}<button class="btn quiet" data-room="leave">${F.leave}</button></div>`;
    },
  };
  function put(name, focus = `#${id}-title`, problem) {
    screen = name;
    on.draw(name, panels[name](problem), focus);
    warn();
  }
  // No connection: said once at the top of the panel, until it is back. Asked for by the game too, after it draws a screen.
  function warn() {
    const there = panel.querySelector('.trouble');
    if (trouble && !there) panel.firstElementChild?.insertAdjacentHTML('afterbegin', `<p class="heed trouble" role="status">${F.trouble}</p>`);
    if (!trouble) there?.remove();
  }

  /* Coming in */

  async function enter(ask, onProblem) {
    put('coming');
    const attempt = room, problem = await ask();
    if (!active || attempt !== room) return;
    if (problem) onProblem(problem);
  }
  const typing = problem => put('code', `#${id}-code`, problem);
  function failed(again) {
    retry = again;
    put('failed', undefined, 'offline');
  }
  function sit(use = rules, home = false) {
    room?.end();
    clearTimeout(minder);
    [luck, names, seated, trouble, minding] = [null, {}, [], false, null];
    on.clear();
    const all = { game, rules: use, places, place, pace, look, on: { news: heard, gone, reading: () => !!on.reading?.(), trouble: yes => { if (trouble !== yes) { trouble = yes; warn(); } } } };
    room = home ? new HomeRoom({ ...all, names: F.robots, mind: { ...robot, sure: () => SURE[robot.band()] } }) : new Room(all);
  }
  function byInvitation(code) {
    sit();
    returned = true;
    enter(() => room.join(code), problem => problem === 'offline' ? failed(() => byInvitation(code)) : typing(problem));
  }
  function close() {
    active = false;
    clearTimeout(minder);
    minding = null;
    dress(null);
    on.stop();
    room?.end();
    room = null;
  }
  const leaveTo = why => { close(); back(why); };
  // The room is no longer there, or the others began another game without you.
  function gone() {
    if (!on.ended()) return leaveTo('over');
    panel.querySelector('[data-room="more"]')?.remove();
    panel.querySelector('.wants').textContent = F.problems.started;
  }

  /* News from the room */

  const pace = () => luck === null || on.over() || !room.view.in ? { every: luck !== null || Date.now() - touched > WAITED ? undefined : ROOM, here: true } : on.pace();

  function heard(view) {
    if (!active) return;
    me = view.seat;
    dress(view.seats, me);
    if (view.in && view.luck === null) {
      luck = null;
      on.clear();
      for (const { seat, name } of view.seats) names[seat] = name;
      return gather(view);
    }
    if (view.in && luck !== view.luck) { // a new game
      names = Object.fromEntries(view.seats.map(s => [s.seat, s.name]));
      luck = view.luck;
      [screen, seated] = [null, []];
      if (room.notes.luck !== luck) {
        room.keep({ luck });
        if (me === view.first && !room.home) signal('friends'); // so that a game counts once, and not once for each player
      }
      on.deal(view.seats.map(s => s.seat), luck, room.moves.length > 0);
    } else if (luck === null) return room.again(); // back when the others are already waiting for another game
    const again = view.in && returned;
    if (view.in) returned = false;
    on.news(again);
    if (!view.in) wants();
  }

  // The waiting room. Only what changed is said aloud.
  function gather(view) {
    const here = view.seats.map(s => s.seat), before = seated, same = screen === 'waiting' && String([here, view.first]) === String([before, host]);
    [seated, host] = [here, view.first];
    if (same) return;
    touched = Date.now();
    const focused = screen === 'waiting' ? document.activeElement?.dataset?.room : null, first = screen !== 'waiting', inside = panel.contains(document.activeElement);
    const came = here.filter(s => !before.includes(s) && s !== me), went = before.filter(s => !here.includes(s));
    put('waiting', first ? undefined : focused ? `[data-room="${focused}"]` : inside ? undefined : null);
    if (!first) panel.querySelector('[role="status"]:not(.trouble)').textContent = [...came.map(s => F.came(names[s])), ...went.map(s => F.went(names[s]))].join(' ');
  }
  // At the end: who else already said yes to another game.
  function wants() {
    if (room.view.in) return;
    const line = panel.querySelector('.wants'), { seats } = room.view, text = seats.length ? F.wants(seats.map(s => s.name)) : '';
    if (line && line.textContent !== text) line.textContent = text;
  }

  /* What the player does */

  async function invite(button) {
    // Another game says its name in the link. The one of Sum Street came first, and there are invitations like that around.
    const text = F.message(number()), url = new URL(`${T.path}#join-${game === 'street' ? '' : `${game}-`}${room.code}`, site).href;
    if (navigator.share && matchMedia('(pointer: coarse)').matches) {
      try { await navigator.share({ text, url }); return; } catch (e) { if (e.name === 'AbortError') return; }
    }
    try { await navigator.clipboard.writeText(`${text} ${url}`); } catch {
      const box = document.createElement('textarea');
      box.value = `${text} ${url}`;
      document.body.append(box);
      box.select();
      document.execCommand('copy');
      box.remove();
      button.focus();
    }
    button.textContent = panel.querySelector('.unseen[role="status"]').textContent = F.copied;
  }

  const actions = {
    enter() {
      const digits = $(`#${id}-code`).value.replace(/\D/g, '');
      if (digits.length !== 6) return typing('none');
      byInvitation(+digits);
    },
    back: () => leaveTo(null),
    retry: () => retry(),
    send: button => invite(button),
    start: button => { button.disabled = true; room.start(); },
    more: button => { button.disabled = true; room.again(); },
    leave: () => api.leave(),
  };

  $(root).addEventListener('submit', e => { e.preventDefault(); if (active) actions.enter(); });
  addEventListener('look', () => { clearTimeout(mirror); mirror = setTimeout(() => room?.wear(), CLOTHES); });
  for (const sign of ['pointerdown', 'keydown']) $(root).addEventListener(sign, () => { touched = Date.now(); }, { passive: true });

  const api = {
    get on() { return active; },
    get room() { return room; },
    get home() { return !!room?.home; }, // with a robot
    get me() { return me; },
    chip, title, aloud, brief, warn, wants,
    name: seat => esc(names[seat] ?? ''),
    // For a large title: a long name may go on to the next line between its two words.
    split: seat => esc(names[seat] ?? '').replace(/(?!^)\p{Lu}/u, '<wbr>$&'),
    // For how long this player has not touched anything, in milliseconds.
    get idle() { return Date.now() - touched; },
    touch() { touched = Date.now(); },
    // The last row of the end: play again or leave.
    foot: () => `<div class="foot two"><p class="wants" role="status"></p><button class="btn" data-room="more">${F.more}</button><button class="btn quiet" data-room="leave">${F.leave}</button></div>`,

    quiet: seat => room.view.seats.find(s => s.seat === seat)?.quiet ?? 9999,
    // Plays for someone who is not there. If the first of the others does not do it, the next one does.
    // others: who else is playing, without those the game already plays for. still: whether it is still needed when the time comes.
    cover(who, others, what, still) {
      const wanted = who !== null && who !== undefined && api.quiet(who) > SILENT ? what : null;
      if (wanted === minding && wanted !== null) return; // what the others do meanwhile does not put it off
      clearTimeout(minder);
      minding = wanted;
      if (wanted !== null) minder = setTimeout(() => { minding = null; room?.move(what, { still }); }, TAKE + [...others].sort().indexOf(me) * OTHERS);
    },

    // use: the numbers of the rules for this time, when the game has more than one. The first one is for a new room.
    // how: 'open' a room, 'code' to type one, 'resume' the one that was going on, 'robot' to play with one, or the number of an invitation.
    open(how, use) {
      active = true;
      if (how === 'robot') {
        sit(use, true);
        returned = true;
        return room.open();
      }
      if (Number.isInteger(how)) return byInvitation(how);
      sit(use);
      if (how === 'code') return typing();
      const start = () => { returned = true; enter(() => how === 'open' ? room.open() : room.resume(), problem => problem === 'offline' ? failed(start) : (how === 'resume' && room.forget(), leaveTo(how === 'resume' && ['none', 'started'].includes(problem) ? 'over' : problem))); };
      start();
    },
    tap: button => actions[button.dataset.room]?.(button),
    // Back to the home page: the seat is kept.
    pause() {
      if (!active) return;
      room?.pause();
      close();
    },
    // Out of the game. The same invitation takes you back while it lasts.
    leave() {
      if (on.over()) { const mine = room; mine?.leave(); mine?.forget(); return leaveTo(null); }
      const { home } = room;
      room.leave();
      if (home) room.forget();
      leaveTo(home ? null : 'left');
    },
  };
  return api;
}
