// Telling us about a problem, from the menu of each game: where it is, a few words, and the last question if the player agrees.
// It goes to the database (database/statistics-and-reports.sql), and only whoever has the code of the statistics page reads it.

import { lastQuestion } from './clock.js';
import { call } from './database.js';
import { T } from './i18n.js';
import { esc } from './ui.js';

const KINDS = ['question', 'look', 'broken', 'other'];
const LONGEST = 400, SHORTEST = 3; // letters, as in the database

let draft = { kind: null, words: '', attach: true }; // stays until it is sent, even if the panel is closed by accident

// problem: 'where' or 'what' is missing, or it 'failed' to arrive. It is said next to what it is about, which gets the focus.
export function reportForm(game, problem) {
  const R = T.report, question = lastQuestion(game);
  const said = which => problem === which ? `<p class="verdict bad" role="alert">${R.problems[which]}</p>` : '';
  return `<p>${R.about}</p>
    <div class="group" role="group" aria-labelledby="report-where"><h3 id="report-where">${R.where}</h3><div class="choices">${KINDS.map(kind =>
    `<button class="btn" data-kind="${kind}" aria-pressed="${kind === draft.kind}">${R.kinds[kind]}</button>`).join('')}</div>${said('where')}</div>
    <div class="group"><h3><label for="report-words">${R.what}</label></h3>
      <textarea id="report-words" class="writing" rows="4" maxlength="${LONGEST}" aria-describedby="report-care">${esc(draft.words)}</textarea>${said('what')}<p class="stakes" id="report-care">${R.care}</p></div>
    ${question ? `<label class="tick"><input type="checkbox" id="report-attach"${draft.attach ? ' checked' : ''}><span>${R.attach} <q>${esc(question.words)}</q></span></label>` : ''}
    <p class="stakes">${R.also}</p>${said('failed')}`;
}
export const FOCUS = { where: '[data-kind]', what: '#report-words', failed: '[data-do="report-send"]' };

export function choose(kind, box) {
  draft.kind = kind;
  for (const one of box.querySelectorAll('[data-kind]')) one.setAttribute('aria-pressed', one.dataset.kind === kind);
}
export function keep(box) {
  const words = box.querySelector('#report-words'), tick = box.querySelector('#report-attach');
  if (words) draft.words = words.value;
  if (tick) draft.attach = tick.checked;
}
export const missing = () => !draft.kind ? 'where' : clean(draft.words).length < SHORTEST ? 'what' : '';

// Whatever looks like an email or a phone number stays on the device. Years, such as 1939-1945, are not phone numbers.
export const clean = text => text.replace(/\s+/g, ' ').trim()
  .replace(/\S+@\S+/g, '…')
  .replace(/\+?\d[\d ().-]{7,}\d/g, found => found.replace(/\D/g, '').length < 9 ? found : '…');

const first = (list, agent) => list.find(([, sign]) => sign.test(agent))?.[0];
const BROWSERS = [['Edge', /Edg/], ['Samsung Internet', /SamsungBrowser/], ['Opera', /OPR\//], ['Firefox', /Firefox|FxiOS/], ['Chrome', /Chrome|CriOS/], ['Safari', /Safari/]];
const SYSTEMS = [['Android', /Android/], ['iOS', /iPhone|iPad/], ['Windows', /Windows/], ['ChromeOS', /CrOS/], ['macOS', /Mac OS/], ['Linux', /Linux/]];
export const device = (agent, width, height) => [`${width} x ${height}`, first(BROWSERS, agent), first(SYSTEMS, agent)].filter(Boolean).join(', ');

export async function sendReport(game) {
  const question = draft.attach ? lastQuestion(game) : null;
  await call('report_problem', {
    game, kind: draft.kind, words: clean(draft.words), language: T.code, device: device(navigator.userAgent, innerWidth, innerHeight),
    question: question ? `${question.words}${question.id ? ` [${question.id}]` : ''}` : null,
  });
  draft = { kind: null, words: '', attach: true };
}
