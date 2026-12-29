// The way into a game with friends, the same in every game: alone or with friends? The rest is only loaded when somebody goes in.

import { homework } from '../homework.js';
import { apart, waits } from './save.js';

// F: the words of the game about friends. id: the start of its ids and the name of its buttons, such as "st".
// place: where it remembers its room. load: loads the game with friends, given what to do when it is over, and returns it.
// playing: whether this game is on the screen. show: puts up the question, with panel(). alone: goes on without friends. going: somebody is going in.
export function createDoor({ F, id, place, load, playing, show, alone, going }) {
  let friends = null, notice = null, coming = false; // notice: what happened to the game with friends, said once

  // how: 'open' a room, 'code' to type one, 'resume' the game that was going on, 'robot' to play with one, or the number of an invitation. what: anything more the game wants to know.
  async function enter(how, what) {
    if (coming) return;
    coming = true;
    going();
    try { friends ??= await load(why => { if (playing()) ask(why); }); } catch { return playing() && ask('offline'); } finally { coming = false; }
    if (playing()) friends.open(how, what);
  }
  function ask(why = null) {
    if (homework) return alone(); // with friends, the questions come from every subject
    notice = why;
    show();
    notice = null;
  }

  return {
    ask,
    // Whether the game with friends is on the screen.
    get on() { return !!friends?.on; },
    get home() { return !!friends?.on && friends.home; }, // with a robot
    // With an invitation, or back to the game that was going on when the page was closed. False if there is none.
    welcome(code) {
      const how = code ?? (waits(place) ? 'resume' : F.robot && waits(apart(place)) ? 'robot' : null);
      if (homework || how === null) return false;
      enter(how);
      return true;
    },
    panel: () => `<h2 id="${id}-title" tabindex="-1">${F.ask}</h2>${notice ? `<p class="heed" role="alert">${F.problems[notice]}</p>` : ''}<p>${F.about}</p>
      <button class="btn" data-${id}="alone">${F.alone}</button><button class="btn quiet" data-${id}="together">${F.together}</button>${F.robot ? `<button class="btn quiet" data-${id}="robot">${F.robot}</button>` : ''}
      <button class="link" data-${id}="code">${F.have}</button>`,
    actions: { together: what => enter('open', what), code: () => enter('code'), robot: what => enter('robot', what) },
    tap: button => friends.tap(button),
    pause: () => friends?.pause(),
    leave: () => friends.leave(),
  };
}
