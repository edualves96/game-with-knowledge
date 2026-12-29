// Small pieces of screen shared by the games.

import { POINTS } from './config.js';
import { T } from './i18n.js';
import { wording } from './questions/index.js';

export const $ = selector => document.querySelector(selector);
export const esc = text => String(text).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[ch]);
export const num = n => Math.floor(n + 1e-9).toLocaleString(T.locale);
export const icon = id => `<svg aria-hidden="true"><use href="#i-${id}"/></svg>`;
export const closeButton = () => `<button class="square" data-do="close" aria-label="${T.close}"><svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true"><path d="M4 4l12 12M16 4L4 16" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"/></svg></button>`;

// The menu of a game. id: the start of its ids and the name of its buttons, such as "ex".
// Opens js/dressing.js from anywhere (see js/main.js).
export const lookButton = () => `<button class="btn quiet" data-look>${T.look.open}</button>`;
export const menuButton = id => `<button class="square" data-${id}="menu" aria-label="${T.menu}"><svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true"><path d="M3 5h14M3 10h14M3 15h14" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg></button>`;
// The bar on top of a game: its name, how it is going, and the menu.
export const gameBar = (id, name, about = '') => `<div class="club"><h1>${name}</h1>${about ? `<span class="soft">${about}</span>` : ''}</div>
  ${menuButton(id)}`;

// How the verdict on a wrong answer begins. No choice means that the time ran out.
export const opening = (choice, result) => result.right || result.stale ? '' : `${choice === null ? T.time.up : T.wrong} `;
export const plus = result => result.right ? ` <b class="plus">${T.player.plus(POINTS)}</b>` : '';

// The four answers, marked once there is a result. only: show just the right one and the one chosen.
export function answerList(question, choice, result, only = false) {
  return `<div class="answers">${wording(question, T).opts.map((opt, i) => {
    const mark = !result || result.stale ? '' : i === result.correct ? 'good' : i === choice ? 'bad' : '';
    if (only && !mark) return '';
    const note = { good: `<em>${T.correct}</em>`, bad: `<em>${T.yourAnswer}</em>` }[mark] || '';
    return `<button class="answer ${mark}" data-choice="${i}" ${result ? 'disabled' : ''}><span>${esc(opt)}</span>${note}</button>`;
  }).join('')}</div>`;
}

// A short message that goes away by itself.
export function toast(text) {
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = text;
  $('#toasts').append(el);
  setTimeout(() => el.remove(), 4300);
}
