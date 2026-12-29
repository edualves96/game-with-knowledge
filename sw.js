// Offline support and updates. The game always runs from one complete release, saved on the device.
// A new release is downloaded next to the old one, and used only if every file is there and is the right one.
// While you work on the game at http://localhost, this steps aside, so every reload shows your changes.

/* Written by "npm run release". Do not edit by hand. */
const RELEASE = '08da74c1e0d76c56';
const FILES = {
  './': '0651157acba78ec6',
  'city-building-game/': '0da1afb3c3232c1d',
  'football-game/': 'bdafa60a063e0ff4',
  'geography-game/': '5ad1ed82d8681ddd',
  'maths-game/': '0c917c5709daca37',
  'general-knowledge-quiz/': '0854869d504da46e',
  'animal-guessing-game/': '9325a6b068b8854b',
  'history-timeline-game/': '9b3c63677b9bf940',
  'times-table-game/': '3e98bcb3d64d5128',
  'educational-games/': 'f4b07ee2dd2a5852',
  'for-teachers/': 'c81e6d8094c552f0',
  'general-knowledge-questions/': 'f0d3c5c894cb8f6b',
  'about/': '1b153509940aabca',
  'privacy/': 'c9f002a1a9794a4c',
  'pt/': '56bb40b7d390ab4f',
  'pt/jogo-de-construir-cidades/': 'f3ec030388c3aa8c',
  'pt/jogo-de-futebol/': '9811b2e218d0f192',
  'pt/jogo-de-geografia/': '9c024bf1991b8548',
  'pt/jogo-de-matematica/': '624078093fc41b9f',
  'pt/quiz-de-cultura-geral/': 'a5eae00fd5429e83',
  'pt/jogo-de-animais/': '781de9176067ec3e',
  'pt/jogo-de-historia/': '8100e6c80bd0e961',
  'pt/jogo-da-tabuada/': 'a2bae7b9403b3b53',
  'pt/jogos-educativos/': '01d46c87ac2dd8cc',
  'pt/para-professores/': '4b013ae54ddd021a',
  'pt/perguntas-de-cultura-geral/': '66dddbbc3f84f765',
  'pt/sobre-nos/': 'c884f51afa7f3717',
  'pt/privacidade/': '3fa69db0d0660fb0',
  'manifest.webmanifest': '3185c488f2cfc238',
  'manifest.pt.webmanifest': 'd662b690a25af19e',
  'art/express.svg': '955cc4c5f0a632b0',
  'art/football.svg': '99991688e750bfed',
  'art/footprint.svg': '3ef715860d756182',
  'art/home.svg': '8b9fe1e486cfe386',
  'art/island.svg': '2e297246f327ea0f',
  'art/postcards.svg': '7718f09bb48b4f65',
  'art/street.svg': '39af6835808d7bf0',
  'art/town.svg': 'd7d3a4329e44a256',
  'art/waves.svg': 'e3e9858f58f85420',
  'art/whales.svg': '99b025aa5655f0c2',
  'css/express.css': '37edf2cc385e12ed',
  'css/football.css': '287273b110b47c35',
  'css/footprint.css': '9c7968069c326aed',
  'css/game.css': '488d76a6b2e382b1',
  'css/island.css': '04016bc12715b642',
  'css/postcards.css': '2112ad7a61172b2e',
  'css/site.css': '3065537878662494',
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
  'js/clock.js': '336f41f863892ae5',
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
  'js/lang/en.js': '47a1a750e6779dd9',
  'js/lang/pt.js': 'c96b5b7eefc25c3c',
  'js/main.js': '2ba4b3cd71f0ccc2',
  'js/names.js': 'cee33c1dd78f1edd',
  'js/player.js': '542dac4767dbc0c8',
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
  'js/shell.js': 'b4122c70dee7fe21',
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
