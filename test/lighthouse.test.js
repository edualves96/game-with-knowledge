// Word Lighthouse: the hidden words, the rules (js/lighthouse/engine.js) and its texts.

import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../js/lighthouse/engine.js';
import { today } from '../js/lighthouse/save.js';
import { BANDS } from '../js/config.js';
import { begin, left } from '../js/clock.js';
import en from '../js/lighthouse/words/en.js';
import pt from '../js/lighthouse/words/pt.js';

const LANGS = { pt, en }, bands = BANDS.map(b => b.id), SIZES = { b1: [4, 5], b2: [5, 6], b3: [6, 7], b4: [6, 8] };
const lists = Object.entries(LANGS).flatMap(([lang, W]) => bands.map(band => ({ lang, W, band, list: E.read(W.lists[band]) })));
const play = (s, lang, list, day, letters, other) => { E.start(s, lang, list, day, other); let r; for (const l of letters) r = E.light(s, lang, l); return r; };

test('every hidden word fits its age, can be written with the letters there are, and is there once', () => {
  for (const [lang, W] of Object.entries(LANGS)) {
    const seen = new Set();
    for (const band of bands) {
      const list = E.read(W.lists[band]);
      assert.ok(list.length >= 80, `${lang} ${band}: only ${list.length}`);
      for (const { word, clue } of list) {
        const letters = E.plain(word), [least, most] = SIZES[band];
        assert.ok(letters.length >= least && letters.length <= most, `${lang} ${band} ${word}: ${letters.length} letters`);
        assert.ok([...letters].every(ch => W.letters.includes(ch)), `${word} has a letter without a lamp`);
        assert.equal(word, word.trim().toLowerCase());
        assert.ok(!seen.has(letters), `${word} is there twice`);
        seen.add(letters);
      }
    }
  }
});

test('every word has a clue that is short, ends without a full stop and does not give it away', () => {
  for (const { lang, list } of lists) for (const { word, clue } of list) {
    assert.ok(clue && clue.length <= 62 && !/[.]$/.test(clue) && clue === clue.trim(), `${lang} ${word}: ${clue}`);
    assert.ok(!E.plain(clue).includes(E.plain(word).slice(0, 5)), `${word}: ${clue}`);
  }
});

test('the word of the day is the same for everyone, and none comes back before all the others', () => {
  for (const { lang, band, list } of lists) {
    for (const day of [0, 20816, 21000]) {
      const words = Array.from({ length: list.length }, (_, i) => E.wordOf(list, day + i).word);
      assert.equal(new Set(words).size, list.length, `${lang} ${band}: change STRIDE, it goes into ${list.length}`);
    }
    const one = E.start(E.newGame(band), lang, list, 20816), two = E.start(E.newGame(band), lang, list, 20816);
    assert.deepEqual(one, two);
    assert.ok(one.daily);
  }
});

test('the day changes at midnight where the player is', () => {
  assert.equal(today(new Date(2026, 11, 30, 0, 0, 1)) - today(new Date(2026, 11, 29, 23, 59, 59)), 1);
  assert.equal(today(new Date(2026, 11, 29, 0, 0, 1)), today(new Date(2026, 11, 29, 23, 59, 59)));
});

test('a lamp is lit for a letter in its place, half lit for one in another place, and off for the others', () => {
  assert.deepEqual(E.marks('barco', 'CARRO'), ['half', 'full', 'full', 'off', 'full']); // only one R in it
  assert.deepEqual(E.marks('barco', 'MARCA'), ['off', 'full', 'full', 'full', 'off']);
  assert.deepEqual(E.marks('avião', 'AVIAO'), Array(5).fill('full'), 'accents do not count');
  assert.deepEqual(E.marks('cabeça', 'CCAAAC'), ['full', 'off', 'half', 'half', 'off', 'off'].map((m, i) => i === 1 ? 'half' : m)); // the Ç is a C
  assert.deepEqual(E.marks('barco', ''), Array(5).fill('off'));
});

test('a letter never lights more lamps than the times it is in the word', () => {
  for (const { list } of lists) for (const { word } of list) {
    const size = E.plain(word).length;
    for (const ch of new Set(E.plain(word))) assert.equal(E.marks(word, ch.repeat(size)).filter(m => m !== 'off').length, [...E.plain(word)].filter(x => x === ch).length);
  }
});

test('letters already in their place stay lit in the next try, and the others go to the empty lamps', () => {
  const s = E.newGame('b2');
  s.round.pt = { word: 'barco', clue: '', day: 1, daily: false, tries: ['CARRO'] };
  const write = text => { const d = E.blank(s, s.round.pt); for (const ch of text) E.write(d, ch); return d; };
  assert.deepEqual(write('').letters, ['', 'A', 'R', '', 'O']);
  assert.equal(write('BC').letters.join(''), 'BARCO', 'only the ones missing');
  assert.equal(write('BARCO').letters.join(''), 'BARCO', 'or the whole word');
  assert.ok(E.full(write('BC')) && !E.full(write('B')));
  const d = write('BC');
  assert.equal(E.write(d, 'X'), -1, 'no room for more');
  E.erase(d);
  assert.deepEqual([d.letters.join('.'), E.next(d)], ['B.A.R..O', 3]);
  for (let i = 0; i < 3; i++) E.erase(d);
  assert.deepEqual(d.letters, ['', 'A', 'R', '', 'O'], 'the lit ones cannot be erased');
  for (const ch of 'BC') E.write(d, ch);
  assert.equal(d.letters.join(''), 'BARCO');
  const w = write('BARCO');
  E.erase(w);
  assert.deepEqual([w.letters.join('.'), E.next(w)], ['B.A.R..O', 3], 'erasing takes a letter away, never a lit one');
  E.erase(w);
  assert.deepEqual([w.letters.join('.'), E.next(w)], ['.A.R..O', 0]);
});

test('the youngest start with the first letter lit', () => {
  for (const { lang, band, list } of lists) {
    const s = E.newGame(band), round = E.start(s, lang, list, 9), first = E.plain(round.word)[0];
    assert.deepEqual(E.blank(s, round).letters, [band === 'b1' ? first : '', ...Array(E.plain(round.word).length - 1).fill('')]);
  }
});

test('every word can be written from any try before it', () => {
  let missing = 0, times = 0;
  for (const { lang, band, list } of lists) {
    const words = list.map(x => E.plain(x.word));
    for (const [i, word] of words.entries()) for (const before of words) if (before.length === word.length && before !== word) {
      const s = E.newGame(band), round = s.round[lang] = { ...list[i], day: 1, daily: false, tries: [before] }, all = E.blank(s, round), short = E.blank(s, round);
      for (const ch of word) E.write(all, ch);
      assert.equal(all.letters.join(''), word, `the whole of ${word} after ${before}`);
      for (const [at, ch] of [...word].entries()) if (!short.lit[at]) E.write(short, ch);
      times++;
      if (short.letters.join('') !== word) missing++;
    }
  }
  // A double letter can be read both ways, as in "fossil" with one S lit. The lamps show it before they are lit, and the whole word always works.
  assert.ok(missing / times < .003, `writing only the letters missing fails ${missing} times in ${times}`);
});

test('finding the word keeps it, and gives a point for each letter', () => {
  const list = E.read(pt.lists.b2), s = E.newGame('b2'), { word } = E.start(s, 'pt', list, 50), right = play(s, 'pt', list, 50, [E.plain(word)]);
  assert.ok(right.right && right.over && right.size === E.plain(word).length);
  assert.deepEqual([s.right, s.wrong, s.found.pt, s.done.pt], [1, 0, [word], 50]);
  assert.equal(E.light(s, 'pt', E.plain(word)), null, 'only once');
  assert.ok(E.close(s, 'pt') && !s.round.pt);
});

test('after five tries it is over, the word is not kept, and the same letters twice do not use up a try', () => {
  const list = E.read(en.lists.b2), s = E.newGame('b2'), size = E.plain(E.start(s, 'en', list, 7).word).length;
  for (const [i, ch] of [...'QXZJ'].entries()) {
    assert.equal(E.light(s, 'en', ch.repeat(size)).over, false);
    assert.ok(E.light(s, 'en', ch.repeat(size)).again);
    assert.equal(s.round.en.tries.length, i + 1);
  }
  assert.ok(E.light(s, 'en', 'A').again, 'too short');
  const last = E.light(s, 'en', null);
  assert.ok(last.over && last.late && !last.right);
  assert.deepEqual([s.right, s.wrong, s.found.en ?? [], s.done.en], [0, 1, [], 7]);
});

test('after the word of the day come those of other days: first the ones still to find, then all again', () => {
  const list = E.read(pt.lists.b1), s = E.newGame('b1'), seen = new Set();
  for (let i = 0; i < list.length; i++) {
    const round = E.start(s, 'pt', list, 300);
    assert.equal(round.daily, i === 0);
    assert.ok(!seen.has(round.word));
    seen.add(round.word);
    E.light(s, 'pt', E.plain(round.word));
    E.close(s, 'pt');
  }
  assert.ok(E.complete(s, 'pt', list));
  assert.ok(E.start(s, 'pt', list, 300).word, 'it goes on');
  E.light(s, 'pt', E.plain(s.round.pt.word));
  E.close(s, 'pt');
  assert.equal(s.found.pt.length, list.length, 'no word is counted twice');
  assert.ok(E.start(s, 'pt', list, 301).daily, 'the next day has its own');
});

test('a word that was missed comes back', () => {
  const list = E.read(pt.lists.b3), s = E.newGame('b3'), missed = play(s, 'pt', list, 90, Array(5).fill(null)) && s.round.pt.word;
  E.close(s, 'pt');
  const later = [];
  for (let i = 0; i < list.length - 1; i++) { later.push(E.start(s, 'pt', list, 91).word); E.light(s, 'pt', E.plain(s.round.pt.word)); E.close(s, 'pt'); }
  assert.ok(later.includes(missed));
});

test('each language has its own words', () => {
  const s = E.newGame('b2');
  play(s, 'pt', E.read(pt.lists.b2), 10, [E.plain(E.wordOf(E.read(pt.lists.b2), 10).word)]);
  assert.ok(E.start(s, 'en', E.read(en.lists.b2), 10).daily);
  assert.deepEqual([E.foundIn(s, 'pt').length, E.foundIn(s, 'en').length], [1, 0]);
});

test('a try has twice the time of a question, and it survives being closed', () => {
  const s = E.newGame('b4'), round = E.start(s, 'pt', E.read(pt.lists.b4), 3);
  begin(round, 1_000);
  const saved = JSON.parse(JSON.stringify(round));
  begin(saved, 30_000);
  assert.equal(left(saved, 'b4', 1_000), 40_000);
  assert.ok(left(saved, 'b4', 41_000) <= 0);
  E.light(s, 'pt', null);
  assert.equal(round.since, undefined, 'the next try has a time of its own');
});

test('a save from before a change in the words still works', () => {
  const list = E.read(pt.lists.b2), s = { v: 1, band: 'b2', right: 2, wrong: 0, found: { pt: ['castor', 'palavrinha', 'castor'] }, done: {}, round: { pt: { word: 'palavrinha', tries: [] } } };
  E.prepare(s, 'pt', list);
  assert.deepEqual(s.found.pt, ['castor']);
  assert.equal(s.round.pt, undefined);
  const old = { v: 1, band: 'b2', right: 0, wrong: 0 };
  E.prepare(old, 'pt', list);
  assert.ok(E.start(old, 'pt', list, 1));
});

test('the game says the same things in both languages', () => {
  assert.deepEqual(Object.keys(pt), Object.keys(en));
  assert.deepEqual(Object.keys(pt.marks), Object.keys(en.marks));
  for (const W of [pt, en]) {
    assert.ok(W.letters.length <= 26 && new Set(W.letters).size === W.letters.length);
    for (let n = 1; n <= E.TRIES; n++) for (const text of [W.right(n), W.step(n, E.TRIES)]) assert.ok(text && !/undefined|NaN/.test(text), text);
    for (const [full, half] of [[0, 0], [0, 2], [2, 0], [1, 3]]) assert.ok(!/undefined|NaN/.test(W.result(full, half)));
    for (const text of [W.how(5, 90), W.have(0, 90), W.have(1, 90), W.have(9, 90), W.was('x'), W.wholeBody(90), W.typed(''), W.typed('A B')]) assert.ok(text && !/undefined/.test(text));
  }
});

test('a challenge for a friend tells the clue and the letters, and never gives the word away', () => {
  for (const { W, list, lang } of lists) for (const { word, clue } of list) for (const [tries, daily] of [[0, true], [1, true], [4, true], [0, false], [1, false], [3, false]]) {
    const letters = E.plain(word).length, text = W.message({ letters, clue, tries, daily });
    assert.ok(text.includes(clue) && text.includes(`${letters} `) && !/undefined|NaN/.test(text));
    const name = lang === 'pt' ? 'Farol das Palavras' : 'Word Lighthouse', rest = text.replace(name, '');
    assert.ok(!E.plain(rest.replace(/[^\p{L}]+/gu, ' ')).split(/[^A-Z]+/).includes(E.plain(word)) , `${word}: ${text}`);
  }
});
