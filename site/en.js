// Every word of the web pages in English. The words inside the games are in js/lang/en.js.
// After a change here, run: npm run release
// [these words|learn] become a link to the page "learn" of the same language.

import { BANDS, LINKS, POINTS, RULES } from '../js/config.js';
import { MATCH, STARS, STARS_NEEDED } from '../js/football/config.js';
import { HALF, KICKS } from '../js/football/together.js';
import { DAYS } from '../js/postcards/engine.js';
import { MAPS } from '../js/postcards/facts.js';
import { MOST as POSTIES } from '../js/postcards/together.js';
import { THROWS, plots } from '../js/street/engine.js';
import { MOST as ISLANDERS, QUESTIONS as SHARED } from '../js/island/together.js';
import { MOST, ROUNDS } from '../js/street/together.js';
import { landsOf } from '../js/island/engine.js';
import { ANIMALS } from '../js/footprint/animals.js';
import { CARDS, STEPS } from '../js/footprint/engine.js';
import { ALL } from '../js/express/events.js';
import { FIRST, PLACED } from '../js/express/engine.js';
import { GUESSED, MOST as RIDERS, PLACED as TICKETS, TRAINS } from '../js/express/together.js';
import { TRAILS } from '../js/footprint/together.js';
import { SUMS } from '../js/whales/together.js';
import { SIDE, total as sums } from '../js/whales/engine.js';
import { SLOW, TRIES, read } from '../js/lighthouse/engine.js';
import hidden from '../js/lighthouse/words/en.js';
import words from '../js/lang/en.js';

const HIDDEN = Object.values(hidden.lists).reduce((n, list) => n + read(list).length, 0); // the words of Word Lighthouse

const link = (url, text) => `<a href="${url}">${text}</a>`;
const ages = BANDS.map(b => words.bands[b.id]);
const [six, ten, fourteen, eighteen] = BANDS.map(b => b.seconds);
const times = `${six} seconds for ages 6 to 9, ${ten} for 10 to 13, ${fourteen} for 14 to 17 and ${eighteen} from 18 on`;

export default {
  code: 'en', html: 'en', locale: 'en_GB', label: 'English', path: '', manifest: 'manifest.webmanifest', installed: 'GOK',
  name: words.app,
  skip: 'Skip to the content',
  trouble: ['Updating the games…', 'Please try again in a few minutes.'],
  noscript: 'The games need JavaScript. Turn it on in your browser and open this page again.',

  games: {
    title: 'Choose a game',
    play: 'Play', how: 'How to play',
    town: {
      name: words.title, about: 'Build a town from the Dark Age to the Imperial Age. Every building starts with a question.',
      facts: 'About 2 h 40 min, in one go or a little at a time.',
      picture: 'A town at sunset, with a castle, a library, a windmill and a harbour.',
    },
    football: {
      name: words.football.title, about: 'Go from a village team to the great cup. Every pass, tackle and shot is a question.',
      facts: 'Matches of about 4 minutes. On your own, with a friend or against the computer.',
      picture: 'A football pitch seen from above, where the players are bottle caps with faces.',
    },
    postcards: {
      name: words.postcards.title, about: 'Deliver postcards across Europe and Africa. Every right answer takes you to the next country.',
      facts: 'Trips of about 4 minutes. On your own, with friends or against the computer.',
      picture: 'A map of Europe with a wooden postie, the way travelled so far and a red mailbox.',
    },
    street: {
      name: words.street.title, about: 'Throw the die, walk round the street and buy the shops. Every purchase and every customer is a sum.',
      facts: 'Days of about 4 minutes. On your own or with friends.',
      picture: 'A round street seen from above, with shops, plots for sale, a die in the middle and three wooden people out for a walk.',
    },
    island: {
      name: words.island.title, about: 'Every land of the island has a subject. Get it right, collect wood, stone and wheat, and make paths and houses.',
      facts: 'Islands of about 5 to 10 minutes. On your own, with friends or with the computer.',
      picture: 'A green island seen from above, with forests, mountains, wheat fields, houses with red roofs and a boat in the harbour.',
    },
    footprint: {
      name: words.footprint.title, about: 'Read the clue and turn over the animals that are not like that, until one is left: the one that made the footprint.',
      facts: 'Footprints of about 2 minutes. On your own, with a friend or with the computer.',
      picture: 'Cards with animal faces in a clearing. Two are turned over and have a footprint on the back.',
    },
    express: {
      name: words.express.title, about: 'Find out where each wagon goes, from the oldest to the most recent, and fill in your timeline.',
      facts: 'Trains of about 2 minutes. On your own, with friends or against the computer.',
      picture: 'A red train between green hills, with wagons that carry a pyramid, a sailing ship and the Eiffel Tower. One place is empty and has a question mark.',
    },
    whales: {
      name: words.whales.title, about: 'Every square of the sea is a sum from the times table. Get it right and look inside: four whales are hiding.',
      facts: 'Seas of about 3 minutes. On your own, with a friend or against the computer.',
      picture: 'A sea divided into squares, with numbers above and beside it. There is a blue whale, part of another whale, bubbles, and a yellow square with a question mark.',
    },
    lighthouse: {
      name: words.lighthouse.title, about: 'Find the hidden word from a clue. The lamps tell you which letters are right.',
      facts: 'A new word every day, and more to practise.',
      picture: 'A lighthouse with red and white stripes, at night. In its light there are two rows of lamps with letters: some lit, some half lit and some off.',
    },
    next: { name: 'Next game', about: 'Still a secret.' },
  },

  ranking: {
    title: 'One ranking for all the games',
    about: 'Start a game and you get a random name, such as CrazyNapkin. Every right answer gives you points.',
  },

  calm: {
    title: 'Made to be calm',
    facts: questions => [
      ['Nothing to buy', 'There are no ads, no accounts and no way to pay to win.'],
      ['Questions for your age', `Choose ${ages[0]}, ${ages[1]}, ${ages[2]} or ${ages[3]}, and the questions change to match.`],
      ['Time to think', `Each question gives you from ${eighteen} to ${six} seconds, depending on your age. Between questions, stop whenever you like and carry on another day.`],
      [`More than ${questions} questions`, 'Geography, history, science, art and music, sport, nature and numbers.'],
    ],
    install: 'Install on this device',
  },

  footer: {
    label: 'More pages',
    games: 'All games',
    code: 'See the code',
    note: 'Our games are inspired by well-known video games and board games, with a learning twist. We are an independent project, not connected to the makers of those games.',
  },

  pages: {
    home: {
      slug: '',
      title: 'Free General Knowledge Games Online | Game With Knowledge',
      description: 'Free educational games for ages 6 and up. Build a town, make it in football, travel across Europe and Africa or fill a street with shops.',
      heading: 'General knowledge games where what you know takes you further',
      intro: 'Build a town, make it in football, deliver postcards across Europe and Africa, buy shops, fill an island with houses, follow animal footprints, put history in order, look for whales with the times tables or find the word of the day. Free educational games with no ads, for ages 6 and up.',
      picture: 'A town on a green hill, with peg-doll villagers playing football beside it.',
      faq: 'Frequently asked questions',
      questions: [
        ['Is it really free?', 'Yes. There is nothing to buy and there are no ads.'],
        ['Are these educational games?', 'Yes. You practise geography, history, science, art, sport, nature and sums while you play. See [what each age learns|learn].'],
        ['What are the questions like?', 'They go from very easy to really hard. Here are [100 of them, with the answers|questions].'],
        ['Can I change how hard the questions are?', 'Yes, in the menu of each game, by choosing another age. That starts the game from the beginning.'],
        ['How long do I have to answer?', `It depends on the age you chose: ${times}. If you need more time to read, the menu of each game gives you double. When the time runs out, it counts as a wrong answer. The time keeps running if you close the game in the middle of a question, so stop between two.`],
        ['Can I choose the subjects of the questions?', `Yes, in the menu of Age of Quests, ${words.football.title} and ${words.island.title}: only history, for example, or history and science. It is the same for all three and you can change it whenever you like. ${words.postcards.title} is always about geography, ${words.street.title} is all sums, ${words.footprint.title} is all animals, ${words.express.title} is all history, ${words.whales.title} is all times tables and ${words.lighthouse.title} is all words. For homework, there are [links with the subjects, the age and the time already chosen|teachers].`],
        ['Do the games share questions?', `Age of Quests, ${words.football.title} and ${words.island.title} use the same ones, but each first gives you those you have not seen in the others. The ones in ${words.postcards.title} are different: they come from the map. The sums in ${words.street.title} are made on the spot, ${words.footprint.title} has clues instead of questions, ${words.express.title} has wagons to put in order, ${words.whales.title} has the times table, and ${words.lighthouse.title} has hidden words.`],
        ['Can I play with friends?', `Yes, in seven games, each on your own device. In [${words.street.title}|street], [${words.island.title}|island], [${words.postcards.title}|postcards] and [${words.express.title}|express] there can be up to ${MOST} of you. [${words.football.title}|football], [${words.footprint.title}|footprint] and [${words.whales.title}|whales] are for two. On the island and with the footprints you are all on the same team, and in the others whoever does best wins. The other two games are for one person.`],
        ['What if I have nobody to play with?', `You can play with the computer in six games. It is an opponent in [${words.football.title}|football], [${words.postcards.title}|postcards], [${words.express.title}|express] and [${words.whales.title}|whales], and a teammate in [${words.island.title}|island] and [${words.footprint.title}|footprint]. How often it is right depends on the age you chose. It waits for you, and it works without internet. When you play [${words.street.title}|street] on your own, the neighbours’ shops already belong to the computer.`],
        ['Can I play on another device?', 'Your town, yes. In the menu of Age of Quests, “Get my code” turns it into a code. On the other device, choose “I have a code” and paste it. Your name and your points, and for now the other games, stay on the device where you started.'],
        ['What are the points for?', `For the ranking, which is the same for all the games. Every right answer is worth ${POINTS} points, whatever your age, and in ${words.lighthouse.title} each letter of a word you find counts as an answer. They buy nothing and nobody can buy them.`],
        ['Can I choose my name?', 'No. The games pick it at random, so nobody writes their real name or something rude. It never changes, unless you clear your browser data. If someone else already has it, yours gets a number.'],
        ['Can what I did in the games disappear?', 'Yes, if you clear your browser data or play in a private window, because it is only saved in this browser. Some browsers also clear sites you have not opened in a while. To keep your town safe, save a copy of its code.'],
        ['Does it work without internet?', 'Yes, once you have opened it with a connection. Only the ranking and the games with friends need one.'],
        ['How do I install it?', 'In your browser menu, choose “Install” or “Add to Home screen”. On an iPhone or iPad, it is under the Share button.'],
        ['I found a mistake in a question. What now?', 'Thank you for noticing! Open the menu of that game and choose “Tell us about it”. You need no account, and only the people who make the games read what you write.'],
      ],
    },

    town: {
      slug: 'city-building-game/', label: words.title,
      title: 'Age of Quests: a Free Online City-Building Quest Game',
      description: 'Build a city from the Dark Age to the Imperial Age. Every step is a quest: a general knowledge question. Free to play online, no ads, ages 6 and up.',
      heading: 'Age of Quests: a quest game where you build a city',
      intro: 'You begin with a hall and an empty field. Each right answer starts a building, makes it better or takes your town into the next Age.',
      sections: [
        ['How do I play?', 'Tap a plot, choose Build and answer a question. Get it right and the work starts. Buildings make resources, and with those you build more, evolve what you have and advance to the next Age.'],
        ['What are the quests?', 'Everything you want for your town: a new building, a better one, more soldiers, a hunt, a raid or the next Age. For each one you answer a general knowledge question, and in a raid, three.'],
        ['The four Ages', 'Your town grows from the Dark Age to the Feudal Age, the Castle Age and the Imperial Age. Each one brings new buildings and another hour of the day, until the Great Library opens and your city is complete.'],
        ['What are the soldiers for?', 'For fetching more resources. In the Barracks, each right answer trains more soldiers. Send them hunting for grain, or, from the Feudal Age on, raiding enemies. Nobody ever attacks your town.'],
        ['How long does a building take?', `${RULES.buildMinutes} minutes. While you wait you can answer more questions: a right answer takes ${RULES.speedUpRight * 100}% off that time, and a wrong one adds ${RULES.slowDownWrong * 100}%.`],
        ['What happens if I get it wrong?', `When you start a building, nothing: just try another question. When you speed one up, it takes a little longer. When you evolve one, you lose ${RULES.evolveWrongLoss * 100}% of the resource it makes. In a raid, one soldier goes home. Running out of time is the same. You never lose buildings.`],
        ['Does my town keep going when I close the game?', 'Yes. Work carries on and your buildings keep making resources. Come back whenever you like.'],
        ['How long is the whole game?', 'About 2 hours and 40 minutes if you get every answer right, and longer with mistakes. You do not have to do it in one go.'],
      ],
    },

    football: {
      slug: 'football-game/', label: words.football.title,
      title: 'Tactical Knowledge: a Free Football Quiz Game Online',
      description: 'Take a player from a village team to the Planet Cup, or play against a friend. Every pass, tackle and shot is a quiz question. Free online, for ages 6 and up.',
      heading: 'Tactical Knowledge: a football quiz game where right answers score',
      intro: 'You begin on a muddy village pitch. Right answers move the ball, score goals and win it back, and good matches bring better clubs.',
      sections: [
        ['How do I play a match?', `A match has ${MATCH.questions} questions, each with its own time to answer. With the ball, choose who to pass to: each side has its own subject. A right answer takes the ball closer to their goal, and near the goal it is a goal. A wrong one, or running out of time, gives the ball to the other team, and then a right answer wins it back. If you miss ${MATCH.theirSteps} in a row while they have it, they score.`],
        ['Are the questions about football?', 'Some are, but most are not. They are general knowledge: geography, history, science, art and music, sport, nature and numbers. Before each pass you choose between two subjects. In the menu you can also keep only the ones you want.'],
        ['How do I get to a better club?', `With stars. A win is worth ${STARS.win}, a draw ${STARS.draw} and a loss ${STARS.loss}, so you always move forward. At ${STARS_NEEDED} stars a better club invites you. After four clubs comes the national team, and with it the Planet Cup.`],
        ['What are the coins for?', 'For the looks of your player: hair, boots and goal celebrations. They never help you win.'],
        ['What if I lose a match in the cup?', 'You play it again, and your team helps you a little more each time.'],
        ['How long does it take to lift the cup?', 'About an hour and a half if you get most answers right, and longer with more mistakes. A match takes around 4 minutes, and you can stop between two questions and carry on later.'],
        ['Can I play with friends?', `Yes, with one friend, each with your own device and your own team. Choose “With a friend” and send the invitation, which is a link or a six-digit code. Whoever has the ball chooses a side, and the other chooses the side to close, without knowing which one it was. Then you both answer at the same time, each with a question for your own age. A right answer takes the ball forward, and the second in a row is a goal, unless the other closes that side and is right too. There are ${HALF} questions in each half, and a draw goes to penalties, ${KICKS} each at most. It takes about 6 minutes, and your career stays saved for later. And if nobody can play right now, choose “Against the computer”.`],
        ['Are the clubs real?', 'No. The clubs, players and countries are all made up.'],
      ],
    },

    postcards: {
      slug: 'geography-game/', label: words.postcards.title,
      title: 'Free Geography Game: Capitals and Flags, Europe and Africa',
      description: 'A free online geography game: deliver postcards across Europe and Africa and learn the countries, their capitals and their flags. For ages 6 and up.',
      heading: 'Postcard Trail: a geography game to get to know Europe and Africa',
      intro: 'You have a bag of postcards to deliver. Every right answer takes you to the next country, and on the way you learn where it is, its capital and its flag.',
      sections: [
        ['How do I play?', `A trip lasts ${DAYS} days, with one question a day. At each stop, choose the neighbouring country you want to go to and answer a question about it. Get it right and you go there. Get it wrong, or run out of time, and you see the right answer, a day goes by and you try again. The aim is to deliver as many postcards as you can.`],
        ['What are the questions about?', 'Where a country is on the map, what it is called, its capital and its flag. From age 14 there are also borders, languages, the rivers of the capitals and the shapes of the countries.'],
        ['Which countries are on the map?', `All ${MAPS.af.countries.length} countries of Africa and ${MAPS.eu.countries.length} of Europe, from Iceland to Turkey. You choose one of the two maps and can change between trips, without losing anything. Ages 6 to 9 begin with the best known ones: ${MAPS.eu.levels[0].length} in Europe and ${MAPS.af.levels[0].length} in Africa. The others appear once you know the first ones well. From age 14 they are all there from the start.`],
        ['What is the passport for?', 'For seeing what you already know. Each country has three stamps: where it is, its capital and its flag. What you still mix up comes back on later trips, until you know it. Stamps are never lost.'],
        ['What happens when I deliver a postcard?', 'You get a postcard from that country, with a drawing and a true fact. It stays in your passport.'],
        ['Can I play with friends?', `Yes, up to ${POSTIES} people, each on their own device. Choose “With friends”, then Europe or Africa, and send the invitation, which is a link or a six-digit code. You all set off from the same country, with the same postcards, and travel at the same time, each on your own way and with questions for your own age. Everyone has ${DAYS} days, so there is no need to hurry. Whoever delivers the most postcards wins and, if it is the same number, whoever gets more answers right. The map shows where everyone is. Your passport stays as it was. And if nobody can play right now, choose “Against the computer”.`],
        ['How long does it take?', 'A trip takes about 4 minutes, and you can stop between two questions. To get all the stamps of one map, expect 30 to 60 trips, depending on what you already know.'],
        ['Will there be more maps?', 'Yes. We want to add the rest of the world, one continent at a time.'],
      ],
    },

    street: {
      slug: 'maths-game/', label: words.street.title,
      title: 'Free Maths Game: Sums, Times Tables and Percentages',
      description: 'A free online maths game to play alone or with friends: get the sums right and buy the shops. Times tables, change and percentages, for ages 6 and up.',
      heading: 'Sum Street: a maths game with shops, customers and change',
      intro: 'You walk round a street full of plots for sale. Every right sum gets you a shop or some coins, until there is no plot left.',
      sections: [
        ['How do I play?', `Throw the die and walk along the street. If you stop at a plot for sale, a right sum gets you the shop, paid with the coins of the game. If the shop already belongs to someone, you help at the till and get a tip, or pay a fee if you get it wrong. A day has ${THROWS} throws.`],
        ['What sums are there?', 'For ages 6 to 9, adding, taking away and giving change in euros. For ages 10 to 13, times tables, divisions, money with cents and areas. From 14 on, percentages, discounts, averages, fractions and scales. Adults also get VAT, interest and profit margins. They get harder from street to street.'],
        ['What if I get one wrong?', 'At a plot for sale, or in a shop of your own, you lose nothing. In the shop of a neighbour or a friend, you pay them a fee. The game tells you how much before you answer, and it is never more than the coins you have. Your shops always stay yours. You see the sum worked out step by step, and from the next day on it comes back, until you get it right. Running out of time is the same.'],
        ['Who are Ana and Rui?', 'They are your neighbours, and the game plays for them. They buy shops too and, when they visit yours, they pay you. In theirs, you get a tip if your sum is right and pay a fee if it is wrong.'],
        ['Can I play with friends?', `Yes, up to ${MOST} people on the same street, each on their own device. Choose “With friends” and send the invitation, which is a link or a six-digit code. Everyone gets sums and time for their own age, and throws the die ${ROUNDS} times. In the end, whoever has the most shops wins. If there are only two of you, Ana plays too. Your own street stays saved for later.`],
        ['What do I do while my friends play?', 'You see what happens to them, and you can do a small sum, worth 1 coin. A game for two takes about 6 minutes, and one for four about 12.'],
        ['What if someone leaves halfway?', 'The game plays for them, so nobody has to wait. If they want to come back, they only have to open the invitation again.'],
        ['What happens when the street is full?', `Your shops stay yours for good and you move to a bigger street. The first one has ${plots(1)} plots and the fourth has ${plots(4)}. With four full streets you have won the game, but you can go on.`],
        ['How long does it take?', 'A day takes about 4 minutes, and you can stop between two sums. The four streets take about an hour, and longer if you get some wrong.'],
        ['Are the coins real money?', 'No. They only exist inside the game, you earn them with right answers and nobody can buy them.'],
      ],
    },

    island: {
      slug: 'general-knowledge-quiz/', label: words.island.title,
      title: 'Free General Knowledge Quiz Game: Isle of Answers',
      description: 'A general knowledge quiz to play alone or with friends: right answers give wood, stone and wheat to fill an island with houses. Free, for ages 6 and up.',
      heading: 'Isle of Answers: a general knowledge quiz that builds an island',
      intro: 'You arrive at the harbour of an empty island. Every land has a subject, and every right answer helps you make paths and houses, until no land is left without one.',
      sections: [
        ['How do I play?', 'Tap a land that a path already reaches and answer a question on its subject. Get it right and the land gives you what it has: wood in the forest, stone in the mountain and wheat in the field. With those you make paths to the lands next to it, and houses on the lands where you got one right.'],
        ['Which subjects are there?', 'Geography, history, science, art and music, sport and nature, one on each land, and numbers in the harbour. You see the subject before you choose where to go, so you can begin with the ones you know best. But to fill the island you have to get one right on every land.'],
        ['What is the harbour for?', 'In the harbour, the question is about numbers. Get it right and a boat arrives, and you choose what it brings: wood, stone or wheat. It helps when you are only missing one thing.'],
        ['What is the star?', 'A shining land, which gives double. It moves after every question.'],
        ['What if I get one wrong?', 'You lose nothing. You see the right answer and go on, on that land or another. Running out of time is the same.'],
        ['What happens when the island is full?', `The boat takes you to a bigger island, and what you collected comes with you. The first one has ${landsOf(1)} lands, the second ${landsOf(2)} and the third ${landsOf(3)}. With all three full you have won the game, but you can go on to others.`],
        ['How long does it take?', 'An island takes about 5 to 10 minutes, and longer if you get some wrong. You can stop between two questions and go on another day.'],
        ['Can I play with friends?', `Yes, up to ${ISLANDERS} people on the same island, each on their own device. Choose “With friends” and send the invitation, which is a link or a six-digit code. You all answer at the same time, each with questions for your own age, and whatever anyone gets goes to the same pile. You win together if every land has a house before the questions run out: there are ${SHARED[2]} for two people, ${SHARED[3]} for three and ${SHARED[4]} for four. Your own island stays saved for later. And if nobody can play right now, choose “With the computer”.`],
      ],
    },

    footprint: {
      slug: 'animal-guessing-game/', label: words.footprint.title,
      title: 'Free Animal Guessing Game Online: Mystery Footprint',
      description: 'An animal guessing game where every clue is true: it has feathers, it lays eggs, it lives in the sea. Find out who left the footprint. Free, for ages 6 and up.',
      heading: 'Mystery Footprint: an animal guessing game with clues',
      intro: `There are ${CARDS} animals in the clearing, and one of them left a footprint. With ${STEPS} clues you find out which one, and it goes into your notebook.`,
      sections: [
        ['How do you play?', 'You read a clue, such as “it has feathers”, and turn over the animals that are not like that. The game tells you how many there are. Then comes another clue, and another, until only one is left: that is the one that made the footprint.'],
        ['What are the clues about?', 'What the animal has, what it eats, where it lives, how it is born and which group it belongs to: mammals, birds, reptiles, amphibians, fish and those with no bones. The last clue only fits that one, such as “it has three hearts and changes colour”.'],
        ['What if I get it wrong?', 'The game shows you which animals should have been turned over, and the search goes on. You can miss one clue. If you miss two, the animal runs away, but its footprint will turn up again. You never lose the animals you have already found.'],
        ['What is the notebook?', `It is where the animals you have found are kept, sorted into groups. Tap one and you can read two facts about it. There are ${ANIMALS.length} in all. With the notebook full you have won the game, but you can go on following footprints.`],
        ['What changes with age?', 'The clues, the animals and the time. For ages 6 to 9, the clues are about what you can see, such as feathers, legs and stripes. For older players there are molluscs, marsupials and cold-blooded animals, and the less familiar animals turn up from the beginning.'],
        ['How long does it take?', 'A footprint takes about 2 minutes, and filling the notebook about 2 hours, a little at a time. You can stop between two footprints and go on another day.'],
        ['Can I play with friends?', `Yes, with one friend, each on your own device. Choose “With a friend” and send the invitation, which is a link or a six-digit code. You are on the same team: you follow ${TRAILS} footprints, with the same clues at the same time, and one of you getting a clue right is enough. If you both miss two clues of the same footprint, the animal runs away. The clues get harder as you go, and you each have the time for your own age. Your notebook stays saved for later. And if nobody can play right now, choose “With the computer”.`],
      ],
    },

    express: {
      slug: 'history-timeline-game/', label: words.express.title,
      title: 'Free History Timeline Game Online: History Express',
      description: 'A history timeline game: put events in order, from the dinosaurs to our own days, with world history and the story of Portugal. Free, for ages 6 and up.',
      heading: 'History Express: a game to put the past in order',
      intro: 'Every wagon is an event, and the train carries them in order, from the oldest to the most recent. Find out where each new wagon goes and fill in your timeline.',
      sections: [
        ['How do you play?', `The train starts with ${FIRST} wagons, and ${PLACED} more arrive, one at a time. You see the event, tap the place where it goes and confirm. Then the game shows you the date and tells you something about it.`],
        ['Which events are there?', `There are ${ALL.length}: from the end of the dinosaurs to the pyramids, from Rome to the voyages of the Portuguese, from the Eiffel Tower to the first Moon landing. Many are from the history of Portugal, such as its founding, the Lisbon earthquake and the Carnation Revolution.`],
        ['Do I need to know the dates by heart?', 'No. Just think about what came before and what came after: were there already trains when the Eiffel Tower was built? The dates are on the wagons, and they help you decide.'],
        ['What if I get it wrong?', 'You lose nothing. The wagon goes to its right place, you see the date, and the event turns up again in another train.'],
        ['What is the timeline?', 'It is where the events you put in the right place are kept, sorted by period, from prehistory to the 21st century. Tap one to read more about it. With the timeline complete you have won the game, but you can go on getting trains ready.'],
        ['What changes with age?', 'The events, the time to answer and how far apart the wagons are. For ages 6 to 9, the events are the best known ones and far from each other. For older players, they can be only a few years apart.'],
        ['How long does it take?', 'A train takes about 2 minutes, and completing the timeline about an hour, a little at a time. You can stop whenever you like and go on another day.'],
        ['Can I play with friends?', `Yes, up to ${RIDERS} people, each on their own device. Choose “With friends” and send the invitation, which is a link or a six-digit code. The train is the same for everyone, and each of you gets wagons for your own age. When it is your turn, you call a wagon and find out where it goes: get it right and you win ${TICKETS} tickets. While you wait, you guess the place of the others’ wagons, and each right guess is worth ${GUESSED}. After ${TRAINS} trains, whoever has the most tickets wins. Your own timeline stays saved for later. And if nobody can play right now, choose “Against the computer”.`],
      ],
    },

    whales: {
      slug: 'times-table-game/', label: words.whales.title,
      title: 'Free Times Table Game Online: Times Table Ahoy',
      description: 'A game to practise the times tables: every right answer lets you look into a square of the sea, where four whales are hiding. Free, for ages 6 and up.',
      heading: 'Times Table Ahoy: a times table game with whales',
      intro: 'Four whales are hiding in a sea of squares. Every square is a multiplication: get it right and look inside with the spyglass.',
      sections: [
        ['How do you play?', `The sea has ${SIDE} rows and ${SIDE} columns, each with a number. You tap a square and do the sum: row times column. Get it right and you see what is there: a whale, only waves, or bubbles, which mean that there is a whale right next to them.`],
        ['Which times tables do you practise?', `Ages 6 to 9 get the tables of 1 to 5 and of 10. Ages 10 to 13, from 1 to 10. Ages 14 to 17, from 3 to 12. Adults get sums like 14\u00a0×\u00a07, up to 20\u00a0×\u00a012. Each table has between ${sums('b1')} and ${sums('b2')} sums.`],
        ['What if I get it wrong?', 'You lose nothing. The game shows a way to get there, such as 7\u00a0×\u00a08 = 5\u00a0×\u00a08 + 2\u00a0×\u00a08 = 40 + 16 = 56, and you can try again soon after.'],
        ['Does it really help to learn the times tables?', 'That is the idea. The whales hide mostly in the sums you have not got right yet and in the ones you missed, so those are the ones you meet most.'],
        ['What is my times table?', 'It is a table with all the sums for your age. The ones you get right are filled in, and 7\u00a0×\u00a08 also fills in 8\u00a0×\u00a07. With the table complete you have won the game, but you can go on looking for whales.'],
        ['How long does it take?', 'A sea takes about 3 minutes, and completing the times table between half an hour and an hour, a little at a time. You can stop whenever you like and go on another day.'],
        ['Can I play with friends?', `Yes, with one friend, each on your own device. Choose “With a friend” and send the invitation, which is a link or a six-digit code. Each of you hides four whales in your own sea and looks for the other’s, both at the same time, with sums for your own age. You have ${SUMS} sums each, so there is no need to hurry. Whoever finds more whales wins and, if you find the same, whoever needed fewer sums. Your own times table stays saved for later. And if nobody can play right now, choose “Against the computer”.`],
      ],
    },

    lighthouse: {
      slug: 'word-game/', label: words.lighthouse.title,
      title: 'Free Word Game Online with Clues: Word Lighthouse',
      description: 'Find the hidden word with a clue and the light of the lamps. A new word every day, chosen for your age. Free, for ages 6 and up.',
      heading: 'Word Lighthouse: a word game with clues',
      intro: 'There is a word hidden in the dark, and you have a clue. Put letters together, light the lamps and see which ones are right.',
      sections: [
        ['How do you play?', `You read the clue and put letters together until the lamps are full. When you light them, full light shows a right letter in the right place, and half light a letter that is in the word, but in another place. Right letters stay lit for your next try. You have ${TRIES} tries.`],
        ['Which words are there?', `There are ${HIDDEN} words, each with its own clue. For ages 6 to 9 they are short, such as “frog”, and the first letter is already lit. For adults they are rarer, such as “fleeting”. The spelling is British.`],
        ['Is there a word every day?', 'Yes, and it is the same for everyone your age, so you can compare how many tries you needed. After that one, you can play the words of other days, as many as you like.'],
        ['How much time do I have?', `Putting letters together takes longer than choosing an answer, so each try has twice the time of the other questions: from ${eighteen * SLOW} seconds for adults to ${six * SLOW} for ages 6 to 9.`],
        ['What if I do not find it?', 'The game shows you the word with its clue, and it comes back another day. You lose nothing.'],
        ['How many points is it worth?', 'Ten for each letter of the word, when you find it.'],
        ['Can I play with friends?', `Not at the same time. But the word of the day is the same for everyone your age. At the end, “Challenge a friend” sends them the clue and how many tries you needed, without telling the word. To play together, try [${words.island.title}|island] or [${words.footprint.title}|footprint].`],
      ],
    },

    learn: {
      slug: 'educational-games/', label: 'Educational games',
      title: 'Free Educational Games Online for Kids and Adults',
      description: 'Free online educational games for ages 6 to 9, 10 to 13, 14 to 17 and adults. Practise geography, history, science, sums and more. No ads, no accounts.',
      heading: 'Free educational games for kids and adults',
      intro: 'Nine games that turn what you know into a town, a football career, a trip across Europe and Africa, a street of shops, an island full of houses, a notebook of animals, a timeline, a sea with whales or a lit lighthouse. Choose an age, and the questions change to match.',
      // What each game teaches, and what changes with age. Do not repeat the sentences of the home page, so that the two do not end up almost the same.
      games: {
        title: 'What you learn in each game',
        town: ['General knowledge in seven subjects, from geography to numbers, and the art of planning: what to do first, what to improve and when it pays to wait.', 'Everything you build starts with a question: a simple one for the youngest, a real challenge for adults.'],
        football: ['Deciding with a plan: before every pass there are two subjects to choose from. As the questions are general knowledge, it also suits people who do not follow football.', 'From age 6 to adults: the older the player, the harder the questions and the shorter the time.'],
        postcards: ['Where countries are, who their neighbours are, and which capital and flag they have, in Europe and in Africa.', 'Ages 6 to 9 begin with the best-known countries. From 14 on, there are languages, rivers and borders too.'],
        street: ['Everyday maths: prices, payments and change. When a sum goes wrong, the game works it out, one step at a time.', 'From age 6, adding and change. From 10, times tables and cents. From 14, percentages. For adults, VAT and interest.'],
        island: ['Knowing a little of everything: being good at one subject is not enough to fill the island, and that is what makes you try the others.', 'Good for brothers and sisters of different ages: they play on the same island, and each gets questions for their own age.'],
        footprint: ['What animals look like, what they eat, where they live and how they are born. It also teaches how to rule things out, clue by clue.', 'The youngest are asked about what they can see, like feathers or stripes. Older players meet molluscs and marsupials.'],
        express: ['The order of history, in Portugal and around the world: what came before and what came after, with no dates to memorise.', 'For ages 6 to 9, famous events, well apart in time. For adults, sometimes only a few years apart.'],
        whales: ['Times tables, with more practice for the sums that still go wrong. After a mistake, it teaches a trick to reach the result.', 'For ages 6 to 9, the easiest: up to 5, and 10. From age 10, all of them. For adults, sums like 15 × 8.'],
        lighthouse: ['Vocabulary and spelling: reading a clue well, remembering the word and writing it letter by letter.', 'For ages 6 to 9, short words with the first letter already showing. For adults, words you do not hear often.'],
      },
      sections: [
        ['Educational games for ages 6 to 9', 'Short questions in simple words, about animals, the body, colours and countries, and small sums. For example: “How many legs does a spider have?”'],
        ['Educational games for ages 10 to 13', 'Capitals, planets, explorers, instruments and sums that need a little more thought. For example: “Which planet is closest to the Sun?”'],
        ['Educational games for ages 14 to 17', 'Closer to what you study at school, from chemistry to revolutions and great painters. For example: “In which year did the French Revolution begin?”'],
        ['Educational games for adults', 'For anyone who likes a challenge. For example: “Which hormone lowers blood sugar?” You can try [100 questions of every level|questions], with the answers.'],
        ['What do you practise?', 'Geography, history, above all in [History Express|express], science, art and music, sport, nature, above all in [Mystery Footprint|footprint], and mental maths, above all in [Sum Street|street] and [Times Table Ahoy|whales]. In [Word Lighthouse|lighthouse] you practise vocabulary and spelling. You also practise reading carefully and planning ahead: what to build next, or which subject to choose for a pass or for the next house.'],
        ['What happens after a wrong answer?', 'The game shows the right one and only moves on when you want it to. It is a good moment to talk about it, with no clock running.'],
        ['Is there a time limit?', `Yes: ${times}. It is enough to read and think, but not to go and look the answer up on the internet. Anyone who needs more time to read can have double: choose it in the menu of each game.`],
        ['For homework', 'The games open in the browser of a computer, tablet or phone, and there is nothing to sign up for. A football match, a trip in Postcard Trail or a day in Sum Street takes about 4 minutes, a sea in Times Table Ahoy about 3, a footprint in Mystery Footprint or a train in History Express about 2, and an island in Isle of Answers 5 to 10, so they fit well into homework. Once opened, the games also work without internet. There is [a page for teachers|teachers], with ideas for homework and group work.'],
        ['For parents', 'There is nothing to buy, there are no ads and players cannot write to each other. The ranking only shows random names. Only people with the invitation can join a game with friends. Read [what we keep and what we do not|privacy].'],
      ],
    },

    teachers: {
      slug: 'for-teachers/', label: 'For teachers',
      title: 'For Teachers: Quiz Games for Homework and Group Work',
      description: 'Prepare homework with a quiz game: choose the subjects, the age and the time to answer, and send the link. Free, with no accounts and no ads.',
      heading: 'General knowledge games for homework and group work',
      intro: 'Pupils play at home or in a group, and bring what they learned to class, with no phones. It is free, with no ads, and nobody needs an account.',
      homework: {
        title: 'Prepare homework',
        about: 'Choose the game, the subjects, the age and the time to answer. Whoever opens the link plays with these choices and cannot change them.',
        game: 'Game', subjects: 'Subjects of the questions', none: 'If you choose none, the questions come from all of them.', age: 'Age of the pupils', time: words.time.heading,
        ready: 'Ready to send', share: 'Share', copy: 'Copy the message', link: 'Copy just the link', print: 'Print with a QR code', attempt: 'Try it',
        words: {
          title: words.homework.title, all: 'All subjects', seconds: '{n} seconds', each: '{n} seconds for each answer', code: 'QR code with the link to the homework',
          usual: 'The usual for this age is {n} seconds. With more time, it is also easier to go and look up the answer.',
          fixed: 'This game is always about the same subject: {subject}.',
          copied: 'Message copied. Now paste it wherever you send homework.', linked: 'Link copied.', failed: 'The browser did not allow copying. The text is already selected: copy it from there.',
        },
        games: {
          football: [`${MATCH.questions} questions, about 4 minutes`, 'Play a match to the end.'],
          island: ['An island to fill, 5 to 10 minutes', 'Play until your island is full.'],
          town: ['A town that grows over several days', 'Answer ten questions and improve your town.'],
          street: ['Sums for their age, about 4 minutes', 'Play one day to the end.', 'Then copy into your notebook three sums you got wrong or found hard, with the right result.'],
          whales: ['Only times tables, about 3 minutes', 'Find the four whales.', 'Then copy into your notebook three sums you got wrong or found hard, with the right result.'],
          postcards: ['Countries, capitals and flags, about 4 minutes', 'Finish one trip.'],
          express: ['Events in order, about 2 minutes', 'Complete one train.', 'Then copy three events into your notebook, from the oldest to the most recent.'],
          footprint: [`Clues about ${ANIMALS.length} animals, about 2 minutes`, 'Follow one footprint to the end.', 'Then write in your notebook three things you learned about the animal.'],
          lighthouse: ['One word a day, the same for everyone', 'Find the word of the day.', 'Then write a sentence with that word in your notebook.'],
        },
        notebook: 'Then copy into your notebook three questions you got wrong or found hard, with the right answer.',
      },
      plans: [
        ['How to set homework', [
          ['Prepare and send', 'Make your choices in the box above. Share the message with the pupils or their families, as you do with other homework, or print the sheet.'],
          ['Play at home', `Each pupil opens the link and starts playing, with no account. A match of ${words.football.title}, for example, has ${MATCH.questions} questions and takes about 4 minutes.`],
          ['Write it down', 'They copy three questions they got wrong, or found hard, with the right answer. No clock runs after answering, so there is time.'],
          ['Share it in class', 'Everyone reads out one of their questions and the class answers. A notebook is all they need.'],
        ]],
        ['How to set group work', [
          ['One subject per group', 'Each group of three or four pupils gets a link with its own subject.'],
          ['Play together', 'On a single computer, at home or in the library, they read the questions aloud and agree on each answer. When you prepare the link, give them more time to talk it over.'],
          ['Make up questions', 'With what they learned and the help of their textbook, they write five questions on the subject, each with four answers.'],
          ['Present', 'In class, on paper, each group puts its questions to the others.'],
        ]],
      ],
      ages: { title: 'What each age practises', name: band => `Ages ${band}`, time: n => `${n} seconds for each answer. For example:` },
      sections: ([young, others]) => [
        ['Do the questions follow a curriculum?', 'No. They are general knowledge, and do not follow any textbook or curriculum. Before you send a link, press “Try it” and play once, to see if it suits you.'],
        ['Can pupils change the age, the subjects or the time?', 'Not in the homework link. The choices are in the menu of the game, but only to be seen. Homework is kept apart from the games each pupil already had, which do not change. Anyone who opens the site without the link plays with their own choices.'],
        ['How do I know the homework was done?', 'From the notebook. The games do not send results or names to the teacher. In the menu of the game, pupils can show how many questions they got right and what was chosen for the homework.'],
        ['What about a quiz in class, without phones?', 'You can read out [the 100 questions, with the answers|questions]. They are grouped by age.'],
        ['Can pupils play with each other?', `Yes, in seven games, each at home. In [${words.street.title}|street], [${words.island.title}|island], [${words.postcards.title}|postcards] and [${words.express.title}|express] there can be up to ${MOST} pupils, and [${words.football.title}|football], [${words.footprint.title}|footprint] and [${words.whales.title}|whales] are for two. One of them chooses to play with friends and sends the invitation to the others. Everyone gets questions and time for the age they chose, so brothers, sisters and classmates of different years can play together too. Only the clues of the footprints are the same for both. For group work, the island is the best choice, because everyone helps to fill it. For two, the footprints are also played as a team. With friends, the questions come from every subject, so with a homework link everyone plays on their own.`],
        ['How many questions are there?', `In each subject, more than ${young} for ages 6 to 9 and more than ${others} at each of the next levels. Once a pupil has seen them all, they start again. Sums are made on the spot, so they never run out.`],
        ['What if someone needs more time?', 'Choose more time when you prepare the homework. If it is only for one pupil, send them a link of their own. The clock only runs while a question is waiting for its answer.'],
        ['What data about pupils is kept?', 'None that says who they are. There are no accounts and no emails, and pupils cannot write to each other. The ranking only gets a random name and the points, and anyone can leave it. In a game between classmates, the moves are kept for less than a day, with the same random names. Read [the privacy policy|privacy].'],
        ['What do we need?', 'A computer, tablet or phone with an up-to-date browser. Once opened, the games also work without internet. Anyone with none of these at home can play in a group or in the library. If the network there blocks websites, it is enough to allow gameofknowledge.pt and, for games between classmates, zvzijgbrewpxfqnzvqnm.supabase.co.'],
        ['What if brothers, sisters or classmates share a computer?', `The game is saved in the browser. For the next player, choose “${words.startOver}” in the menu. The random name and the points belong to the computer, so they stay.`],
        ['Found a mistake, or have an idea?', `The menu of each game has “Tell us about it”: it needs no account, and only the people who make the games read it. For an idea, there is a box in [About us|about#ideas], with no account either. We cannot answer from there: if you want an answer, write to us ${link(LINKS.report, 'on GitHub')}, which is public and needs an account.`],
      ],
    },

    questions: {
      slug: 'general-knowledge-questions/', label: 'Questions and answers',
      title: '100 General Knowledge Questions With Answers, by Age',
      description: 'General knowledge questions with answers for kids, teenagers and adults, from easy to hard: geography, history, science, art, sport and nature.',
      heading: '100 general knowledge questions with answers',
      intro: 'From easy to hard, for a quiz at home, in class or in the car. Tap a question to see the answer.',
      groups: ['Easy questions for kids, ages 6 to 9', 'Questions for kids, ages 10 to 13', 'Questions for teenagers, ages 14 to 17', 'Hard questions for adults'],
      jump: 'Choose a level', subject: 'General knowledge',
      more: questions => ['Want more questions?', `These 100 come from Age of Quests, ${words.football.title} and ${words.island.title}, three free games with more than ${questions}, and number puzzles too. There you choose between four answers, and each right one builds a town, moves the ball or fills an island. See [the games|learn].`],
      play: 'Play with these questions',
    },

    about: {
      slug: 'about/', label: 'About us',
      title: 'About Us | Game With Knowledge',
      description: 'Who makes Game With Knowledge and why: small, calm educational games with nothing to buy, no ads and all of the code out in the open for curious kids.',
      heading: 'About us',
      intro: 'Game With Knowledge is a place for small, calm games where you get ahead with what you know, and with what you learn along the way.',
      sections: [
        ['Just for fun', 'There is nothing to buy, there are no ads and nobody can pay to win. Stop whenever you like, and the games wait for you.'],
        ['You can make things like this', `We also want to show kids that it is possible to make games like these. All of the code is there to see ${link(LINKS.code, 'on GitHub')}.`],
        ['Talk to us', 'Found a mistake? Open the menu of that game and choose “Tell us about it”, so we know where it is. Have an idea? Write it here, with no account.', {
          what: 'Your idea', care: 'Do not write your name, your school or how to contact you. We read everything, but we cannot answer.', send: 'Send', sending: 'Sending…',
          missing: 'Your idea is missing.', failed: 'Your idea did not get here. What you wrote is still in the box: check your internet and try again in a while.', thanks: 'Thank you! Your idea has arrived.',
        }],
        ['Where the ideas come from', 'Our games are inspired by video games and board games that many people know. The difference is that here you get ahead with what you know, and learn along the way. We are an independent project, not connected to the makers of those games. The clubs, players and countries in Tactical Knowledge are made up.'],
        ['The map', 'The map of Postcard Trail was made from Natural Earth, which anyone can use, with the borders that Portugal recognises.'],
      ],
    },

    privacy: {
      slug: 'privacy/', label: 'Privacy',
      title: 'Privacy Policy | Game With Knowledge',
      description: 'Game With Knowledge never asks who you are: no accounts, no ads and no cookies. The ranking only gets a random name and your points. See how it works.',
      heading: 'Privacy policy',
      intro: '<b>In short: we do not know who you are.</b> There are no accounts, no ads and no cookies. For the ranking, your device sends a random name and your points. If you play with friends, it also sends your moves, which we delete in less than a day. If you tell us about a mistake, we get what you write. And we count visits and how much is played, without knowing who it was.',
      sections: [
        ['What stays on your device', 'Your town, your football career, your passport from Postcard Trail, your shops from Sum Street, your houses from Isle of Answers, your notebook from Mystery Footprint, your timeline from History Express, your table from Times Table Ahoy, your words from Word Lighthouse, your seat in the last game with friends, the game with the computer you left halfway, how your character looks, the age groups you chose, the subjects, whether you asked for more time to answer, the last language you used, and a copy of the games so they work offline. All of it is saved in your browser. The only things sent to us are the ones explained below.'],
        ['What goes to the ranking', 'When you start a game you get a random name, such as CrazyNapkin. From your first right answer on, the ranking keeps that name, your points, when you joined, when you last scored, and a random key that proves the points are yours. Everyone can see the name and the points. The ranking never gets your age group or your answers.'],
        ['Leaving the ranking', 'Open the ranking and choose “Leave the ranking”. Your name, points and key are deleted from it, and you can go on playing without it.'],
        ['When you play with friends', 'In Tactical Knowledge, Postcard Trail, Sum Street, Isle of Answers, Mystery Footprint, History Express and Times Table Ahoy you can play with whoever has the invitation, which only carries a number. So that you all see the same, we keep the random name of each player, the moves (such as throwing the die, buying a shop, going to a land, building a house, arriving in a country, choosing a side of the pitch, getting one right or wrong, leaving and coming back), when each player joined and was last there, how the character of each player looks (the hair, the hat and whatever else you chose), and a random key that proves which seat is yours. In History Express, the moves also say which event is on the wagon you called, and that one is chosen for your age. In Times Table Ahoy, they say in which squares you hid your whales and in which ones you looked. Only the people in that game see the names, the characters and the moves. Your age group and the answer you choose are never sent, nor are the other questions and sums you get, and nobody can write messages. We delete all of it in less than a day.'],
        ['When you tell us about a mistake or an idea', 'The menu of each game has “Tell us about it”, and the page [About us|about#ideas] has a box for ideas. We only get something if you press “Send”: what you wrote, the game and where the mistake is (if it is a mistake), the language, the size of your screen, the browser and the system (such as Safari and iOS), the date and time and, if you agree, the last question you saw. Your random name does not go, nor anything that says who you are, so we cannot answer. We ask everyone not to write personal details, and whatever looks like an email or a phone number is taken out before it leaves your device. Only the people who make the games read what arrives. We delete each report or idea when we have dealt with it, or after 180 days.'],
        ['How we count visits and games', 'To know how many people come, and from which countries, each visit adds one to a few totals of the day: the time zone of your device, which tells the country; whether it is a phone, a tablet or a computer; the language; the first page you opened; the kind of place you came from, such as Google; and the games you open. In each game we also add up the questions asked, the ones answered right, the time played and the games with friends that begin. Only the totals of each day are saved, of everyone together. We do not save your IP address or anything that tells you apart from other people, and we leave nothing on your device to count you. A visit only counts after you tap, scroll or type. If your browser asks sites not to track you, it is not counted.'],
        ['Where the ranking, the games with friends, the reports and the totals live', `In a database at Supabase, a company that looks after databases. During a game with friends, your device stays connected to it, to know at once when something happens. When it talks to it, Supabase receives your IP address, as any website does. Read ${link(LINKS.database, "Supabase's privacy policy")}.`],
        ['Homework links', 'A teacher chooses the game, the subjects, the age and the time, and those choices are written in the link. It carries no names. What you play stays on your device, apart from your other games, and the teacher receives nothing.'],
        ['Your town code', 'It holds your town, your age group and which questions you have seen. It has no name or contact details in it, and it only leaves your device if you share it.'],
        ['Where the games live', `The games are hosted on GitHub Pages. When you open them, GitHub receives your IP address, as any website does, and keeps it for security. We cannot see those records. Read ${link(LINKS.host, "GitHub's privacy statement")}.`],
        ['Children', 'The games never ask for a name, email, photo or any other personal detail. They only ask for an age group, to choose how hard the questions are. The only place to write a message is when telling us about a mistake, and that message is never shown to other players.'],
        ['Deleting everything', '“Start over”, in the menu of each game, deletes what you did in that game. To delete your name, your points, the language and the copy of the games too, leave the ranking first and then clear this site’s data in your browser. Without the key, nobody can tell which name in the ranking was yours.'],
        ['Questions', `You can write to us in the box in [About us|about#ideas], with no account, but we cannot answer from there. If you want an answer, write to us ${link(LINKS.report, 'on GitHub')}. That page is public, so leave personal details out. What you write there is covered by GitHub’s own rules.`],
        ['Changes', 'If any of this changes, this page will say so. Last updated: 29 December 2026.'],
      ],
    },
  },
};
