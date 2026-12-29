// Everything History Express says in English.

import { EVENTS, yearOf } from '../events.js';
import { TRAINS } from '../together.js';
import shared from '../../together/words/en.js';

// Each event: its name, the short words on the wagon, and a fact.
const events = {
  dinosaurs: ['the end of the dinosaurs', 'End of the dinosaurs', 'A huge asteroid hit the Earth. Only one family of dinosaurs was left: the birds.'],
  people: ['the first appearance of human beings', 'First humans', 'The oldest people we know of lived in Africa, and already used fire.'],
  caves: ['the start of the Côa valley engravings', 'Côa engravings', 'These are thousands of drawings scratched into rocks in Portugal, out in the open. Almost all are of animals.'],
  farming: ['the invention of farming', 'Farming', 'Instead of looking for food, people began to sow wheat and raise animals.'],
  wheel: ['the invention of the wheel', 'The wheel', 'The first wheels were solid wood and very heavy.'],
  writing: ['the invention of writing', 'Writing', 'The Sumerians wrote on clay tablets with a cut reed.'],
  pyramid: ['the building of the Great Pyramid', 'Great Pyramid', 'It was the tallest building in the world for more than 3,800 years.'],
  olympics: ['the start of the Olympic Games in Greece', 'Games of Olympia', 'They were held in Olympia, and at first there was only one event: a race.'],
  democracy: ['the start of democracy in Athens', 'Democracy in Athens', 'Citizens voted on the laws, but women and slaves could not vote.'],
  china: ['the first emperor of China', 'Emperor of China', 'He was buried with thousands of clay soldiers to guard him.'],
  augustus: ['the first emperor of Rome', 'Emperor Augustus', 'His name was Augustus, and the month of August is named after him.'],
  pompeii: ['the destruction of Pompeii', 'Pompeii', 'The volcano Vesuvius covered the city in ash, and it stayed hidden for centuries.'],
  colosseum: ['the opening of the Colosseum in Rome', 'Colosseum', 'It held about 50,000 people, like a big stadium.'],
  rome: ['the fall of Rome', 'Fall of Rome', 'The last emperor of the West, Romulus Augustus, was still a boy.'],
  muslims: ['the arrival of the Muslims in Spain and Portugal', 'Muslims in Iberia', 'Many words in Portuguese and Spanish come from Arabic, such as “azeite”, olive oil.'],
  vikings: ['the arrival of the Vikings in America', 'Vikings in America', 'They got there almost 500 years before Columbus.'],
  portugal: ['the founding of Portugal', 'Founding of Portugal', 'In Zamora, the king of León accepted that Afonso Henriques was a king too.'],
  marcopolo: ['the departure of Marco Polo for China', 'Marco Polo', 'He was 17, and only came home 24 years later.'],
  plague: ['the arrival of the Black Death in Europe', 'Black Death', 'In a few years, it killed about a third of the people in Europe.'],
  aljubarrota: ['the battle of Aljubarrota', 'Aljubarrota', 'Portugal beat Castile. Legend says that a baker fought too, with the shovel of her oven.'],
  machupicchu: ['the building of Machu Picchu', 'Machu Picchu', 'The Incas built this city in the Andes without wheels or iron.'],
  printing: ['the Gutenberg Bible', 'Gutenberg Bible', 'It was the first big book printed in Europe with metal letters that could be used again.'],
  columbus: ['the arrival of Columbus in America', 'Columbus in America', 'He thought he had reached Asia.'],
  india: ['the arrival of Vasco da Gama in India', 'Reaching India', 'The voyage from Lisbon took more than ten months.'],
  brazil: ['the arrival of Cabral in Brazil', 'Reaching Brazil', 'Someone on board told the king of Portugal all about it in a letter.'],
  monalisa: ['the painting of the Mona Lisa', 'Mona Lisa', 'Leonardo da Vinci painted it. It is small: only 77 centimetres tall.'],
  world: ['the first voyage round the world', 'Round the world', 'Five ships set off with Ferdinand Magellan, and only one made it all the way round.'],
  lusiadas: ['the publication of “The Lusiads”', 'The Lusiads', 'In this long poem, Luís de Camões tells the story of Vasco da Gama’s voyage.'],
  jupiter: ['the discovery of the moons of Jupiter', 'Moons of Jupiter', 'Galileo saw four of them with his telescope. Today we know of more than 90.'],
  restoration: ['the return of Portugal’s independence', 'Portugal free again', 'It ended 60 years of Spanish kings. That is why 1 December is a holiday in Portugal.'],
  gravity: ['the law of gravity by Newton', 'Law of gravity', 'The force that makes an apple fall is the same one that holds the Moon near the Earth.'],
  earthquake: ['the great Lisbon earthquake', 'Lisbon earthquake', 'After the shaking came giant waves and fires. The centre was built again, with straight streets.'],
  america: ['the independence of the United States', 'United States', 'They began as 13 British colonies. Today there are 50 states.'],
  balloon: ['the first balloon trip', 'Balloon trip', 'Before any people, a sheep, a duck and a cockerel went up.'],
  france: ['the French Revolution', 'French Revolution', 'The people of Paris stormed the Bastille on 14 July, which is still a holiday in France.'],
  vaccine: ['the first vaccine', 'First vaccine', 'It protected people from smallpox, a disease that no longer exists.'],
  napoleon: ['the defeat of Napoleon at Waterloo', 'Waterloo', 'Napoleon ended his days on an island in the middle of the Atlantic, Saint Helena.'],
  ipiranga: ['the independence of Brazil', 'Birth of Brazil', 'It was declared by Pedro, a son of the king of Portugal.'],
  train: ['the first public railway with steam trains', 'Steam trains', 'It was in England. On the first trip, hundreds of people rode in coal wagons.'],
  photo: ['the first photograph', 'First photograph', 'The camera had to stand still for hours to capture the view from a window.'],
  carregado: ['the first train in Portugal', 'Train in Portugal', 'It went from Lisbon to Carregado, with King Pedro V on board.'],
  darwin: ['the book by Darwin on evolution', 'Darwin’s book', 'Darwin published it more than 20 years after his voyage round the world.'],
  slavery: ['the end of slavery in the United States', 'End of US slavery', 'About 4 million people were set free.'],
  phone: ['the invention of the telephone', 'Telephone', 'The first sentence was for the assistant: “Mr Watson, come here.”'],
  bulb: ['the electric light bulb by Edison', 'Edison’s light bulb', 'It stayed lit for more than 13 hours.'],
  car: ['the first motor car', 'Motor car', 'It had three wheels. Bertha Benz made the first long trip, with her sons.'],
  eiffel: ['the opening of the Eiffel Tower', 'Eiffel Tower', 'It was only meant to stand for 20 years.'],
  vote: ['the right to vote for women in New Zealand', 'Votes for women', 'It was the first country in the world where women could vote.'],
  cinema: ['the first cinema show', 'Cinema', 'It was in Paris, and each film lasted less than a minute.'],
  plane: ['the first aeroplane flight', 'Aeroplane', 'The Wright brothers flew for 12 seconds.'],
  republic: ['the start of the republic in Portugal', 'Republic in Portugal', 'The last king was Manuel II, who went to live in England.'],
  titanic: ['the sinking of the Titanic', 'Titanic', 'It hit an iceberg on its very first voyage.'],
  war: ['the start of the First World War', 'First World War', 'It lasted four years. Portugal joined in 1916.'],
  penicillin: ['the discovery of penicillin', 'Penicillin', 'Alexander Fleming discovered it by chance, in a dish with mould.'],
  pessoa: ['the book “Mensagem” by Fernando Pessoa', 'Pessoa’s book', 'It was the only book in Portuguese that this great poet published in his lifetime.'],
  peace: ['the end of the Second World War', 'End of World War II', 'The United Nations was born that same year, to help countries live in peace.'],
  everest: ['the first climb to the top of Everest', 'Everest', 'Tenzing Norgay, a Sherpa from the Himalayas, and Edmund Hillary, from New Zealand, got there together.'],
  sputnik: ['the first satellite in space', 'Sputnik', 'It was called Sputnik and was the size of a beach ball.'],
  gagarin: ['the trip of the first person in space', 'Gagarin in space', 'Yuri Gagarin went once round the Earth in less than two hours.'],
  bridge: ['the opening of the red bridge in Lisbon', 'Bridge in Lisbon', 'It only got its name, 25 de Abril Bridge, in 1974.'],
  moon: ['the first Moon landing', 'Moon landing', 'The footprints are still there, because there is no wind on the Moon.'],
  april: ['the Carnation Revolution in Portugal', 'Carnation Revolution', 'The soldiers put carnations in their rifles, and Portugal was free again.'],
  europe: ['the entry of Portugal into the EEC', 'Portugal in the EEC', 'It joined on the same day as Spain. The EEC is now called the European Union.'],
  wall: ['the fall of the Berlin Wall', 'Fall of the Wall', 'The wall had split the city in two for 28 years.'],
  web: ['the first website', 'First website', 'It explained what the Web was and how to make a page.'],
  mandela: ['the election of Nelson Mandela', 'President Mandela', 'After 27 years in prison, he became the first Black president of South Africa.'],
  dolly: ['the birth of Dolly the sheep', 'Dolly the sheep', 'She was the first mammal copied from a cell of an adult.'],
  expo: ['the oceans exhibition in Lisbon', 'Lisbon Expo', 'It was called Expo 98. The Oceanarium that was built for it is still there.'],
  euro: ['the arrival of euro notes', 'Euro notes', 'In Portugal, the euro took the place of the escudo.'],
  smartphone: ['the first iPhone', 'First iPhone', 'It had no app store yet: that only came a year later.'],
  champions: ['the European football victory of Portugal', 'Portugal champions', 'Éder scored the goal of the final, against France, in extra time.'],
  covid: ['the start of the covid pandemic', 'Covid pandemic', 'Schools closed, and lessons moved to people’s homes.'],
};

const capital = text => text.replace(/^“?./, start => start.toUpperCase());
const the = id => events[id][0], name = id => the(id).replace(/^the /, '');

// Before there was writing, nobody wrote down dates: we count how long ago it was.
const ago = { dinosaurs: ['66 million years ago', 'about 66 million years ago'], people: ['300,000 years ago', 'about 300,000 years ago'], caves: ['20,000 years ago', 'more than 20,000 years ago'], farming: ['11,000 years ago', 'about 11,000 years ago'] };
const year = id => { const y = yearOf(id); return y < 0 ? `${-y}\u00a0BC` : y < 500 ? `AD\u00a0${y}` : `${y}`; };
const when = id => ago[id]?.[1] ?? `${EVENTS[id].about ? 'around' : 'in'} ${year(id)}`;
// The place between two wagons. The first and the last place have only one neighbour.
const gap = (before, after) => before && after ? `between ${the(before)} and ${the(after)}` : before ? `after ${the(before)}` : `before ${the(after)}`;

const tickets = n => `${n} ${n === 1 ? 'ticket' : 'tickets'}`;

export default {
  name: id => capital(name(id)),
  label: id => events[id][1],
  fact: id => events[id][2],
  date: id => ago[id]?.[0] ?? year(id),
  when: id => `It was ${when(id)}.`,
  eras: { prehistory: 'Prehistory', ancient: 'Ancient times', middle: 'Middle Ages', modern: '15th to 18th century', century19: '19th century', century20: '20th century', century21: '21st century' },

  how: seconds => `Every wagon is an event, and the train carries them in order: the oldest first. When a new wagon arrives, you have ${seconds} seconds to find out where it goes.`,
  start: 'Get the train ready', another: 'Get another train ready', timeline: 'My timeline',
  have: (n, all) => n ? `In your timeline: ${n} of ${all} events` : 'Your timeline is still empty.',
  step: (n, all) => `Wagon ${n} of ${all}`,
  ask: id => `Where does ${the(id)} go?`,
  hint: 'Tap its place in the train.',
  place: (before, after) => capital(gap(before, after)),
  button: 'Put it here', waiting: 'Choose a place',

  right: id => `Right! It was ${when(id)}.`,
  wrong: (id, before, after) => `It was ${when(id)}, ${gap(before, after)}.`,
  onward: 'Continue', leave: 'All aboard!',

  left: 'The train has left!',
  score: (right, all) => right === all ? `All ${all} wagons went in the right place first time. What a trip!` : right ? `You found the right place for ${right} of ${all} wagons.` : 'No wagon in the right place this time, but now you know the dates.',
  added: (n, right) => n === right ? n === 1 ? 'It is new in your timeline.' : 'They are all new in your timeline.' : `${n} ${n === 1 ? 'is' : 'are'} new in your timeline.`,
  whole: 'The timeline is complete!',
  wholeBody: (n, right, total) => `You put all ${n} events in the right place and got ${right} of ${total} wagons right. Well done! You can go on getting trains ready whenever you like.`,
  missing: n => n === 1 ? '1 to find.' : `${n} to find.`,
  look: 'Tap an event to find out more.',
  ready: 'Back',

  // With friends. who: a random name, such as SpeedyPenguin. n: tickets, unless it says otherwise.
  friends: {
    ...shared('History Express', { robot: 'against' }),
    about: 'With friends, the train is the same for everyone, and each of you gets wagons for your own age. Your timeline is kept.',
    how: `You put ${TRAINS} trains in order, one wagon at a time. Finding the right place wins tickets, and whoever has the most at the end wins.`,
    needed: 'You need at least one friend.',

    train: (n, all) => `Train ${n} of ${all}`,
    tickets,
    yours: 'It’s your turn',
    callAbout: n => `Call the next wagon. If you put it in the right place, you win ${tickets(n)}.`,
    call: 'Call the wagon',
    won: n => `You won ${tickets(n)}.`,

    turn: who => `It’s ${who}’s turn`,
    calling: 'The next wagon is almost here.',
    gone: who => `${who} is not here. The game is playing for them.`,
    guessAbout: (who, n) => `It’s ${who}’s turn. If your guess is right, you win ${tickets(n)}.`,
    guessHint: 'Tap the place where you would put it.',
    yourGuess: place => `${place}. This is your guess.`,
    noGuess: 'Your time for guessing is over.',
    placed: who => `${who} got it right!`, missed: who => `${who} missed this time.`,
    auto: 'The game put this wagon in its place.',
    guessed: n => `Your guess was right. You won ${tickets(n)}!`, notGuessed: 'Your guess was not right.',
    another: 'Another one is coming.',
    away: 'The game is playing for you', awayAbout: 'You did not touch anything for a while, and your friends did not have to wait.', comeBack: 'Play again',

    whoWon: who => `${who} has the most tickets!`, youWon: 'You have the most tickets!', draw: 'It’s a draw!',
    both: (right, all) => `Together you put <b>${right} of ${all}</b> wagons in the right place.`,
    learn: 'To remember',
  },

  // For whoever hears the screen.
  train: 'The train, from the oldest to the most recent', latest: 'The last ones you put in the timeline',
  marks: { good: 'just joined', bad: 'this is where it went', chosen: 'The place you chose' },
};
