// The box of the page for teachers (tools/pages.js): makes the link to a homework, with a message ready to send and a sheet to print.
// Everything happens on the device, and nothing is sent from here.

import { write } from './homework.js';
import { picture } from './qr.js';

const form = document.querySelector('.assign'), $ = one => form.querySelector(one), words = form.dataset;
const picked = name => $(`[name="${name}"]:checked`), label = input => input.parentElement.querySelector('b').textContent;
const fill = (text, facts) => text.replace(/\{(\w+)\}/g, (_, key) => facts[key]);
const together = list => new Intl.ListFormat(document.documentElement.lang, { type: 'conjunction' }).format(list);
let own = false;    // whether the time was chosen, or is still the usual one of the age
let ready = {};     // { link, message }

function draw() {
  const game = picked('game'), band = picked('band'), { always, slow } = game.dataset, usual = band.dataset.usual;
  if (!own) $(`[name="time"][value="${usual}"]`).checked = true;
  for (const time of form.elements.time) time.parentElement.querySelector('b').textContent = fill(words.seconds, { n: time.value * (slow ?? 1) });
  $('.usual').textContent = fill(words.usual, { n: usual * (slow ?? 1) });
  $('.subjects').hidden = !!always;
  $('.fixed').hidden = !always;
  $('.fixed').textContent = fill(words.fixed, { subject: always });
  const time = picked('time'), chosen = [...form.querySelectorAll('[name="only"]:checked')];
  const some = always ? [] : chosen.length < form.elements.only.length ? chosen : [];
  const link = new URL(words.home, location.href);
  link.searchParams.set('homework', write({ game: game.value, band: band.value, time: +time.value, only: some.map(one => one.value) }));
  ready = {
    link: link.href,
    text: [`${words.title}: ${label(game)}`, [always ?? (some.length ? together(some.map(label)) : words.all), band.dataset.name, fill(words.each, { n: time.value * (slow ?? 1) })].join(' · '), game.dataset.task].join('\n'),
  };
  $('.message').textContent = ready.text;
  $('.address').textContent = $('.address').href = $('.attempt').href = ready.link;
  $('.scan').innerHTML = picture(ready.link, words.code);
  say('');
}
const say = text => { $('.said').textContent = text; };

async function copy(text, from, done) {
  try { await navigator.clipboard.writeText(text); say(done); } catch { // not allowed: ready for the keyboard, or for a long press
    getSelection().selectAllChildren($(from));
    say(words.failed);
  }
}

// Only the sheet goes on paper: the message, the link and its code.
function print() {
  const paper = document.createElement('div');
  paper.className = 'paper';
  paper.append(...['.message', '.scan', '.address'].map(one => $(one).cloneNode(true)));
  document.body.append(paper);
  document.body.classList.add('on-paper');
  addEventListener('afterprint', () => { paper.remove(); document.body.classList.remove('on-paper'); }, { once: true });
  window.print();
}

const actions = {
  share: () => navigator.share({ title: words.title, text: ready.text, url: ready.link }).catch(() => { /* closed without sending */ }),
  copy: () => copy(`${ready.text}\n${ready.link}`, '.ready', words.copied),
  link: () => copy(ready.link, '.address', words.linked),
  print,
};
form.addEventListener('click', e => actions[e.target.closest('button')?.dataset.act]?.());
form.addEventListener('change', e => { if (e.target.name === 'time') own = true; draw(); });
form.addEventListener('submit', e => e.preventDefault());
addEventListener('pageshow', draw); // some browsers bring back what was chosen, after a visit to the game
$('[data-act="share"]').hidden = !navigator.share;
draw();
