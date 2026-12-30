# Game With Knowledge / Joga com o Conhecimento

Calm games where knowledge is the only currency. Nothing to buy, no accounts, no ads. In European Portuguese and English.

There are nine games, all played by answering questions:

- **Age of Quests** (Era das Missões in Portuguese): build a town through four Ages, train soldiers, and send them hunting or raiding.
- **Tactical Knowledge** (Conhecimento Tático): take a football player from a village team to the Planet Cup. Alone, or against a friend.
- **Postcard Trail** (Rota dos Postais): deliver postcards across Europe or Africa, learning where each country is, its capital and its flag. Alone, or with up to three friends with the same postcards.
- **Sum Street** (Rua das Contas): throw a die, walk round a street and buy its shops, doing the sums of every purchase and every customer. Alone, or with up to three friends.
- **Isle of Answers** (Ilha dos Saberes): fill an island with houses. Every land has a subject, and right answers give the wood, stone and wheat to build with. Alone, or with up to three friends on the same island.
- **Mystery Footprint** (Pegada Misteriosa): find out which of nine animals left a footprint, turning over the ones that do not match each clue. Alone, or with a friend on the same team.
- **History Express** (Comboio da História): put wagons in a train in the order of time, each one with an event, and fill in a timeline. Alone, or with up to three friends on the same train.
- **Times Table Ahoy** (Tabuada à Vista): look for four whales in a sea of squares. Each square is a row times a column, and a right answer looks into it. Alone, or with a friend, each looking for the other's whales.
- **Word Lighthouse** (Farol das Palavras): find the hidden word from a clue. The lamps show which letters are right, and there is one word a day, the same for everyone of that age.

**Play it: https://gameofknowledge.pt/**

## Run it on your computer

```
npm start
```

Then open http://localhost:4310. Node is the only requirement; there is nothing to install.

## Change things

| What | Where |
| --- | --- |
| Build time, bonuses, penalties, costs, output, Ages, level limits, soldiers, enemies and what they are worth | `js/config.js` |
| Time to answer at each age, and how much more there is for whoever asks for it | `seconds` in `BANDS`, and `MORE_TIME`, in `js/config.js` |
| Name of the installed app (GOK) | `manifest.pt.webmanifest` and `manifest.webmanifest`, and `installed` in `site/pt.js` and `site/en.js` for the iPhone. No colons: Windows does not take them in the name of a shortcut |
| Homework: the games, ages, subjects and times a teacher can choose, and what the link looks like | `js/homework.js`. The words are in `homework`, in `site/` for teachers and in `js/lang/` for pupils |
| Name of the site | `app` in `js/lang/pt.js` and `js/lang/en.js`, then `npm run release` |
| Questions (`question \| right \| wrong \| wrong \| wrong`) | `js/questions/pt/` and `js/questions/en/`, `level1.js` (easiest) to `level4.js` (hardest) |
| Every word of the web pages: home, FAQ, how to play, About us, Privacy, and what Google shows | `site/pt.js` and `site/en.js`, then `npm run release` |
| Which questions are on the page of questions and answers | `site/questions.js`, then `npm run release` |
| Every other word inside the games | `js/lang/pt.js` and `js/lang/en.js` |
| Clubs, salaries, stars, length of a match, and the prices of the looks in Tactical Knowledge | `js/football/config.js` |
| Questions in each half, right answers for a goal, and penalties of Tactical Knowledge with a friend | the top of `js/football/together.js`. If the same moves would then give another game, add one to `RULES` |
| Every word of Tactical Knowledge with a friend. The others are in `js/lang/` | `js/football/words/pt.js` and `js/football/words/en.js` |
| Maps, countries, neighbours, languages and rivers in Postcard Trail, and which countries each age begins with | `js/postcards/facts.js` |
| The countries and the postcards of a game of Postcard Trail with friends | the top of `js/postcards/together.js`. If the same moves would then give another game, give that map a number in `RULES` that was never used before. A change to the countries that ages 6 to 9 begin with, or to their neighbours, does |
| Every word of Postcard Trail: countries, cities, facts, descriptions of the flags | `js/postcards/words/pt.js` and `js/postcards/words/en.js` |
| Sums of Sum Street: the kinds, which ones each age gets and with what numbers | `js/street/sums.js` |
| Throws in a day, prices, tips and how the neighbours behave in Sum Street | the top of `js/street/engine.js` |
| Rounds, prices and coins of Sum Street with friends | the top of `js/street/together.js`. If the same moves would then give another game, add one to `RULES` |
| Every word of Sum Street: shops, what they sell, and how each sum is said | `js/street/words/pt.js` and `js/street/words/en.js` |
| Where the lands of each island are in Isle of Answers, and which ones a path can join | `js/island/map.js` |
| What a right answer gives, and what paths and houses cost in Isle of Answers | the top of `js/island/engine.js` |
| People, questions and the size of the island in Isle of Answers with friends | the top of `js/island/together.js`. If the same moves would then give another game, add one to `RULES` |
| Every word of Isle of Answers | `js/island/words/pt.js` and `js/island/words/en.js` |
| Which animals are in Mystery Footprint, and which clues are true for each one | `js/footprint/animals.js` |
| How many clues can be missed, and when new animals appear in Mystery Footprint | the top of `js/footprint/engine.js` |
| The footprints of a game of Mystery Footprint with a friend, and for which ages they are made | the top of `js/footprint/together.js`. The clues are drawn from the same luck on both devices, so a change to the animals, to the clues or to how they are chosen also adds one to `RULES` |
| Every word of Mystery Footprint: animals, clues and facts | `js/footprint/words/pt.js` and `js/footprint/words/en.js` |
| Which events are in History Express, when they happened, and which ones each age begins with | `js/express/events.js` and the top of `js/express/engine.js` |
| How many wagons there are to place, and how close in time they can be, in History Express | the top of `js/express/engine.js` |
| Trains, turns and tickets of History Express with friends | the top of `js/express/together.js`. If the same moves would then give another game, add one to `RULES`. A change to the lists of events does |
| Every word of History Express: events, dates and facts | `js/express/words/pt.js` and `js/express/words/en.js` |
| Which times tables each age gets, how many whales there are and how big they are, in Times Table Ahoy | the top of `js/whales/engine.js` |
| How many sums each player has in Times Table Ahoy with a friend | the top of `js/whales/together.js`. If the same moves would then give another game, add one to `RULES` |
| Every word of Times Table Ahoy | `js/whales/words/pt.js` and `js/whales/words/en.js` |
| The hidden words of Word Lighthouse with their clues, one line each, and everything it says | `js/lighthouse/words/pt.js` and `js/lighthouse/words/en.js` |
| How many tries there are in Word Lighthouse, and how much time for each | the top of `js/lighthouse/engine.js` and of `js/lighthouse/save.js` |
| How the web pages are put together, and a new game on the home page | `tools/pages.js`, with the look in `css/site.css` |
| Subjects of the questions, and the links that open a game with only some of them, such as `/?only=hist-geo#play-football` | `CATEGORIES` in `js/config.js`, and `js/subjects.js` |
| Generated number puzzles | `js/questions/numbers.js` |
| Points for a right answer, and which Supabase project has the ranking and the statistics | `POINTS` and `DATABASE` in `js/config.js` |
| Players' names | `js/names.js`, and the same words in `database/ranking.sql` |
| Artwork | `js/art.js`, `js/buildings.js` for the buildings of Age of Quests and what each level adds to them, `js/football/art.js` for the football game, `js/postcards/flags.js` and `js/postcards/scenes.js` for the flags and the postcards, `js/street/art.js` for the shops, `js/island/art.js` for the island, `js/footprint/art.js` for the animals, `js/express/art.js` for the events and the train, `js/whales/art.js` for the whales and the boat, and `js/lighthouse/art.js` for the lighthouse. `tools/art.js` turns it into the pictures of the web pages |
| Colours of each Age | top of `css/game.css`. Text and button colours: top of `css/site.css` |
| What is sent when somebody shares a game or a word | `share` in `js/lang/`, and `message` in `js/lighthouse/words/`. The link is the page about the game, and `js/share.js` sends it or copies it |
| Rules | `js/engine.js`, and `engine.js` in `js/football/`, `js/postcards/`, `js/street/`, `js/island/`, `js/footprint/`, `js/express/`, `js/whales/` and `js/lighthouse/` |
| Screens | `js/main.js` (Age of Quests, and what the home page remembers about you), `js/football/game.js`, with the moving pitch in `js/football/pitch.js` and the game with a friend in `js/football/friends.js`, `js/postcards/game.js`, with the moving map in `js/postcards/atlas.js`, the game with friends in `js/postcards/friends.js` and what is the same in both in `js/postcards/parts.js`, `js/street/game.js`, with the moving street in `js/street/stage.js` and the game with friends in `js/street/friends.js`, `js/island/game.js`, with the moving island in `js/island/stage.js` and the game with friends in `js/island/friends.js`, `js/footprint/game.js`, with the cards in `js/footprint/stage.js` and the game with a friend in `js/footprint/friends.js`, `js/express/game.js`, with the train in `js/express/stage.js` and the game with friends in `js/express/friends.js`, `js/whales/game.js`, with the sea in `js/whales/stage.js` and the game with a friend in `js/whales/friends.js`, and `js/lighthouse/game.js`, with the lamps in `js/lighthouse/stage.js` |

The map of Postcard Trail, `js/postcards/map.js`, is made by `tools/make-map.js` from [Natural Earth](https://www.naturalearthdata.com), which is in the public domain. Its borders are the ones Portugal recognises. Western Sahara, whose future the United Nations still have to settle, is drawn without a name.

The web pages (every `index.html`, `404.html`, `sitemap.xml` and the pictures in `art/`) are written by `npm run release`, so change the files above and not the pages themselves. The `art/share-*.png`, shown when someone shares a link, are plain images of 1200 × 630: one in each language for each game, and one for all the other pages. If the name or the picture of a game changes, make its two again.

Line N of a Portuguese question file and line N of the English one are the same question, so change both together. Add new questions at the end of a subject: town codes remember the questions a player has seen by their place in the list.

While you work, open the game at http://localhost:4310: every reload shows your changes. At http://127.0.0.1:4310 it behaves like the live game: it works offline, and changes only show up after `npm run release`.

Run `npm test` after a change. It checks the rules, the questions, the web pages and their links, the offline file list, and that a player who often gets it wrong can still finish.

## Online

Each language has its own address: `/` is English and `/pt/` is Portuguese. `/` sends a player whose browser, or last game, was in Portuguese to `/pt/`.

GitHub Pages serves the `main` branch as it is, so every push updates the live game within a few minutes. The domain is in `CNAME`, which `npm run release` writes from `SITE` in `tools/pages.js`.

**Before every push, run `npm run release`.** It writes the web pages, and a fingerprint of each file into `sw.js`. A player's device downloads the new release in the background and switches to it on the home page, only once every file is there and matches. It does not go back to a release it used in the last ten minutes, because the host can mix old and new files just after an update. Without that step players simply stay on the previous release (`npm test` warns about it).

Every question has a time to answer (`js/clock.js`), so that nobody can look it up. It counts from when the question is first seen, and closing the game does not stop it. Running out of time is a wrong answer.

Progress is saved in each player's browser, tied to the web address. Each game has its own save, and Age of Quests, Tactical Knowledge and Isle of Answers avoid questions already seen in the others. The menu of Age of Quests can turn a town into a code to paste on another device (`js/backup.js`). The only things that leave the device are the ones the ranking, the games with friends and the statistics need, below. The pages forbid the browser to contact any other site (`Content-Security-Policy` in `tools/pages.js`). If that ever changes, update the privacy page too: https://gameofknowledge.pt/privacy/.

A browser keeps the saves of each address apart, so moving the games to another one would start everyone from zero. That is why the first address, https://edualves96.github.io/age-of-quests/, is still there, in a repository of its own: it sends players here with what they had (`tools/old-address.js`), and `js/arrive.js` puts it away. Keep that repository for as long as someone may still come from there.

## The ranking

Whoever starts a game gets a random name, such as CrazyNapkin, and every right answer in any game gives points (`js/player.js`). The ranking is a small database on [Supabase](https://supabase.com). To set up a new one:

1. Create a Supabase project, open its SQL Editor, paste all of `database/ranking.sql` and run it once.
2. Put the project's address and its **publishable** key in `DATABASE`, in `js/config.js`. That key is made to be seen by everyone. The secret key and the database password never belong in this repository.

For the ranking, the database accepts three requests and nothing else: save points, show the ranking, and leave it. It only takes names from its own list, so nobody can put a rude word there. The answers are checked on the player's device, so someone who knows how could still send false points; the database only makes that slow. To remove a player, delete the row in the table `players` of the schema `ranking`.

A free Supabase project is paused after about a week with little use, and comes back from its dashboard. Meanwhile the games work as usual and keep the points until the ranking is back.

## Playing together

Seven games can be played with friends, each person on their own device, and six of them also with the computer (all but Sum Street, where the neighbours are already played by it):

- Sum Street, two to four people on one street. They take turns and one of them wins.
- Isle of Answers, two to four people on one island. They all play at the same time and win together, if every land has a house before the questions run out.
- History Express, two to four people and one train. They take turns placing wagons, and guess where the wagons of the others go while they wait. One of them wins.
- Times Table Ahoy, two people. Each hides four whales and looks for the ones of the other, at the same time and with the same number of sums. One of them wins.
- Mystery Footprint, two people on the same team. They get the same clues at the same time, and one right answer is enough.
- Postcard Trail, two to four people. Whoever opens the room chooses Europe or Africa. They set off from the same country with the same postcards and travel at the same time, each on a way of their own. Whoever delivers the most wins.
- Tactical Knowledge, two people with a team each. Whoever has the ball chooses a side, the other chooses the side to close, and both answer at the same time. One of them wins, sometimes on penalties.

To set it up, paste all of `database/together.sql` in the SQL Editor of the same Supabase project and run it once, after `database/ranking.sql`. Then do the same with `database/together-2.sql`, which opens rooms for more games than Sum Street. And with `database/together-3.sql`, which lets friends see how each one looks: without it they see the clothes of the game.

The person that walks on the board is the same in all the games (`js/figure.js`), and each player dresses theirs (`js/dressing.js`), for free. How it looks is one number, with a digit for each part.

The database knows no game rules. It keeps an ordered list of moves, which are small numbers, and draws a random number for each one. Every device follows the same list with the same rules (`together.js` in the folder of each game), so they all see the same game, and a move that is not possible changes nothing. Whether an answer was right is decided on the player's own device, so this is for friends and not for prizes. Another game can use the same tables and the same waiting room: it only needs rules and screens of its own.

- `js/together/door.js` is the way in: alone or with friends, an invitation, or back to a game that was going on. It loads the rest only when someone goes in.
- `js/together/table.js` has what is the same in every game: the waiting room, the invitation, playing for whoever left, playing again and leaving. Its texts are in `js/together/words/`.
- `js/together/room.js` is the room: coming in with the six digits or the link (`#join-482915` for Sum Street, and with the name of the game for the others, such as `#join-island-482915`), sending moves until they get through, and finding the same seat again after a reload.
- `js/together/home.js` is a room with a robot in the other seat, for whoever has nobody to play with. It never leaves the device. How often the robot is right, by age, is at the top, and what it does next is in the `robot.js` of each game.
- `js/together/line.js` is a live line on Supabase Realtime. All it ever says is "look again", so nothing about the game goes through it. Where it is blocked, the devices ask for news every few seconds instead.
- If someone leaves, or is silent for 35 seconds, the other devices play for them until they are back. Where there are no turns, they only stop waiting for that person: on the island, the question they were answering goes back to the pile.
- Only the random names are shown, nobody can write anything, and the age stays on the device. In History Express the event of each wagon is a move, because everyone sees it, and it was chosen for the age of whoever called it. The privacy page says so. Rooms are erased within a day.

The free plan of Supabase allows 200 devices connected at the same time, which is about 50 games of four.

## The statistics

`/statistics/` shows how many visits there are, from which countries and how people got here; for each game, how many times it was opened, for how long, how many questions were asked and answered right, and how many games with friends began; and the mistakes people told us about. No page links to it, and it only opens with a secret code. To set it up:

1. In the SQL Editor of the same Supabase project, paste all of `database/statistics.sql` and run it once, after `database/ranking.sql`. Then do the same with `database/statistics-and-reports.sql`, and run that one again after adding a page or a game to the site.
2. Copy the code it shows at the end to a safe place. Only its fingerprint is saved, so it cannot be read again. If you lose it, run only the last part of the file again ("Your secret code"): it makes a new one, and the old one stops working.

Each visit adds one to a few totals of the day (`js/visit.js`), after the first tap, scroll or key: many robots look like an ordinary browser, but they only open the page. There is no list of visits, nothing is left on the visitor's device, and nothing tells people apart, so the numbers are visits and not people. The country comes from the time zone of the device. These are not counted: reloads, going from page to page, robots, browsers that ask not to be tracked, some ad blockers, and any device where the statistics page remembers your code.

What happens in the games is added up on the device and sent when the page goes out of sight, as totals too.

In the menu of each game, people can tell us about a mistake (`js/report.js`), and the page about us has a box for ideas (`js/ideas.js`). Both show up on the statistics page, a mistake with the last question they saw if they agreed to send it. They are deleted when you mark them as solved, or after 180 days.
