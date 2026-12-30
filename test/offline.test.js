import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { gameFiles, stamped } from '../tools/release.js';

const read = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');

// Without this, players would keep the old release: their devices only accept files that match the list.
test('sw.js lists every game file as it is now', () => {
  assert.ok(read('sw.js') === stamped(), 'The game changed since the last release. Run: npm run release');
});

test('the list has the pages, the scripts, the styles and the icons', () => {
  const files = gameFiles();
  for (const f of ['index.html', 'pt/index.html', 'pt/privacidade/index.html', 'art/home.svg', 'css/site.css', 'manifest.webmanifest', 'css/game.css', 'js/main.js', 'js/lang/pt.js', 'js/questions/en/level4.js', 'icons/icon-192.png']) assert.ok(files.includes(f), f);
  for (const f of files) assert.ok(read('sw.js').includes(`'${f.replace(/^index\.html$/, './').replace(/index\.html$/, '')}': '`), f); // a page is asked for by its folder
});

test('text files use the same line endings that are published', () => {
  for (const f of gameFiles()) if (!f.endsWith('.png')) assert.ok(!read(f).includes('\r'), `${f} has Windows line endings, so its fingerprint would not match`);
});

// The tests import most modules, but not the ones that need a page. This at least finds a name used twice or a bracket missing.
test('the scripts that start each page have no mistakes in how they are written', async () => {
  const { execFile } = await import('node:child_process'), { promisify } = await import('node:util'), { fileURLToPath } = await import('node:url');
  await Promise.all(['js/main.js', 'js/assign.js', 'js/ideas.js', 'js/share.js', 'js/together/table.js', 'js/lighthouse/game.js', 'statistics/statistics.js']
    .map(f => promisify(execFile)(process.execPath, ['--check', fileURLToPath(new URL(`../${f}`, import.meta.url))])));
});

/* What sw.js does with one release after another, on a device made of plain objects */

function device() {
  const caches = new Map(), clock = { now: 1_800_000_000_000 }, host = {}, key = x => String(x.url ?? x).replace(/\?.*$/, '');
  const open = name => { if (!caches.has(name)) caches.set(name, new Map()); const kept = caches.get(name); return { match: async x => kept.get(key(x))?.clone(), put: async (x, y) => { kept.set(key(x), y); } }; };
  const all = { open: async name => open(name), has: async name => caches.has(name), keys: async () => [...caches.keys()], delete: async name => caches.delete(name), match: async x => { for (const kept of caches.values()) if (kept.has(key(x))) return kept.get(key(x)).clone(); } };
  const state = { active: null, waiting: null, loads: 0, caches, clock };
  // The browser found a sw.js that is not the newest it has. With files: what the host gives.
  state.offer = async (release, text) => {
    const on = {}, self = { registration: state, clients: { claim: async () => {} }, skipWaiting: () => { self.skipped = true; }, addEventListener: (type, f) => { on[type] = f; } };
    const code = read('sw.js').replace(/const RELEASE = [\s\S]*?\n};\n/, () => `const RELEASE = '${release}';\nconst FILES = { './': '${createHash('sha256').update(text).digest('hex').slice(0, 16)}' };\n`);
    new Function('self', 'caches', 'fetch', 'location', 'Date', code)(self, all, async () => new Response(host.text ?? text), { hostname: 'x' }, { now: () => clock.now });
    const run = async type => { let work; on[type]({ waitUntil: x => { work = x; } }); await work; };
    try { await run('install'); } catch { return false; }
    const activate = async () => { state.active = release; state.waiting = null; await run('activate'); };
    if (!state.active) { await activate(); return true; }
    state.waiting = { release, activate, ask: async words => { on.message({ data: words }); if (self.skipped) { await activate(); state.loads++; } } };
    return true;
  };
  return state;
}
const update = async (d, release) => { await d.offer(release, `page ${release}`); await d.waiting?.ask('take over'); };

test('an update takes over once, even if the host goes back and forth for a while', async () => {
  const d = device();
  await update(d, 'A');
  assert.deepEqual([d.active, d.loads], ['A', 0]);
  d.clock.now += 86_400_000;
  for (let i = 0; i < 8; i++) { await update(d, i % 2 ? 'A' : 'B'); d.clock.now += 60_000; }
  assert.deepEqual([d.active, d.loads, d.waiting], ['B', 1, null]);
  await update(d, 'C'); // a new one is never held back
  await update(d, 'D');
  assert.deepEqual([d.active, d.loads], ['D', 3]);
  assert.deepEqual([...d.caches.keys()].sort(), ['age-of-quests-D', 'releases-used']);
});

test('going back to an older release on purpose works a little later, and the one in use is not loaded again', async () => {
  const d = device();
  await update(d, 'A');
  await update(d, 'B');
  d.clock.now += 11 * 60_000;
  await update(d, 'B');
  assert.deepEqual([d.active, d.loads], ['B', 1]);
  await update(d, 'A');
  assert.deepEqual([d.active, d.loads], ['A', 2]);
});

test('a release with a wrong file is left out, and the old pages can still ask for the new one', async () => {
  const d = device();
  await update(d, 'A');
  assert.equal(await d.offer('B', 'page B') && d.waiting.release, 'B');
  await d.waiting.ask('something else');
  assert.equal(d.active, 'A');
  await d.waiting.ask('use this release');
  assert.equal(d.active, 'B');
  // Without anything on the device, the last one is not refused.
  const again = device();
  await update(again, 'A');
  again.active = null;
  await update(again, 'A');
  assert.equal(again.active, 'A');
});
