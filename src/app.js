import './art/bogota.js';
import './ui/gallery.js';
import {indexProjects, filterProjects} from './projects/catalog.js';
import {language, t} from './i18n/i18n.js';
import './art/contact-art.js?v=tinta-1';
import './art/about-art.js?v=tinta-1';
import {mountPong} from './pong.js?v=language-1';
import {petFacts} from './pets/pet-facts.js';
import {projectCases} from './projects/project-cases.js?v=caratulas-2';
import {projects,resolveDirectory,listFolders,getFolder} from './projects/projects.js?v=language-1';
import {profilePages,credentials,contactLinks,aboutStories} from './profile/profile.js?v=fotos-perfil-3';
const $=s=>document.querySelector(s);
const modeSwitch = $('#mode-switch');
const compact = matchMedia('(max-width: 850px)');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const mobileSections = $('#mobile-sections');
const mobilePages = new Map();
const workspaceHeader = $('.workspace-top');
const mobileMenu = $('#mobile-menu-links');
let continuous = false;
let scrollFrame = 0;
const terminalHelp = [
 ['ls', 'Listar la carpeta actual'],
 ['tree', 'Ver la estructura de ticonsky'],
 ['cd <ruta>', 'Entrar en una carpeta'],
 ['cd ..', 'Subir un nivel'],
 ['pwd', 'Mostrar la ruta actual'],
 ['run [ruta]', 'Abrir una ficha en una pestaña'],
 ['game', 'Jugar Pong'],
 ['clear', 'Limpiar el historial visible'],
 ['help', 'Mostrar esta ayuda'],
];
const terminalCommands = ['ls', 'tree', 'cd', 'pwd', 'help', 'clear', 'run', 'game'];
const pongEntry = {id:'pong', name:'Pong'};
const state={mode:'friendly',query:'',directory:'portafolio',history:[],historyIndex:0,draft:''};
const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const tags=p=>p.tags.length ? `<div class="tags">${p.tags.map(t=>`<span>${escape(t)}</span>`).join('')}</div>` : '';
function catalogCover(details) {
 return resourceUrl(details?.cover === false ? '' : details?.cover || details?.gallery?.[0]?.src);
}

const entries = indexProjects(projects, projectCases, t)
 .map(entry => ({...entry, cover:catalogCover(entry.details)}))
 .sort((a,b) => Number(Boolean(b.cover)) - Number(Boolean(a.cover)));
const technology = $('#technology');
const options = new Set(entries.flatMap(entry => entry.technologies));
for (const name of [...options].sort((a,b) => a.localeCompare(b))) {
 technology.add(new Option(name, name));
}
technology.addEventListener('change', renderCatalog);

const listToggle = $('#compact-view');
function setListView(list) {
 $('#catalog').classList.toggle('list-view', list);
 listToggle.setAttribute('aria-pressed', String(list));
}
try {
 setListView(localStorage.getItem('ticonsky.list') === 'true');
} catch { /* The grid remains the default without storage. */ }
listToggle.onclick = () => {
 const list = listToggle.getAttribute('aria-pressed') !== 'true';
 setListView(list);
 try { localStorage.setItem('ticonsky.list', String(list)); } catch { /* Session only. */ }
};

function renderCatalog() {
 const matches = filterProjects(entries, state.query, technology.value);
 $('#result-count').textContent = t(matches.length === 1 ? '{count} proyecto' : '{count} proyectos', {count: matches.length});
 $('#catalog').innerHTML = matches.length ? matches.map(({project, details, cover, technologies}) => {
  const title = t(details?.title || project.name);
  return `
   <button class="project-card" data-project="${project.id}" aria-label="${escape(t('Ver proyecto {title}', {title}))}">
    ${cover ? `<img class="project-cover" src="${cover}" alt="" loading="lazy">` : ''}
    <div class="card-copy">
     <h3>${escape(title)}</h3><p>${escape(t(project.description))}</p>
     ${tags({tags:technologies})}
     <div class="card-bottom">
      ${details?.demo ? `<span>${t('Demo disponible')}</span>` : ''}
      <span class="card-arrow" aria-hidden="true">↗</span>
     </div>
    </div>
   </button>`;
 }).join('') : `
  <div class="empty"><h3>${t('No encontramos ese proyecto.')}</h3>
   <p>${t('Prueba otra palabra o vuelve a ver el catálogo completo.')}</p>
   <button class="secondary" id="reset-search">${t('Restablecer búsqueda')}</button>
  </div>`;
}
$('#search').addEventListener('input',e=>{state.query=e.target.value;renderCatalog()});
$('#catalog').addEventListener('click', event => {
 const card = event.target.closest('[data-project]');
 if (card) openProject(card.dataset.project);
 if (event.target.closest('#reset-search')) {
  state.query = '';
  $('#search').value = '';
  technology.value = '';
  renderCatalog();
  $('#search').focus();
 }
});
function loadTerminalBackdrop() {
 const canvas = $('#terminal-backdrop');
 const src = canvas.dataset.src;
 if (!src) return;
 delete canvas.dataset.src;
 const background = new Image();
 background.onload = () => {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(background, 0, 0, canvas.width, canvas.height);
 };
 background.src = src;
}

function setMode(mode) {
 const isCli = mode === 'cli';
 state.mode = mode;
 $('#workspace').dataset.mode = mode;
 modeSwitch.setAttribute('aria-checked', isCli);
 modeSwitch.title = t(isCli ? 'Cambiar a Friendly' : 'Cambiar a CLI');
 $('#mode-switch-label').textContent = isCli ? 'CLI' : 'Friendly';
 if (isCli) loadTerminalBackdrop();
}
modeSwitch.onclick = () => {
 if (state.mode === 'cli') goToDirectory('portafolio', 'friendly');
 else goToDirectory(state.directory, 'cli');
};

function directoryPath(directory) {
 return directory ? `ticonsky/${directory}` : 'ticonsky';
}
function sectionFor(directory) {
 return directory ? directory.split('/')[0] : 'inicio';
}
function directoryParams(directory, mode) {
 const section = sectionFor(directory);
 const project = directory.includes('/') ? getFolder(directory).id : '';
 return {
  mode,
  page:section === 'portafolio' ? '' : section,
  project:mode === 'friendly' ? project : '',
  dir:mode === 'cli' && project ? directory : '',
  tab:''
 };
}
function goToDirectory(directory, mode = state.mode) {
 navigate(directoryParams(directory, mode));
}
function selectDirectory(directory) {
 state.directory = directory;
 const path = '~/' + directoryPath(directory);
 $('#prompt').textContent = `${path} $`;
 $('#terminal-title').textContent = path;
 renderWorkspaceRoute(directory, state.mode);
}
function folderButton(directory) {
 return `<button data-terminal-folder="${escape(directoryPath(directory))}">${escape(getFolder(directory).id)}/</button>`;
}
function terminalTree(directory = '', indent = '') {
 const children = listFolders(directory);
 return children.map((child, index) => {
  const last = index === children.length - 1;
  const path = directory ? `${directory}/${child.id}` : child.id;
  return indent + (last ? '└── ' : '├── ') + folderButton(path) + '\n' +
   terminalTree(path, indent + (last ? '    ' : '│   '));
 }).join('');
}
function append(command,output,error=false){const line=document.createElement('div');line.className='terminal-entry';line.innerHTML=`<span class="input-line">${escape($('#prompt').textContent)} ${escape(command)}</span><span class="output ${error?'error':''}">${output}</span>`;$('#terminal-output').append(line);return line}
function openingMessage(entry) {
 return `<span class="terminal-opening">${escape(t('Abriendo {name}', {name: t(entry.name)}))}<span class="opening-dots" aria-hidden="true"><span>.</span><span>.</span><span>.</span></span></span>`;
}

function execute(raw){
 raw=raw.trim();if(!raw)return;
 state.history.push(raw);state.historyIndex=state.history.length;state.draft='';
 const [command,...args]=raw.split(/\s+/);const arg=args.join(' ');let output='',error=false,after;
 if(command==='clear'&&!args.length){$('#terminal-output').replaceChildren();$('#command').value='';return}
 if(command==='help'&&!args.length)output = escape(terminalHelp.map(([command, description]) => {
  const label = language === 'es' ? command : command.replace('ruta', 'path');
  return label.padEnd(20) + t(description);
 }).join('\n') + '\n\n' + t('Tab acepta la sugerencia. ↑ y ↓ recorren el historial.'));
 else if(command==='pwd'&&!args.length)output=escape('/'+directoryPath(state.directory));
 else if (command === 'tree' && !args.length) output = '<button data-terminal-folder="ticonsky">ticonsky/</button>\n' + terminalTree();
 else if (command === 'ls' && !args.length) {
  const children = listFolders(state.directory);
  output = children.length
   ? children.map(child => folderButton([state.directory, child.id].filter(Boolean).join('/'))).join('\n')
   : t('Escribe run para abrir la ficha.');
 }
 else if (command === 'cd' && args.length <= 1) {
  const directory = resolveDirectory(arg, state.directory);
  if (directory === null) {
   output = t('Carpeta no encontrada. Usa tree para ver las rutas.');
   error = true;
  } else {
   const entry = getFolder(directory);
   output = listFolders(directory).length
    ? t('Escribe ls para listar las carpetas.')
    : [t(entry.name), t(entry.description), entry.tags?.join(' · '), t('Escribe run para abrir la ficha.')].filter(Boolean).map(escape).join('\n');
   after = () => goToDirectory(directory);
  }
 }
 else if (command === 'game' && !args.length) {
  output = openingMessage(pongEntry);
  after = line => openTerminalTab(pongEntry, line.querySelector('.terminal-opening'));
 }
 else if (command === 'run' && args.length <= 1) {
  const directory = arg ? resolveDirectory(arg, state.directory) : state.directory;
  const entry = getFolder(directory);
  if (entry && !listFolders(directory).length) {
   output = openingMessage(entry);
   after = line => {
    goToDirectory(directory);
    openTerminalTab(entry, line.querySelector('.terminal-opening'));
   };
  } else {
   output = t('Entra en una carpeta con cd o usa run seguido de su ruta.');
   error = true;
  }
 }
 else{output=terminalCommands.includes(command)?t('Argumentos no válidos. Consulta help.'):escape(t('Comando no disponible: {command}. Escribe help.', {command}));error=true}
 const line = append(raw,output,error);if(after)after(line);$('#command').value='';
 const body = $('.terminal-body');
 if (compact.matches && !body.closest('[hidden]')) commandInput.scrollIntoView({block:'nearest'});
 else body.scrollTop = body.scrollHeight;
}
const commandInput = $('#command');
const ghostPrefix = $('#command-ghost-prefix');
const ghostSuffix = $('#command-ghost-suffix');

function getCompletion(value) {
 if (!value.trim()) return '';
 const argument = value.match(/^\s*(cd|run)\s+([^\s]*)$/);
 if (!argument) {
  const command = value.trimStart();
  const match = terminalCommands.find(candidate => candidate.startsWith(command) && candidate !== command);
  return match ? match.slice(command.length) : '';
 }

 const [, command, partial] = argument;
 const slash = partial.lastIndexOf('/') + 1;
 const prefix = partial.slice(0, slash);
 const parent = prefix ? resolveDirectory(prefix, state.directory) : state.directory;
 const candidates = parent === null ? [] : listFolders(parent).map(folder => prefix + folder.id);
 if (!prefix && command === 'cd') candidates.push('ticonsky/');
 const match = candidates.find(candidate => candidate.startsWith(partial) && candidate !== partial);
 return match ? match.slice(partial.length) : '';
}

function updateCompletion() {
 const value = commandInput.value;
 const caretAtEnd = commandInput.selectionStart === value.length &&
   commandInput.selectionEnd === value.length;
 const suffix = document.activeElement === commandInput && caretAtEnd && !composing
  ? getCompletion(value)
  : '';
 ghostPrefix.textContent = suffix ? value : '';
 ghostSuffix.textContent = suffix;
}

for (const event of ['input', 'focus', 'blur', 'selectionchange']) {
 commandInput.addEventListener(event, updateCompletion);
}
let composing = false;
commandInput.addEventListener('compositionend', () => {
 composing = false;
 updateCompletion();
});
commandInput.addEventListener('compositionstart', () => {
 composing = true;
 ghostPrefix.textContent = '';
 ghostSuffix.textContent = '';
});

function submitCommand() {
 execute(commandInput.value);
 commandInput.focus({ preventScroll: true });
 updateCompletion();
}
$('#terminal-help').onclick = () => {
 execute('help');
 $('#command').focus({ preventScroll: true });
};
$('#terminal-output').onclick = event => {
 const folder = event.target.closest('[data-terminal-folder]');
 if (!folder) return;
 execute('cd ' + folder.dataset.terminalFolder);
 $('#command').focus({ preventScroll: true });
};
commandInput.addEventListener('keydown', e => {
 if (e.isComposing) return;
 if (e.key === 'Enter') {
  e.preventDefault();
  if (!e.repeat) submitCommand();
  return;
 }
  if (e.key === 'ArrowUp') {
  e.preventDefault();
  if (state.historyIndex === state.history.length) state.draft = commandInput.value;
  state.historyIndex = Math.max(0, state.historyIndex - 1);
  commandInput.value = state.history[state.historyIndex] || '';
  updateCompletion();
 }
  if (e.key === 'ArrowDown') {
  e.preventDefault();
  state.historyIndex = Math.min(state.history.length, state.historyIndex + 1);
  commandInput.value = state.history[state.historyIndex] ?? state.draft;
  updateCompletion();
 }
 if (e.key === 'Tab' && !e.shiftKey && !e.ctrlKey && !e.altKey && !e.metaKey) {
  updateCompletion();
  if (ghostSuffix.textContent) {
   e.preventDefault();
   commandInput.value += ghostSuffix.textContent;
   updateCompletion();
  }
 }
});
function navigate(patch){const current=new URLSearchParams(location.hash.slice(1));for(const [key,value]of Object.entries(patch)){if(value)current.set(key,value);else current.delete(key)}const hash=current.toString();if(location.hash.slice(1)===hash)syncRoute();else location.hash=hash}
function openProject(id){goToDirectory(`portafolio/${id}`, 'friendly')}
let dialogProject = '';
function repositoryLink(label, value, className = '') {
 const url = resourceUrl(value);
 return url
  ? `<a class="${className}" href="${url}" target="_blank" rel="noopener noreferrer">${escape(t(label))}</a>`
  : '';
}

function renderFigures(items = []) {
 return items.map(item => {
  const src = resourceUrl(item.src);
  if (!src) return '';
  return `<figure>
   <a href="${src}" target="_blank" rel="noopener noreferrer" data-gallery-image aria-label="${escape(t('Ampliar: {image}', {image: t(item.alt)}))}">
    <img src="${src}" alt="${escape(t(item.alt))}" loading="lazy">
   </a>
   <figcaption>${escape(t(item.caption))}</figcaption>
  </figure>`;
 }).join('');
}

function renderRepository(entry, titleId) {
 const details = projectCases[entry.id] ?? {};
 const readmeFile = entry.localizedReadmes && language !== 'es' ? `README.${language}.md` : 'README.md';
 const readme = `${entry.repositoryUrl}/blob/${details.branch || 'main'}/${readmeFile}`;
 const documentation = [{label:'README del proyecto', url:readme}, ...(details.docs || [])];
 const cover = catalogCover(details);
 const figures = renderFigures(details.gallery);
 const technicalFigures = renderFigures(details.technicalGallery);
 const reportUrl = resourceUrl(details.report?.file);
 const highlights = details.highlights?.length ? `
  <dl class="case-highlights">${details.highlights.map(item => `<div><dt>${escape(t(item.title))}</dt><dd>${escape(t(item.description))}</dd></div>`).join('')}</dl>` : '';
 const flow = details.diagram?.length ? `
  <ol class="case-flow">${details.diagram.map(step => `<li>${escape(t(step))}</li>`).join('')}</ol>` : '';
 const overview = [
  ['Objetivo', details.goal],
  ['Resultado', details.result],
 ].filter(([,text]) => text);
 const sections = [
  ['resumen', 'Resumen', overview.length ? `
   <div class="case-overview">${overview.map(([label,text]) => `<div><h4>${t(label)}</h4><p>${escape(t(text))}</p></div>`).join('')}</div>` : ''],
  ['capturas', 'Capturas', figures ? `
   <div class="case-gallery" data-gallery-size="${details.gallery.length}">${figures}</div>` : ''],
  ['funcionamiento', 'Cómo funciona', [
   flow,
   highlights,
   technicalFigures ? `<h4>${t('Diagramas del proyecto')}</h4><div class="case-gallery case-diagrams">${technicalFigures}</div>` : '',
   details.scope ? `<div class="case-scope"><h4>${t('Alcance')}</h4><p>${escape(t(details.scope))}</p></div>` : '',
  ].join('')],
  ['documentacion', 'Documentación', `
   ${details.tryIt ? `<p>${escape(t(details.tryIt))}</p>` : ''}
   ${reportUrl ? `<details class="case-report">
    <summary>${escape(t(details.report.title))}</summary>
    <p>${escape(t(details.report.description))}</p>
    <object data="${reportUrl}" type="application/pdf" aria-label="${escape(t(details.report.title))}">
     <p>${repositoryLink('Abrir el PDF completo', details.report.file)}</p>
    </object>
    ${repositoryLink('Abrir el PDF completo', details.report.file)}
   </details>` : ''}
   <ul class="case-docs">${documentation.map(doc => `<li>${repositoryLink(doc.label, doc.url)}</li>`).join('')}</ul>`],
 ].filter(([, ,body]) => body);

 return `
  <article class="repository-case">
   <header class="case-hero">
    ${cover ? `<img class="case-cover" src="${cover}" alt="">` : ''}
    <div class="case-introduction">
     ${details.context ? `<p class="case-context">${escape(t(details.context))}</p>` : ''}
     <h2 id="${titleId}">${escape(t(details.title || entry.name))}</h2>
     <p class="case-lead">${escape(t(entry.description))}</p>
     ${tags({tags:entries.find(item => item.project.id === entry.id)?.technologies ?? entry.tags})}
     <div class="repository-actions">
      ${repositoryLink('Abrir demo', details.demo, 'case-demo')}
      ${repositoryLink('Ver repositorio en GitHub', entry.repositoryUrl)}
      <button type="button" class="copy-project" data-copy-project="${escape(entry.id)}" aria-live="polite">${t('Copiar enlace')}</button>
     </div>
    </div>
   </header>
   <nav class="case-navigation" aria-label="${t('Contenido del proyecto')}">
    ${sections.map(([id,label]) => `<button type="button" data-case-jump="${id}">${t(label)}</button>`).join('')}
   </nav>
   ${sections.map(([id,label,body]) => `
    <section class="case-section" data-case-section="${id}" aria-labelledby="${titleId}-${id}">
     <h3 id="${titleId}-${id}" tabindex="-1">${t(label)}</h3>
     ${body}
    </section>`).join('')}
   ${petFacts[entry.id] ? `<details class="case-trivia">
    <summary>${t('Una curiosidad de Ticon aka Triton')}</summary><p>${escape(t(petFacts[entry.id].text))}</p>
   </details>` : ''}
  </article>`;
}

document.addEventListener('click', event => {
 const jump = event.target.closest('[data-case-jump]');
 if (!jump) return;

 const section = jump.closest('.repository-case').querySelector(`[data-case-section="${jump.dataset.caseJump}"]`);
 section.querySelector('h3').focus({preventScroll:true});
 section.scrollIntoView({
  behavior: reducedMotion.matches ? 'instant' : 'smooth',
  block: 'start'
 });
});

const routeInput = $('#route-input');
const routeError = $('#route-error');
const routeGhostText = $('#route-ghost-text');
const routeGhostPrefix = $('#route-ghost-prefix');
const routeGhostSuffix = $('#route-ghost-suffix');
const workspacePaths = ['', ...listFolders('').map(section => section.id),
 ...listFolders('portafolio').map(project => `portafolio/${project.id}`)
].map(directoryPath);
let composingRoute = false;

function routeMatches(value) {
 const prefix = value.toLowerCase();
 if (!prefix || workspacePaths.includes(prefix)) return [];
 return workspacePaths.filter(path => path.startsWith(prefix));
}

function updateRouteCompletion() {
 const value = routeInput.value;
 const atEnd = routeInput.selectionStart === value.length && routeInput.selectionEnd === value.length;
 const match = document.activeElement === routeInput && atEnd && !composingRoute
  ? routeMatches(value)[0]
  : undefined;
 routeGhostPrefix.textContent = match ? value : '';
 routeGhostSuffix.textContent = match ? match.slice(value.length) : '';
 routeGhostText.style.transform = `translateX(${-routeInput.scrollLeft}px)`;
}

function clearRouteError() {
 routeInput.removeAttribute('aria-invalid');
 routeError.hidden = true;
 routeError.textContent = '';
}

function renderWorkspaceRoute(directory, mode) {
 const path = directoryPath(directory);
 $('#friendly-route').hidden = mode === 'cli';
 $('#friendly-route').textContent = path;
 routeInput.closest('.route-field').hidden = mode !== 'cli';
 routeInput.value = path;
 routeInput.scrollLeft = 0;
 clearRouteError();
 updateRouteCompletion();
}

$('#workspace-route').addEventListener('submit', event => {
 event.preventDefault();
 if (state.mode !== 'cli') return;
 const value = routeInput.value.trim().toLowerCase().replace(/\s*\/\s*/g, '/');
 let directory = value ? resolveDirectory(value, '') : null;
 if (directory === null) {
  const matches = routeMatches(value);
  if (matches.length === 1) directory = resolveDirectory(matches[0], '');
 }
 if (directory === null) {
  routeInput.setAttribute('aria-invalid', 'true');
  routeError.hidden = false;
  routeError.textContent = t('Carpeta no encontrada.');
  return;
 }
 activateTerminalTab('shell');
 goToDirectory(directory);
});

routeInput.addEventListener('input', clearRouteError);
for (const event of ['input', 'focus', 'blur', 'selectionchange', 'keyup', 'click', 'scroll']) {
 routeInput.addEventListener(event, updateRouteCompletion);
}
routeInput.addEventListener('compositionstart', () => {
 composingRoute = true;
 updateRouteCompletion();
});
routeInput.addEventListener('compositionend', () => {
 composingRoute = false;
 updateRouteCompletion();
});
routeInput.addEventListener('keydown', event => {
 if (event.isComposing || composingRoute) return;
 if (event.key === 'Escape') {
  renderWorkspaceRoute(state.directory, state.mode);
  return;
 }
 if (!['Tab', 'ArrowRight'].includes(event.key) ||
     event.shiftKey || event.ctrlKey || event.altKey || event.metaKey) return;
 updateRouteCompletion();
 if (!routeGhostSuffix.textContent) return;
 event.preventDefault();
 routeInput.value += routeGhostSuffix.textContent;
 updateRouteCompletion();
});

function showContinuousSections(show) {
 mobileSections.hidden = !show;
 if (!show || mobilePages.size) return;

 for (const page of profilePages) {
  const section = document.createElement('section');
  const titleId = `mobile-${page.id}-title`;
  section.className = 'profile-page mobile-section';
  section.setAttribute('aria-labelledby', titleId);
  renderProfilePage(page, 'friendly', section, titleId);
  mobilePages.set(page.id, section.querySelector('h2'));
  mobileSections.append(section);
 }
}

function scrollToMobileSection(section, focus = true) {
 const heading = mobilePages.get(section) ?? $('#portfolio-title');
 const start = heading.closest('.mobile-section');
 const top = start ? start.getBoundingClientRect().top + scrollY - workspaceHeader.offsetHeight - 12 : 0;
 if (focus) heading.focus({preventScroll:true});
 window.scrollTo({top});
}

function updateMobileSection() {
 if (!continuous) return;
 const nearBottom = scrollY + innerHeight >= document.documentElement.scrollHeight - 8;
 let section = 'portafolio';
 for (const [id, heading] of mobilePages) {
  if (!nearBottom && heading.closest('.mobile-section').getBoundingClientRect().top > workspaceHeader.offsetHeight + 20) break;
  section = id;
 }
 updateProfileLinks('friendly', section);
}

function syncRoute() {
 const params = new URLSearchParams(location.hash.slice(1));
 const requestedMode = params.get('mode');
 const requestedPage = params.get('page');
 const requestedProject = params.get('project');
 const requestedDirectory = params.get('dir');
 const mode = requestedMode === 'cli' ? 'cli' : 'friendly';
 const page = profilePages.find(entry => entry.id === requestedPage);
 const invalidHash = location.hash.length > 1 && location.hash !== '#workspace'
  && !['mode', 'page', 'project', 'dir', 'tab'].some(key => params.has(key));
 if (invalidHash || (requestedMode && !['friendly', 'cli'].includes(requestedMode))
     || (requestedPage && !page && !['inicio', 'portafolio'].includes(requestedPage))
     || (requestedProject && !projects.some(project => project.id === requestedProject))
     || (requestedDirectory && mode === 'cli' && !getFolder(requestedDirectory))) {
  location.replace(new URL('404.html', document.baseURI));
  return;
 }
 const isCliRoot = mode === 'cli' && params.get('page') === 'inicio';
 if (mode === 'friendly' && params.get('page') === 'inicio') {
  params.delete('page');
  params.delete('project');
  history.replaceState(history.state, '', '#' + params);
 }
 const section = isCliRoot ? 'inicio' : page?.id || 'portafolio';
 const project = mode === 'friendly' && section === 'portafolio' && projects.find(entry => entry.id === params.get('project'));
 const cliDirectory = mode === 'cli' && section === 'portafolio' ? params.get('dir') : null;
 const directory = isCliRoot ? '' : project ? `portafolio/${project.id}`
  : cliDirectory?.startsWith('portafolio/') && getFolder(cliDirectory) ? cliDirectory : section;
 const modeChanged = state.mode !== mode;
 const mobileLayout = compact.matches && mode === 'friendly';
 const viewChanged = modeChanged || activeProfilePage !== section || continuous !== mobileLayout;
 continuous = mobileLayout;
 if (modeChanged) setMode(mode);
 selectDirectory(directory);
 $('#friendly').hidden = mode !== 'friendly' || (!continuous && section !== 'portafolio');
 const pet = $('#portfolio-pet');
 const petHost = $('#friendly').hidden ? document.body : $('.skyline');
 if (pet.parentElement !== petHost) petHost.append(pet);
 $('#cli').hidden = mode !== 'cli';
 $('#profile-page').hidden = mode !== 'friendly' || continuous || !page;
 showContinuousSections(continuous);
 updateProfileLinks(mode, section);

 if (mode !== 'cli') pong?.pause();
 const dialog = $('#project-dialog');
 if (dialog.open && dialogProject !== project?.id) $('#media-dialog').close();
 if (project) {
  const projectChanged = dialogProject !== project.id;
  if (projectChanged) {
   $('#dialog-path').textContent = '~/' + directoryPath(directory);
   $('#project-detail').innerHTML = renderRepository(project, 'dialog-title');
   dialogProject = project.id;
  }
  if (!dialog.open || projectChanged) dialog.scrollTop = 0;
  if (!dialog.open) dialog.showModal();
 } else if (dialog.open) {
  dialog.close();
 }

 if (mode === 'cli') {
  if (modeChanged) {
   activateTerminalTab('shell');
  } else if (activeTerminalTab === 'shell' && document.activeElement === routeInput) {
   focusTerminalTab();
  }
 } else if (viewChanged && !project) {
  if (continuous) scrollToMobileSection(section, Boolean(activeProfilePage) || section !== 'portafolio');
  else {
   if (page) renderProfilePage(page, mode);
   if (page || activeProfilePage) $(page ? '#profile-page-title' : '#portfolio-title').focus();
  }
 }
 activeProfilePage = section;
}

document.addEventListener('click', async event => {
 const button = event.target.closest('[data-copy-project]');
 if (!button) return;
 const url = new URL(location.pathname, location.origin);
 url.searchParams.set('lang', language);
 url.hash = new URLSearchParams({mode:'friendly', project:button.dataset.copyProject});
 try {
  await navigator.clipboard.writeText(url.href);
  button.textContent = t('Enlace copiado');
  setTimeout(() => { button.textContent = t('Copiar enlace'); }, 2200);
 } catch {
  // In browsers without clipboard permission, offer the same URL for manual copying.
  const field = document.createElement('input');
  field.readOnly = true;
  field.value = url.href;
  field.setAttribute('aria-label', t('Enlace del proyecto'));
  field.className = 'project-url';
  button.replaceWith(field);
  field.select();
 }
});

function closeProject(){navigate({project:'',tab:''})}
$('#close-project').onclick=closeProject;$('#project-dialog').addEventListener('cancel',e=>{e.preventDefault();closeProject()});
for(const dialog of document.querySelectorAll('dialog'))dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom){if(dialog.id==='project-dialog')closeProject();else dialog.close()}}});
document.addEventListener('keydown',e=>{if(e.key==='/'&&!['INPUT','TEXTAREA'].includes(document.activeElement.tagName)&&!document.querySelector('dialog[open]')){e.preventDefault();navigate({mode:'friendly',page:''});if (!$('#friendly').hidden) $('#search').focus();else window.addEventListener('hashchange',()=>$('#search').focus(),{once:true})}});
let activeProfilePage = '';

function updateProfileLinks(mode, currentPage) {
 for (const link of document.querySelectorAll('[data-profile-link]')) {
  const id = link.dataset.profileLink;
  link.href = id === 'portafolio' ? `#mode=${mode}` : `#mode=${mode}&page=${id}`;
  if (id === currentPage) link.setAttribute('aria-current', 'page');
  else link.removeAttribute('aria-current');
 }
}

function resourceUrl(value) {
 if (!value) return '';
 try {
  const url = new URL(value, document.baseURI);
  return ['http:', 'https:'].includes(url.protocol) ? escape(url.href) : '';
 } catch {
  return '';
 }
}

function renderCredentials(type, title) {
 const items = credentials.filter(entry => entry.type === type);
 if (!items.length) return '';
 const heading = title ? 'h4' : 'h3';
 return `<div class="credential-group">${title ? `<h3>${t(title)}</h3>` : ''}
  <ul class="credential-grid">${items.map(entry => {
   const titleText = t(entry.title);
   const name = escape(titleText);
   const metadata = [entry.issuer, t(entry.date), entry.hours ? t('{count} horas', {count: entry.hours}) : ''].filter(Boolean).map(escape).join(' · ');
   const preview = resourceUrl(entry.preview);
   return `<li class="credential-card">
    ${preview ? `<figure class="credential-preview">
     <a href="${preview}" data-gallery-image aria-label="${escape(t('Ampliar vista previa de {name}', {name: titleText}))}">
      <img src="${preview}" alt="${escape(t('Diploma de {name}', {name: titleText}))}" width="1000" height="773" loading="lazy">
     </a>
     <figcaption hidden>${name}</figcaption>
    </figure>` : ''}
    <div class="credential-copy">
     <${heading}>${name}</${heading}>
     ${metadata ? `<p class="record-meta">${metadata}</p>` : ''}
     ${entry.description ? `<p>${escape(t(entry.description))}</p>` : ''}
    </div>
   </li>`;
  }).join('')}</ul>
 </div>`;
}

function renderContactLinks() {
 return contactLinks.map(({label, href}) => {
  const external = href.startsWith('https:') ? ' target="_blank" rel="noopener noreferrer"' : '';
  return `<li><a href="${escape(href)}"${external}>${escape(t(label))}</a></li>`;
 }).join('');
}

function renderProfilePage(page, mode, target = $('#profile-page'), titleId = 'profile-page-title') {
 const isContact = page.id === 'conversemos';
 const body = isContact ? `<ul class="contact-links">${renderContactLinks()}</ul>`
  : page.id === 'certificaciones'
   ? (renderCredentials('course') + renderCredentials('official', 'Certificados oficiales') ||
      `<p class="profile-empty">${t('Aún no hay certificados publicados.')}</p>`)
   : '';
 const returnLabel = t(mode === 'cli' ? 'Volver a la terminal' : 'Volver a proyectos');
 const returnLink = target.id === 'profile-page'
  ? `<a class="profile-return return-control" href="#mode=${mode}" aria-label="${returnLabel}" title="${returnLabel}">&lt;&lt;</a>`
  : '';
 const intro = page.intro || (page.description ? [page.description] : []);
 const content = `
  <h2 id="${titleId}" tabindex="-1">${escape(t(page.name))}<span>.</span></h2>
  ${intro.length ? `<div class="profile-page-intro">${intro.map(paragraph => `<p>${escape(t(paragraph))}</p>`).join('')}</div>` : ''}
  ${body}`;
 let layout = content;
 if (isContact) {
  layout = `<div class="contact-hero">
   <contact-sparks class="contact-sparks" aria-hidden="true"></contact-sparks>
   <contact-sword class="contact-sword" aria-hidden="true"></contact-sword>${content}</div>`;
 } else if (page.id === 'sobre-mi') {
  const stories = aboutStories.map(story => `
   <div class="about-story">
    ${story.title ? `<h3>${escape(t(story.title))}</h3>` : ''}
    ${story.description ? `<p>${escape(t(story.description))}</p>` : ''}
    <div class="case-gallery">${renderFigures([story])}</div>
   </div>`).join('');
  layout = `<div class="about-page">
   ${content}
   <div class="about-stories">${stories}</div>
   <about-sparks class="about-sparks" aria-hidden="true"></about-sparks>
  </div>`;
 }
 target.innerHTML = returnLink + layout;
}

const terminalTabs = $('#terminal-tabs');
const terminalTabPanels = $('#terminal-tab-panels');
let activeTerminalTab = 'shell';
let pong;

function getTerminalTab(id) {
 return document.getElementById('terminal-tab-' + id);
}

function focusTerminalTab() {
 const target = activeTerminalTab === 'shell' ? commandInput : getTerminalTab(activeTerminalTab);
 target.focus({preventScroll:true});
}

function activateTerminalTab(id) {
 const active = getTerminalTab(id);
 if (!active) return;
 if (id !== pongEntry.id) pong?.pause();
 activeTerminalTab = id;
 for (const tab of terminalTabs.querySelectorAll('[role="tab"]')) {
  const selected = tab === active;
  tab.setAttribute('aria-selected', selected);
  tab.tabIndex = selected ? 0 : -1;
  document.getElementById(tab.getAttribute('aria-controls')).hidden = !selected;
 }
 if (state.mode === 'cli' && !$('#cli').hidden) {
  active.scrollIntoView({block:'nearest', inline:'nearest'});
  focusTerminalTab();
 }
}

function addTerminalTab(entry) {
 if (getTerminalTab(entry.id)) return;
 const tab = document.createElement('button');
 tab.type = 'button';
 tab.id = 'terminal-tab-' + entry.id;
 tab.dataset.terminalTab = entry.id;
 tab.textContent = t(entry.name);
 tab.setAttribute('role', 'tab');
 tab.setAttribute('aria-controls', 'terminal-panel-' + entry.id);
 tab.setAttribute('aria-selected', 'false');
 tab.tabIndex = -1;
 terminalTabs.append(tab);

 const panel = document.createElement('section');
 panel.id = 'terminal-panel-' + entry.id;
 panel.className = 'terminal-document';
 panel.setAttribute('role', 'tabpanel');
 panel.setAttribute('aria-labelledby', tab.id);
 panel.hidden = true;
 const close = document.createElement('button');
 close.type = 'button';
 close.className = 'terminal-close return-control';
 close.dataset.closeTerminalTab = entry.id;
 close.textContent = '<<';
 close.title = t('Cerrar pestaña {name}', {name: t(entry.name)});
 close.setAttribute('aria-label', close.title);
 panel.append(close);

 const content = document.createElement('div');
 content.className = 'profile-page';
 panel.append(content);
 const titleId = 'terminal-heading-' + entry.id;
 if (entry === pongEntry) {
  pong = mountPong(content, titleId);
 } else if (profilePages.includes(entry)) {
  renderProfilePage(entry, 'cli', content, titleId);
 } else {
  content.innerHTML = renderRepository(entry, titleId);
 }
 terminalTabPanels.append(panel);
}

function openTerminalTab(entry, status) {
 const finish = () => {
  status.textContent = t('Abierto: {name}', {name: t(entry.name)});
  status.classList.remove('terminal-opening');
  addTerminalTab(entry);
  activateTerminalTab(entry.id);
  if (reducedMotion.matches || state.mode !== 'cli') return;

  const tab = getTerminalTab(entry.id);
  const panel = document.getElementById(tab.getAttribute('aria-controls'));
  const easing = 'cubic-bezier(.18,.71,.29,1)';
  tab.animate([
   {opacity:.55, transform:'translateY(5px)'},
   {opacity:1, transform:'none'},
  ], {duration:210, easing});
  panel.animate([
   {opacity:.15, transform:'translateY(16px)'},
   {opacity:1, transform:'none'},
  ], {duration:350, easing});
 };
 if (reducedMotion.matches) finish();
 else window.setTimeout(finish, 340);
}

function closeTerminalTab(id) {
 const tab = getTerminalTab(id);
 if (!tab || id === 'shell') return;
 if (id === pongEntry.id) {
  pong.destroy();
  pong = undefined;
 }
 document.getElementById(tab.getAttribute('aria-controls')).remove();
 tab.remove();
 if (activeTerminalTab === id) activateTerminalTab('shell');
}

terminalTabs.addEventListener('click', event => {
 const tab = event.target.closest('[data-terminal-tab]');
 if (tab) activateTerminalTab(tab.dataset.terminalTab);
});
terminalTabs.addEventListener('keydown', event => {
 const tab = event.target.closest('[data-terminal-tab]');
 if (!tab) return;
 const tabs = Array.from(terminalTabs.querySelectorAll('[data-terminal-tab]'));
 const current = tabs.indexOf(tab);
 const next = {
  ArrowLeft: (current + tabs.length - 1) % tabs.length,
  ArrowRight: (current + 1) % tabs.length,
  Home: 0,
  End: tabs.length - 1,
 }[event.key];
 if (next !== undefined) {
  event.preventDefault();
  const nextTab = tabs[next];
  activateTerminalTab(nextTab.dataset.terminalTab);
  nextTab.focus({preventScroll:true});
 } else if (event.key === 'Delete' && tab.dataset.terminalTab !== 'shell') {
  event.preventDefault();
  closeTerminalTab(tab.dataset.terminalTab);
 }
});
terminalTabPanels.addEventListener('click', event => {
 const close = event.target.closest('[data-close-terminal-tab]');
 if (close) closeTerminalTab(close.dataset.closeTerminalTab);
});

$('#profile-contact-links').innerHTML = renderContactLinks();
$('#profile-nav').innerHTML = profilePages.filter(page => page.id !== 'conversemos').map(page =>
 `<a data-profile-link="${page.id}" href="#mode=friendly&page=${page.id}">${escape(t(page.name))}</a>`
).join('');
mobileMenu.replaceChildren(...Array.from($('#workspace-nav').children, link => link.cloneNode(true)));
document.addEventListener('click', event => {
 if (!continuous || event.defaultPrevented || event.button !== 0 ||
     event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
 const link = event.target.closest('#workspace-nav [data-profile-link], #mobile-menu-links [data-profile-link]');
 if (!link || (link.hash !== location.hash && link.dataset.profileLink !== activeProfilePage)) return;
 event.preventDefault();
 scrollToMobileSection(link.dataset.profileLink);
 updateMobileSection();
});
window.addEventListener('scroll', () => {
 if (!continuous || scrollFrame) return;
 scrollFrame = requestAnimationFrame(() => {
  scrollFrame = 0;
  updateMobileSection();
 });
}, {passive:true});
compact.addEventListener('change', syncRoute);

for (const nav of [$('#workspace-nav'), mobileMenu]) {
 nav.addEventListener('click', event => {
  if (state.mode !== 'cli' || !event.target.closest('a') || event.button !== 0 ||
      event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  activateTerminalTab('shell');
 });
}

window.addEventListener('hashchange', syncRoute);
renderCatalog();
syncRoute();
