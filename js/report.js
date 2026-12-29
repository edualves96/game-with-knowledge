// Telling us about a problem, from the menu of each game: where it is, a few words, and the last question if the player agrees.

import { lastQuestion } from './clock.js';
import { T } from './i18n.js';
import { LONGEST, SHORTEST, clean, tell } from './tell.js';
import { esc } from './ui.js';

const KINDS = ['question', 'look', 'broken', 'other'];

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

export async function sendReport(game) {
  const question = draft.attach ? lastQuestion(game) : null;
  await tell(game, draft.kind, draft.words, T.code, question ? `${question.words}${question.id ? ` [${question.id}]` : ''}` : null);
  draft = { kind: null, words: '', attach: true };
}
