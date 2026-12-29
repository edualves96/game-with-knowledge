// Counting visits: only people, and only once. js/visit.js runs here in a made-up page.
import test from 'node:test';
import assert from 'node:assert/strict';

let turn = 0;
async function arrive({ active = false, webdriver = false } = {}) {
  const sent = [], listeners = new Map(), body = { dataset: {} }, page = { hidden: false };
  const set = (name, value) => Object.defineProperty(globalThis, name, { value, configurable: true, writable: true });
  set('location', { hostname: 'gameofknowledge.pt' });
  set('localStorage', { getItem: () => null });
  set('navigator', { userAgent: 'Mozilla/5.0 Chrome/145.0.0.0', webdriver, doNotTrack: null, userActivation: { hasBeenActive: active } });
  set('window', { name: '' });
  set('screen', { width: 390, height: 844 });
  set('matchMedia', query => ({ matches: query.includes('coarse') }));
  set('document', { referrer: '', documentElement: { lang: 'pt-PT' }, querySelector: () => ({ dataset: { page: 'home' } }), body, get hidden() { return page.hidden; }, addEventListener: (name, f) => listeners.set(name, [...listeners.get(name) ?? [], f]) });
  set('performance', { getEntriesByType: () => [{ type: 'navigate' }] });
  set('addEventListener', (name, f) => listeners.set(name, [...listeners.get(name) ?? [], f]));
  set('removeEventListener', (name, f) => { const rest = listeners.get(name).filter(g => g !== f); if (rest.length) listeners.set(name, rest); else listeners.delete(name); });
  set('fetch', async (url, { body }) => { sent.push([url.split('/').pop(), JSON.parse(body)]); return { ok: true, status: 204 }; });
  const { gameOpened } = await import(`../js/visit.js?${turn++}`), settle = () => new Promise(done => setTimeout(done, 5));
  const does = async (name, isTrusted = true) => { for (const f of listeners.get(name) ?? []) f({ isTrusted }); await settle(); };
  const hide = async () => { page.hidden = true; await does('visibilitychange'); page.hidden = false; };
  await settle();
  return { sent, listeners, gameOpened, does, settle, body, hide };
}

test('opening the page and doing nothing is not a visit', async () => {
  const { sent, does, gameOpened, settle } = await arrive();
  assert.deepEqual(sent, []);
  await does('click', false); // a script pretending to click
  gameOpened('town');
  await settle();
  assert.deepEqual(sent, []);
});

test('a tap, a scroll or a key makes it a visit, once', async () => {
  for (const sign of ['pointerdown', 'wheel', 'keydown', 'click']) {
    const { sent, does, listeners } = await arrive();
    await does(sign);
    await does(sign);
    assert.deepEqual(sent.map(([name]) => name), ['count_visit'], sign);
    assert.deepEqual({ ...sent[0][1], zone: '' }, { zone: '', device: 'phone', language: 'pt', source: 'direct', page: 'home' });
    for (const only of ['wheel', 'click']) assert.ok(!listeners.has(only)); // and it stops waiting for a sign
  }
});

test('a tap before the counter arrived is enough, and each game counts once', async () => {
  const { sent, gameOpened, settle } = await arrive({ active: true });
  gameOpened('town'); gameOpened('town'); gameOpened('football');
  await settle();
  assert.deepEqual(sent.map(([name, d]) => d.game ?? name), ['count_visit', 'town', 'football']);
});

test('a browser driven by a program never counts', async () => {
  const { sent, does, gameOpened, listeners } = await arrive({ webdriver: true });
  await does('pointerdown');
  gameOpened('town');
  assert.deepEqual([sent, listeners.size], [[], 0]);
});

const plays = sent => sent.filter(([name]) => name === 'count_play').map(([, play]) => play);

test('what happens in each game is sent when the page goes out of sight, once', async t => {
  const { sent, does, body, hide } = await arrive({ active: true });
  let now = 1_000_000;
  t.mock.method(Date, 'now', () => now);
  await does('asked'); // on the home page there is no game
  body.dataset.game = 'town';
  await does('pointerdown');
  for (const what of ['asked', 'correct', 'asked']) await does(what);
  now += 20_000; await does('keydown');
  now += 900_000; await does('pointerdown'); // nobody was there: it counts as two minutes, and no more
  await does('pointerdown', false);
  body.dataset.game = 'postcards';
  now += 5_000; await does('pointerdown'); // the first tap in another game only starts the time
  now += 10_000; await does('pointerdown');
  await does('asked'); await does('friends');
  assert.deepEqual(plays(sent), []);
  await hide();
  assert.deepEqual(plays(sent), [{ game: 'town', asked: 2, correct: 1, friends: 0, seconds: 140 }, { game: 'postcards', asked: 1, correct: 0, friends: 1, seconds: 10 }]);
  now += 60_000; await does('pointerdown'); // back after a minute somewhere else
  await hide(); await does('pagehide');
  assert.equal(plays(sent).length, 2);
});

test('a device that is not counted sends nothing about the games either', async () => {
  const { sent, does, body, hide } = await arrive({ active: true, webdriver: true });
  body.dataset.game = 'town';
  for (const what of ['pointerdown', 'asked', 'correct', 'pointerdown']) await does(what);
  await hide();
  assert.deepEqual(sent, []);
});
