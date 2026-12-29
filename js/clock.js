// The time to answer a question: enough to read it and think, not enough to go and look it up.
// It counts from the moment the question is first seen, and that moment is saved with the question (since),
// so closing the game, or going to look somewhere else, does not stop it.

import { BANDS, MORE_TIME } from './config.js';
import { homework } from './homework.js';
import { T } from './i18n.js';
import { signal } from './signal.js';

// Whoever needs longer to read can choose more time, in the menu of any game. It is kept on this device.
const CHOICE = 'game-with-knowledge-time';
let chosen = false;
export function moreTime() {
  try { chosen = localStorage.getItem(CHOICE) === 'more'; } catch { /* private mode: until the page is closed */ }
  return chosen;
}
export function chooseTime(more) {
  chosen = more;
  try { if (more) localStorage.setItem(CHOICE, 'more'); else localStorage.removeItem(CHOICE); } catch { /* as above */ }
}

export const seconds = (band, more = moreTime()) => homework ? homework.time : BANDS.find(b => b.id === band).seconds * (more ? MORE_TIME : 1);

// The question is on the screen. Only the first time counts, unless the device clock went backwards.
export function begin(question, now) {
  if (question.since <= now) return;
  if (!question.since) signal('asked');
  question.since = now;
}
// slow: a question that takes longer than choosing an answer gets this many times the seconds.
const whole = (question, band) => seconds(band) * (question.slow ?? 1);
export const left = (question, band, now) => question.since + whole(question, band) * 1000 - now;

// The space keeps the height of the row until the seconds are written, for the games that measure what is left of the screen.
export const clockRow = () => '<div class="clock"><div class="meter" aria-hidden="true"><i></i></div><b role="timer">&nbsp;</b><span class="unseen" role="status"></span></div>';

// The last question seen in each game, in words, for whoever tells us that something is wrong in it (js/report.js).
// id: what it is about in the files of the game. It tells the answer, so it is only for us and never on the screen.
const seen = {};
export const lastQuestion = game => seen[game];
// Without the hints for screen readers. An answer that is only the letter of a marker says nothing.
function textOf(el) {
  const copy = el.cloneNode(true);
  for (const hint of copy.querySelectorAll('.unseen')) hint.remove();
  return copy.textContent.replace(/\s+/g, ' ').trim();
}
const wordsOf = box => [box.querySelector('h2, h3'), ...box.querySelectorAll('.answer')].filter(Boolean).map(textOf).filter(text => text && !/^[A-D]$/.test(text));
function remember(box, question) {
  const [asked, ...answers] = wordsOf(box);
  seen[box.closest('main')?.id ?? 'town'] = { words: [asked, answers.join(' / ')].filter(Boolean).join(' ').slice(0, 400), id: question.id ?? question.of ?? question.word ?? question.animal ?? question.next ?? '' };
}

// Keeps the clock of a question going, inside box (which has a clockRow), and calls onEnd if it gets to zero.
const WARN = 10; // seconds left when screen readers are told
export class Clock {
  run(box, question, band, onEnd) {
    this.stop();
    remember(box, question);
    const [bar, count, spoken] = ['i', 'b', 'span'].map(tag => box.querySelector(`.clock ${tag}`));
    const at = ms => `translateX(${(ms / 1000 / whole(question, band) - 1) * 100}%)`;
    const tick = () => {
      const ms = left(question, band, Date.now());
      if (ms <= 0) {
        holdTaps();
        return onEnd();
      }
      const next = ms % 1000 || 1000, shown = Math.ceil(ms / 1000);
      count.textContent = T.time.short(shown);
      if (shown === WARN) spoken.textContent = T.time.soon(shown);
      bar.style.transitionDuration = `${next}ms`;
      bar.style.transform = at(ms - next);
      this.timer = setTimeout(tick, next);
    };
    bar.style.transform = at(left(question, band, Date.now()));
    bar.getBoundingClientRect(); // so that it moves from there
    tick();
  }
  stop() { clearTimeout(this.timer); }
}

// A tap meant for an answer must not land on what takes its place when the time runs out.
let heldUntil = 0;
export const holdTaps = () => { heldUntil = Date.now() + 700; };
globalThis.document?.addEventListener('click', e => {
  if (Date.now() < heldUntil) { e.stopPropagation(); e.preventDefault(); }
}, true);
