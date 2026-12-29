import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

// The page a pupil opens: the link of a teacher, on a device with choices of its own.
const kept = { 'game-with-knowledge-subjects': 'sport', 'game-with-knowledge-time': 'more' };
globalThis.localStorage = { getItem: key => kept[key] ?? null, setItem: (key, value) => { kept[key] = value; }, removeItem: key => { delete kept[key]; } };
globalThis.location = { href: 'https://gameofknowledge.pt/pt/?homework=football.b2.90.hist-geo#play-football' };

const H = await import('../js/homework.js');
const { BANDS, CATEGORIES } = await import('../js/config.js');
const base = 'https://gameofknowledge.pt/pt/', at = text => H.read(`${base}?homework=${text}`);

test('a link says the game, the age, the time and the subjects, and is read as it was written', () => {
  for (const game of H.HOMEWORK) for (const { id: band } of BANDS) for (const time of H.TIMES) for (const only of [[], ['geo'], ['sport', 'hist'], CATEGORIES]) {
    const text = H.write({ game, band, time, only }), found = at(text);
    assert.deepEqual([found.game, found.band, found.time, found.sign], [game, band, time, text]);
    assert.deepEqual(found.only, H.ANY_SUBJECT.includes(game) && only.length ? CATEGORIES.filter(c => only.includes(c)) : CATEGORIES);
  }
  assert.equal(H.write({ game: 'football', band: 'b1', time: 60, only: ['num', 'geo'] }), 'football.b1.60.geo-num', 'the order they were chosen in does not matter');
});

test('without homework there is nothing, and a broken link is told apart', () => {
  assert.equal(H.read(base), null);
  assert.equal(H.read(`${base}?only=geo#play-football`), null);
  for (const bad of ['', 'football', 'football.b2', 'football.b2.4', 'football.b2.45.geo-hi', 'chess.b2.45', 'football.b9.45', 'football.b2.99999', '<b>.b2.45']) assert.equal(at(bad), false, bad);
});

test('the choices of the teacher win over the ones of the device, which stay as they were', async () => {
  const { subjects, someOnly } = await import('../js/subjects.js'), { seconds } = await import('../js/clock.js');
  assert.deepEqual(subjects(), ['geo', 'hist']);
  assert.ok(someOnly());
  for (const { id } of BANDS) assert.equal(seconds(id), 90);
  assert.deepEqual(kept, { 'game-with-knowledge-subjects': 'sport', 'game-with-knowledge-time': 'more' });
});

test('every game keeps homework apart from your own game', async () => {
  const saves = { football: 'CAREER', postcards: 'TRAIL', street: 'STREET', island: 'ISLAND', footprint: 'FOOTPRINT', express: 'EXPRESS', whales: 'WHALES', lighthouse: 'LIGHTHOUSE' };
  assert.deepEqual([...Object.keys(saves), 'town'].sort(), [...H.HOMEWORK].sort());
  for (const [game, name] of Object.entries(saves)) assert.ok((await import(`../js/${game}/save.js`))[name].endsWith(':football.b2.90.geo-hist'), game);
  assert.equal((await import('../js/arrive.js')).TOWN, 'age-of-quests:football.b2.90.geo-hist');
});

test('the codes on paper have the three corners, the lines between them and the right size', async () => {
  const { qr } = await import('../js/qr.js');
  for (const game of H.HOMEWORK) {
    const grid = qr(`${base}?homework=${H.write({ game, band: 'b2', time: 120, only: CATEGORIES.slice(1) })}`), size = grid.length;
    assert.ok(size >= 29 && size <= 41 && (size - 17) % 4 === 0 && grid.every(row => row.length === size && row.every(n => n === 0 || n === 1)));
    for (const [x, y] of [[0, 0], [size - 7, 0], [0, size - 7]]) assert.equal(grid.slice(y, y + 7).map(row => row.slice(x, x + 7).join('')).join(' '), '1111111 1000001 1011101 1011101 1011101 1000001 1111111');
    for (let i = 8; i < size - 8; i++) assert.ok(grid[6][i] === (i + 1) % 2 && grid[i][6] === (i + 1) % 2);
  }
  assert.throws(() => qr('x'.repeat(107)));
});

test('the page of a homework opens in the language of the teacher', () => {
  const page = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  assert.ok(page.includes('homework=') && page.indexOf('homework=') < page.indexOf("location.replace('pt/'"));
});
