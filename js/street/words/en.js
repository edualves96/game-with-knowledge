// Everything Sum Street says in English. The sums are made in js/street/sums.js, and their codes are here in "sums".

// Each shop: its name; something cheap, one and many; and something dear, one and many.
const shops = {
  bakery: ['bakery', 'loaf', 'loaves', 'a birthday cake', 'birthday cakes'],
  fish: ['fish shop', 'sardine', 'sardines', 'a lobster', 'lobsters'],
  flowers: ['flower shop', 'rose', 'roses', 'a bouquet', 'bouquets'],
  books: ['bookshop', 'notebook', 'notebooks', 'a dictionary', 'dictionaries'],
  fruit: ['fruit shop', 'apple', 'apples', 'a fruit basket', 'fruit baskets'],
  music: ['music shop', 'whistle', 'whistles', 'a guitar', 'guitars'],
  cheese: ['cheese shop', 'yoghurt', 'yoghurts', 'a mountain cheese', 'mountain cheeses'],
  toys: ['toy shop', 'marble', 'marbles', 'a wooden train', 'wooden trains'],
  icecream: ['ice cream shop', 'ice cream', 'ice creams', 'an ice cream cake', 'ice cream cakes'],
  hats: ['hat shop', 'ribbon', 'ribbons', 'a hat', 'hats'],
  cafe: ['café', 'cup of tea', 'cups of tea', 'a teapot', 'teapots'],
  pottery: ['pottery', 'tile', 'tiles', 'a vase', 'vases'],
  bikes: ['bike shop', 'bell', 'bells', 'a bicycle', 'bicycles'],
  clocks: ['clock shop', 'battery', 'batteries', 'a watch', 'watches'],
  tools: ['tool shop', 'paintbrush', 'paintbrushes', 'a drill', 'drills'],
  chocolate: ['chocolate shop', 'chocolate', 'chocolates', 'an Easter egg', 'Easter eggs'],
  sports: ['sports shop', 'tennis ball', 'tennis balls', 'a skateboard', 'skateboards'],
  kiosk: ['kiosk', 'postcard', 'postcards', 'an umbrella', 'umbrellas'],
};

const name = id => shops[id][0], the = id => `the ${name(id)}`, The = id => `The ${name(id)}`;
const capital = text => text[0].toUpperCase() + text.slice(1);
const one = id => shops[id][1], many = id => shops[id][2], dear = id => shops[id][3], dears = id => shops[id][4];

const number = n => n.toLocaleString('en-US', { maximumFractionDigits: 2 });
const euro = (cents, exact = cents % 100 !== 0) => `€${(cents / 100).toLocaleString('en-US', { minimumFractionDigits: exact ? 2 : 0 })}`;
const coins = n => n === 1 ? '1 coin' : `${number(n)} coins`;
const people = ['You', 'Ana', 'Rui'], person = who => people[who];
const share = { 2: 'half', 3: 'a third', 4: 'a quarter', 5: 'a fifth', 6: 'a sixth', 8: 'an eighth' };
const streets = ['Sum Street', 'Small Change Lane', 'Times Table Avenue', 'Big Number Square'];
const street = n => `${streets[(n - 1) % 4]}${n > 4 ? ` ${Math.ceil(n / 4)}` : ''}`;
const lose = (fee, payee) => fee ? `you pay ${payee} ${coins(fee)}` : 'you lose nothing';
const shopsOf = n => n === 1 ? '1 shop' : `${n} shops`;

export default {
  name, the, The, coins, people, street, number, euro, divide: '÷',

  how: (seconds, throws) => `Throw the die and walk round the street. Get a sum right and you buy a shop or earn a tip. A day has ${throws} throws, and you have ${seconds} seconds for each sum.`,
  start: 'Start the first day',
  another: n => `Start day ${n}`,
  have: (n, all) => n ? `You have <b>${n} of the ${all}</b> shops on this street.` : `You have none of the ${all} shops on this street yet.`,
  before: n => `On the streets before this one you have <b>${shopsOf(n)}</b> more.`,
  forSale: 'For sale',
  best: n => `Your best day: <b>${coins(n)}</b>.`,

  day: n => `Day ${n}`,
  again: 'Throw again',
  standing: id => `You are by ${the(id)}.`,
  left: n => n === 1 ? 'This is the last throw of the day.' : `${n} throws until the end of the day.`,
  roll: 'Throw the die', rolling: 'Throwing…', walking: n => `It is a ${n}!`,
  ahead: list => `Ahead of you: ${list.map(({ steps, shop, price, owner, who }) => `${steps}, ${name(shop)}, ${owner === null ? `for sale for ${coins(price)}` : owner ? `${who ?? person(owner)}’s` : 'yours'}`).join('; ')}.`,

  forSaleNow: (n, id) => `It is a ${n}! ${The(id)} is for sale`,
  arrived: (n, id, owner) => `It is a ${n}! You are at ${owner ? `${person(owner)}’s` : 'your'} ${name(id)}`,
  offer: price => `It costs ${coins(price)}. When Ana and Rui go shopping there, they will pay you.`,
  tooDear: (price, have, tip) => `It costs ${coins(price)} and you ${have ? `only have ${number(have)}` : 'have none'}. Help the builders with a sum and you get a tip of ${coins(tip)}.`,
  payee: who => people[who],
  help: (tip, fee, payee) => `There is a queue at the till. Get the sum right and you get a tip of ${coins(tip)}. Get it wrong and ${lose(fee, payee)}.`,
  works: (tip, fee, payee) => `There is building work at this shop. Get the sum right and you get a tip of ${coins(tip)}. Get it wrong and ${lose(fee, payee)}.`,
  serve: sale => `Customers are waiting. Do the sum and you earn ${coins(sale)}.`,
  buy: 'Buy it', pass: 'Walk on', helpNow: 'Help', serveNow: 'Serve them',

  fromBefore: 'You missed this one on another day.',
  stakesBuy: id => `Get it right and ${the(id)} is yours. Get it wrong and it stays for sale.`,
  stakes: (n, fee, payee) => `Get it right and you earn ${coins(n)}. Get it wrong and ${lose(fee, payee)}.`,
  bought: id => `Right! ${The(id)} is yours.`,
  earned: n => `Right! You earned ${coins(n)}.`,
  feePaid: (n, payee) => `You paid ${payee} ${coins(n)}.`,
  steps: 'This is how it goes:',
  stillForSale: id => `${The(id)} is still for sale.`,
  paid: (who, id, n) => `${person(who)} went to your ${name(id)} and paid ${coins(n)}.`,
  took: (who, id) => `${person(who)} bought ${the(id)}.`,
  endDay: 'End the day',
  onward: 'Continue',

  report: {
    title: n => `End of day ${n}`,
    earned: (all, sales) => !all ? 'You earned no coins today. There will be more customers tomorrow.' : `Today you earned <b>${coins(all)}</b>${!sales ? '' : sales === all ? ', all from your shops' : `, ${number(sales)} of them from your shops`}.`,
    fees: n => `You paid ${coins(n)} for wrong answers in the neighbours’ shops.`,
    record: 'That was your best day!',
    learn: 'Sums to practise',
    back: 'They will come back from tomorrow on.',
  },
  full: 'No more plots for sale!',
  fullBody: (n, mine, all) => `${street(n)}: you ended up with <b>${mine} of the ${all}</b> shops, and they are yours for good.`,
  next: (n, all) => `Now a new and bigger street opens: <b>${street(n)}</b>, with ${all} plots. The prices are higher, and the sums are harder.`,
  bring: n => `You take your coins along and get <b>${number(n)}</b> more to begin with.`,
  move: 'Go there',
  whole: 'Four full streets!',
  wholeBody: (days, shops, right, total) => `In ${days} days you ended up with <b>${shopsOf(shops)}</b> and got <b>${right} of ${total}</b> sums right.`,
  wholeNext: (n, all) => `The city keeps growing. The next one is <b>${street(n)}</b>, with ${all} plots.`,

  // Playing with friends. who: the name of whoever is playing, or nothing for Ana.
  friends: {
    ask: 'On your own or with friends?',
    about: 'With friends, you all share one street, and everyone gets sums for their own age. Your own street stays saved.',
    alone: 'On my own', together: 'With friends', have: 'I have a code',
    enter: 'Type the code of the invitation', digits: 'It has six digits.', go: 'Join', back: 'Back',
    coming: 'Joining…', again: 'Try again',
    problems: {
      none: 'That code does not open any game. Check it with whoever invited you.',
      started: 'That game has already started. Ask for an invitation to the next one.',
      full: 'That game is already full.',
      busy: 'A lot of people are joining at the same time. Try again in a minute.',
      rules: 'One of the devices still has the old version of the game. Close the page on all of them and open it again.',
      offline: 'The game could not be reached. Check your internet connection and try again.',
      over: 'The game with your friends is over.',
      left: 'You left the game. The same invitation takes you back.',
    },

    waiting: 'Waiting room',
    invite: n => n === 0 ? 'Everyone is here!' : n === 1 ? 'Invite one more friend' : `Invite up to ${n} friends`,
    code: 'Invitation code', send: 'Send the invitation', copied: 'Invitation copied',
    message: code => `Play Sum Street with me! The invitation code is ${code}.`,
    you: 'You', in: 'Here', free: 'Free seat',
    came: who => `${who} is here.`, went: who => `${who} left.`,
    how: throws => `Everyone throws the die ${throws} times. Whoever has the most shops wins.`,
    safe: 'Only people with the invitation can join. There is no chat: you only see the random names.',
    needed: 'You need at least one friend. If there are only two of you, Ana plays too.',
    start: n => `Start with ${n}`,
    host: who => `${who} starts the game when everyone is here.`,

    round: (n, all) => `Round ${n} of ${all}`,
    yours: 'It is your turn',
    offer: (price, visit) => `It costs ${coins(price)}. Every time someone stops there, you earn ${coins(visit)}.`,
    arrived: (n, id, who) => `It is a ${n}! You are at ${who ?? 'Ana'}’s ${name(id)}`,
    payee: who => who ?? 'Ana',
    help: (tip, visit, fee, who) => `There is a queue at the till. Get the sum right and you earn ${coins(tip)}, and ${who ?? 'Ana'} earns ${number(visit)}. Get it wrong and ${lose(fee, who ?? 'Ana')}.`,

    turn: who => `It is ${who ?? 'Ana'}’s turn`,
    rolled: n => `It is a ${n}!`,
    sum: who => `${who} is doing a sum`,
    ifBuys: id => `If it is right, ${the(id)} is theirs.`,
    // payee: nothing if it is you who gets the coins.
    ifEarns: (n, fee, payee) => `If it is right, they earn ${coins(n)}.${fee ? ` If not, they pay ${payee ?? 'you'} ${coins(fee)}.` : ''}`,
    bought: (who, id) => `${who ?? 'Ana'} got ${the(id)}!`,
    earned: (who, n) => `${who ? `${who} got it right and` : 'Ana'} earned ${coins(n)}.`,
    missed: who => `${who} did not get it this time.`,
    paid: (n, payee) => `They paid ${payee ?? 'you'} ${coins(n)}.`,
    passed: who => `${who ?? 'Ana'} walked on.`,
    visit: (id, n) => `The visit to your ${name(id)} earned you ${coins(n)}.`,
    gone: who => `${who} is not here. The game is playing for them.`,
    left: 'left',
    away: 'The game is playing for you', awayAbout: 'You did not touch anything for a while, and your friends did not have to wait.', comeBack: 'Play again',
    while: 'While you wait:', worth: n => `Worth ${coins(n)}`, gained: n => `Right! You earned ${coins(n)}.`,
    sending: 'Just a moment…', trouble: 'No connection. Trying again…',

    over: 'End of the game',
    won: who => `${who ?? 'Ana'} has the most shops!`, youWon: 'You have the most shops!', draw: 'It is a draw!',
    shops: shopsOf, shopsAnd: (n, c) => `${shopsOf(n)} and ${coins(c)}`,
    both: (right, all) => `Together you got <b>${right} of ${all}</b> sums right.`,
    practise: 'To practise',
    more: 'Play again', leave: 'Leave',
    wants: names => `${names.join(' and ')} ${names.length > 1 ? 'want' : 'wants'} to play again.`,
  },

  // id: the shop where the sum comes up.
  sums: {
    sold: id => (a, b) => `The shop sold ${number(a)} ${many(id)} in the morning and ${number(b)} in the afternoon. How many did it sell in all?`,
    left: id => (a, b) => `There were ${number(a)} ${many(id)}, and ${number(b)} were sold. How many are left?`,
    change: () => (bill, given) => `The bill is ${euro(bill)}. The customer gives you ${euro(given)}. How much change do you give back?`,
    missing: () => (part, bill) => `The bill is ${euro(bill)}. The customer has given you ${euro(part)} so far. How much is missing?`,
    boxes: id => (a, b) => `Each box holds ${a} ${many(id)}. How many are there in ${b} boxes?`,
    coins: () => (value, n) => `The customer pays with ${n} ${value === 200 ? 'coins' : 'notes'} of ${euro(value)}. How much money is that?`,
    bags: () => (price, n) => `Each bag costs ${euro(price)}. How much do ${n} bags cost?`,
    each: id => (price, n) => `Each ${one(id)} costs ${euro(price)}. How much do ${n} cost?`,
    crates: id => (price, n) => `The shop sold ${n} ${dears(id)} at ${euro(price)} each. How much did it take?`,
    twice: id => a => `One customer takes ${a} ${many(id)}. The next one takes double. How many is that?`,
    share: id => (all, k) => `You want to share ${all} ${many(id)} between ${k} equal bags. How many go in each bag?`,
    two: () => (a, b) => `The customer takes two things, one for ${euro(a)} and one for ${euro(b)}. How much is the bill?`,
    part: id => (k, price) => `${capital(dear(id))} used to cost ${euro(price)}. Today it costs ${share[k]} of that. How much is it now?`,
    off: id => (p, price) => `${capital(dear(id))} costs ${euro(price)}, with ${p}% off. How much do you pay?`,
    up: id => (p, price) => `${capital(dear(id))} used to cost ${euro(price)}, and went up by ${p}%. How much is it now?`,
    of: id => (p, n) => `Today ${number(n)} customers came, and ${p}% of them bought ${many(id)}. How many customers is that?`,
    dropped: id => (from, to) => `The price of ${dear(id)} went down from ${euro(from)} to ${euro(to)}. What was the discount, as a percentage?`,
    rate: id => (a, total, b) => `${capital(`${a} ${many(id)}`)} cost ${euro(total)}. How much do ${b} cost?`,
    average: id => (a, b, c) => `In three days the shop sold ${a}, ${b} and ${c} ${many(id)}. What was the average per day?`,
    equal: id => (n, extra, total) => `A customer took ${n} ${many(id)} and a bag for ${euro(extra)}, and paid ${euro(total)}. How much was each ${one(id)}?`,
    fraction: id => (a, b, n) => `The shop had ${n} ${many(id)} and sold ${a}/${b} of them. How many did it sell?`,
    twoOff: id => (p, q, price) => `${capital(dear(id))} costs ${euro(price)}. It has ${p}% off and, at the till, another ${q}% off the new price. How much do you pay?`,
    was: id => (p, now) => `With ${p}% off, ${dear(id)} costs ${euro(now)}. How much was it before?`,
    vat: id => (p, price) => `Without VAT, ${dear(id)} costs ${euro(price)}. How much is it with ${p}% VAT?`,
    margin: id => (paid, price) => `The shop buys ${dear(id)} for ${euro(paid)} and sells it for ${euro(price)}. What is the profit, as a percentage of what it paid?`,
    interest: () => (sum, p, years) => `The shop puts ${euro(sum)} in the bank at ${p}% a year, simple interest. How much interest is that in ${years} years?`,
    split: () => (total, n) => `The bill is ${euro(total)}, and ${n} friends share it equally. How much does each one pay?`,
    goal: () => (mean, a, b, c) => `The shop wants an average of ${mean} customers a day. In three days ${a}, ${b} and ${c} came. How many must come on the fourth day?`,

    bricks: () => (a, b) => `${a} red bricks and ${b} yellow ones have arrived. How many are there in all?`,
    wall: () => (all, done) => `A wall takes ${all} bricks. ${done} are already there. How many are missing?`,
    fence: () => side => `The plot is a square with sides of ${side} m. How many metres of fence go around it?`,
    area: () => (w, h) => `The plot is a rectangle of ${w} m by ${h} m. What is its area?`,
    around: () => (w, h) => `The plot is a rectangle of ${w} m by ${h} m. How many metres of fence go around it?`,
    triangle: () => (b, h) => `The plot is a triangle with a base of ${b} m and a height of ${h} m. What is its area?`,
    floor: () => (w, h, price) => `The floor is ${w} m by ${h} m, and each square metre costs ${euro(price)}. How much does the whole floor cost?`,
    scale: () => (mm, k) => `On a plan at a scale of 1:${k}, a wall is ${number(mm / 10)} cm long. How many metres is it in real life?`,

    buy: id => (have, price) => `You have ${coins(have)} and ${the(id)} costs ${number(price)}. How many do you have left?`,
    pay: id => (price, given) => `${The(id)} costs ${coins(price)} and you give ${number(given)}. How many do you get back?`,
    buyOff: id => (p, price) => `${The(id)} costs ${coins(price)}, with ${p}% off today. How many coins do you pay?`,
    minus: () => (a, b) => `What is ${number(a)} − ${number(b)}?`,
  },
};
