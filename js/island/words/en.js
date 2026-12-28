// Everything Isle of Answers says in English.

const goods = { wood: 'wood', stone: 'stone', wheat: 'wheat' };
const kinds = { harbour: 'harbour', wood: 'forest', stone: 'mountain', wheat: 'wheat field' };
const list = new Intl.ListFormat('en');
const some = (n, good) => `${n} ${goods[good]}`;
const all = what => list.format(Object.entries(what).map(([good, n]) => some(n, good)));
const names = ['Arrival Island', 'Middle Island', 'Great Island'];
const island = n => `${names[Math.min(n, 3) - 1]}${n > 3 ? ` ${n - 2}` : ''}`;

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

  // For whoever hears the screen.
  land: (kind, subject, { star, house, flag, there }) => [`${kinds[kind]}, ${subject}`, star && 'shining', house ? 'with a house' : flag && 'with a flag', !there && 'no path yet'].filter(Boolean).join(', '),
  map: 'The lands of the island',
};
