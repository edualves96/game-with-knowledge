// What Tactical Knowledge says in English when it is played with a friend. The rest is in js/lang/en.js, under "football".

import { HALF, KICKS } from '../together.js';
import shared from '../../together/words/en.js';

const goals = n => `${n} ${n === 1 ? 'goal' : 'goals'}`;

export default {
  ...shared('Tactical Knowledge', { pair: true, robot: 'against' }),
  about: 'With a friend, you each have a team and questions for your own age. Your career is kept.',
  how: `Whoever has the ball chooses a side, and the other chooses the side to close. Then you both answer at the same time. There are ${HALF} questions in each half, and whoever scores the most goals wins.`,
  needed: 'You need a friend.',

  half: (part, n) => `${part === 1 ? '1st' : '2nd'} half, ${n} of ${HALF}`,
  penalties: 'Penalties',
  shootout: (us, them) => `${us} to ${them} on penalties`,
  close: { pass: 'Which side do you close?', shot: 'Which side of the goal do you close?' },
  moves: { pass: 'Close the pass', shot: 'Save the shot' },
  // What is at stake. who: the other one.
  attack: {
    pass: who => `A right answer takes the ball forward, unless ${who} closes that side and is right too.`,
    shot: who => `A right answer is a goal, unless ${who} closes that side and is right too.`,
  },
  defend: {
    pass: who => `${who} has the ball. Close the side they choose and get your answer right, and the ball is yours.`,
    shot: who => `${who} is about to shoot. Close the side they choose and get your answer right, and you save it.`,
  },
  answered: who => `${who} has answered.`,
  thinking: who => `${who} is still thinking.`,
  wait: 'Waiting for the answer',
  right: 'Right!',

  // What happened. closed: whether the defender closed the side of the ball. there: whether the other was there.
  mine: {
    pass: (who, closed, there) => `Great pass!${!there ? '' : closed ? ` ${who} closed that side, but got it wrong.` : ` ${who} closed the other side.`}`,
    goal: (who, closed, there) => `Goal!${!there ? '' : closed ? ` ${who} closed that side, but got it wrong.` : ` ${who} closed the other side.`}`,
    stopped: (who, shot) => `${who} closed that side and was right too. ${shot ? 'The shot was saved.' : 'You lost the ball.'}`,
    missed: (who, shot) => shot ? 'The shot did not go in.' : `You lost the ball to ${who}.`,
  },
  theirs: {
    pass: (who, closed) => closed ? `You guessed the side, but not the answer, and ${who} passed the ball.` : `${who} passed the ball down the other side.`,
    goal: (who, closed) => closed ? `You guessed the side, but not the answer. ${who} scored.` : `${who} shot at the other side. Goal!`,
    stopped: (who, shot) => shot ? 'You guessed the side and saved the shot!' : 'You guessed the side, and the ball is yours!',
    missed: (who, shot, there) => `${there ? `${who} got it wrong` : `${who} is not here right now`}, ${shot ? 'and the shot did not go in.' : 'and the ball is yours.'}`,
  },
  next: {
    half: who => `Half-time! ${who ? `${who} starts` : 'You start'} the second half with the ball.`,
    penalties: `It is a draw, so it goes to penalties: one shot each, in turns, until somebody is ahead. ${KICKS} each, at most.`,
    over: 'And there is the final whistle.',
  },
  onward: 'Continue', end: 'See the result',
  meanwhile: 'The match went on while you were away.',
  news: { away: who => `${who} left`, back: who => `${who} is back` },

  whoWon: who => `${who} won!`, youWon: 'You won!', draw: 'It’s a draw!',
  did: (n, right) => `${goals(n)}, ${right} right`,
  both: (right, all) => `Together you got <b>${right} of ${all}</b> questions right.`,
  learn: 'To learn',
};
