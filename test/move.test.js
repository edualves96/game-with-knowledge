import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import * as E from '../js/engine.js';
import * as F from '../js/football/engine.js';
import { OLD, oldAddress } from '../tools/old-address.js';
import { PAGES, SITE, SITES } from '../tools/pages.js';

const read = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const TOWN = 'age-of-quests', CAREER = 'tactical-knowledge', PLAYER = 'game-with-knowledge-player';
const KEY = '0a1b2c3d-0a1b-4c2d-8e3f-0a1b2c3d4e5f';
const me = (name, points, key = null) => ({ v: 1, name, points, sent: 0, key, out: false });

const storage = (saved = {}) => {
  const kept = new Map(Object.entries(saved).map(([k, v]) => [k, typeof v === 'string' ? v : JSON.stringify(v)]));
  return { getItem: k => kept.get(k) ?? null, setItem: (k, v) => kept.set(k, String(v)), removeItem: k => kept.delete(k), get: k => JSON.parse(kept.get(k) ?? 'null') };
};

// Where a page of the old address goes. page: as in its data-page.
function leaves({ page = '', saved = {}, hash = '', language = 'en-GB' } = {}) {
  let to = null;
  runInNewContext(read('tools/old-address/moved.js'), {
    document: { currentScript: { dataset: { site: SITE, page } } }, localStorage: storage(saved), navigator: { language },
    location: { hash, replace: url => { to = url; } }, addEventListener() {}, TextEncoder, btoa, encodeURIComponent,
  });
  return to;
}

// What js/arrive.js makes of that address. The module is the same every time, so only the browser around it changes.
globalThis.location = new URL(import.meta.url);
globalThis.localStorage = storage();
const { arrive, keep, unpack } = await import('../js/arrive.js');
const site = new URL('../', import.meta.url).href; // the module takes its own folder for the top of the site
function arrives(url, saved = storage()) {
  const at = new URL(url.replace(SITE, site)), gone = [];
  globalThis.location = { hash: at.hash, pathname: at.pathname, search: '', replace: to => gone.push(String(to).replace(site, SITE)) };
  globalThis.history = { replaceState: (_, __, to) => { globalThis.location.hash = String(to).includes('#') ? `#${String(to).split('#')[1]}` : ''; } };
  globalThis.localStorage = saved;
  return { arrival: arrive(), saved, gone, hash: globalThis.location.hash };
}

// A town and a career somebody really played, with battles, puzzles and questions left open.
function played(turns, seed) {
  let n = seed;
  const rng = () => (n = (n * 16807) % 2147483647) / 2147483647;
  let now = 1.8e12;
  const town = E.newGame('b3', now), career = F.newCareer('b2');
  for (let i = 0; i < turns; i++) {
    now += 4 * 60_000;
    E.settle(town, now);
    const id = E.IDS[Math.floor(rng() * E.IDS.length)];
    for (const action of ['build', 'evolve', 'speed', 'train', 'hunt', 'age', 'raid', 'raid:bandits', 'raid:pirates', 'raid:fortress']) {
      let question = null;
      try { question = E.ask(town, id, action, rng); } catch { /* not here */ }
      if (question && i < turns - 1) E.answer(town, id, action, question.right, now);
    }
    const stage = F.phase(career);
    if (stage === 'club') F.kickOff(career);
    else if (stage === 'report') F.closeReport(career);
    else if (stage === 'invited') F.sign(career);
    else {
      F.prepare(career, rng);
      if (career.match.options) F.choose(career, 0);
      if (career.match.question && i < turns - 1) F.answer(career, career.match.question.right);
    }
  }
  return { [TOWN]: town, [CAREER]: career, [PLAYER]: me('DragãoTrapalhão2', 340, KEY) };
}

test('everything a player had arrives as it was', () => {
  for (const [turns, seed] of [[1, 5], [30, 7], [400, 11], [1500, 13]]) {
    const saves = JSON.parse(JSON.stringify(played(turns, seed)));
    if (turns === 1500) assert.ok(saves[TOWN].age === 3 && saves[TOWN].seen.length > 100 && saves[CAREER].seen.length > 100, 'long enough to have a bit of everything');
    const to = leaves({ saved: saves });
    assert.ok(to.startsWith(`${SITE}#moved=`) && to.length < 60_000, `${to.length} characters`);
    const { arrival, saved, hash } = arrives(to);
    assert.deepEqual(arrival, { came: [TOWN, CAREER, PLAYER], both: [], failed: false });
    for (const part of Object.keys(saves)) assert.deepEqual(saved.get(part), saves[part]);
    assert.equal(hash, '', 'the saves do not stay in the address');
  }
});

test('coming again changes nothing, even after starting over', () => {
  const to = leaves({ saved: played(30, 7) }), { saved } = arrives(to);
  assert.equal(arrives(to, saved).arrival, null);
  saved.removeItem(TOWN);
  assert.equal(arrives(to, saved).arrival, null);
  assert.equal(saved.get(TOWN), null);
});

test('a game already started at the new address is never replaced without asking', () => {
  const before = played(30, 7), here = E.newGame('b1', 1.8e12), to = leaves({ saved: before });
  for (const which of ['ours', 'theirs']) {
    const { arrival, saved } = arrives(to, storage({ [TOWN]: here }));
    assert.deepEqual(arrival.came, [CAREER, PLAYER]);
    assert.equal(arrival.both.length, 1);
    assert.deepEqual(saved.get(TOWN), here);
    const again = arrives(to, saved).arrival; // closed without choosing: asked again next time
    assert.equal(again.both.length, 1);
    keep(again.both[0], which);
    assert.deepEqual(saved.get(TOWN), which === 'ours' ? here : JSON.parse(JSON.stringify(before[TOWN])));
    assert.equal(arrives(to, saved).arrival, null);
  }
});

test('the old name stays, with the points of both addresses, counted once', () => {
  const calls = [];
  globalThis.fetch = async (url, { body }) => { calls.push([url.split('/').at(-1), JSON.parse(body)]); return { ok: true, status: 204 }; };
  const other = '99999999-0a1b-4c2d-8e3f-0a1b2c3d4e5f';
  const to = leaves({ saved: { [PLAYER]: me('CrazyNapkin', 340, KEY) } });
  const { saved } = arrives(to, storage({ [PLAYER]: me('SleepyOwl', 50, other) }));
  assert.deepEqual(saved.get(PLAYER), me('CrazyNapkin', 390, KEY));
  assert.deepEqual(calls, [['leave_ranking', { player: other }]]); // one player, one place in the ranking
  arrives(to, saved);
  arrives(leaves({ saved: { [PLAYER]: me('CrazyNapkin', 360, KEY) } }), saved); // played a little more at the old one, without internet
  assert.equal(saved.get(PLAYER).points, 390);
});

test('an address someone made up cannot put anything strange in the page', () => {
  const pack = x => Buffer.from(typeof x === 'string' ? x : JSON.stringify(x)).toString('base64url');
  const town = E.newGame('b1', 1.8e12);
  assert.throws(() => unpack(pack({ [PLAYER]: me('<img src=x>', 10) })));
  for (const bad of ['%%%', pack('{"half":'), pack({ [PLAYER]: me('A<b>', 10) }), pack({ [TOWN]: { ...town, age: 9 } }), pack({ [TOWN]: { v: 1 } }), pack({ [CAREER]: { v: 1, band: 'b1', club: 99, seen: [] } }), pack({ [PLAYER]: me('', -5) })]) {
    const { arrival, saved } = arrives(`${SITE}#moved=${bad}`);
    assert.ok(arrival.failed && !arrival.came.length, bad);
    for (const part of [TOWN, CAREER, PLAYER]) assert.equal(saved.get(part), null);
  }
  const { arrival, saved } = arrives(`${SITE}#moved=${pack({ 'age-of-quests-language': 'pt', other: 1 })}`);
  assert.equal(arrival, null);
  assert.equal(saved.get('other'), null);
  for (const to of ['https://example.com/', '//example.com/', 'javascript:alert(1)', '../../../x']) {
    assert.deepEqual(arrives(`${SITE}#moved=e30&to=${encodeURIComponent(to)}`).gone, [], to);
  }
});

test('each page of the old address goes to the same page at the new one', () => {
  const files = oldAddress();
  for (const { path, file } of PAGES) {
    assert.ok(files[file].includes(`data-site="${SITE}" data-page="${path}"`) && files[file].includes(`<link rel="canonical" href="${SITE}${path}">`), file);
    assert.ok(!files[file].includes('noindex'), file); // Google has to read them to follow
    const languageless = path && path !== 'pt/';
    if (languageless) assert.equal(leaves({ page: path }), SITE + path);
    if (languageless) assert.deepEqual(arrives(leaves({ page: path, saved: { 'age-of-quests-language': 'pt' } })).gone, []);
    const again = { page: path, saved: { [PLAYER]: me('CrazyNapkin', 10) } }, { saved } = arrives(leaves(again));
    if (languageless) assert.deepEqual(arrives(leaves(again), saved).gone, [SITE + path], 'after the first time, on to the page');
  }
  assert.match(files['statistics/index.html'], /noindex/);
  assert.ok(files['404.html'].includes(`src="${OLD}moved.js"`));
  assert.equal(leaves({ page: 'statistics/', saved: { [PLAYER]: me('CrazyNapkin', 10) } }), `${SITE}statistics/`);
});

test('the plain address keeps the language, and a game its place', () => {
  assert.equal(leaves({ language: 'pt-PT' }), `${SITE}pt/`);
  assert.equal(leaves({ language: 'en-GB' }), SITE);
  assert.ok(leaves({ language: 'pt-PT', saved: { 'age-of-quests-language': 'en' } }).startsWith(`${SITE}#moved=`)); // tells the new address not to choose again
  assert.ok(leaves({ saved: { 'age-of-quests-language': 'pt' } }).startsWith(`${SITE}pt/#moved=`));
  const { hash, gone } = arrives(leaves({ page: 'pt/', hash: '#play-town', saved: { 'age-of-quests-language': 'pt' } }));
  assert.deepEqual([hash, gone], ['#play-town', []]);
});

test('the names of the saves are the same on both sides', () => {
  const moved = read('tools/old-address/moved.js');
  for (const key of [TOWN, CAREER, PLAYER]) assert.ok(moved.includes(`'${key}'`), key);
  assert.equal(SITES.length, 2);
});
