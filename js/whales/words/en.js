// Everything Times Table Ahoy says in English.

const whales = ['the blue whale', 'the sperm whale', 'the humpback whale', 'the calf'];

export default {
  how: seconds => `Four whales are hiding in this sea. Every square is a sum: get it right and you look into that square with the spyglass. You have ${seconds} seconds for each sum.`,
  start: 'Set sail', another: 'Sail to another sea', table: 'My times table',
  have: (n, all) => n ? `In your times table: ${n} of ${all} sums` : 'Your times table is still empty.',
  step: (n, all) => `Whales: ${n} of ${all}`,

  where: 'Where will you look?',
  hint: 'Tap a square. The sum is the number of its row times the number of its column.',
  signs: 'Bubbles mean that there is a whale right next to them.',
  ask: (a, b) => `What is ${a} × ${b}?`,
  stakes: 'Get it right and you look into that square.',

  right: sum => `Right! ${sum}.`,
  empty: 'Only waves here.',
  bubbles: 'Bubbles: there is a whale right next to them!',
  part: 'It’s a whale! The rest of it is right next to this square.',
  found: i => `You found ${whales[i]}!`,
  alone: 'Whales never touch, so there are no others around it.',
  fog: 'Fog has covered that square. Go back after the next sum.',
  again: 'Never mind: you can try again.',
  onward: 'Choose another square.',

  done: 'You found all four whales!',
  score: (right, all) => right === all ? `You did ${all} sums and got them all right. What sharp eyes!` : `You did ${all} sums and got ${right} right.`,
  added: n => `Your times table has ${n} more ${n === 1 ? 'sum' : 'sums'}.`,
  whole: 'You know the whole times table!',
  wholeBody: (n, right, total) => `You got all ${n} sums in your times table right. In the whole game that was ${right} right answers out of ${total}. Well done! You can go on looking for whales whenever you like.`,

  look: 'The sums you have got right are kept here.',
  review: n => n === 1 ? 'The <b>?</b> is a sum you missed. It will come up again.' : 'Each <b>?</b> is a sum you missed. They will come up again.',
  times: 'Times table: rows times columns', missed: 'to practise', missing: 'still to find',
  ready: 'Back',

  // For people who listen to the screen.
  sea: 'The sea: six rows and six columns of squares',
  squares: { empty: 'only waves', bubbles: 'bubbles', part: 'part of a whale', found: 'a whole whale', fog: 'fog, for now', looking: 'the square you chose', closed: '' },
};
