// Pieces of the panel that look the same whether you play alone (game.js) or with friends (friends.js).

import { coin } from './art.js';
import { KINDS } from './sums.js';
import { T } from '../i18n.js';

const purse = `<svg viewBox="-11 -11 22 22" aria-hidden="true">${coin}</svg>`;

// W: the words of the game.
export const pieces = W => {
  // How the numbers of a sum are written. If one answer has cents, they all do.
  const format = { n: W.number, e: cents => W.euro(cents), x: W.number, by: W.divide };
  const figure = ({ kind, opts }, n) => {
    const { unit } = KINDS[kind];
    return unit === '€' ? W.euro(n, opts.some(o => o % 100)) : unit === '%' ? `${n}%` : unit === 'cm' ? `${W.number(n / 100)}\u00a0m` : unit ? `${W.number(n)}\u00a0${unit}` : W.number(n);
  };
  return {
    format,
    bar: (title, about, coins = null) => `<div class="club"><h1>${title}</h1>${about ? `<span class="soft">${about}</span>` : ''}
      ${coins === null ? '' : `<span class="purse">${purse}<span aria-hidden="true">${W.number(coins)}</span><span class="unseen">${W.coins(coins)}</span></span>`}</div>
      <button class="square" data-st="menu" aria-label="${T.menu}"><svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true"><path d="M3 5h14M3 10h14M3 15h14" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg></button>`,
    wording: ({ kind, args }, shop) => W.sums[kind](shop)(...args),
    // The four answers, or once there is a result, only the right one and the one chosen.
    answers: (question, choice, result) => `<div class="answers ${result ? 'told' : ''}">${question.opts.map((n, i) => {
      const mark = !result ? '' : i === result.correct ? 'good' : i === choice ? 'bad' : '';
      if (result && !mark) return '';
      return `<button class="answer ${mark}" data-choice="${i}" ${result ? 'disabled' : ''}><span>${figure(question, n)}</span>${mark ? `<em>${mark === 'good' ? T.correct : T.yourAnswer}</em>` : ''}</button>`;
    }).join('')}</div>`,
  };
};
