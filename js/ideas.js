// The box for ideas, on the page about us (tools/pages.js). What was written stays there until it arrives.

import { LONGEST, SHORTEST, clean, tell } from './tell.js';

const form = document.querySelector('.ideas'), { words, send } = form.elements, said = form.querySelector('.told'), says = form.dataset;
words.maxLength = LONGEST;
form.hidden = false;

const say = (what, focus) => { said.textContent = says[what]; focus?.focus(); };

form.addEventListener('submit', async e => {
  e.preventDefault();
  if (send.getAttribute('aria-disabled')) return;
  if (clean(words.value).length < SHORTEST) return say('missing', words);
  const before = send.textContent;
  said.textContent = '';
  send.setAttribute('aria-disabled', 'true');
  send.textContent = says.sending;
  const arrived = await tell('site', 'idea', words.value, document.documentElement.lang.slice(0, 2)).then(() => true, () => false);
  send.removeAttribute('aria-disabled');
  send.textContent = before;
  if (arrived) words.value = '';
  say(arrived ? 'thanks' : 'failed', arrived ? null : send);
});
