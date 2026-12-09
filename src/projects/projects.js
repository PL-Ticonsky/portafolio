import {profilePages} from '../profile/profile.js?v=fotos-perfil-3';
import {githubProjects} from './github-projects.js?v=language-1';

export const projects = githubProjects;
const portfolio = {id:'portafolio', name:'Portafolio', description:'Mis proyectos públicos, con sus fichas y documentación.'};
const sections = [portfolio, ...profilePages];

export function listFolders(directory) {
 if (directory === '') return sections;
 if (directory === portfolio.id) return projects;
 return [];
}

export function getFolder(directory) {
 if (!directory) return undefined;
 const parentEnd = directory.lastIndexOf('/');
 const parent = parentEnd < 0 ? '' : directory.slice(0, parentEnd);
 return listFolders(parent).find(folder => folder.id === directory.slice(parentEnd + 1));
}

export function resolveDirectory(target, current) {
 if (!target || target === '~') return '';
 const absolute = target.match(/^(?:~?\/ticonsky|ticonsky)(?:\/|$)/);
 const legacy = target.match(/^~?\/projects(?:\/|$)/);
 let base = current;
 if (absolute || target.startsWith('/')) base = '';
 if (legacy) base = portfolio.id;
 const parts = target.slice((absolute || legacy)?.[0].length ?? 0).split('/');
 const path = base ? base.split('/') : [];
 for (const part of parts) {
  if (!part || part === '.') continue;
  if (part === '..') path.pop();
  else {
   path.push(part);
   if (!getFolder(path.join('/'))) return null;
  }
 }
 return path.join('/');
}
