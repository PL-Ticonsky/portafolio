import {createSavedProjects} from './projects/saved.js';
import {mountLauncher} from './ui/launcher.js';
import {renderSection} from './profile/sections.js';
import {expandBogota} from './art/bogota.js';
import './ui/gallery.js';
import {indexProjects, filterProjects} from './projects/catalog.js';
import {language, t} from './i18n/i18n.js';
import './art/contact-art.js?v=tinta-1';
import './art/about-art.js?v=3';
import {mountPong} from './pong.js?v=2';
import {petFacts} from './pets/pet-facts.js';
import {projectCases} from './projects/project-cases.js?v=caratulas-2';
import {projects,resolveDirectory,listFolders,getFolder} from './projects/projects.js?v=language-1';
import {profilePages,contactLinks} from './profile/profile.js?v=fotos-perfil-3';
const $=s=>document.querySelector(s);
const modeSwitch = $('#mode-switch');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const mobileMenu = $('#mobile-menu-links');
const terminalHelp = [
 ['bogota', 'Ampliar Bogotá'],
 ['wallpaper', 'Alternar Bogotá y el fondo clásico'],
 ['ls', 'Listar la carpeta actual'],
 ['tree', 'Ver la estructura de ticonsky'],
 ['cd <ruta>', 'Entrar en una carpeta'],
 ['cd ..', 'Subir un nivel'],
 ['pwd', 'Mostrar la ruta actual'],
 ['run [ruta]', 'Abrir una ficha en una pestaña'],
 ['find <texto>', 'Buscar proyectos'],
 ['saved', 'Ver guardados'],
 ['history', 'Historial de terminal'],
 ['pet palo|ticon', 'Hablar con Palo o Ticon'],
 ['theme', 'Cambiar tema'],
 ['game', 'Jugar Pong'],
 ['clear', 'Limpiar el historial visible'],
 ['help', 'Mostrar esta ayuda'],
];
const terminalCommands = terminalHelp.map(([label]) => label.split(' ')[0]);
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
const saved = createSavedProjects(projects.map(item=>item.id));
const savedOnly = $('#saved-only');
function visibleEntries() {
 const results = filterProjects(entries, state.query, technology.value);
 return savedOnly.getAttribute('aria-pressed')==='true' ? results.filter(item=>saved.has(item.project.id)) : results;
}
savedOnly.onclick = () => {
 savedOnly.setAttribute('aria-pressed',savedOnly.getAttribute('aria-pressed')!=='true');
 renderCatalog();
};
function saveButton(id,title) {
 return `<button class="save-project" type="button" data-save="${id}" aria-pressed="${saved.has(id)}"
   title="${t('Guardar proyecto')}" aria-label="${escape(t('Guardar proyecto')+' · '+title)}">${saved.has(id)?'★':'☆'}</button>`;
}
document.addEventListener('click',event=>{
 const button = event.target.closest('[data-save]');
 if (!button) return;
 const id = button.dataset.save;
 const selected = saved.toggle(id);
 for(const control of document.querySelectorAll('[data-save]')) {
  if (control.dataset.save!==id) continue;
  control.setAttribute('aria-pressed', selected);
  control.textContent = selected?'★':'☆';
 }
 savedOnly.textContent = saved.size ? '★' : '☆';
 if (savedOnly.getAttribute('aria-pressed')==='true') {
  const inGrid=$('#catalog').contains(button);
  renderCatalog();
  if (inGrid) savedOnly.focus({preventScroll:true});
  if ($('#project-dialog').open) configureReader(projects.find(item=>item.id===id));
 }
});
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
 const matches = visibleEntries();
 savedOnly.textContent = saved.size ? '★' : '☆';
 $('#result-count').textContent = t(matches.length === 1 ? '{count} proyecto' : '{count} proyectos', {count: matches.length});
 $('#catalog').innerHTML = matches.length ? matches.map(({project, details, cover, technologies}) => {
  const title = t(details?.title || project.name);
  return `
   <div class="project-item"><button class="project-card" data-project="${project.id}" aria-label="${escape(t('Ver proyecto {title}', {title}))}">
    ${cover ? `<img class="project-cover" src="${cover}" alt="" loading="lazy">` : ''}
    <div class="card-copy">
     <h3>${escape(title)}</h3><p>${escape(t(project.description))}</p>
     ${tags({tags:technologies})}
     <div class="card-bottom">
      ${details?.demo ? `<span>${t('Demo disponible')}</span>` : ''}
      <span class="card-arrow" aria-hidden="true">↗</span>
     </div>
    </div>
   </button>${saveButton(project.id,title)}</div>`;
 }).join('') : `
  <div class="empty"><h3>${t(savedOnly.getAttribute('aria-pressed')==='true' && !saved.size ? 'Guarda proyectos con la estrella.' : 'No encontramos ese proyecto.')}</h3>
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
  savedOnly.setAttribute('aria-pressed','false');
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
 $('#workspace').dispatchEvent(new Event('modechange'));
 modeSwitch.setAttribute('aria-checked', isCli);
 modeSwitch.title = t(isCli ? 'Cambiar a Friendly' : 'Cambiar a CLI');
 $('#mode-switch-label').textContent = isCli ? 'CLI' : 'Friendly';
 if (isCli) {
  $('.terminal-screen').classList.remove('classic');
  for (const tab of terminalTabs.querySelectorAll('[data-terminal-tab]:not(#terminal-tab-shell)')) {
   closeTerminalTab(tab.dataset.terminalTab);
  }
  $('#terminal-output').replaceChildren();
  commandInput.value = '';
  state.historyIndex = state.history.length;
  state.draft = '';
  updateCompletion();
 }
}
modeSwitch.onclick = () => {
 if (state.mode === 'cli') {
  const tab = activeTerminalTab;
  const directory = projects.some(item=>item.id===tab) ? 'portafolio/'+tab :
   profilePages.some(item=>item.id===tab) ? tab : 'portafolio';
  goToDirectory(directory,'friendly');
 } else {
  goToDirectory('', 'cli');
 }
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
  page:mode==='cli' ? (directory && !project ? section : '') : section==='portafolio' ? '' : section,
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
 if((command==='help'||command==='?')&&!args.length)output = escape(terminalHelp.map(([command, description]) => {
  const label = language === 'es' ? command : command.replace('ruta','path').replace('texto','query');
  return label.padEnd(20) + t(description);
 }).join('\n') + '\n\n' + t('Tab acepta la sugerencia. ↑ y ↓ recorren el historial.'));
 else if (command==='bogota' && !args.length) {
  after = () => expandBogota($('.terminal-screen'));
 }
 else if (command==='wallpaper' && !args.length) {
  loadTerminalBackdrop();
  $('.terminal-screen').classList.toggle('classic');
  $('#terminal-output').replaceChildren();
  commandInput.value='';
  return;
 }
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
 else if (command==='find' && arg) {
  output = filterProjects(entries,arg,'').map(({project,details})=>
   `<button data-exec="run ~/ticonsky/portafolio/${project.id}">${escape(t(details?.title || project.name))}</button>`
  ).join('\n') || t('Sin resultados');
 }
 else if (command==='saved' && !args.length) {
  output=entries.filter(({project})=>saved.has(project.id)).map(({project,details})=>
   `<button data-exec="run ~/ticonsky/portafolio/${project.id}">★ ${escape(t(details?.title || project.name))}</button>`
  ).join('\n') || t('Guarda proyectos con la estrella.');
 }
 else if (command==='history' && !args.length) {
  output=state.history.map((item,i)=>`${i+1}  ${escape(item)}`).join('\n');
 }
 else if (command==='pet' && ['palo','ticon'].includes(arg)) {
  output=arg==='palo'?'Palo aka MAO':'Ticon aka Triton';
  after=()=>requestAnimationFrame(()=>$(arg==='palo'?'#sky-palo':'#pet-sprite').click());
 }
 else if (command==='theme' && !args.length) {
  $('#theme-switch').click();
  output=t(document.documentElement.dataset.theme==='light'?'Tema claro':'Tema oscuro');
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
 body.scrollTop = body.scrollHeight;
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
const screenBody = $('.terminal-body');
const promptLine = $('#terminal-prompt');
const shade = new ResizeObserver(()=>{
 const end = promptLine.offsetTop + promptLine.offsetHeight + 12;
 screenBody.style.setProperty('--output-end',end+'px');
});
for (const block of [screenBody,promptLine,$('#terminal-output')]) shade.observe(block);
screenBody.addEventListener('click',event=>{
 if (event.target.closest('button') || getSelection().toString()) return;
 if (event.clientY > promptLine.getBoundingClientRect().bottom+20 && !$('.terminal-screen').classList.contains('classic')) {
  expandBogota($('.terminal-screen'));
 } else commandInput.focus({preventScroll:true});
});
$('#terminal-output').onclick = event => {
 const folder = event.target.closest('[data-terminal-folder]');
 if (!folder) return;
 execute('cd ' + folder.dataset.terminalFolder);
 $('#command').focus({ preventScroll: true });
};
commandInput.addEventListener('keydown', e => {
 if (e.isComposing) return;
 if (e.ctrlKey && e.key.toLowerCase()==='l') {
  e.preventDefault();
  $('#terminal-output').replaceChildren();
  return;
 }
 if (e.key==='Escape') {
  commandInput.value='';
  updateCompletion();
  return;
 }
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
 const cover = resourceUrl(details.gallery?.[0]?.src) || catalogCover(details);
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
    ${cover ? `<button class="preview-case" type="button" data-preview><img class="case-cover" src="${cover}" alt="${escape(t(details.gallery?.[0]?.alt || entry.name))}"><span aria-hidden="true">⤢</span></button>` : ''}
    <div class="case-introduction">
     ${details.context ? `<p class="case-context">${escape(t(details.context))}</p>` : ''}
     <h2 id="${titleId}">${escape(t(details.title || entry.name))}</h2>
     <p class="case-lead">${escape(t(entry.description))}</p>
     ${tags({tags:entries.find(item => item.project.id === entry.id)?.technologies ?? entry.tags})}
     <div class="repository-actions">
      ${saveButton(entry.id,t(details.title||entry.name))}
      ${repositoryLink('Abrir demo', details.demo, 'case-demo')}
      ${repositoryLink('Ver repositorio en GitHub', entry.repositoryUrl)}
      ${titleId==='dialog-title' ? `<button class="copy-project" type="button" data-launch="${entry.id}">&gt;_ ${t('Abrir en CLI')}</button>` : ''}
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
 $('#friendly-route').textContent = '@ticonsky';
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

function syncRoute() {
 document.querySelector('dialog.mail-dialog[open]')?.close();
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
  const missing = new URL('404.html', document.baseURI);
  missing.searchParams.set('lang',language);
  location.replace(missing);
  return;
 }
 const enteringCli = mode==='cli' && state.mode!=='cli';
 if (enteringCli) {
  for (const key of ['page','dir','tab','project']) params.delete(key);
  history.replaceState(history.state,'','#'+params);
 }
 const isCliRoot = mode==='cli' && (enteringCli || requestedPage==='inicio' || (!requestedPage && !requestedDirectory));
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
 const viewChanged = modeChanged || activeProfilePage !== section;
 if (modeChanged) setMode(mode);
 selectDirectory(directory);
 $('#friendly').hidden = mode !== 'friendly' || section !== 'portafolio';
 const pet = $('#portfolio-pet');
 const petHost = mode==='cli' ? $('#cli') : page ? $('#station') : $('.skyline');
 $('#station').hidden = mode==='cli';
 $('#station a').onclick = event => {
  if (state.directory==='portafolio') {
   event.preventDefault();
   window.scrollTo({top:0,behavior:reducedMotion.matches?'instant':'smooth'});
  }
 };
 const next = profilePages[profilePages.indexOf(page)+1];
 $('#next-section').href = next ? '#mode=friendly&page='+next.id : '#mode=friendly';
 $('#next-section').textContent = t(next?.name || 'Proyectos')+' →';
 if (pet.parentElement !== petHost) petHost.append(pet);
 $('#cli').hidden = mode !== 'cli';
 $('#profile-page').hidden = mode !== 'friendly' || !page;
 updateProfileLinks(mode, section);

 if (mode !== 'cli') pong?.pause();
 const dialog = $('#project-dialog');
 if (dialog.open && dialogProject !== project?.id) $('#media-dialog').close();
 if (project) {
  configureReader(project);
  const projectChanged = dialogProject !== project.id;
  if (projectChanged) {
   $('#dialog-path').textContent = '~/' + directoryPath(directory);
   $('#project-detail').innerHTML = renderRepository(project, 'dialog-title');
   dialogProject = project.id;
  }
  if (!dialog.open || projectChanged) dialog.scrollTop = 0;
  if (!dialog.open) dialog.showModal();
  requestAnimationFrame(updateReading);
 } else if (dialog.open) {
  dialog.close();
 }

 if (mode === 'cli') {
  const requestedTab = [...projects,...profilePages,pongEntry].find(item=>item.id===params.get('tab'));
  if (requestedTab) {
   addTerminalTab(requestedTab);
   if (modeChanged || activeTerminalTab!==requestedTab.id) activateTerminalTab(requestedTab.id);
  } else if (modeChanged || activeTerminalTab!=='shell') {
   activateTerminalTab('shell');
  } else if (activeTerminalTab === 'shell' && document.activeElement === routeInput) {
   focusTerminalTab();
  }
 } else if (viewChanged && !project) {
  if (page) renderSection(page, $('#profile-page'), 'profile-page-title', renderFigures);
  if (activeProfilePage) $(page ? '#profile-page-title' : '#portfolio-title').focus({preventScroll:true});
 }
 if (viewChanged && !project && (modeChanged || mode !== 'cli')) window.scrollTo({top:0,behavior:'instant'});
 if (viewChanged && !reducedMotion.matches && !project) {
  const view = $(mode==='cli' ? '#cli' : page ? '#profile-page' : '#friendly');
  view.animate([{opacity:.25,transform:'translateY(10px)'},{opacity:1,transform:'none'}],{duration:280,easing:'ease-out'});
 }
 document.title = (project ? t(projectCases[project.id]?.title || project.name) : mode==='cli' ? 'Ticonsky OS' : page ? t(page.name) : t('Proyectos')) + ' · Josué Urrego López';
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

function closeProject(){
 const params = new URLSearchParams(location.hash.slice(1));
 params.delete('project');
 params.delete('tab');
 history.replaceState(history.state,'','#'+params);
 syncRoute();
}
$('#close-project').onclick=closeProject;$('#project-dialog').addEventListener('cancel',e=>{e.preventDefault();closeProject()});
for(const dialog of document.querySelectorAll('dialog'))dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom){if(dialog.id==='project-dialog')closeProject();else dialog.close()}}});
document.addEventListener('keydown',e=>{if(e.key==='/'&&!['INPUT','TEXTAREA'].includes(document.activeElement.tagName)&&!document.querySelector('dialog[open]')){e.preventDefault();navigate({mode:'friendly',page:''});if (!$('#friendly').hidden) $('#search').focus();else window.addEventListener('hashchange',()=>$('#search').focus(),{once:true})}});
let activeProfilePage = '';

function updateProfileLinks(mode, currentPage) {
 for (const link of document.querySelectorAll('[data-profile-link]')) {
  const id = link.dataset.profileLink;
  link.href = id === 'portafolio' && mode==='friendly' ? `#mode=${mode}` : `#mode=${mode}&page=${id}`;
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

function renderContactLinks() {
 return contactLinks.map(({label, href}) => {
  const external = href.startsWith('https:') ? ' target="_blank" rel="noopener noreferrer"' : '';
  return `<li><a href="${escape(href)}"${external}>${escape(t(label))}</a></li>`;
 }).join('');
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
  const params = new URLSearchParams(location.hash.slice(1));
  if (id==='shell') params.delete('tab');
  else {
   params.set('tab',id);
   if (id!==pongEntry.id) {
    const directory = profilePages.some(item=>item.id===id) ? id : 'portafolio/'+id;
    selectDirectory(directory);
    updateProfileLinks('cli',sectionFor(directory));
    for (const [key,value] of Object.entries(directoryParams(directory,'cli'))) {
     if (key!=='tab') value ? params.set(key,value) : params.delete(key);
    }
   }
  }
  history.replaceState(history.state,'','#'+params);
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
 tab.textContent = t(projectCases[entry.id]?.title || entry.name);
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
 close.textContent = '×';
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
  renderSection(entry, content, titleId, renderFigures);
 } else {
  content.innerHTML = renderRepository(entry, titleId);
 }
 terminalTabPanels.append(panel);
}

function openTerminalTab(entry, status) {
 const finish = () => {
  if (!status.isConnected || state.mode!=='cli') return;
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
 finish();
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


for (const nav of [$('#workspace-nav'), mobileMenu, $('#profile-nav')]) {
 nav.addEventListener('click', event => {
  if (!event.target.closest('a') || event.button !== 0 ||
      event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  const link = event.target.closest('a');
  if (state.mode !== 'cli') {
   if (link.dataset.profileLink===activeProfilePage) window.scrollTo({top:0,behavior:reducedMotion.matches?'instant':'smooth'});
   return;
  }
  const page = profilePages.find(item=>item.id===link.dataset.profileLink);
  if(page) {
   event.preventDefault();
   launchEntry(page);
  } else activateTerminalTab('shell');
 });
}

$('#cli').addEventListener('click', event => {
 const button=event.target.closest('[data-exec]');
 if(!button) return;
 activateTerminalTab('shell');
 execute(button.dataset.exec);
 updateCompletion();
});
function launchEntry(entry) {
 if (state.mode!=='cli') {
  window.addEventListener('hashchange',()=>{if(state.mode==='cli') launchEntry(entry);},{once:true});
  goToDirectory('','cli');
  return;
 }
 activateTerminalTab('shell');
 execute(entry===pongEntry ? 'game' : 'run ~/ticonsky/'+(profilePages.includes(entry)?'':'portafolio/')+entry.id);
}
mountLauncher([
 {name:t('Proyectos'),group:'Friendly',run:()=>goToDirectory('portafolio','friendly')},
 ...profilePages.map(page=>({name:t(page.name),group:'@ticonsky',keywords:page.id,run:()=>state.mode==='cli'?launchEntry(page):goToDirectory(page.id)})),
 {name:t('Ayuda'),group:'CLI',keywords:'help ls tree',run:()=>{
  const showHelp=()=>{activateTerminalTab('shell');execute('help');};
  if (state.mode==='cli') showHelp();
  else {
   window.addEventListener('hashchange',showHelp,{once:true});
   goToDirectory('','cli');
  }
 }},
 {name:'Terminal',group:'CLI',run:()=>{activateTerminalTab('shell');goToDirectory('','cli');}},
 {name:t('Ampliar Bogotá'),group:'Pixel art',run:()=>expandBogota($('.skyline').offsetWidth ? $('.skyline') : document.body)},
 {name:'Pong',group:'CLI',keywords:'game',run:()=>launchEntry(pongEntry)},
 {name:t('Cambiar tema'),group:'◐',run:()=>$('#theme-switch').click()},
 {name:t('Música'),group:'♫',run:()=>$('#music-switch').click()},
 ...entries.map(({project,details,text})=>({name:t(details?.title||project.name),keywords:text,group:t('Proyectos'),run:()=>state.mode==='cli'?launchEntry(project):openProject(project.id)}))
],()=>pong?.pause());

function configureReader(project) {
 const filtered = visibleEntries();
 const set = filtered.some(item=>item.project===project) ? filtered : entries;
 const i = set.findIndex(item=>item.project===project);
 $('#reader-position').textContent = (i+1)+' / '+set.length;
 for(const button of document.querySelectorAll('[data-step]')) {
  button.disabled=set.length<2;
  button.onclick=()=>{
   const next=set[(i+Number(button.dataset.step)+set.length)%set.length];
   const params=new URLSearchParams(location.hash.slice(1));
   params.set('project',next.project.id);
   history.replaceState(history.state,'','#'+params);
   syncRoute();
  };
 }
}
function updateReading() {
 const dialog=$('#project-dialog');
 if(!dialog.open) return;
 $('#reading').value=dialog.scrollTop/Math.max(1,dialog.scrollHeight-dialog.clientHeight);
}
$('#project-dialog').addEventListener('keydown',event=>{
 if(event.altKey || event.ctrlKey || event.metaKey || event.target.tagName==='INPUT') return;
 if(event.key==='ArrowRight' || event.key==='ArrowLeft') {
  event.preventDefault();
  $(event.key==='ArrowRight'?'[data-step="1"]':'[data-step="-1"]').click();
 }
});
$('#project-dialog').addEventListener('scroll',updateReading,{passive:true});
document.addEventListener('click',event=>{
 const launch=event.target.closest('[data-launch]');
 if(launch) launchEntry(projects.find(project=>project.id===launch.dataset.launch));
 const preview=event.target.closest('[data-preview]');
 if (preview) preview.closest('.repository-case').querySelector('[data-gallery-image]')?.click();
});
window.addEventListener('hashchange', syncRoute);
renderCatalog();
syncRoute();
