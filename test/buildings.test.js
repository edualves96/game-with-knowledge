import { test } from 'node:test';
import assert from 'node:assert/strict';
import { AGES, BUILDINGS } from '../js/config.js';
import { building } from '../js/buildings.js';

// Every building at every level it can have in every Age.
const all = Object.keys(BUILDINGS).flatMap(id => AGES.flatMap(({ maxLevel }, age) =>
  age < BUILDINGS[id].age ? [] : Array.from({ length: maxLevel }, (_, i) => ({ id, age, lvl: i + 1, name: `${id}, level ${i + 1}, Age ${age}` }))));

test('every level of a building adds something to see', () => {
  for (const { id, age, lvl, name } of all) {
    const added = building(id, lvl, age).match(/<g class="added">(?!<\/g>)/g)?.length ?? 0;
    if (lvl === 1) assert.equal(added, 0, name);
    else assert.ok(added > 0, name);
  }
});

test('what a level adds is still there at the next ones', () => {
  const size = (...which) => building(...which).replace('<g class="added">', '').length;
  for (const { id, age, lvl, name } of all) if (lvl > 1) assert.ok(size(id, lvl, age) > size(id, lvl - 1, age) + 40, name);
});

test('the drawings are whole: every group is closed and every number is one', () => {
  for (const { id, age, lvl, name } of all) {
    const art = building(id, lvl, age);
    assert.equal(art.match(/<g[ >]/g)?.length, art.match(/<\/g>/g)?.length, name);
    assert.doesNotMatch(art, /undefined|NaN|null|\[object/, name);
  }
});
