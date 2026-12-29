// Where each player dresses their person (js/figure.js). It opens from the menu of the games that have one, from their first screen, and
// from the waiting room with friends. Whatever is tapped is put on at once, here and on the board behind.

import { PARTS, choose, chosen, figure, pawn } from './figure.js';
import { T } from './i18n.js';

const COLOUR = { skin: true, tint: true, dye: true, coat: true };
// A bald person has no hair colour, and so on.
const idle = ({ hair, hat }) => ({ tint: !hair || PARTS.hat[hat] === 'scarf', dye: !hat });

const head = look => `<svg viewBox="-20 -53 40 48" aria-hidden="true">${figure({ look, fixed: false })}</svg>`;
const whole = look => `<svg viewBox="-20 -46 40 52" aria-hidden="true">${figure({ look, fixed: false })}</svg>`;
const option = (look, part, i) => COLOUR[part] ? `<i style="background:${PARTS[part][i]}"></i>` : (part === 'extra' ? whole : head)({ ...look, [part]: i });
const name = (part, i) => (T.look.names[part] ?? T.look.names.dye)[i];

export function dressing() {
  const look = chosen(), hidden = idle(look);
  return `<p>${T.look.about}</p><div class="dressing"><div class="mirror"><svg viewBox="-32 -57 64 66" role="img" aria-label="${T.look.heading}">${pawn(0, 'mirror')}</svg><button class="btn quiet" data-wear="random">${T.look.random}</button></div>
    <div class="racks">${Object.keys(PARTS).map(part => `<div class="group" role="group" aria-labelledby="look-${part}" data-part="${part}"${hidden[part] ? ' hidden' : ''}><h3 id="look-${part}">${T.look.parts[part]}</h3>
      <div class="rack ${COLOUR[part] ? 'paint' : ''}">${PARTS[part].map((_, i) => `<button data-wear="${part}:${i}" aria-pressed="${look[part] === i}" aria-label="${name(part, i)}">${option(look, part, i)}</button>`).join('')}</div>
      ${part === 'coat' ? `<p class="stakes">${T.look.coatNote}</p>` : ''}</div>`).join('')}</div></div>`;
}

// what: 'hat:3', or 'random' for everything but the skin. The buttons stay where they are, and so does the keyboard.
export function wear(what, box) {
  const [part, i] = what.split(':'), before = chosen();
  const look = part === 'random' ? Object.fromEntries(Object.entries(PARTS).map(([part, list]) => [part, part === 'skin' ? before.skin : Math.floor(Math.random() * list.length)])) : { ...before, [part]: +i };
  choose(look);
  const hidden = idle(look);
  for (const group of box.querySelectorAll('[data-part]')) group.hidden = !!hidden[group.dataset.part];
  for (const button of box.querySelectorAll('[data-wear*=":"]')) {
    const [part, i] = button.dataset.wear.split(':');
    button.setAttribute('aria-pressed', look[part] === +i);
    if (!COLOUR[part]) button.innerHTML = option(look, part, +i);
  }
}
