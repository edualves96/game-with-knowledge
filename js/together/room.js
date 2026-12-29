// A room where two to four people play the same game, each on their own device. It is kept in the database (database/together.sql):
// who is in, by their random names, and a list of moves, which are only numbers. This file knows no game either: the rules are in
// the game (js/street/together.js), and so is what to show. The age and the questions never leave the device.

import { call } from '../database.js';
import { newcomer, player } from '../player.js';
import { Line } from './line.js';

const QUIET = 25_000, NO_LINE = 3000, TRY_AGAIN = 2000; // milliseconds between looks when nothing happens, when the line is closed, and after a failure
const LEFT = 1200;            // a device that goes away tells the others before the database knows
export const SILENT = 35;     // seconds without being there until the game may play for someone, as in database/together.sql

const name = () => { newcomer(); return player().name; };

export class Room {
  // place: where it is remembered on this device. on: { news(answer), gone(), trouble(yes) }.
  // rules: the number of the rules, or a list when the game has more than one kind of trip. A new room is of the first kind, and with an
  // invitation the room says which one it is.
  // look: gives the number of how this player's person looks (js/figure.js), or null.
  // pace: how the game is going, asked before each look: { every: milliseconds or nothing, here: false if nobody touches anything for long }.
  constructor({ game, rules, places, place, on, look = () => null, pace = () => ({ here: true }) }) {
    Object.assign(this, { look, game, known: [rules].flat(), rules: [rules].flat()[0], places, place, on, pace, view: null, moves: [], notes: {}, turn: Promise.resolve(), live: 0 });
    document.addEventListener('visibilitychange', this.back = () => this.see());
    addEventListener('pageshow', this.shown = e => { if (e.persisted && this.key) this.enter(); });
    addEventListener('pagehide', this.hide = () => this.pause());
  }

  /* What is remembered. notes: whatever the game wants to find again, such as the question being answered. */

  saved() {
    try {
      const saved = JSON.parse(localStorage.getItem(this.place));
      return saved?.v === 1 && saved.game === this.game ? saved : null;
    } catch { return null; }
  }
  keep(notes = this.notes) {
    this.notes = notes;
    if (!this.key) return;
    try { localStorage.setItem(this.place, JSON.stringify({ v: 1, game: this.game, key: this.key, code: this.code, left: !!this.left, notes })); } catch { /* private mode: a reload loses the room */ }
  }
  forget() {
    this.key = null;
    this.stop();
    try { localStorage.removeItem(this.place); } catch { /* as above */ }
  }

  /* Coming in. Each one answers with what went wrong, or with nothing when all is well:
     'none', 'started', 'full', 'busy' or 'rules' from the database, and 'offline'. */

  async open() {
    const key = crypto.randomUUID();
    this.notes = {};
    return this.come(key, () => call('open_room', { player: key, player_name: name(), game: this.game, rules: this.rules, places: this.places }));
  }
  // With the invitation, or back to where this device already was.
  async join(code) {
    const saved = this.saved(), known = saved?.code === code, key = known ? saved.key : crypto.randomUUID();
    this.notes = known && saved.notes || {};
    return this.come(key, () => call('join_room', { player: key, player_name: name(), code, game: this.game, rules: this.rules }));
  }
  // The room this device was in when the page was closed.
  async resume() {
    const saved = this.saved();
    return saved ? this.join(saved.code) : 'none';
  }
  async come(key, ask) {
    let answer;
    try { answer = await ask(); } catch { return 'offline'; }
    if (answer?.problem === 'rules' && answer.rules !== this.rules && this.known.includes(answer.rules)) {
      this.rules = answer.rules;
      return this.come(key, ask);
    }
    if (!answer || answer.problem) return answer?.problem ?? 'none';
    if (!this.known.includes(answer.rules)) return 'rules';
    this.rules = answer.rules; // with a seat there already, it answers whatever was asked for
    if (key !== this.key) { this.moves = []; this.view = null; }
    Object.assign(this, { key, code: answer.code, left: false });
    this.keep();
    this.line?.close();
    this.arrived = true;
    this.line = new Line(answer.line, word => this.heard(word));
    this.take(answer);
    this.wear();
    return null;
  }
  // Without it the others see the clothes of the game, and nothing else is lost.
  async wear() {
    const { key } = this, look = this.look();
    if (!key || look === null) return;
    try { await call('wear_look', { player: key, look }); } catch { return; }
    if (key === this.key) this.line?.say('news');
  }
  // Back on the same page, after the browser had put it aside.
  async enter() { if (await this.join(this.code) === 'offline') this.later(TRY_AGAIN); }

  /* News */

  heard(word) {
    if (word === 'open' && this.arrived) { // the others see the newcomer at once
      this.arrived = false;
      this.line.say('news');
    }
    if (word !== 'left') return this.see();
    setTimeout(() => this.see(), LEFT);
  }

  // The whole list of moves is only asked for once: after that, only the ones that are missing.
  take(answer) {
    this.asked = Date.now();
    if (!answer) { this.lost(); return; }
    const before = this.view;
    this.view = answer;
    if (answer.in && (before?.luck !== answer.luck || before?.round !== answer.round || !before?.in)) this.moves = [];
    for (const [n, seat, what, luck] of answer.moves) if (n === this.moves.length + 1) this.moves.push({ seat, what, luck });
    this.on.trouble(false);
    this.on.news(answer);
    this.later();
  }
  // The seat is gone. In the waiting room that happens when the page is closed for a moment, and the invitation still works.
  async lost() {
    const waiting = this.view?.in && this.view.luck === null;
    const problem = waiting ? await this.join(this.code) : 'none';
    if (!problem || !this.key) return;
    if (problem === 'offline') return this.later(TRY_AGAIN);
    this.forget();
    this.on.gone();
  }

  // How long ago someone was last there, in seconds.
  quiet(seat) { return (this.view.seats.find(s => s.seat === seat)?.quiet ?? 0) + (Date.now() - this.asked) / 1000; }

  // One thing at a time, so that the answers come in order. what: gives the name and the details of what to ask, or nothing if it is no longer needed.
  // stubborn: tries until it gets through.
  ask(what, stubborn = false) {
    const { key } = this;
    return this.turn = this.turn.then(async () => {
      while (key && key === this.key && !this.left) {
        const [name, details] = what() ?? [];
        if (!name) return false;
        try {
          const answer = await call(name, { player: key, ...details });
          if (key !== this.key || this.left) return false;
          this.take(answer);
          return true;
        } catch {
          if (key !== this.key || this.left) return false;
          this.on.trouble(true);
          if (!stubborn) { this.later(TRY_AGAIN); return false; }
          await new Promise(done => setTimeout(done, TRY_AGAIN));
        }
      }
      return false;
    });
  }
  see() {
    if (this.looking || !this.line || document.hidden) return;
    this.looking = true;
    this.ask(() => { this.looking = false; return ['see_room', { round: this.view.round, since: this.moves.length, here: this.pace().here }]; });
  }
  later(ms = Math.min(this.pace().every ?? QUIET, this.line?.on ? QUIET : NO_LINE)) {
    clearTimeout(this.live);
    if (this.line) this.live = setTimeout(() => this.see(), ms);
  }

  /* What this player does */

  async start() { if (await this.ask(() => ['start_room', {}], true)) this.line?.say('news'); }

  // still: asked right before sending, because the game may have gone on without this player meanwhile.
  // quietly: the others need not know at once.
  async move(what, { still = () => true, quietly = false } = {}) {
    const { round } = this.view, step = () => this.moves.filter(m => m.seat === this.view.seat).length;
    const sent = await this.ask(() => still() && this.view.round === round ? ['make_move', { round, what, step: step(), since: this.moves.length }] : null, true);
    if (sent && !quietly) this.line?.say('news');
    return sent;
  }
  async again() { if (await this.ask(() => ['play_again', {}], true)) this.line?.say('news'); }

  /* Going away */

  stop() {
    clearTimeout(this.live);
    this.line?.close();
    this.line = null;
  }
  // For a moment, or so it seems: the seat and the invitation are kept.
  pause() { this.go(true); }
  // For good, or until the invitation is used again.
  leave() {
    this.left = true;
    this.keep();
    this.go(false);
  }
  go(closing) {
    if (!this.key || !this.line) return;
    call('leave_room', { player: this.key, closing }, true).catch(() => { /* the others will notice */ });
    this.line.say('left');
    this.stop();
  }
  // Nothing more to do with this room.
  end() {
    document.removeEventListener('visibilitychange', this.back);
    removeEventListener('pageshow', this.shown);
    removeEventListener('pagehide', this.hide);
    this.stop();
    this.key = null;
  }
}
