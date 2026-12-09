import {test} from 'node:test';
import assert from 'node:assert/strict';
import {projects, listFolders, getFolder, resolveDirectory} from '../src/projects/projects.js';

test('el catálogo cuelga de portafolio y comparte el árbol con las secciones', () => {
 assert.deepEqual(listFolders('').map(folder => folder.id), ['portafolio', 'sobre-mi', 'certificaciones', 'conversemos']);
 assert.equal(new Set(projects.map(project => project.id)).size, projects.length);
 assert.equal(listFolders('portafolio'), projects);
 for (const project of projects) {
  assert.equal(getFolder('portafolio/' + project.id), project);
  assert.equal(resolveDirectory(project.id, 'portafolio'), 'portafolio/' + project.id);
 }
 assert.deepEqual(listFolders('sobre-mi'), []);
});

test('navega rutas relativas, absolutas y del catálogo anterior', () => {
 assert.equal(resolveDirectory('..', 'portafolio/pulso'), 'portafolio');
 assert.equal(resolveDirectory('../../certificaciones', 'portafolio/pulso'), 'certificaciones');
 assert.equal(resolveDirectory('../scriptorium', 'portafolio/pulso'), 'portafolio/scriptorium');
 assert.equal(resolveDirectory('/ticonsky/portafolio/scriptorium', ''), 'portafolio/scriptorium');
 assert.equal(resolveDirectory('~/ticonsky/sobre-mi', 'portafolio'), 'sobre-mi');
 assert.equal(resolveDirectory('ticonsky/certificaciones/', 'portafolio'), 'certificaciones');
 assert.equal(resolveDirectory('~/projects/pulso', ''), 'portafolio/pulso');
 assert.equal(resolveDirectory('.', 'portafolio/pulso'), 'portafolio/pulso');
 assert.equal(resolveDirectory('~', 'portafolio/pulso'), '');
 assert.equal(resolveDirectory('', 'portafolio/pulso'), '');
});

test('rechaza carpetas inexistentes o fuera del árbol', () => {
 for (const value of ['unknown', 'pulso', '/etc/passwd', 'sobre-mi/inexistente', 'portafolio/gameshop-api', 'portafolio/desconocido/..', 'portafolio/pong', '<script>', '../../etc', '$(pwd)']) {
  assert.equal(resolveDirectory(value, ''), null);
 }
 assert.equal(getFolder(null), undefined);
});
