// Offline support and updates. The game always runs from one complete release, saved on the device.
// A new release is downloaded next to the old one, and used only if every file is there and is the right one.
// While you work on the game at http://localhost, this steps aside, so every reload shows your changes.

/* Written by "npm run release". Do not edit by hand. */
const RELEASE = 'd6e7bfda32d7456a';
const FILES = {
  './': '13f97b05f3605a0e',
  'city-building-game/': 'd4e515d82e952b3f',
  'football-game/': 'a6b77dfe4089f8df',
  'geography-game/': 'ab4449959c8255e1',
  'maths-game/': '10e932651798b4c4',
  'general-knowledge-quiz/': '1e29350e819e3507',
  'animal-guessing-game/': 'e05edddbab41f442',
  'history-timeline-game/': '47e57b78ca4a3360',
  'times-table-game/': '4360194f0b32a22a',
  'word-game/': 'bc2e2b4f944f6c8c',
  'educational-games/': '294f84e36c7706a4',
  'for-teachers/': '7d268a62fbb5e355',
  'general-knowledge-questions/': '2f142d864e0b8149',
  'about/': '2cf5c64c7748e9f0',
  'privacy/': '7a92b9004a65de81',
  'pt/': 'a838c4666c6a8913',
  'pt/jogo-de-construir-cidades/': '86de172e2f3fbb36',
  'pt/jogo-de-futebol/': '7052e0edc0187ffb',
  'pt/jogo-de-geografia/': '2291cc4b857cf6b2',
  'pt/jogo-de-matematica/': '486d75a47a8c740b',
  'pt/quiz-de-cultura-geral/': '84205472c16919e8',
  'pt/jogo-de-animais/': '99c18be13c6d7d7f',
  'pt/jogo-de-historia/': '481295d1f87b7b91',
  'pt/jogo-da-tabuada/': 'a9203ec27ced91e2',
  'pt/jogo-de-palavras/': 'a10a45be25b224e0',
  'pt/jogos-educativos/': '0b14eb47dd2fb4e5',
  'pt/para-professores/': '859e27426fec150f',
  'pt/perguntas-de-cultura-geral/': 'e56eaceea08dd6db',
  'pt/sobre-nos/': 'f78f3065da14b677',
  'pt/privacidade/': '781fba531a46912c',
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
  'js/express/friends.js': 'ef9c7f57c136e8c9',
  'js/express/game.js': '3eacd325c9a24386',
  'js/express/robot.js': 'e1105b9bf7a8ae99',
  'js/express/save.js': 'f7501004190c8651',
  'js/express/stage.js': '4bdbfcd13f797e86',
  'js/express/together.js': 'db9493b414351f47',
  'js/express/words/en.js': '0e04ec4fa278f8ca',
  'js/express/words/pt.js': '9e80a29d57aff3a6',
  'js/figure.js': '93ca1b13db1e215c',
  'js/football/art.js': '8441b5145b4a4152',
  'js/football/config.js': '3245331714796f6f',
  'js/football/engine.js': '746b50cdb28e644f',
  'js/football/friends.js': '999fdd3dbdaf08b9',
  'js/football/game.js': '6352cb9c44d9be0a',
  'js/football/pitch.js': '4019db098b211cd6',
  'js/football/robot.js': '6bd11fb489145b1f',
  'js/football/save.js': '7205b49a6b363992',
  'js/football/together.js': '78f71a352f62238d',
  'js/football/words/en.js': '0982a3a098021941',
  'js/football/words/pt.js': '44ab8ae11fa4a211',
  'js/footprint/animals.js': '4d06cdac63b648c0',
  'js/footprint/art.js': '684db0ebb1c5af3f',
  'js/footprint/engine.js': '396d89bae1624939',
  'js/footprint/friends.js': 'f5b86338a6f60e72',
  'js/footprint/game.js': '48048b6498c1ad42',
  'js/footprint/robot.js': '6f8cf613a633cc80',
  'js/footprint/save.js': 'a9a981e8e750c51b',
  'js/footprint/stage.js': 'fee41a103f02c6b3',
  'js/footprint/together.js': '89dbd3815be88ca5',
  'js/footprint/words/en.js': '57cd84f41b7d23a6',
  'js/footprint/words/pt.js': 'ad6a5212038d790f',
  'js/homework.js': 'c54e39c53e47a020',
  'js/i18n.js': '682bd48399cdd711',
  'js/ideas.js': '8646458c6c4a0355',
  'js/island/art.js': 'd054ae885351688d',
  'js/island/engine.js': '815aa43295b03727',
  'js/island/friends.js': 'cb326d65fe53987c',
  'js/island/game.js': 'c9080210dbe7e356',
  'js/island/map.js': 'b0dcf8e41e2035e6',
  'js/island/robot.js': '79fb27736ee87f91',
  'js/island/save.js': 'a93cb5e1a3cda359',
  'js/island/sheet.js': 'de14180d7d3c12b1',
  'js/island/stage.js': '345c92028be8986d',
  'js/island/together.js': '562fabed73dc8279',
  'js/island/words/en.js': 'e229bb41ddae0d44',
  'js/island/words/pt.js': '56738917c00fbbeb',
  'js/lang/en.js': 'b379780eda4b78e3',
  'js/lang/pt.js': 'f43f81e8d67f2504',
  'js/lighthouse/art.js': '5d5cbc59a5d05567',
  'js/lighthouse/engine.js': 'ca402f632efc01c0',
  'js/lighthouse/game.js': '07bcecf70bc0d1d7',
  'js/lighthouse/save.js': 'eed1038f74a8cbb7',
  'js/lighthouse/stage.js': 'b46e38ccf6660d1a',
  'js/lighthouse/words/en.js': '4b0a0c162c46263b',
  'js/lighthouse/words/pt.js': 'a95cb6e4c033e0b5',
  'js/main.js': 'e0857c9238df0087',
  'js/names.js': 'cee33c1dd78f1edd',
  'js/player.js': '4eb1808267c1a1b2',
  'js/postcards/atlas.js': '1d8ed74c42092973',
  'js/postcards/engine.js': '36146bfcfefb1e6e',
  'js/postcards/facts.js': 'e3840616fcd81bab',
  'js/postcards/flags.js': '6e71959670d042e7',
  'js/postcards/friends.js': '15e800ecaf0280ba',
  'js/postcards/game.js': '3b1975e120e0e06f',
  'js/postcards/map.js': '985e9772b8031813',
  'js/postcards/parts.js': '7d63900e104bb8e0',
  'js/postcards/robot.js': '8523710c92d67c71',
  'js/postcards/save.js': 'a05799329396315b',
  'js/postcards/scenes.js': '2d34db4b4347c320',
  'js/postcards/shapes.js': 'eac49b905434b153',
  'js/postcards/together.js': '22cb76aa131fe5f8',
  'js/postcards/words/en.js': '87d67e6e7d106d02',
  'js/postcards/words/pt.js': '7f8a6fdd756ef2b6',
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
  'js/share.js': 'd91977991f6a0e5a',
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
  'js/together/door.js': '65eedc2f9d3f5bc1',
  'js/together/home.js': 'ad9ba37a659957ca',
  'js/together/line.js': 'c9044ce58527ad7d',
  'js/together/luck.js': '32d6aca9e72e44d7',
  'js/together/room.js': 'd30843204fe5643c',
  'js/together/save.js': 'aab646c92abfc890',
  'js/together/table.js': '9aae343689f5e890',
  'js/together/words/en.js': '3067ccd8b2708ec3',
  'js/together/words/pt.js': '7e0cfa449319e049',
  'js/ui.js': 'e973f75240b519c6',
  'js/visit.js': '979824ca3c1cb69e',
  'js/whales/art.js': 'f670837f226bc0c2',
  'js/whales/engine.js': '3c1ed5b8ec04e153',
  'js/whales/friends.js': '0f4fcd8e01e1d8a7',
  'js/whales/game.js': 'fbb698e4c2d53bb4',
  'js/whales/robot.js': 'e0c2dc3b977bc0ef',
  'js/whales/save.js': '1b93ed0746305c54',
  'js/whales/stage.js': '70ac786529b3456d',
  'js/whales/together.js': '06fe9fa632a132a7',
  'js/whales/words/en.js': '3b457c2ba1c1d792',
  'js/whales/words/pt.js': '4c6888f5bdc81cfb',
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

// Just after an update, some of the host's computers can still give the release before it. A device that went back to that one, and then
// forward again, would load the page again each time. So the last ones used are remembered, the newest at the end: { release, at }.
const USED = 'releases-used', WHILE = 10 * 60 * 1000; // about how long the host keeps its copies, in milliseconds

async function used() {
  try { return await (await (await caches.open(USED)).match(USED)).json(); } catch { return []; }
}
async function justUsed() {
  const list = await used(), here = list.find(x => x.release === RELEASE);
  return !!here && (Math.abs(Date.now() - here.at) < WHILE || (here === list[list.length - 1] && await caches.has(CACHE)));
}
async function remember() {
  const list = await used(), at = Date.now();
  if (list.length) list[list.length - 1].at = at; // it was in use until now
  const now = [...list.filter(x => x.release !== RELEASE), { release: RELEASE, at }].slice(-5);
  try { await (await caches.open(USED)).put(USED, new Response(JSON.stringify(now))); } catch { /* no room left: it only matters for a few minutes */ }
}

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    if (self.registration.active && await justUsed()) throw new Error(`Release ${RELEASE} was already here`);
    const files = await Promise.all(Object.entries(FILES).map(async ([file, hash]) => [file, await get(file, hash)]));
    const cache = await caches.open(CACHE);
    await Promise.all(files.map(([file, response]) => cache.put(file, response)));
  })());
});

// A new release waits until the game is closed, or until the page says this is a good moment (js/main.js).
// The pages from before 30 December 2026 say it in other words. Releases from then do not know the new ones, so nobody goes back to them.
self.addEventListener('message', e => { if (['take over', 'use this release'].includes(e.data)) self.skipWaiting(); });

self.addEventListener('activate', e => {
  e.waitUntil(remember().then(() => caches.keys())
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
