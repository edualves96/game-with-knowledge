// Offline support and updates. The game always runs from one complete release, saved on the device.
// A new release is downloaded next to the old one, and used only if every file is there and is the right one.
// While you work on the game at http://localhost, this steps aside, so every reload shows your changes.

/* Written by "npm run release". Do not edit by hand. */
const RELEASE = '5518e7685d7e521c';
const FILES = {
  './': '0161547828ddada8',
  'city-building-game/': '312cf6775027b4f2',
  'football-game/': 'a2d3d75a2b176318',
  'geography-game/': '60bbc68469f339d6',
  'maths-game/': '9093c9640854ba3b',
  'general-knowledge-quiz/': 'f9e746344e1c8ee7',
  'animal-guessing-game/': '63fbce891422bbee',
  'history-timeline-game/': 'a553ba1fdd1e0a5d',
  'times-table-game/': '2c005daf7a247092',
  'word-game/': '4230866f20bf8517',
  'educational-games/': '29fb09478fa60093',
  'for-teachers/': '7d268a62fbb5e355',
  'general-knowledge-questions/': '2f142d864e0b8149',
  'about/': '2cf5c64c7748e9f0',
  'privacy/': '0b78a0f6c0a8f99b',
  'pt/': '4787eadefb1b9090',
  'pt/jogo-de-construir-cidades/': 'ccb37768af1c7288',
  'pt/jogo-de-futebol/': '647dbc3d0abae758',
  'pt/jogo-de-geografia/': 'eff3248965a4a0b0',
  'pt/jogo-de-matematica/': 'f0d238441115cdba',
  'pt/quiz-de-cultura-geral/': 'e3161f35511e9344',
  'pt/jogo-de-animais/': 'a5e15c49ce663ac9',
  'pt/jogo-de-historia/': 'e578f59b13e0b78b',
  'pt/jogo-da-tabuada/': '76903e048642f676',
  'pt/jogo-de-palavras/': '48812395d5bc131e',
  'pt/jogos-educativos/': 'b723e94db5c85d0b',
  'pt/para-professores/': '859e27426fec150f',
  'pt/perguntas-de-cultura-geral/': 'e56eaceea08dd6db',
  'pt/sobre-nos/': 'f78f3065da14b677',
  'pt/privacidade/': '6edac73e338b8659',
  'manifest.webmanifest': 'a4702cd7fb4a3b7e',
  'manifest.pt.webmanifest': '77b318ebfd89e247',
  'art/express.svg': '955cc4c5f0a632b0',
  'art/football.svg': '99991688e750bfed',
  'art/footprint.svg': '3ef715860d756182',
  'art/home.svg': '7544afd92ecce77f',
  'art/island.svg': '4c35d16e5865225e',
  'art/lighthouse.svg': '9f97d5e02fb080cb',
  'art/postcards.svg': '18296890770f9755',
  'art/street.svg': '788f85ae2220d712',
  'art/town.svg': '464c2bdee00452b7',
  'art/waves.svg': 'e3e9858f58f85420',
  'art/whales.svg': '99b025aa5655f0c2',
  'css/express.css': 'd9ea1ed3d88e830f',
  'css/football.css': '9c06dfd029f5890b',
  'css/footprint.css': '7fa3ec159e9d7a77',
  'css/game.css': 'e045d9114422a27b',
  'css/island.css': '59f7833dbd61b2a0',
  'css/lighthouse.css': 'df88554bb3917609',
  'css/postcards.css': '2887da6225ef6997',
  'css/site.css': 'c9eb9ff1ab8a4217',
  'css/street.css': '1ffbe4accd1b6761',
  'css/whales.css': '2c60f1c9de664232',
  'icons/apple-touch-icon.png': '24a23d90581cbe0c',
  'icons/football.svg': '2fd85d13cbc11683',
  'icons/icon-192.png': '55e17dd01157a2ba',
  'icons/icon-512.png': 'f4caf96b481420a3',
  'icons/maskable-512.png': 'f4caf96b481420a3',
  'js/arrive.js': '1fcc8ffa9460ba21',
  'js/art.js': '72d54518a9b315be',
  'js/assign.js': 'f016deb29a12c9c9',
  'js/backup.js': '18579b1b2a5cf376',
  'js/buildings.js': '9708bc083198184e',
  'js/clock.js': 'a87171858f1d5565',
  'js/config.js': 'b43dcc3128936feb',
  'js/database.js': '9602bf80bcfc6ac2',
  'js/dressing.js': '22b3060aef14f5ab',
  'js/engine.js': '14670bced8b1e0a7',
  'js/express/art.js': '4b5a1fd0212755b2',
  'js/express/engine.js': 'cb307c2a87595e57',
  'js/express/events.js': '7e7ff782aaf20d46',
  'js/express/friends.js': '35684be7a8b6fc13',
  'js/express/game.js': 'd667193bfecd4c7e',
  'js/express/save.js': 'f7501004190c8651',
  'js/express/stage.js': '4bdbfcd13f797e86',
  'js/express/together.js': 'db9493b414351f47',
  'js/express/words/en.js': '5269644ef54195d5',
  'js/express/words/pt.js': '8ce796b6898039e2',
  'js/figure.js': '46da6edacf275d85',
  'js/football/art.js': '8441b5145b4a4152',
  'js/football/config.js': '3245331714796f6f',
  'js/football/engine.js': '746b50cdb28e644f',
  'js/football/friends.js': 'ee6f0f3487d36d4a',
  'js/football/game.js': '389c0c62eae88ea6',
  'js/football/pitch.js': '4019db098b211cd6',
  'js/football/save.js': '7205b49a6b363992',
  'js/football/together.js': '78f71a352f62238d',
  'js/football/words/en.js': 'ae0f97e222e67a7f',
  'js/football/words/pt.js': '2e491f8886d793bd',
  'js/footprint/animals.js': '4d06cdac63b648c0',
  'js/footprint/art.js': '684db0ebb1c5af3f',
  'js/footprint/engine.js': '396d89bae1624939',
  'js/footprint/friends.js': '08cb042a8da686d2',
  'js/footprint/game.js': '2468edbd66bbbae5',
  'js/footprint/save.js': 'a9a981e8e750c51b',
  'js/footprint/stage.js': 'fee41a103f02c6b3',
  'js/footprint/together.js': '89dbd3815be88ca5',
  'js/footprint/words/en.js': 'b1d86834e58415c9',
  'js/footprint/words/pt.js': '3c67647a1fbfd581',
  'js/homework.js': 'c54e39c53e47a020',
  'js/i18n.js': '682bd48399cdd711',
  'js/ideas.js': '8646458c6c4a0355',
  'js/island/art.js': 'd054ae885351688d',
  'js/island/engine.js': '815aa43295b03727',
  'js/island/friends.js': 'a42c2693e1eb8096',
  'js/island/game.js': '2e8a69e320f973ce',
  'js/island/map.js': 'b0dcf8e41e2035e6',
  'js/island/save.js': 'a93cb5e1a3cda359',
  'js/island/sheet.js': 'de14180d7d3c12b1',
  'js/island/stage.js': '345c92028be8986d',
  'js/island/together.js': '562fabed73dc8279',
  'js/island/words/en.js': 'fc277a29e12b1d57',
  'js/island/words/pt.js': 'ba92155088faa25b',
  'js/lang/en.js': '1572defb3a25e7d7',
  'js/lang/pt.js': '1ce18a9ec84c260a',
  'js/lighthouse/art.js': '5d5cbc59a5d05567',
  'js/lighthouse/engine.js': 'ca402f632efc01c0',
  'js/lighthouse/game.js': 'cab5eea063fa2ad7',
  'js/lighthouse/save.js': 'eed1038f74a8cbb7',
  'js/lighthouse/stage.js': 'b46e38ccf6660d1a',
  'js/lighthouse/words/en.js': 'cff3b28268f333d5',
  'js/lighthouse/words/pt.js': '776c11803c9b6d5c',
  'js/main.js': '722c1197bb80eb4e',
  'js/names.js': 'cee33c1dd78f1edd',
  'js/player.js': '4eb1808267c1a1b2',
  'js/postcards/atlas.js': '1d8ed74c42092973',
  'js/postcards/engine.js': '36146bfcfefb1e6e',
  'js/postcards/facts.js': 'e3840616fcd81bab',
  'js/postcards/flags.js': '6e71959670d042e7',
  'js/postcards/friends.js': '8ca05b2a6589a06f',
  'js/postcards/game.js': '4c45d50b57706f5c',
  'js/postcards/map.js': '985e9772b8031813',
  'js/postcards/parts.js': '7d63900e104bb8e0',
  'js/postcards/save.js': 'a05799329396315b',
  'js/postcards/scenes.js': '2d34db4b4347c320',
  'js/postcards/shapes.js': 'eac49b905434b153',
  'js/postcards/together.js': '22cb76aa131fe5f8',
  'js/postcards/words/en.js': '9bccb984db02fec6',
  'js/postcards/words/pt.js': 'bbe78d7cd7aa12ba',
  'js/qr.js': '6991ca500fd956f7',
  'js/questions/en/level1.js': '7d04c30b4e818f38',
  'js/questions/en/level2.js': '489b7407d1bf935f',
  'js/questions/en/level3.js': 'a625037071b39e0d',
  'js/questions/en/level4.js': 'f72257b60c243bc1',
  'js/questions/index.js': '7175c8c84bea29eb',
  'js/questions/numbers.js': '6acee3244312a7be',
  'js/questions/pt/level1.js': '110c82f32d61b70f',
  'js/questions/pt/level2.js': '95ae3cb167548ce2',
  'js/questions/pt/level3.js': '85cb8b831d9ab187',
  'js/questions/pt/level4.js': '418419bf43091674',
  'js/report.js': '1abcefef5e678553',
  'js/scene.js': 'f9ad0747a2707097',
  'js/shell.js': 'ed28a5772258f085',
  'js/signal.js': '49e6959c744cbd40',
  'js/street/art.js': 'b98057575147afbd',
  'js/street/engine.js': '9cb615dfbd90dfc5',
  'js/street/friends.js': '598dc21084c03494',
  'js/street/game.js': 'c30bc4813ee3d7c0',
  'js/street/save.js': '98cee7ad49675590',
  'js/street/sheet.js': 'b7a5219b14130587',
  'js/street/stage.js': 'cd2f19fd01687a66',
  'js/street/sums.js': 'c2789e92a299609c',
  'js/street/together.js': '20bad977310dd145',
  'js/street/words/en.js': '08415c5745ee657a',
  'js/street/words/pt.js': '0307fddd8a6c9a47',
  'js/subjects.js': '2a5bf595b2d731ba',
  'js/tell.js': 'd3a8816b7049327a',
  'js/together/door.js': '0440c6c9d5d9e2ae',
  'js/together/line.js': 'c9044ce58527ad7d',
  'js/together/luck.js': '32d6aca9e72e44d7',
  'js/together/room.js': 'd30843204fe5643c',
  'js/together/save.js': '79c0e6b00b579a82',
  'js/together/table.js': '82446d2addfa1bc4',
  'js/together/words/en.js': 'd83ab725f89aa68d',
  'js/together/words/pt.js': '18d6760e6c3a86d4',
  'js/ui.js': 'e973f75240b519c6',
  'js/visit.js': '979824ca3c1cb69e',
  'js/whales/art.js': 'f670837f226bc0c2',
  'js/whales/engine.js': '3c1ed5b8ec04e153',
  'js/whales/friends.js': '890d5802906230c7',
  'js/whales/game.js': '5b51415f74274034',
  'js/whales/save.js': '1b93ed0746305c54',
  'js/whales/stage.js': '70ac786529b3456d',
  'js/whales/together.js': '06fe9fa632a132a7',
  'js/whales/words/en.js': 'a907ac7e55564485',
  'js/whales/words/pt.js': '5bec56d07d1b9eeb',
};
/* End of the written part. */

const CACHE = `age-of-quests-${RELEASE}`;

async function fingerprint(response) {
  const bytes = await crypto.subtle.digest('SHA-256', await response.arrayBuffer());
  return [...new Uint8Array(bytes)].map(b => b.toString(16).padStart(2, '0')).join('').slice(0, 16);
}

async function get(file, hash) {
  const right = async response => response?.ok && await fingerprint(response.clone()) === hash;
  // Most files do not change between releases: take those from the release already here.
  const here = await caches.match(file, { ignoreSearch: true });
  if (await right(here)) return here;
  // The time in the address skips old copies still kept along the way.
  const fresh = await fetch(`${file}?${Date.now()}`, { cache: 'no-store' });
  if (await right(fresh)) return fresh;
  throw new Error(`${file} is not from release ${RELEASE} yet`); // the browser tries again on the next visit
}

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const files = await Promise.all(Object.entries(FILES).map(async ([file, hash]) => [file, await get(file, hash)]));
    const cache = await caches.open(CACHE);
    await Promise.all(files.map(([file, response]) => cache.put(file, response)));
  })());
});

// A new release waits until the game is closed, or until the page says this is a good moment (js/main.js).
self.addEventListener('message', e => { if (e.data === 'use this release') self.skipWaiting(); });

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('age-of-quests-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const { request } = e;
  if (location.hostname === 'localhost') return;
  if (request.method !== 'GET' || new URL(request.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const saved = await cache.match(request, { ignoreSearch: true });
    if (saved) return saved;
    try { return await fetch(request); } catch { return (request.mode === 'navigate' && await cache.match(request.url.includes('/pt/') ? 'pt/' : './')) || Response.error(); }
  })());
});
