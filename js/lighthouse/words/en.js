// The hidden words of Word Lighthouse in English, and everything the game says.
// One list for each age, one word on each line, with its clue. Add words to any list.

const b1 = `
frog|It is green and jumps near ponds
ball|It is round, and you can kick it
milk|It is white and comes from cows
door|You open it to go into a room
book|It has pages with stories
fish|It lives in water and has scales
moon|It shines in the sky at night
tree|It has a trunk and many leaves
snow|It is white and cold and falls in winter
table|It has legs but cannot walk
duck|It swims and says “quack”
grape|It grows in bunches
fire|It burns and gives heat
nose|You smell with it
tooth|You brush it every day
beach|It has sand and is next to the sea
bench|You sit on it in the park
wolf|It howls and looks like a big dog
pear|A fruit that is thinner at the top
plane|It flies and carries people
snake|It slithers and has no legs
party|You may have one on your birthday
tiger|A big cat with black stripes
bread|You make toast with it
river|Water that runs to the sea
cake|You put candles on it on your birthday
green|The colour of grass
wind|It makes the leaves move
sand|You make castles with it
soup|You eat it with a spoon
sofa|You sit on it to watch television
sheep|Its wool makes warm jumpers
wheel|A bicycle has two
king|He wears a crown
fairy|She has wings and a magic wand
crown|A queen wears it on her head
honey|Bees make it
leaf|It falls from a tree in autumn
bell|It rings
hour|It lasts sixty minutes
game|It has rules, and you play it
lemon|It is yellow and very sour
glove|It keeps your hand warm
ship|A very big boat
nest|Birds lay their eggs in it
comb|You tidy your hair with it
foot|It has five toes
plate|You put your food on it
mouse|It has a long tail and runs away from cats
grass|It is green and covers the football pitch
rose|A flower with thorns
juice|A drink made from fruit
earth|The planet we live on
bear|It is big and furry and likes honey
zebra|It looks like a horse with stripes
ring|You wear it on your finger
rice|Small white grains that you eat cooked
beak|Birds have one instead of a mouth
horse|It neighs, and you can ride it
train|It runs on rails
rope|You can skip with it
dice|It has six sides with dots
thumb|The short, thick finger
knife|It cuts food
clown|Makes people laugh at the circus
lion|A big cat, and the male has a mane
globe|A round map of the world
cloud|It floats in the sky and can bring rain
bone|Dogs love to chew it
stone|It is hard, and you find it on the ground
piano|It has black and white keys
root|The part of a plant under the ground
robot|A machine that can look like a person
salt|It is white, and the sea is full of it
tent|You sleep in it when you camp
tower|Castles have tall ones
bull|It has horns and is the father of a calf
glass|Windows are made of this
drum|You hit it to make music
spoon|You eat soup with it
clock|It tells the time
chair|You sit on it at the table
house|You live in it
apple|A red or green fruit
smile|Your face does it when you are happy
night|When it is dark and the stars come out
water|You drink it, and fish live in it
pizza|It comes from Italy and has cheese on top
panda|A black and white bear that eats bamboo
whale|The biggest animal in the sea
shell|A snail carries one on its back
goat|It climbs mountains and has a little beard`;

const b2 = `
magnet|It attracts iron
planet|Mars is one
muscle|It moves your body when it tightens
lungs|They fill with air when you breathe
pirate|Someone who attacked ships at sea
mummy|A body wrapped in cloth in ancient Egypt
oasis|A place with water in the middle of a desert
orbit|The path of a planet around the Sun
comet|It has a bright tail and crosses the sky
fossil|What is left of a living thing from millions of years ago
riddle|A puzzle in words
verse|A group of lines in a poem
fable|A story with talking animals and a lesson
vowel|A, E, I, O or U
comma|It makes a small pause in a sentence
stage|Actors stand on it
opera|A play that is sung
flute|A wind instrument held sideways
violin|It has four strings and a bow
brush|A painter spreads paint with it
museum|It keeps and shows old or precious things
beaver|It builds dams in rivers
walrus|An Arctic animal with two long tusks
falcon|A very fast bird of prey
badger|It has a black and white face and digs burrows
otter|It swims in rivers and loves to play
squid|A sea animal with ten arms that squirts ink
spider|It has eight legs and spins a web
cocoon|A caterpillar rests in it before it becomes a moth
desert|It hardly ever rains there
tunnel|A way through a mountain or under the ground
anchor|It keeps a ship in its place
bridge|It takes you over a river
island|Land with water all around it
valley|Low land between hills
coast|Where the land meets the sea
north|Where a compass points
decade|Ten years
third|One of three equal parts
double|Two times as much
angle|It is measured in degrees
circle|A perfectly round shape
sphere|The shape of a ball
ruler|You measure and draw straight lines with it
sword|A knight’s long weapon
shield|A knight held it for protection
castle|It has towers, walls and often a moat
knight|A soldier on a horse in the Middle Ages
queen|The most powerful piece in chess
throne|A king sits on it
jewel|A precious stone
trade|Buying and selling
judge|The person who decides in a court
strike|When workers stop work to protest
ballot|A secret vote on paper
letter|You put it in an envelope and post it
window|It lets light into a room
frost|Thin ice on the grass on cold mornings
storm|Strong wind, rain and thunder
flood|When a river covers the land around it
insect|It has six legs
mammal|An animal that feeds its babies with milk
cereal|Wheat, maize or barley
olive|A small fruit that gives oil
ginger|A hot spice from a root
coral|A sea animal that forms reefs
tennis|A sport with rackets and a net
medal|Winners wear it around the neck
virus|It causes the flu
fever|When your body is too hot
elbow|It bends in the middle of your arm
secret|Something you should not tell anyone
screen|You look at it when you use a computer
rocket|It takes astronauts into space
shadow|It follows you when the sun shines
autumn|The season when leaves fall
winter|The coldest season
spring|The season when flowers open
copper|A reddish metal used in electric wires
silver|The medal for second place
bronze|The medal for third place
steam|What water becomes when it boils
engine|It makes a car move
pocket|You keep small things in it, in your trousers
ladder|You climb it one rung at a time
recipe|It tells you how to cook a dish
candle|It burns slowly and gives light`;

const b3 = `
compass|It has a needle that points north
volcano|A mountain that can erupt
artery|It carries blood away from the heart
enzyme|A protein that speeds up reactions in the body
neuron|A cell that carries signals in the brain
species|A group of living things that can breed together
habitat|The place where an animal or plant lives
biology|The study of living things
carbon|The element in diamonds and graphite
oxygen|The gas we need to breathe
calcium|An element that makes bones strong
mercury|A liquid metal, or the planet closest to the Sun
energy|It cannot be created or destroyed, only changed
inertia|It keeps a moving object moving
gravity|It makes an apple fall
galaxy|The Milky Way is one
eclipse|The Moon hides the Sun
equator|The line that divides the Earth into two halves
tropic|The line of Cancer or of Capricorn
glacier|A river of ice that moves slowly
savanna|African grassland with few trees
tundra|A cold region where the ground stays frozen
monsoon|The wind that brings heavy rain to Asia
erosion|Rocks worn away by water and wind
crater|The hole left by a meteorite
census|It counts all the people in a country
empire|Many lands with one ruler
feudal|The system of lords and peasants
crusade|A medieval war for the Holy Land
chapel|A small church
gothic|The style of cathedrals with pointed arches
baroque|A rich 17th-century style full of ornament
mosaic|A picture made of small pieces of stone or glass
colony|A land ruled by another country
treaty|A signed agreement between countries
senate|An assembly in ancient Rome
monarch|A king or a queen
citizen|Someone with the right to vote in their country
justice|It is shown with scales and a blindfold
salary|Money paid every month for work
budget|A plan for spending money
market|A place to buy and sell
export|To sell goods to another country
simile|A comparison with “like” or “as”
sonnet|A poem with fourteen lines
stanza|A group of lines in a poem
fiction|Stories that are made up
tragedy|A play with a sad ending, like “Hamlet”
synonym|A word with the same meaning as another
prefix|It is added to the start of a word
suffix|It is added to the end of a word
adverb|A word like “slowly” or “well”
plural|“Mice” is one
grammar|The rules of a language
concert|Music played for an audience
harmony|Different notes that sound good together
trumpet|A brass instrument with three valves
palette|A painter mixes colours on it
statue|A figure made of stone or metal
ceramic|Made of baked clay
racket|You need one to play tennis
referee|Makes sure that players follow the rules
stadium|Big matches are played there
victory|The opposite of defeat
gymnast|An athlete on the beam or the rings
algebra|Maths with letters and numbers
decimal|A number like 0.5
polygon|A shape with straight sides
pyramid|The tomb of a pharaoh
sample|A small part used to study the whole
average|Add the numbers up and divide by how many there are
battery|It stores the energy of a phone
turbine|Wind or water makes it turn
reactor|It produces nuclear energy
allergy|The body’s reaction to pollen, for example
vitamin|Oranges are rich in one, called C
protein|Meat, beans and eggs are rich in it
anaemia|Not having enough red blood cells
empathy|Feeling what another person feels
courage|It helps you face your fears
honesty|The habit of telling the truth
replica|An exact copy
meteor|People call it a shooting star
lobster|A shellfish with two big claws
penguin|A bird that swims but cannot fly
dolphin|A clever sea mammal that jumps out of the water
hamster|A pet that runs in a wheel
poison|A substance that can kill
antenna|It picks up radio waves
library|You can borrow books there
pilgrim|Someone on a journey to a holy place
cavalry|Soldiers on horseback
archer|Someone who shoots with a bow`;

const b4 = `
fleeting|Lasting a very short time
paradox|A statement that seems to contradict itself
sceptic|Someone who doubts until there is proof
apathy|Lack of interest or emotion
euphoria|Intense happiness
laconic|Using very few words
verbose|Using too many words
eloquent|Speaking well and persuasively
rhetoric|The art of persuading with words
fallacy|A mistaken argument that sounds true
theorem|A statement proved in mathematics
syntax|The way words are put together in a sentence
entropy|A measure of disorder
isotope|An atom with a different number of neutrons
osmosis|Water passing through a membrane
genome|All the genes of a living thing
synapse|The junction between two nerve cells
placebo|A pill with no active ingredient, used in trials
insulin|The hormone that controls sugar in the blood
epidemic|A disease that spreads fast through a region
scalpel|A surgeon’s knife
cubism|The movement of Picasso and Braque
realism|Art that shows life as it is
gargoyle|A stone figure that throws rainwater off a roof
cloister|A covered walk around a courtyard in a monastery
patron|Someone who supports artists with money
fresco|A painting on wet plaster
sonata|A piece for one or two instruments in several movements
adagio|Slowly, in music
soprano|The highest female voice
libretto|The text of an opera
allegory|A story in which everything stands for something else
satire|Criticism through humour
epilogue|The final part of a book
anagram|“Listen” and “silent”, for example
glossary|A list of words and their meanings
dialect|A regional form of a language
archaic|Very old and no longer used
vestige|A trace of something that is gone
papyrus|The Egyptians wrote on it
dynasty|A line of rulers from one family
tyranny|Cruel and unjust government
anarchy|The absence of government
plebeian|A common citizen of ancient Rome
vassal|Someone who swore loyalty to a lord
sextant|It measures the height of the stars, to navigate
estuary|The wide mouth of a river
isthmus|A narrow strip of land between two seas
plateau|High, flat land
latitude|Distance from the equator, in degrees
altitude|Height above sea level
embargo|A ban on trade with a country
subsidy|Money from the state to help an activity
mortgage|A loan to buy a house
deficit|Spending more than you receive
monopoly|When one company controls a whole market
quorum|The smallest number of people needed for a vote
decree|An order with the force of law
verdict|The decision of a jury
perjury|Lying under oath
amnesty|A general pardon
patent|The exclusive right to an invention
cursor|It shows where you are typing
viaduct|A long bridge across a valley
aqueduct|It carries water over arches
saffron|A costly spice taken from a flower
rosemary|A herb with blue flowers and leaves like needles
alchemy|It tried to turn lead into gold
amulet|An object said to bring luck or protection
oracle|It spoke for the gods, as at Delphi
chimera|A monster that is part lion, part goat and part snake
odyssey|A long and adventurous journey
utopia|A perfect society that does not exist
nemesis|A rival who cannot be beaten
hubris|Excessive pride that leads to a fall
catalyst|It speeds up a reaction without being used up
pendulum|It swings in an old clock
solstice|The longest or the shortest day of the year
equinox|Day and night last about the same
zenith|The highest point in the sky
enigma|A mystery
candour|Honesty and openness in speech
tenacity|Not giving up
altruism|Caring for others before yourself
prudence|Careful good sense
lethargy|Lack of energy
hedonist|Someone who lives for pleasure
pacifist|Someone against all wars
nomadic|Moving from place to place, without a fixed home`;

const order = n => ['first', 'second', 'third', 'fourth', 'fifth'][n - 1];

export default {
  lists: { b1, b2, b3, b4 },
  letters: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',

  how: (tries, seconds) => `There is a hidden word, and you get a clue. Put letters together and light the lamps: they tell you which ones are right. You have ${tries} tries, with ${seconds} seconds for each.`,
  start: 'Light the lamp', today: 'Today’s word', other: 'A word from another day', words: 'My words',
  todayDone: 'You have seen today’s word. There is another tomorrow, the same for everyone your age.',
  waiting: 'Today’s word is waiting for you. It is the same for everyone your age.',
  have: (n, all) => n ? `You have found ${n} of ${all} words` : 'You have not found any words yet.',
  step: (n, all) => `Try ${n} of ${all}`,

  clue: 'Clue',
  signs: 'Full light: right letter, right place. Half light: it is in the word, but in another place.',
  first: 'The first letter is already lit. Half light: the letter is in another place.',
  button: 'Light up', erase: 'Delete the last letter',
  result: (full, half) => full || half ? `${full} in the right place${half ? ` and ${half} in another place` : ''}.` : 'None of these letters is in the word.',
  late: 'Time is up, and this try stayed dark.',
  twice: 'You have already tried those letters.',
  go: 'Go on',

  right: n => n === 1 ? 'Right, on your very first try!' : `Right, on your ${order(n)} try!`,
  dark: 'This time, the lighthouse stayed dark.',
  was: word => `It was “${word}”`,
  back: 'This word will come back another day.',
  share: 'Challenge a friend', shared: 'Challenge copied',
  // tries: 0 if it was not found. The word never goes in the message.
  message: ({ letters, clue, tries, daily }) => `${daily ? `Today’s word in Word Lighthouse has ${letters} letters` : `There is a word with ${letters} letters in Word Lighthouse`}, and this is the clue: “${clue}”. ${!tries ? 'I didn’t find it' : tries === 1 ? 'I found it on my first try' : `I found it in ${tries} tries`}. Can you?`,
  whole: 'The lighthouse is always lit!',
  wholeBody: n => `You have found all ${n} words for your age. Well done! You can go on lighting the lamp whenever you like.`,

  book: 'The words you have found are kept here, with their clues.',
  ready: 'Back',

  // For people who listen to the screen.
  marks: { full: 'full light', half: 'half light', off: 'off' }, row: 'Your tries', empty: 'dark', typed: letters => `Letters: ${letters || 'none'}`,
};
