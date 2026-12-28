// Offline support and updates. The game always runs from one complete release, saved on the device.
// A new release is downloaded next to the old one, and used only if every file is there and is the right one.
// While you work on the game at http://localhost, this steps aside, so every reload shows your changes.

/* Written by "npm run release". Do not edit by hand. */
const RELEASE = '960b4c1e1077f967';
const FILES = {
  './': '70b11f3b3c61704c',
  'city-building-game/': '2e0db6bb2a86b30b',
  'football-game/': 'e07da0b1714c2e4c',
  'geography-game/': 'e22d9f796f908c81',
  'maths-game/': '2ffdc2d3b38ef6d9',
  'educational-games/': 'e8b72c6a5aeebdb4',
  'for-teachers/': 'f6223c018e334ee2',
  'general-knowledge-questions/': '857f7c1606061751',
  'about/': 'fe66fcbbeb5ca661',
  'privacy/': 'd18232d345e8e1ed',
  'pt/': 'a2f2b89319b50ac1',
  'pt/jogo-de-construir-cidades/': 'a66c0fea6f95c9fd',
  'pt/jogo-de-futebol/': 'f63724b436ad4f32',
  'pt/jogo-de-geografia/': 'bdba7bb829c3de11',
  'pt/jogo-de-matematica/': '03e832dc799209f8',
  'pt/jogos-educativos/': 'a3819ec7e2d8d9d4',
  'pt/para-professores/': 'b4ab69b94f45ed26',
  'pt/perguntas-de-cultura-geral/': '00255ce7d3b1a208',
  'pt/sobre-nos/': '29611384f4a9ea50',
  'pt/privacidade/': 'd37d3380e1c595c5',
  'manifest.webmanifest': '3185c488f2cfc238',
  'manifest.pt.webmanifest': 'd662b690a25af19e',
  'art/football.svg': '99991688e750bfed',
  'art/home.svg': '8b9fe1e486cfe386',
  'art/postcards.svg': '7718f09bb48b4f65',
  'art/street.svg': '39af6835808d7bf0',
  'art/town.svg': 'd7d3a4329e44a256',
  'art/waves.svg': 'e3e9858f58f85420',
  'css/football.css': '287273b110b47c35',
  'css/game.css': 'b81c8de962bbfeee',
  'css/postcards.css': '2112ad7a61172b2e',
  'css/site.css': '5e15290ee0c3a7aa',
  'css/street.css': '76ce0163621aa832',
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
  'js/football/art.js': '8441b5145b4a4152',
  'js/football/config.js': '3245331714796f6f',
  'js/football/engine.js': '807f133e82d95243',
  'js/football/game.js': 'f401de699c7a6af1',
  'js/football/pitch.js': '6fe220b32cc31cf7',
  'js/i18n.js': '511fc8b29957b8d5',
  'js/lang/en.js': 'd4e4c84e32b5fa40',
  'js/lang/pt.js': 'f1935e311a7618fa',
  'js/main.js': 'd8aa49bc3794d9ee',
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
  'js/shell.js': '4b0d260607174b18',
  'js/street/art.js': '5d7ee3b48d85ac22',
  'js/street/engine.js': '694128e735d3ee58',
  'js/street/friends.js': 'cc92cee2a98576c5',
  'js/street/game.js': '1cd869531b933f4d',
  'js/street/save.js': 'b08d5dee3e8f0e74',
  'js/street/sheet.js': 'b7a5219b14130587',
  'js/street/stage.js': 'c437a38700405c3e',
  'js/street/sums.js': 'c2789e92a299609c',
  'js/street/together.js': '023ff292db0e1dd2',
  'js/street/words/en.js': '2d62da704259f55a',
  'js/street/words/pt.js': 'efd092380bf7e4ba',
  'js/subjects.js': 'a31c485d739f87b8',
  'js/together/line.js': 'c9044ce58527ad7d',
  'js/together/room.js': 'b57d937f5b2a5e8c',
  'js/ui.js': '14e646c9dc0c892c',
  'js/visit.js': '372d8f827a10cef2',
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
