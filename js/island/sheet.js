// Pieces of the panel that look the same whether you play alone (game.js) or with friends (friends.js).

import { GOODS, missing } from './engine.js';
import { T } from '../i18n.js';
import { icon, num } from '../ui.js';

export const ICON = { wood: 'timber', stone: 'stone', wheat: 'grain' };

// W: the words of the game.
export function pieces(W) {
  const amount = (good, n) => `<span class="store">${icon(ICON[good])}<span aria-hidden="true">${num(n)}</span><span class="unseen">${W.some(num(n), good)}</span></span>`;
  const price = cost => `<span class="price">${Object.entries(cost).map(([good, n]) => amount(good, n)).join(' ')}</span>`;
  return {
    bar: (title, goods, about = '') => `<div class="club"><h1>${title}</h1>${about ? `<span class="soft">${about}</span>` : ''}${goods ? `<span class="goods">${GOODS.map(good => amount(good, goods[good])).join(' ')}</span>` : ''}</div>
      <button class="square" data-is="menu" aria-label="${T.menu}"><svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true"><path d="M3 5h14M3 10h14M3 15h14" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg></button>`,
    subject: id => `<span class="subject" data-cat="${id}">${T.categories[id]}</span>`,
    // Something to build. What is missing is said under the button. s: whoever pays.
    make(action, text, s, cost, can, main) {
      const short = missing(s, cost);
      return `<button class="btn costs ${main ? '' : 'quiet'}" data-is="${action}" ${can ? '' : 'disabled'}><span>${text}</span> ${price(cost)}</button>${Object.keys(short).length ? `<p class="stakes">${W.needs(short)}</p>` : ''}`;
    },
  };
}
