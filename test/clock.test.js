// The time to answer: how long, from when it counts, and what happens when it runs out.
import test from 'node:test';
import assert from 'node:assert/strict';
import { BANDS } from '../js/config.js';
import { begin, chooseTime, left, moreTime, seconds } from '../js/clock.js';
import * as E from '../js/engine.js';
import * as F from '../js/football/engine.js';
import { BANK } from '../js/questions/index.js';

test('younger players have more time, from a minute down to 20 seconds', () => {
  assert.deepEqual(BANDS.map(b => seconds(b.id)), [60, 45, 30, 20]);
});

test('every question can be read in its time, even slowly', () => {
  for (const { seconds: time, levels } of BANDS) for (const { level, text } of BANK) for (const [code, { q, opts }] of Object.entries(text)) {
    if (!levels[level]) continue;
    const words = [q, ...opts].join(' ').split(/\s+/).length;
    assert.ok(words / time <= 1.5, `${words} words in ${time} s, ${code}: ${q}`);
  }
});

test('the time counts from the first look, even if the game is closed and opened again', () => {
  const town = E.newGame('b4', 0);
  begin(E.ask(town, 'farm', 'build'), 1_000);
  const saved = JSON.parse(JSON.stringify(town)), again = E.ask(saved, 'farm', 'build');
  begin(again, 16_000);
  assert.equal(left(again, 'b4', 16_000), 5_000);
  assert.ok(left(again, 'b4', 21_000) <= 0);
});

test('a question saved before there was a time to answer starts it when it is seen', () => {
  const old = { cat: 'geo', id: 'x', order: [0, 1, 2, 3], right: 0 };
  begin(old, 5_000);
  assert.equal(left(old, 'b1', 5_000), 60_000);
});

test('a device clock moved backwards does not give more than the whole time', () => {
  const question = {};
  begin(question, 900_000);
  begin(question, 100_000);
  assert.equal(left(question, 'b2', 100_000), 45_000);
});

test('whoever needs more time to read can have double, even in the middle of a question', () => {
  const question = {};
  begin(question, 0);
  chooseTime(true);
  assert.equal(moreTime(), true);
  assert.equal(left(question, 'b4', 15_000), 25_000);
  chooseTime(false);
  assert.equal(left(question, 'b4', 15_000), 5_000);
});

test('running out of time is a wrong answer in the town', () => {
  const town = E.newGame('b4', 0);
  E.ask(town, 'farm', 'build');
  const result = E.answer(town, 'farm', 'build', null, 20_000);
  assert.equal(result.right, false);
  assert.deepEqual([town.wrong, town.b.farm.work, town.pending], [1, null, {}]);
});

test('running out of time is a wrong answer on the pitch', () => {
  const career = F.newCareer('b4');
  F.kickOff(career);
  F.prepare(career);
  F.choose(career, 0);
  assert.equal(F.answer(career, null).event, 'lost');
  assert.deepEqual([career.wrong, career.match.ball], [1, 'them']);
});
