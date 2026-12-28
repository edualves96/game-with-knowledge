// Offline support and updates. The game always runs from one complete release, saved on the device.
// A new release is downloaded next to the old one, and used only if every file is there and is the right one.
// While you work on the game at http://localhost, this steps aside, so every reload shows your changes.

/* Written by "npm run release". Do not edit by hand. */
const RELEASE = '90993b7cb763e258';
const FILES = {
  './': '58c7daca2a020a26',
  'city-building-game/': '2e0db6bb2a86b30b',
  'football-game/': 'e07da0b1714c2e4c',
  'geography-game/': 'e22d9f796f908c81',
  'maths-game/': 'cd7a0c4f039c0fdd',
  'educational-games/': '8ca45fe98d707bab',
  'for-teachers/': '2b88672785b659ee',
  'general-knowledge-questions/': '857f7c1606061751',
  'about/': 'fe66fcbbeb5ca661',
  'privacy/': 'e251050a0864129b',
  'pt/': '1c88285956e4f60b',
  'pt/jogo-de-construir-cidades/': 'a66c0fea6f95c9fd',
  'pt/jogo-de-futebol/': 'f63724b436ad4f32',
  'pt/jogo-de-geografia/': 'bdba7bb829c3de11',
  'pt/jogo-de-matematica/': 'db72f7e094a95e91',
  'pt/jogos-educativos/': '52f0261b53d59619',
  'pt/para-professores/': 'bfac1d41e9c7f256',
  'pt/perguntas-de-cultura-geral/': '00255ce7d3b1a208',
  'pt/sobre-nos/': '29611384f4a9ea50',
  'pt/privacidade/': '262eee7d9cc0f3da',
  'manifest.webmanifest': '3185c488f2cfc238',
  'manifest.pt.webmanifest': 'd662b690a25af19e',
  'art/football.svg': '99991688e750bfed',
  'art/home.svg': '8b9fe1e486cfe386',
  'art/postcards.svg': '7718f09bb48b4f65',
  'art/street.svg': 'f8ae8abe9a2a69a9',
  'art/town.svg': 'd7d3a4329e44a256',
  'art/waves.svg': 'e3e9858f58f85420',
  'css/football.css': '287273b110b47c35',
  'css/game.css': 'b81c8de962bbfeee',
  'css/postcards.css': '2112ad7a61172b2e',
  'css/site.css': '5e15290ee0c3a7aa',
  'css/street.css': '510fa5e1b1fc8639',
  'icons/apple-touch-icon.png': '24a23d90581cbe0c',
  'icons/football.svg': '2fd85d13cbc11683',
  'icons/icon-192.png': '55e17dd01157a2ba',
  'icons/icon-512.png': 'f4caf96b481420a3',
  'icons/maskable-512.png': 'f4caf96b481420a3',
  'js/arrive.js': 'ca8e17e6a914beda',
  'js/art.js': 'd98089b38d69dd8a',
  'js/backup.js': '18579b1b2a5cf376',
  'js/clock.js': 'c89530a2dbf6d955',
  'js/config.js': 'b43dcc3128936feb',
  'js/database.js': '9602bf80bcfc6ac2',
  'js/engine.js': '14670bced8b1e0a7',
  'js/football/art.js': '8441b5145b4a4152',
  'js/football/config.js': '3245331714796f6f',
  'js/football/engine.js': '807f133e82d95243',
  'js/football/game.js': 'f401de699c7a6af1',
  'js/football/pitch.js': '6fe220b32cc31cf7',
  'js/i18n.js': '511fc8b29957b8d5',
  'js/lang/en.js': '2992629cf46ec1cd',
  'js/lang/pt.js': 'd964bfecd433843d',
  'js/main.js': '7916fc4391ac3524',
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
  'js/street/art.js': '4dd718fadb0ace0c',
  'js/street/engine.js': '694128e735d3ee58',
  'js/street/game.js': '8002769152650074',
  'js/street/save.js': 'c4f46a5bdf91d0a1',
  'js/street/stage.js': 'ef846f338f2027a5',
  'js/street/sums.js': 'c2789e92a299609c',
  'js/street/words/en.js': '906ef2384e15893a',
  'js/street/words/pt.js': 'bafa4eabde94559f',
  'js/subjects.js': 'a31c485d739f87b8',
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
