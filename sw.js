// Offline support and updates. The game always runs from one complete release, saved on the device.
// A new release is downloaded next to the old one, and used only if every file is there and is the right one.
// While you work on the game at http://localhost, this steps aside, so every reload shows your changes.

/* Written by "npm run release". Do not edit by hand. */
const RELEASE = '4e863472c635065d';
const FILES = {
  './': 'be8fa0ec0ba2dce4',
  'city-building-game/': 'fe2bd1aaab95a873',
  'football-game/': '8f9ca0d5749e91e6',
  'geography-game/': 'b60f106df122050a',
  'maths-game/': '8962fecfae1b3bb0',
  'general-knowledge-quiz/': '736dc4085c43d1f5',
  'animal-guessing-game/': '45a8e295be1abf06',
  'history-timeline-game/': 'ba71b027afcca997',
  'times-table-game/': 'afc8a2aaf23c510b',
  'word-game/': 'eb7f47e430c2a97b',
  'educational-games/': '07294f58c1a0a3f3',
  'for-teachers/': '38a6ca3c4a382c70',
  'general-knowledge-questions/': '5858cabf690cfc1f',
  'about/': '0d9781513df8cc70',
  'privacy/': 'c2312573db5c6a1b',
  'pt/': 'ad053c07c3c66902',
  'pt/jogo-de-construir-cidades/': '0d1c04e9fd7b534a',
  'pt/jogo-de-futebol/': 'c34f82af3d798249',
  'pt/jogo-de-geografia/': '2162559b59634626',
  'pt/jogo-de-matematica/': 'cd012ce411266f00',
  'pt/quiz-de-cultura-geral/': '0af47b783a7d6a2a',
  'pt/jogo-de-animais/': '71f7fa6d0783fd3a',
  'pt/jogo-de-historia/': 'afc6c9dac55c3e78',
  'pt/jogo-da-tabuada/': '06e29420a2e6fbc0',
  'pt/jogo-de-palavras/': '327cdb52466102ff',
  'pt/jogos-educativos/': '7fb306a064896d49',
  'pt/para-professores/': '69d10ec9c741789f',
  'pt/perguntas-de-cultura-geral/': '14477d54036cd18b',
  'pt/sobre-nos/': '681fea7c7ee8536b',
  'pt/privacidade/': '855cce4090335fb1',
  'manifest.webmanifest': '3185c488f2cfc238',
  'manifest.pt.webmanifest': 'd662b690a25af19e',
  'art/express.svg': '955cc4c5f0a632b0',
  'art/football.svg': '99991688e750bfed',
  'art/footprint.svg': '3ef715860d756182',
  'art/home.svg': '8b9fe1e486cfe386',
  'art/island.svg': '2e297246f327ea0f',
  'art/lighthouse.svg': '9f97d5e02fb080cb',
  'art/postcards.svg': '7718f09bb48b4f65',
  'art/street.svg': '39af6835808d7bf0',
  'art/town.svg': 'd7d3a4329e44a256',
  'art/waves.svg': 'e3e9858f58f85420',
  'art/whales.svg': '99b025aa5655f0c2',
  'css/express.css': '37edf2cc385e12ed',
  'css/football.css': '287273b110b47c35',
  'css/footprint.css': '9c7968069c326aed',
  'css/game.css': '76b89906370ea5cf',
  'css/island.css': '04016bc12715b642',
  'css/lighthouse.css': 'df88554bb3917609',
  'css/postcards.css': '2112ad7a61172b2e',
  'css/site.css': 'a72ebd91eb832cbc',
  'css/street.css': '526dee897257cbe8',
  'css/whales.css': '2d969f78cfe844f0',
  'icons/apple-touch-icon.png': '24a23d90581cbe0c',
  'icons/football.svg': '2fd85d13cbc11683',
  'icons/icon-192.png': '55e17dd01157a2ba',
  'icons/icon-512.png': 'f4caf96b481420a3',
  'icons/maskable-512.png': 'f4caf96b481420a3',
  'js/arrive.js': 'ca8e17e6a914beda',
  'js/art.js': 'd98089b38d69dd8a',
  'js/backup.js': '18579b1b2a5cf376',
  'js/clock.js': '9352a658cc4abb17',
  'js/config.js': 'b43dcc3128936feb',
  'js/database.js': '9602bf80bcfc6ac2',
  'js/engine.js': '14670bced8b1e0a7',
  'js/express/art.js': '4b5a1fd0212755b2',
  'js/express/engine.js': '3fd57b55dc6dd194',
  'js/express/events.js': '7e7ff782aaf20d46',
  'js/express/game.js': 'e8da47d1fac19117',
  'js/express/save.js': '1466b63e60945fc1',
  'js/express/stage.js': '5f091a9cd156dc78',
  'js/express/words/en.js': '7d52fe0df0027c15',
  'js/express/words/pt.js': '71536a26618db13c',
  'js/football/art.js': '8441b5145b4a4152',
  'js/football/config.js': '3245331714796f6f',
  'js/football/engine.js': '807f133e82d95243',
  'js/football/game.js': 'f401de699c7a6af1',
  'js/football/pitch.js': '6fe220b32cc31cf7',
  'js/footprint/animals.js': '4d06cdac63b648c0',
  'js/footprint/art.js': '684db0ebb1c5af3f',
  'js/footprint/engine.js': '396d89bae1624939',
  'js/footprint/game.js': '0217a305497d0fed',
  'js/footprint/save.js': '3fc28cd3daee5886',
  'js/footprint/stage.js': 'd1a39c667e16b75b',
  'js/footprint/words/en.js': '0ef192b412e74435',
  'js/footprint/words/pt.js': '2f3ef6aa65407a98',
  'js/i18n.js': '511fc8b29957b8d5',
  'js/island/art.js': 'b4f20cbc34363814',
  'js/island/engine.js': '9b739923b14dc764',
  'js/island/game.js': '75883e2a70021108',
  'js/island/map.js': 'b0dcf8e41e2035e6',
  'js/island/save.js': '5481af0fc2feb729',
  'js/island/stage.js': 'd0bc1e486f9d84da',
  'js/island/words/en.js': 'cf1b52a1247eaae8',
  'js/island/words/pt.js': '925daa2252e66c5d',
  'js/lang/en.js': '806b4e0247fc79b3',
  'js/lang/pt.js': '17b093529e718ba3',
  'js/lighthouse/art.js': '5d5cbc59a5d05567',
  'js/lighthouse/engine.js': 'ca402f632efc01c0',
  'js/lighthouse/game.js': 'cab5eea063fa2ad7',
  'js/lighthouse/save.js': 'f65300320e1a6ea4',
  'js/lighthouse/stage.js': 'b46e38ccf6660d1a',
  'js/lighthouse/words/en.js': 'cff3b28268f333d5',
  'js/lighthouse/words/pt.js': '776c11803c9b6d5c',
  'js/main.js': '03b30bcb3bdc19b0',
  'js/names.js': 'cee33c1dd78f1edd',
  'js/player.js': '08d10194fb70b319',
  'js/postcards/atlas.js': '01331b2a5b9861f7',
  'js/postcards/engine.js': '2c70e53000f5394c',
  'js/postcards/facts.js': '13e8faafdff7ba59',
  'js/postcards/flags.js': 'a0845f32d88f8fcc',
  'js/postcards/game.js': '7577fc23595bb6fe',
  'js/postcards/map.js': 'e82e2b413f1c31bd',
  'js/postcards/save.js': '6e99a214cca90522',
  'js/postcards/scenes.js': 'e4e0a3eb118f5734',
  'js/postcards/shapes.js': '03fe42cf4dc03d7e',
  'js/postcards/words/en.js': '9aabf87162816494',
  'js/postcards/words/pt.js': '465ce64cafe38eb3',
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
  'js/scene.js': 'ff64bb6842cd8e0d',
  'js/shell.js': 'ed28a5772258f085',
  'js/street/art.js': '5d7ee3b48d85ac22',
  'js/street/engine.js': '9cb615dfbd90dfc5',
  'js/street/friends.js': 'd8e4c48242f47c91',
  'js/street/game.js': '51e6372bb12e83c3',
  'js/street/save.js': 'b08d5dee3e8f0e74',
  'js/street/sheet.js': 'b7a5219b14130587',
  'js/street/stage.js': 'cd2f19fd01687a66',
  'js/street/sums.js': 'c2789e92a299609c',
  'js/street/together.js': '7993682ce27fb88d',
  'js/street/words/en.js': '32a971eb9b07ffd4',
  'js/street/words/pt.js': '78aaa920fec625a4',
  'js/subjects.js': 'a31c485d739f87b8',
  'js/together/line.js': 'c9044ce58527ad7d',
  'js/together/room.js': 'b57d937f5b2a5e8c',
  'js/ui.js': '14e646c9dc0c892c',
  'js/visit.js': '372d8f827a10cef2',
  'js/whales/art.js': 'b21f8fd35ec0c398',
  'js/whales/engine.js': 'ca0db8f2ef98518a',
  'js/whales/game.js': '3461d386959fde64',
  'js/whales/save.js': '3ef47cb8abf6dd18',
  'js/whales/stage.js': 'c31bcba33b318c32',
  'js/whales/words/en.js': '0593be499242b56b',
  'js/whales/words/pt.js': '897b99700a6a0af8',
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
