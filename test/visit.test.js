// Counting visits: only people, and only once. js/visit.js runs here in a made-up page.
import test from 'node:test';
import assert from 'node:assert/strict';

let turn = 0;
async function arrive({ active = false, webdriver = false } = {}) {
  const sent = [], listeners = new Map();
  const set = (name, value) => Object.defineProperty(globalThis, name, { value, configurable: true, writable: true });
  set('location', { hostname: 'gameofknowledge.pt' });
  set('localStorage', { getItem: () => null });
  set('navigator', { userAgent: 'Mozilla/5.0 Chrome/145.0.0.0', webdriver, doNotTrack: null, userActivation: { hasBeenActive: active } });
  set('window', { name: '' });
  set('screen', { width: 390, height: 844 });
  set('matchMedia', query => ({ matches: query.includes('coarse') }));
  set('document', { referrer: '', documentElement: { lang: 'pt-PT' }, querySelector: () => ({ dataset: { page: 'home' } }) });
  set('performance', { getEntriesByType: () => [{ type: 'navigate' }] });
  set('addEventListener', (name, f) => listeners.set(name, f));
  set('removeEventListener', name => listeners.delete(name));
  set('fetch', async (url, { body }) => { sent.push([url.split('/').pop(), JSON.parse(body)]); return { ok: true, status: 204 }; });
  const { gameOpened } = await import(`../js/visit.js?${turn++}`), settle = () => new Promise(done => setTimeout(done, 5));
  const does = async (name, isTrusted = true) => { listeners.get(name)?.({ isTrusted }); await settle(); };
  await settle();
  return { sent, listeners, gameOpened, does, settle };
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
    assert.equal(listeners.size, 0); // and it stops listening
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
