// Sending a message with a link to somebody: with whatever the phone offers, or copied, to paste anywhere.

import { $ } from './ui.js';

// The page about a game, which is what whoever gets the link sees first. Its address is the one on the card of the home page.
export const pageOf = game => $(`#card-${game} .how`).href;

// attr: what the button does, for the screen it is on.
export const shareButton = (attr, name) => `<button class="btn quiet" ${attr}>${name}</button><span class="unseen" role="status"></span>`;

// copied: what the button says when the message was copied. aloud: where that is written for whoever listens to the screen.
export async function send(button, text, url, copied, aloud = button.nextElementSibling) {
  if (navigator.share && matchMedia('(pointer: coarse)').matches) {
    try { await navigator.share({ text, url }); return; } catch (e) { if (e.name === 'AbortError') return; }
  }
  try { await navigator.clipboard.writeText(`${text} ${url}`); } catch {
    const box = document.createElement('textarea');
    box.value = `${text} ${url}`;
    button.parentElement.append(box); // next to the button, because nothing outside an open window can be selected
    box.select();
    document.execCommand('copy');
    box.remove();
    button.focus();
  }
  button.textContent = aloud.textContent = copied;
}
