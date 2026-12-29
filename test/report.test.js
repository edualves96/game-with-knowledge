// Telling us about a mistake: what is taken out before it is sent, and that the database agrees with the form.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { LONGEST, clean, device } from '../js/tell.js';
import { LANGUAGES } from '../js/i18n.js';

const read = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8'), sql = read('database/statistics-and-reports.sql'), form = read('js/report.js'), ideas = read('js/ideas.js');

test('emails and phone numbers stay on the device', () => {
  assert.equal(clean('  sou a Ana,\n ana.silva@escola.pt  '), 'sou a Ana, …');
  for (const phone of ['912345678', '912 345 678', '+351 912 345 678', '(21) 345-67-89', '00351-912-345-678']) assert.ok(!/\d{2}/.test(clean(`liga ${phone} sim`)), clean(`liga ${phone} sim`));
});

test('dates, sums and big numbers of the questions are kept', () => {
  for (const text of ['A guerra foi de 1939-1945.', 'De 1914 a 1918', '12 + 34 = 46', 'Tem 8 849 metros', 'São 10 562 178 pessoas', '3.14159']) assert.equal(clean(text), text);
});

test('the size, the browser and the system are told, and nothing more', () => {
  const says = agent => device(agent, 390, 844);
  assert.equal(says('Mozilla/5.0 (iPhone; CPU iPhone OS 19_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/19.1 Mobile/15E148 Safari/604.1'), '390 x 844, Safari, iOS');
  assert.equal(says('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/145.0.0.0 Safari/537.36 Edg/145.0.0.0'), '390 x 844, Edge, Windows');
  assert.equal(says('Mozilla/5.0 (Linux; Android 16; K) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/30.0 Chrome/140.0.0.0 Mobile Safari/537.36'), '390 x 844, Samsung Internet, Android');
  assert.equal(says('something else'), '390 x 844');
});

test('the database, the form, the texts and the statistics page know the same kinds of mistake', () => {
  const kinds = form.match(/KINDS = \[([^\]]+)\]/)[1].match(/\w+/g);
  assert.deepEqual(sql.match(/kind not in \(([^)]+)\)/)[1].match(/\w+/g), [...kinds, 'idea']);
  assert.ok(ideas.includes("tell('site', 'idea', ") && sql.includes("game = 'site'"));
  for (const { report } of Object.values(LANGUAGES)) assert.deepEqual(Object.keys(report.kinds), kinds);
  for (const [, line] of read('statistics/statistics.js').matchAll(/kinds: \{([^}]*)\}/g)) for (const kind of [...kinds, 'idea']) assert.ok(line.includes(` ${kind}: '`), kind);
});

test('what the form lets people write fits in the database', () => {
  assert.ok(LONGEST <= +sql.match(/length\(words\) > (\d+)/)[1]);
});

// The names of the details have to be the ones of the functions, or the database does not find them.
test('the games send what the functions of the database ask for', () => {
  const asks = name => sql.match(new RegExp(`function public\\.${name}\\(([^)]*)\\)`))[1].split(', ').map(p => p.split(' ')[0]).sort();
  assert.deepEqual(asks('report_problem'), read('js/tell.js').match(/call\('report_problem', \{ ([^\n]*) \}\)/)[1].replace(/\([^()]*\)/g, '').split(', ').map(p => p.split(':')[0]).sort());
  assert.deepEqual(asks('count_play'), ['asked', 'correct', 'friends', 'game', 'seconds']);
  assert.deepEqual(asks('solve_report'), ['code', 'report']);
});
