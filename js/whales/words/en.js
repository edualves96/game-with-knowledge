// Everything Times Table Ahoy says in English.

import { SUMS } from '../together.js';
import shared from '../../together/words/en.js';

const whales = ['the blue whale', 'the sperm whale', 'the humpback whale', 'the calf'], yours = whales.map(name => name.replace('the', 'your'));
const some = n => `${n} ${n === 1 ? 'whale' : 'whales'}`, sums = n => `${n} ${n === 1 ? 'sum' : 'sums'}`;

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

  // With a friend. who: a random name, such as SpeedyPenguin. i: which of the four whales.
  friends: {
    ...shared('Times Table Ahoy', { pair: true, robot: 'against' }),
    about: 'With a friend, each of you hides your own whales and looks for the other’s, with sums for your own age. Your times table is kept.',
    how: `Each of you hides four whales and looks for the other’s, both at the same time. You have ${SUMS} sums each, so there is no need to hurry.`,
    needed: 'You need one friend.',

    hide: 'Hide your whales',
    hideHow: 'Tap a whale and then the place where it goes. Tap it again to turn it.',
    hideTap: 'They are in random places now. Move any you like.',
    hidden: 'Leave them here', shuffle: 'Shuffle',
    picked: i => `You chose ${whales[i]}. Where does it go?`,
    moved: i => `You moved ${whales[i]}.`,
    pickFirst: 'Tap a whale first.',
    noRoom: i => `There is no room for ${whales[i]} there: whales never touch.`,
    waitHide: who => `${who} is still hiding the whales`,
    waitHideAbout: n => `After that, you each have ${sums(n)} to find the other’s whales.`,

    search: who => `The whales of ${who} are in this sea. The sum is the number of the row times the number of the column.`,
    sums: n => `${sums(n)} left`,
    whales: some,
    noMore: 'You have no more sums',
    onward: 'Continue',
    rest: who => `${who} is still looking`,
    restAbout: (who, n, all) => `You found ${some(n)} with ${sums(all)}. This is your sea, and the circles are the places where ${who} has already seen a whale.`,
    news: { hidden: who => `${who} has hidden the whales`, whole: (who, i) => `${who} found ${yours[i]}`, finished: who => `${who} has finished looking`, away: who => `${who} left`, back: who => `${who} is back` },

    whoWon: who => `${who} won!`, youWon: 'You won!', draw: 'It’s a draw!',
    did: (n, all) => `${some(n)}, ${sums(all)}`,
    fewer: 'You found the same whales, and whoever needed fewer sums wins.',
    both: (right, all) => `Together you got <b>${right} of ${all}</b> sums right.`,
    practise: 'To practise',

    sea: 'Your sea: six rows and six columns of squares',
    square: (row, col, i, seen) => `row ${row}, column ${col}: ${i < 0 ? 'only water' : whales[i]}${seen ? ', already seen' : ''}`,
  },

  // For people who listen to the screen.
  sea: 'The sea: six rows and six columns of squares',
  squares: { empty: 'only waves', bubbles: 'bubbles', part: 'part of a whale', found: 'a whole whale', fog: 'fog, for now', looking: 'the square you chose', closed: '' },
};
