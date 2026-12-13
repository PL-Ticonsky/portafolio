import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createSavedProjects} from '../src/projects/saved.js';

test('recupera solo proyectos vigentes, sin duplicados, y persiste los cambios', () => {
  const store = {
    value: '["a","a","old"]',
    getItem() { return this.value; },
    setItem(key, value) { this.value = value; },
  };
  const load = () => createSavedProjects(['a','b'], () => store);
  const saved = load();
  assert.equal(saved.size, 1);
  assert.equal(saved.toggle('unknown'), false);
  assert.equal(saved.toggle('a'), false);
  assert.equal(saved.toggle('b'), true);
  assert.equal(load().has('a'), false);
  assert.equal(load().has('b'), true);
});

test('mantiene la lista en memoria aunque el navegador bloquee el almacenamiento', () => {
  const saved = createSavedProjects(['a'], () => { throw new Error('Storage unavailable'); });
  assert.equal(saved.toggle('a'), true);
  assert.equal(saved.has('a'), true);
  assert.equal(saved.toggle('a'), false);
});

test('ignora datos dañados', () => {
  for (const raw of ['[', '{}', '"abc"', 'null']) {
    assert.equal(createSavedProjects(['a'], () => ({getItem:()=>raw})).size, 0);
  }
});
