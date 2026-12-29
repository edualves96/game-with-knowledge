// A game with a robot, for whoever has nobody to play with. To the screens of a game it is a room like the ones with friends
// (js/together/room.js), but it never leaves this device: it needs no internet, and nothing is sent anywhere.
// The robot follows the same rules and the same list of moves as a friend would. What it does next is in js/*/robot.js.

import { ROBOT } from '../figure.js';
import { newcomer, player } from '../player.js';
import { apart } from './save.js';

// How often the robot gets it right: less often than most people of that age, so that it can be beaten. It never sees the questions, which are for you.
export const SURE = { b1: .5, b2: .55, b3: .6, b4: .65 };
const ME = 0, IT = 1, STILL_READING = 500; // the seats, and milliseconds until it looks again

export class HomeRoom {
  // rules, on and place: as in room.js. names: for the robots, one of them each time. mind: { begin, follow } from the rules of the game, and
  //   think(game, seat, notes)  what the robot does next, or nothing while it waits: { task, wait: [from, to] in milliseconds, move() }.
  //                             While the task has the same name, the robot is still at it
  //   sure()                    how often it is right
  // on.reading: whether the player is still looking at something, and the robot should wait.
  constructor({ game, rules, place, on, names, mind }) {
    Object.assign(this, { game, known: [rules].flat(), rules: [rules].flat()[0], place: apart(place), on, names, mind, home: true, view: null, moves: [], notes: {}, turn: Promise.resolve() });
    document.addEventListener('visibilitychange', this.shown = () => this.think());
  }

  saved() {
    try {
      const saved = JSON.parse(localStorage.getItem(this.place));
      return saved?.v === 1 && saved.game === this.game && this.known.includes(saved.rules) && !saved.notes.over ? saved : null;
    } catch { return null; }
  }
  keep(notes = this.notes) {
    this.notes = notes;
    if (!this.view) return;
    const { game, rules, moves, view: { luck }, who } = this;
    try { localStorage.setItem(this.place, JSON.stringify({ v: 1, game, rules, who, luck, moves, notes })); } catch { /* private mode: a reload loses the game */ }
    this.think();
  }
  forget() { try { localStorage.removeItem(this.place); } catch { /* as above */ } }

  // The game that was going on, or a new one.
  async open() {
    const { rules, notes, who, luck, moves } = this.saved() ?? {};
    if (!moves) return this.deal();
    Object.assign(this, { rules, notes });
    this.play(who, luck, moves);
  }
  deal() {
    this.notes = {};
    this.play(Math.floor(Math.random() * this.names.length), Math.floor(Math.random() * 2 ** 31), []);
  }
  play(who, luck, moves) {
    newcomer();
    Object.assign(this, { who, moves, state: this.mind.begin([ME, IT], luck, this.rules) });
    for (const move of moves) this.mind.follow(this.state, move);
    this.view = { in: true, seat: ME, first: ME, luck, seats: [{ seat: ME, name: player().name, quiet: 0, look: null }, { seat: IT, name: this.names[who], quiet: 0, look: ROBOT }] };
    this.keep();
    this.on.news(this.view);
  }
  async again() { this.deal(); }

  // As in a room, it happens a moment later, and only if it still makes sense then.
  move(what, { still = () => true } = {}) {
    const { view } = this;
    return this.turn = this.turn.catch(() => {}).then(() => view && view === this.view && still() ? this.put(ME, what) : false);
  }
  put(seat, what) {
    const move = { seat, what, luck: Math.floor(Math.random() * 2 ** 31) };
    this.moves.push(move);
    this.mind.follow(this.state, move);
    this.keep();
    this.on.news(this.view);
    return true;
  }

  /* The robot */

  think() {
    const next = this.view && !document.hidden ? this.mind.think(this.state, IT, this.notes) : null;
    if ((next?.task ?? null) === this.task) return;
    clearTimeout(this.timer);
    this.task = next?.task ?? null;
    if (!next) return;
    const [from, to] = next.wait;
    this.timer = setTimeout(() => this.act(), from + Math.random() * (to - from));
  }
  act() {
    if (this.on.reading()) { this.timer = setTimeout(() => this.act(), STILL_READING); return; }
    const next = this.mind.think(this.state, IT, this.notes);
    this.task = null;
    if (next) this.put(IT, next.move(this.mind.sure()));
  }

  // What only matters with other people.
  wear() {}
  pause() {}
  leave() {}
  end() {
    document.removeEventListener('visibilitychange', this.shown);
    clearTimeout(this.timer);
    this.view = null;
  }
}
