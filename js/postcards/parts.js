// Pieces of screen that are the same alone and with friends (game.js and friends.js): the way, the question, the postcard and what there
// is to learn, and what the map shows with each one.

import { distances, near, wind } from './engine.js';
import { COLOUR, COUNTRIES, PALETTE } from './facts.js';
import { flag } from './flags.js';
import { SHAPES } from './map.js';
import { scene } from './scenes.js';
import { boxOf, outline } from './shapes.js';
import { clockRow } from '../clock.js';
import { T } from '../i18n.js';

export const tint = id => PALETTE[COLOUR[id]];

// W: the texts of the game.
export function createParts(W) {
  const letter = i => 'ABCD'[i], names = ids => [...new Set(ids)].map(id => [id, W.name(id)]);
  const isles = id => SHAPES[id].split('M').length - 1, tall = id => { const [, , w, h] = boxOf(id); return h / w; };

  // The four answers. Once there is a result, only the right one and the one chosen, with their names. from: where you are.
  function answers({ kind, opts }, from, choice, result) {
    const steps = kind === 'find' && !result && distances(from, COUNTRIES);
    const face = {
      find: (id, i) => result ? `<span><b class="letter">${letter(i)}</b> ${W.name(id)}</span>` : `<b>${letter(i)}</b><span class="unseen">, ${W.spot(wind(from, id), steps[id])}</span>`,
      flag: id => result ? `<span class="pair">${flag(id)}${W.name(id)}</span>` : `${flag(id)}<span class="unseen">${W.flags[id]}</span>`,
      shape: id => result ? `<span class="pair">${outline(id)}${W.name(id)}</span>` : `${outline(id)}<span class="unseen">${W.outline(tall(id), isles(id))}</span>`,
      capital: o => { const [id, n] = o.split('.'); return `<span>${W.cities[id][n]}</span>`; },
      language: l => `<span>${W.languages[l]}</span>`,
      river: r => `<span>${W.rivers[r]}</span>`,
    }[kind] ?? (id => `<span>${W.name(id)}</span>`);
    const look = result ? '' : { find: 'letters', flag: 'pictures', shape: 'pictures' }[kind] ?? '';
    return `<div class="answers ${result ? 'told' : look}">${opts.map((o, i) => {
      const mark = !result ? '' : i === result.correct ? 'good' : i === choice ? 'bad' : '';
      if (result && !mark) return '';
      return `<button class="answer ${mark}" data-choice="${i}" ${result ? 'disabled' : ''}>${face(o, i)}${mark ? `<em>${mark === 'good' ? T.correct : T.yourAnswer}</em>` : ''}</button>`;
    }).join('')}</div>`;
  }

  // The countries whose place on the map was missed. missed: such as ['fr.capital', 'it.place'].
  const lost = missed => missed.filter(key => key.endsWith('.place')).map(key => key.split('.')[0]);

  return {
    names, answers, lost,

    ways: ({ at, to, options }) => `<h2 id="pc-title" tabindex="-1">${W.where}</h2>
        <p>${W[near(at).includes(to) ? 'next' : 'hint'](to, wind(at, to))}${options.length === 1 ? ` ${W.only(options[0])}` : ''}</p>
        <div class="ways">${options.map(id => `<button class="btn" data-pc="way:${id}">${W.name(id)}</button>`).join('')}</div>`,

    question: (question, at, to) => `${clockRow()}<h2 id="pc-title">${W.questions[question.kind](question.of)}</h2>${answers(question, at)}<p class="stakes">${question.kind === 'name' ? W.stakesName : W.stakes(question.of, question.of === to)}</p>`,

    postcard: (id, title = 'h3') => `<figure class="postcard"><span class="front">${scene(id)}<span class="stamp">${flag(id)}</span></span><figcaption><${title}>${W.postcard(id)}</${title}><p>${W.facts[id]}</p></figcaption></figure>`,

    // What was missed, with the right answers.
    lessons(missed, title) {
      const R = W.report, places = lost(missed), others = missed.filter(key => !key.endsWith('.place'));
      const lesson = key => {
        const [id, mark] = key.split('.');
        return `<li>${mark === 'flag' ? flag(id) : outline(id, tint(id))}<span>${R[mark](id)}</span></li>`;
      };
      return missed.length ? `<h3>${title}</h3>${places.length ? `<p>${R.places(places)}</p>` : ''}${others.length ? `<ul class="lessons-learnt">${others.map(lesson).join('')}</ul>` : ''}` : '';
    },

    // What the map shows (see atlas.js). named: whether this player gets to see the name of a country.
    views: {
      ways({ at, to, options, path }, named) {
        const unknown = options.filter(id => !named(id));
        return { fit: [at, to, ...options], lit: options, picks: true, box: to, path, names: names([at, to, ...options.filter(named)]), pins: Object.fromEntries(unknown.map(id => [id, '?'])) };
      },
      question({ kind, of, opts }, at, path) {
        const here = names([at]);
        if (kind === 'find') return { fit: opts, lit: opts, picks: true, pins: Object.fromEntries(opts.map((id, i) => [id, letter(i)])), names: here };
        if (kind === 'name') return { fit: [of, at], lit: [of], pins: { [of]: '?' }, names: here };
        if (kind === 'shape') return { fit: path, names: here, path };
        return { fit: [of, at], lit: [of], names: names([at, of]), path };
      },
      // result: { correct, from, delivered }. to: where the postcard was going. path: the way after the answer.
      verdict({ kind, of, opts }, result, to, path) {
        const map = ['find', 'name', 'border'].includes(kind), sure = kind === 'border' ? opts[result.correct] : of;
        const fit = [of, result.from, ...(kind === 'find' ? opts : kind === 'border' ? [opts[result.correct]] : [])];
        return { fit, good: sure, box: result.delivered ?? (map ? null : to), path, names: names([...fit, sure]), party: !!result.delivered };
      },
    },
  };
}
