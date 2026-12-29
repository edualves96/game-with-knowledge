// Everything Isle of Answers says in English.

import shared from '../../together/words/en.js';

const goods = { wood: 'wood', stone: 'stone', wheat: 'wheat' };
const kinds = { harbour: 'harbour', wood: 'forest', stone: 'mountain', wheat: 'wheat field' };
const list = new Intl.ListFormat('en');
const some = (n, good) => `${n} ${goods[good]}`;
const all = what => list.format(Object.entries(what).map(([good, n]) => some(n, good)));
const names = ['Arrival Island', 'Middle Island', 'Great Island'];
const island = n => `${names[Math.min(n, 3) - 1]}${n > 3 ? ` ${n - 2}` : ''}`;

const housesOf = n => n === 1 ? '1 house' : `${n} houses`;

export default {
  goods, some, island,
  kind: id => kinds[id][0].toUpperCase() + kinds[id].slice(1),

  how: seconds => `Every land has a subject. A right answer gives you wood, stone or wheat, and with them you make paths and houses. You have ${seconds} seconds for each question.`,
  have: (n, all) => `Houses on this island: ${n} of ${all}`,
  gives: { harbour: n => `Get it right and the boat brings ${n} of whatever you want.`, land: (n, good) => `A right answer gives you ${some(n, good)}.` },
  shines: 'It is shining, so that is already double.',
  home: 'That counts your house here.',
  answer: 'Answer',
  plant: 'Get one right here and you plant your flag. Then you can build a house.',
  house: 'Build a house', path: 'Make a path',
  needs: what => `You still need ${all(what)}.`,
  noPath: 'There is no path to this land yet.',
  far: 'It is far away. Open a land next to it first.',
  built: 'The house is ready!', opened: 'The path is ready!',
  walking: 'On the way…',

  stakes: { harbour: n => `Get it right and you choose ${n} wood, stone or wheat. Get it wrong and you lose nothing.`, land: (n, good) => `Get it right and you get ${some(n, good)}. Get it wrong and you lose nothing.` },
  got: (n, good) => `Right! You got ${some(n, good)}.`,
  planted: 'And you planted your flag.',
  boat: n => `Right! The boat brought ${n}. What do you want?`,
  onward: 'Continue',

  full: 'Every land has a house!',
  fullBody: (n, asked) => `${island(n)}: you filled it with <b>${asked} questions</b>.`,
  next: (n, lands) => `Now the boat takes you to a bigger island: <b>${island(n)}</b>, with ${lands} lands. What you have comes with you.`,
  another: (n, lands) => `If you want to go on, another one is waiting: <b>${island(n)}</b>, with ${lands} lands.`,
  whole: 'You filled all three islands!',
  wholeBody: (houses, right, total) => `You built ${houses} houses and got ${right} of ${total} questions right. Well done!`,
  sail: 'Set sail',

  // Playing with friends. good: nothing if it was the boat that brought it.
  friends: {
    ...shared('Isle of Answers', { robot: 'with' }),
    about: 'With friends, you all share one island and fill it together, and everyone gets questions for their own age. Your own island stays saved.',
    how: 'You all answer at the same time, and whatever each of you gets belongs to everyone. You win together if every land has a house before the questions run out.',
    needed: 'You need at least one friend.',

    questions: n => n === 0 ? 'No more questions' : n === 1 ? '1 question left' : `${n} questions left`,
    built: housesOf,
    gives: { harbour: n => `Get it right and the boat brings ${n} of what you all need most.`, land: (n, good) => `A right answer adds ${some(n, good)} to the shared pile.` },
    home: 'That counts the house that is there.',
    plant: 'When someone gets one right here, they plant a flag. Then a house can be built.',
    last: names => `There are no more questions.${names.length ? ` ${list.format(names)} ${names.length > 1 ? 'are' : 'is'} still answering.` : ''}`,
    stakes: { harbour: n => `Get it right and the boat brings ${n} of what you all need most. Get it wrong and nobody loses anything.`, land: (n, good) => `Get it right and you add ${some(n, good)} to the shared pile. Get it wrong and nobody loses anything.` },
    got: (n, good) => good ? `Right! You added ${some(n, good)} to the shared pile.` : `Right! The boat brought ${n} of what you all needed most.`,
    returned: 'You were away for a while, so someone else can have that question now.',
    faster: 'Someone was faster and used what it takes.',
    news: { house: who => `${who} built a house`, path: who => `${who} made a path`, away: who => `${who} left`, back: who => `${who} is back` },

    full: 'You filled the island!',
    fullBody: (lands, left) => `All ${lands} lands have a house${left ? `, with ${left === 1 ? '1 question' : `${left} questions`} to spare` : ''}.`,
    ended: 'No more questions!',
    endedBody: (n, lands) => `Together you built <b>${n} of ${lands}</b> houses.`,
    both: (right, all) => `You got <b>${right} of ${all}</b> questions right.`,
    did: (built, right) => `${housesOf(built)}, ${right} right`,
    learn: 'To remember',
  },

  // For whoever hears the screen.
  land: (kind, subject, { star, house, flag, there }) => [`${kinds[kind]}, ${subject}`, star && 'shining', house ? 'with a house' : flag && 'with a flag', !there && 'no path yet'].filter(Boolean).join(', '),
  map: 'The lands of the island',
};
