// Choosing the subjects of the questions, in the menu or with a link.
import test from 'node:test';
import assert from 'node:assert/strict';
import { BANDS, CATEGORIES } from '../js/config.js';
import { chooseSubjects, fromAddress, inAddress, someOnly, subjects, tapSubject } from '../js/subjects.js';
import * as E from '../js/engine.js';
import * as F from '../js/football/engine.js';
import { BANK, drawQuestion } from '../js/questions/index.js';

const SITE = 'https://gameofknowledge.pt/pt/';

test('all the subjects are on until one is chosen, and the last one to leave brings them all back', () => {
  chooseSubjects([]);
  assert.deepEqual([subjects(), someOnly()], [CATEGORIES, false]);
  tapSubject('hist');
  assert.deepEqual(subjects(), ['hist']);
  tapSubject('geo');
  assert.deepEqual(subjects(), ['geo', 'hist']);
  tapSubject('hist');
  tapSubject('geo');
  assert.equal(someOnly(), false);
  for (const cat of CATEGORIES) tapSubject(cat);
  assert.equal(someOnly(), false, 'one by one, until none is missing');
  tapSubject('sci');
  tapSubject('all');
  assert.equal(someOnly(), false);
});

test('a link brings its subjects, and one without them, or with nonsense, changes nothing', () => {
  const link = inAddress(`${SITE}#play-football`, ['hist', 'geo']);
  assert.equal(link, `${SITE}?only=geo-hist#play-football`);
  fromAddress(link);
  assert.deepEqual(subjects(), ['geo', 'hist']);
  fromAddress(SITE);
  assert.deepEqual(subjects(), ['geo', 'hist']);
  assert.equal(inAddress(link, CATEGORIES), `${SITE}#play-football`);
  fromAddress(`${SITE}?only=%3Cscript%3E`);
  assert.equal(someOnly(), false);
});

test('only the chosen subjects are asked, at every age', () => {
  for (const { id } of BANDS) for (const only of [['hist'], ['num'], ['geo', 'num'], ['sci', 'art', 'nature']]) {
    const town = E.newGame(id, 0), found = new Set();
    for (let i = 0; i < 300; i++) found.add(drawQuestion(town, Math.random, { only }).cat);
    assert.deepEqual([...found].sort(), [...only].sort());
  }
});

test('with one subject, every question of the age comes once before any comes again, and the others are not forgotten', () => {
  for (const { id, levels } of BANDS) {
    const all = BANK.filter(q => q.cat === 'hist' && levels[q.level]).length;
    const town = E.newGame(id, 0), drawn = [], elsewhere = BANK.find(q => q.cat === 'geo' && levels[q.level]).id;
    town.seen.push(elsewhere);
    for (let i = 0; i < all; i++) drawn.push(drawQuestion(town, Math.random, { only: ['hist'] }).id);
    assert.equal(new Set(drawn).size, all);
    assert.ok(drawn.includes(drawQuestion(town, Math.random, { only: ['hist'] }).id));
    assert.deepEqual([town.seen.length, town.seen[0]], [2, elsewhere]);
  }
});

const kickOff = () => { const career = F.newCareer('b2'); F.kickOff(career); return career; };

test('a pass is a choice between two subjects, or between two questions if there is only one', () => {
  for (let i = 0; i < 200; i++) {
    const career = kickOff();
    career.lastCat = 'geo';
    const [a, b] = F.prepare(career, Math.random, { only: ['geo', 'hist'] }).options;
    assert.deepEqual([a.cat, b.cat], ['hist', 'geo']);
    const [c, d] = F.prepare(kickOff(), Math.random, { only: ['art'] }).options;
    assert.deepEqual([c.cat, d.cat], ['art', 'art']);
    assert.notEqual(c.id, d.id);
  }
});

test('other subjects change what nobody has seen yet, and never a question already on the screen', () => {
  const career = kickOff(), only = ['hist'];
  F.prepare(career, Math.random, { only: ['geo', 'sci'] });
  assert.ok(F.prepare(career, Math.random, { only }).options.every(q => q.cat === 'hist'));
  assert.equal(new Set(F.prepare(career, Math.random, { only: ['hist', 'geo'] }).options.map(q => q.cat)).size, 2, 'a second subject joins at once');
  F.prepare(career, Math.random, { only });
  F.choose(career, 0);
  const { question } = career.match;
  question.since = 1;
  assert.equal(F.prepare(career, Math.random, { only: ['art'] }).question, question);

  const town = E.newGame('b2', 0), first = E.ask(town, 'farm', 'build', Math.random, { only });
  assert.equal(E.ask(town, 'farm', 'build', Math.random, { only: ['art'] }), first);
});
