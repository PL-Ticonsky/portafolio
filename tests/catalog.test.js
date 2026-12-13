import {test} from 'node:test';
import assert from 'node:assert/strict';
import {filterProjects, indexProjects} from '../src/projects/catalog.js';
import {projects} from '../src/projects/projects.js';
import {projectCases} from '../src/projects/project-cases.js';
import {translations} from '../src/i18n/translations.js';

const entries = indexProjects(projects, projectCases, text => translations[text]?.[0] ?? text);
function ids(query, technology = '') {
  return filterProjects(entries, query, technology).map(entry => entry.project.id);
}

test('combina palabras sin importar orden, mayúsculas, tildes ni espacios', () => {
  assert.ok(ids('   GRAFOS   busquedas  ').includes('laboratorio-de-grafos-y-busquedas'));
  assert.ok(ids('neo4j gestion').includes('transporte-manincs'));
  assert.ok(ids('C++').includes('museum-heist'));
});

test('busca tanto en la traducción activa como en el texto original', () => {
  assert.ok(ids('freight management').includes('transporte-manincs'));
  assert.ok(ids('transporte carga').includes('transporte-manincs'));
});

test('combina el texto con una tecnología exacta, incluso si no es el lenguaje principal', () => {
  assert.ok(ids('transporte', 'Java').includes('transporte-manincs'));
  assert.ok(!ids('', 'Java').includes('laboratorio-de-grafos-y-busquedas'));
  assert.deepEqual(ids('transporte', 'Python'), []);
  assert.deepEqual(ids(' '), projects.map(project => project.id));
});

test('indexa un proyecto sin ficha ampliada', () => {
  const data = [{name:'Demo', description:'Café', tags:['C']}];
  const index = indexProjects(data, {}, text => text);
  assert.equal(filterProjects(index, 'cafe', 'C')[0].project, data[0]);
});
