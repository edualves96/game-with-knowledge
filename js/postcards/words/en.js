// Everything the postcard game says in English. The tables follow the codes in facts.js.

import { DAYS } from '../engine.js';
import shared from '../../together/words/en.js';

const countries = {
  ad: 'Andorra', al: 'Albania', at: 'Austria', ba: 'Bosnia and Herzegovina', be: 'Belgium', bg: 'Bulgaria', by: 'Belarus', ch: 'Switzerland', cy: 'Cyprus', cz: 'Czechia', de: 'Germany',
  dk: 'Denmark', ee: 'Estonia', es: 'Spain', fi: 'Finland', fr: 'France', gb: 'United Kingdom', gr: 'Greece', hr: 'Croatia', hu: 'Hungary', ie: 'Ireland', is: 'Iceland', it: 'Italy',
  li: 'Liechtenstein', lt: 'Lithuania', lu: 'Luxembourg', lv: 'Latvia', mc: 'Monaco', md: 'Moldova', me: 'Montenegro', mk: 'North Macedonia', mt: 'Malta', nl: 'Netherlands', no: 'Norway',
  pl: 'Poland', pt: 'Portugal', ro: 'Romania', rs: 'Serbia', ru: 'Russia', se: 'Sweden', si: 'Slovenia', sk: 'Slovakia', sm: 'San Marino', tr: 'Turkey', ua: 'Ukraine', va: 'Vatican City', xk: 'Kosovo',
};
const name = id => countries[id], article = id => id === 'gb' || id === 'nl';
const the = id => `${article(id) ? 'the ' : ''}${name(id)}`, The = id => `${article(id) ? 'The ' : ''}${name(id)}`;

const winds = ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'];
const marks = { place: 'where it is', capital: 'the capital', flag: 'the flag' };
const rivers = {
  thames: 'Thames', seine: 'Seine', tagus: 'Tagus', danube: 'Danube', spree: 'Spree', vistula: 'Vistula', tiber: 'Tiber', vltava: 'Vltava', dnieper: 'Dnieper',
  manzanares: 'Manzanares', sava: 'Sava', aare: 'Aare', liffey: 'Liffey', amstel: 'Amstel', daugava: 'Daugava', neris: 'Neris',
};
// The capital and three other cities.
const cities = {
  ad: 'Andorra la Vella, Encamp, Ordino, La Massana', al: 'Tirana, Durrës, Vlorë, Shkodër', at: 'Vienna, Salzburg, Graz, Innsbruck', ba: 'Sarajevo, Mostar, Banja Luka, Tuzla',
  be: 'Brussels, Antwerp, Bruges, Ghent', bg: 'Sofia, Plovdiv, Varna, Burgas', by: 'Minsk, Brest, Gomel, Vitebsk', ch: 'Bern, Zurich, Geneva, Basel',
  cy: 'Nicosia, Limassol, Larnaca, Paphos', cz: 'Prague, Brno, Ostrava, Pilsen', de: 'Berlin, Munich, Hamburg, Frankfurt', dk: 'Copenhagen, Aarhus, Odense, Aalborg',
  ee: 'Tallinn, Tartu, Narva, Pärnu', es: 'Madrid, Barcelona, Seville, Valencia', fi: 'Helsinki, Tampere, Turku, Oulu', fr: 'Paris, Marseille, Nice, Bordeaux',
  gb: 'London, Manchester, Liverpool, Birmingham', gr: 'Athens, Thessaloniki, Patras, Corinth', hr: 'Zagreb, Split, Dubrovnik, Rijeka', hu: 'Budapest, Debrecen, Szeged, Pécs',
  ie: 'Dublin, Cork, Galway, Limerick', is: 'Reykjavik, Akureyri, Keflavík, Húsavík', it: 'Rome, Milan, Venice, Naples', li: 'Vaduz, Schaan, Triesen, Balzers',
  lt: 'Vilnius, Kaunas, Klaipėda, Šiauliai', lu: 'Luxembourg', lv: 'Riga, Daugavpils, Liepāja, Jelgava', mc: 'Monaco', md: 'Chișinău, Bălți, Tiraspol, Orhei', me: 'Podgorica, Kotor, Budva, Nikšić',
  mk: 'Skopje, Bitola, Ohrid, Tetovo', mt: 'Valletta, Sliema, Mdina, Birkirkara', nl: 'Amsterdam, Rotterdam, The Hague, Utrecht', no: 'Oslo, Bergen, Trondheim, Stavanger',
  pl: 'Warsaw, Kraków, Gdańsk, Łódź', pt: 'Lisbon, Porto, Coimbra, Faro', ro: 'Bucharest, Cluj-Napoca, Timișoara, Brașov', rs: 'Belgrade, Novi Sad, Niš, Subotica',
  ru: 'Moscow, Saint Petersburg, Kazan, Sochi', se: 'Stockholm, Gothenburg, Malmö, Uppsala', si: 'Ljubljana, Maribor, Celje, Koper', sk: 'Bratislava, Košice, Žilina, Nitra',
  sm: 'San Marino', tr: 'Ankara, Istanbul, Izmir, Antalya', ua: 'Kyiv, Odesa, Lviv, Kharkiv', va: 'Vatican City', xk: 'Pristina, Prizren, Mitrovica, Gjilan',
};
for (const id in cities) cities[id] = cities[id].split(', ');
const cards = n => n === 1 ? '1 postcard' : `${n} postcards`;

export default {
  name, the, The, in: id => `in ${the(id)}`, winds, marks, rivers, cities,
  languages: {
    ca: 'Catalan', sq: 'Albanian', de: 'German', bs: 'Bosnian', hr: 'Croatian', sr: 'Serbian', nl: 'Dutch', fr: 'French', bg: 'Bulgarian', be: 'Belarusian', ru: 'Russian', it: 'Italian',
    rm: 'Romansh', el: 'Greek', tr: 'Turkish', cs: 'Czech', da: 'Danish', et: 'Estonian', es: 'Spanish', fi: 'Finnish', sv: 'Swedish', en: 'English', hu: 'Hungarian', ga: 'Irish',
    is: 'Icelandic', lt: 'Lithuanian', lb: 'Luxembourgish', lv: 'Latvian', ro: 'Romanian', cnr: 'Montenegrin', mk: 'Macedonian', mt: 'Maltese', no: 'Norwegian', pl: 'Polish', pt: 'Portuguese',
    sl: 'Slovene', sk: 'Slovak', uk: 'Ukrainian', la: 'Latin',
  },
  flags: {
    ad: 'Blue, yellow and red, side by side, with a coat of arms', al: 'Red, with a black eagle with two heads', at: 'Red, white and red stripes across',
    ba: 'Blue, with a yellow triangle and a row of white stars', be: 'Black, yellow and red, side by side', bg: 'White, green and red stripes across',
    by: 'Red and green stripes across, with embroidery at the side', ch: 'Square and red, with a white cross', cy: 'White, with a copper-coloured island and two olive branches',
    cz: 'White and red stripes across, with a blue triangle at the side', de: 'Black, red and gold stripes across', dk: 'Red, with a white cross from edge to edge',
    ee: 'Blue, black and white stripes across', es: 'Red, yellow and red stripes across, with a coat of arms', fi: 'White, with a blue cross from edge to edge',
    fr: 'Blue, white and red, side by side', gb: 'Blue, with red and white crosses on top of each other', gr: 'Blue and white stripes, with a white cross in the corner',
    hr: 'Red, white and blue stripes across, with a chequered coat of arms', hu: 'Red, white and green stripes across', ie: 'Green, white and orange, side by side',
    is: 'Blue, with a red and white cross from edge to edge', it: 'Green, white and red, side by side', li: 'Blue and red stripes across, with a gold crown',
    lt: 'Yellow, green and red stripes across', lu: 'Red, white and light blue stripes across', lv: 'Dark red, with a narrow white stripe across the middle',
    mc: 'Red above and white below', md: 'Blue, yellow and red, side by side, with an eagle', me: 'Red, with a gold edge and a gold eagle with two heads',
    mk: 'Red, with a yellow sun with eight rays', mt: 'White and red, side by side, with a small grey cross', nl: 'Red, white and dark blue stripes across',
    no: 'Red, with a blue and white cross from edge to edge', pl: 'White above and red below', pt: 'Green and red, side by side, with a shield and a yellow globe',
    ro: 'Blue, yellow and red, side by side', rs: 'Red, blue and white stripes across, with a crowned coat of arms', ru: 'White, blue and red stripes across',
    se: 'Blue, with a yellow cross from edge to edge', si: 'White, blue and red stripes across, with mountains on a shield', sk: 'White, blue and red stripes across, with a double cross on a shield',
    sm: 'White and light blue stripes across, with towers on a coat of arms', tr: 'Red, with a white moon and a white star', ua: 'Blue above and yellow below',
    va: 'Square, yellow and white, with two crossed keys', xk: 'Blue, with the map of the country in gold and six stars',
  },
  facts: {
    ad: 'Andorra lies in the middle of the Pyrenees and has two princes at the same time: the Bishop of Urgell, in Spain, and the President of France.',
    al: 'In Albanian, Albania is called Shqipëria.',
    at: 'Mozart, who was already composing music at the age of five, was born in Salzburg, in Austria.',
    ba: 'The Old Bridge of Mostar fell in 1993, during the war. By 2004 it was standing again, just as before.',
    be: 'The saxophone was invented by a Belgian, Adolphe Sax, and is named after him.',
    bg: 'In the Rose Valley, in Bulgaria, roses are grown to make perfume.',
    by: 'In the Białowieża Forest, between Belarus and Poland, bison live in the wild.',
    ch: 'Switzerland has four national languages: German, French, Italian and Romansh.',
    cy: 'In the stories of ancient Greece, the goddess Aphrodite was born from the foam of the sea, in Cyprus.',
    cz: 'The word “robot” comes from Czech. It first appeared in a play by Karel Čapek, more than a hundred years ago.',
    de: 'Germany shares a border with nine countries.',
    dk: 'Hans Christian Andersen, who wrote The Ugly Duckling and The Little Mermaid, was Danish.',
    ee: 'About half of Estonia is forest.',
    es: 'Besides Spanish, there are regions of Spain where Catalan, Galician or Basque is also official.',
    fi: 'Finland has more than 160 thousand lakes, counting the small ones.',
    fr: 'The Eiffel Tower was built for a great exhibition, in 1889, and was only meant to last twenty years.',
    gb: 'The United Kingdom brings together four nations: England, Scotland, Wales and Northern Ireland.',
    gr: 'Greece has thousands of islands. People live on only about two hundred of them.',
    hr: 'Croatia has more than a thousand islands and islets.',
    hu: 'Buda and Pest were two cities, one on each side of the Danube. They joined in 1873 and became Budapest.',
    ie: 'The symbol of Ireland is a harp. You can see it on Irish euro coins.',
    is: 'Iceland has volcanoes and glaciers and, in June, it hardly ever gets dark.',
    it: 'There are two other countries inside Italy: San Marino and Vatican City.',
    li: 'Liechtenstein has no airport and no money of its own: it uses the Swiss franc.',
    lt: 'On the beaches of Lithuania, the sea brings amber: resin from trees that is millions of years old.',
    lu: 'Luxembourg has three official languages: Luxembourgish, French and German.',
    lv: 'Every five years, thousands of Latvians come together in Riga to sing all at the same time.',
    mc: 'Monaco is the second smallest country in the world: it covers about two square kilometres.',
    md: 'Moldova touches the River Danube for only a few hundred metres. Even so, it has a port there.',
    me: 'Montenegro means “black mountain”. In the language of the country it is Crna Gora.',
    mk: 'Lake Ohrid, between North Macedonia and Albania, is one of the oldest lakes in the world.',
    mt: 'In Malta there are stone temples older than the pyramids of Egypt.',
    nl: 'About a quarter of the Netherlands lies below sea level.',
    no: 'Norway has more than a thousand fjords: long arms of the sea between mountains.',
    pl: 'Marie Curie, the first person to win two Nobel Prizes, was born in Warsaw, in Poland.',
    pt: 'The border of Portugal is one of the oldest in Europe: it has hardly changed since 1297.',
    ro: 'In the Danube Delta, most of which is in Romania, more than 300 kinds of birds have been seen.',
    rs: 'The name of Belgrade, the capital of Serbia, means “white city”.',
    ru: 'Russia is the largest country in the world and lies on two continents: Europe and Asia.',
    se: 'In Sweden there is a hotel made of ice and snow. Every winter it is built again.',
    si: 'The Postojna Cave, in Slovenia, is so long that people visit it by train.',
    sk: 'Bratislava, the capital of Slovakia, borders two countries: Austria and Hungary.',
    sm: 'By tradition, San Marino was founded in the year 301. It is one of the oldest republics in the world.',
    tr: 'Istanbul lies on two continents: one part in Europe and the other in Asia.',
    ua: 'Ukraine is the largest country that lies entirely in Europe.',
    va: 'Vatican City is the smallest country in the world and lies inside the city of Rome.',
    xk: 'Kosovo is one of the newest countries in the world: it declared independence in 2008.',
  },

  how: (seconds, n) => `You have a bag of postcards to deliver across Europe. Each trip lasts ${n} days: you choose the way and answer one question a day. A right answer takes you on to the next country. You have ${seconds} seconds for each answer.`,
  start: 'Set off', another: 'New trip',
  carrying: id => `You are carrying a postcard for ${the(id)}.`,
  address: id => `Postcard for ${the(id)}`,
  day: (n, all) => `Day ${n} of ${all}`,

  where: 'Where to now?',
  hint: (id, wind) => `${The(id)} is to the ${winds[wind]} of here.`,
  next: (id, wind) => `${The(id)} is right next to you, to the ${winds[wind]}.`,
  only: id => `The only way out of here is ${the(id)}.`,

  questions: {
    find: id => `Where is ${the(id)}?`,
    name: () => 'Which country is this, in yellow on the map?',
    capital: id => `What is the capital of ${the(id)}?`,
    flag: id => `Which is the flag of ${the(id)}?`,
    border: id => `Which of these countries borders ${the(id)}?`,
    language: id => `Which of these is an official language in ${the(id)}?`,
    river: id => `Which river runs through ${cities[id][0]}, the capital of ${the(id)}?`,
    shape: id => `Which of these is the shape of ${the(id)}?`,
  },
  // For those who cannot see the map or the pictures.
  spot: (wind, steps) => `to the ${winds[wind]}, ${steps === 1 ? 'right next to you' : `${steps} countries away`}`,
  outline: (tall, isles) => `A ${tall > 1.35 ? 'tall and narrow' : tall < 0.74 ? 'wide and low' : 'country about as wide as it is tall'}${tall > 1.35 || tall < 0.74 ? ' country' : ''}${isles > 2 ? ', with islands' : ''}`,
  stakes: (id, last) => `A right answer ${last ? 'delivers the postcard' : `takes you to ${the(id)}`}. After a wrong one, a day goes by and you try again.`,

  stakesName: 'A right answer takes you there. After a wrong one, a day goes by and you try again.',

  arrived: id => `Right! You are now in ${the(id)}.`,
  delivered: id => `Right! You delivered the postcard in ${the(id)}.`,
  stamp: mark => `New stamp: ${marks[mark]}.`,
  stay: id => `You stay in ${the(id)} today.`,
  opened: 'Your map has grown: there are new countries to visit!',
  postcard: id => `Postcard from ${the(id)}`,
  onward: 'Continue', ready: 'Done',

  report: {
    title: n => n ? `You delivered ${cards(n)}!` : 'The trip is over',
    none: 'No postcard got there this time, but now you know the way.',
    record: 'That is your best trip so far.',
    stamps: n => n === 1 ? '1 new stamp in your passport' : `${n} new stamps in your passport`,
    learn: 'For the next trip',
    places: ids => `In yellow on the map: ${ids.map(name).join(', ')}.`,
    capital: id => `The capital of ${the(id)} is ${cities[id][0]}.`,
    flag: id => `This is the flag of ${the(id)}.`,
    waiting: id => `The postcard for ${the(id)} stays in your bag for the next trip.`,
  },

  passport: 'My passport',
  stamps: (n, all) => `${n} of ${all} stamps`,
  delivery: (n, all) => `${n} of ${all} postcards delivered`,
  best: n => `Your best trip: ${cards(n)}.`,
  legend: 'Each country has three stamps: where it is, its capital and its flag. Countries with the same name as their capital have only two.',
  toVisit: 'Still to visit',
  more: n => n === 1 ? '1 more country is waiting for you. It appears when you know these well.' : `${n} more countries are waiting for you. They appear when you know these well.`,
  stamped: list => list.length ? `Stamps: ${list.map(m => marks[m]).join(', ')}` : 'No stamps yet',
  capital: 'Capital', flag: 'Flag', unknown: 'Yet to discover',
  noCard: id => `Deliver a postcard in ${the(id)} and it will appear here.`,

  whole: 'You know the whole of Europe!',
  wholeBody: (stamps, trips) => `You have all <b>${stamps}</b> stamps in your passport, after <b>${trips}</b> trips.`,
  wholeNext: 'You can keep travelling, so that you do not forget any of it.',

  friends: {
    ...shared('Postcard Trail'),
    about: 'With friends, you all set off from the same country, with the same postcards and questions for your own age. Your passport is kept.',
    how: `Everyone travels at the same time, with the same postcards. You each have ${DAYS} days, so there is no need to hurry. Whoever delivers the most postcards wins.`,
    needed: 'You need at least one friend.',

    cards,
    rest: who => who.length > 1 ? 'The others are still travelling' : `${who[0] ?? ''} is still travelling`,
    restAbout: n => `You are out of days, and you delivered ${n ? cards(n) : 'no postcards'}. The map shows where everyone is.`,
    news: { card: (who, id) => `${who} delivered a postcard in ${the(id)}`, finished: who => `${who} has finished the trip`, away: who => `${who} left`, back: who => `${who} is back` },

    whoWon: who => `${who} won!`, youWon: 'You won!', draw: 'It’s a draw!',
    did: (n, right) => `${cards(n)}, ${right} right`,
    closer: 'You delivered the same number, so the most right answers win.',
    both: (n, been) => `Together you delivered <b>${cards(n)}</b> and visited <b>${been} ${been === 1 ? 'country' : 'countries'}</b>.`,
    learn: 'To learn',
  },
};
