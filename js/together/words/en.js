// What every game played with friends says in the same way, in English. game: its name. pair: whether the game is only for two.
// robot: 'against' or 'with', in the games that the computer plays too (js/together/home.js).

export default (game, { pair = false, robot = null } = {}) => ({
  ask: robot ? 'How do you want to play?' : `On your own or with ${pair ? 'a friend' : 'friends'}?`,
  ...(robot && { robot: { against: 'Against the computer', with: 'With the computer' }[robot], robots: ['CuriousRobot', 'GigglyRobot', 'DreamyRobot', 'ChattyRobot', 'BraveRobot', 'PlayfulRobot'] }),
  alone: 'On my own', together: pair ? 'With a friend' : 'With friends', have: 'I have a code',
  enter: 'Type the code of the invitation', digits: 'It has six digits.', go: 'Join', back: 'Back',
  coming: 'Joining…', again: 'Try again',
  problems: {
    none: `That code does not open any game of ${game}. Check the code and the game with whoever invited you.`,
    started: 'That game has already started. Ask for an invitation to the next one.',
    full: 'That game is already full.',
    busy: 'A lot of people are joining at the same time. Try again in a minute.',
    rules: 'One of the devices still has the old version of the game. Close the page on all of them and open it again.',
    offline: 'The game could not be reached. Check your internet connection and try again.',
    over: `The game with your ${pair ? 'friend' : 'friends'} is over.`,
    left: 'You left the game. The same invitation takes you back.',
  },

  waiting: 'Waiting room',
  invite: n => n === 0 ? 'Everyone is here!' : n === 1 ? pair ? 'Invite a friend' : 'Invite one more friend' : `Invite up to ${n} friends`,
  code: 'Invitation code', send: 'Send the invitation', copied: 'Invitation copied',
  message: code => `Play ${game} with me! The invitation code is ${code}.`,
  you: 'You', in: 'Here', free: 'Free seat',
  came: who => `${who} is here.`, went: who => `${who} left.`,
  safe: 'Only people with the invitation can join. There is no chat: you only see the random names.',
  start: n => `Start with ${n}`,
  host: who => `${who} starts the game when everyone is here.`,

  left: 'left',
  sending: 'Just a moment…', trouble: 'No connection. Trying again…',
  over: 'End of the game',
  more: 'Play again', leave: 'Leave',
  wants: names => `${names.join(' and ')} ${names.length > 1 ? 'want' : 'wants'} to play again.`,
});
