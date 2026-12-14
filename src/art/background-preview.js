import { paintScene } from './landscapes.js';

const styles = document.createElement('link');
styles.rel = 'stylesheet';
styles.href = new URL('./background-preview.css', import.meta.url);
document.head.append(styles);

const recommended = new Map([
  ['portafolio', 'cerros'], ['sobre-mi', 'bosque'], ['certificaciones', 'orbitas']
]);
const choices = new Map([
  ['auto', 'Por sección'], ['cerros', 'Cerros'], ['bosque', 'Bosque'],
  ['orbitas', 'Órbitas'], ['original', 'Original']
]);
const workspace = document.querySelector('#workspace');
const profile = document.querySelector('#profile-page');
const backdrop = document.createElement('div');
backdrop.id = 'scene-preview';
backdrop.setAttribute('aria-hidden', 'true');
const canvas = document.createElement('canvas');
const lights = document.createElement('canvas');
backdrop.append(canvas, lights);
workspace.prepend(backdrop);

const controls = document.createElement('details');
controls.id = 'scene-controls';
controls.lang = 'es';
controls.open = true;
controls.innerHTML = `<summary title="Mostrar u ocultar fondos">
  <svg width="20" height="16" viewBox="0 0 20 16" aria-hidden="true">
    <path fill="#ffbf85" d="M13 1h4v4h-4z"/>
    <path fill="#8bcad2" d="M0 13h2v-3h2V7h2V4h2v3h2v3h2v3h2v2H0z"/>
    <path fill="#b19beb" d="M9 15v-2h2v-2h2V9h2V7h2v3h2v3h1v2z"/>
  </svg>Fondos</summary>
  <div role="group" aria-label="Fondo de prueba">
    ${[...choices].map(([key,label])=>`<button type="button" data-scene="${key}">${label}</button>`).join('')}
  </div>`;
document.body.append(controls);
const url = new URL(location.href);
let choice = url.searchParams.get('fondos');
if (!choices.has(choice)) choice = 'auto';

function paint() {
  if (backdrop.hidden) return;
  paintScene(canvas, lights, workspace.dataset.scene, document.documentElement.dataset.theme === 'light');
}

function sync() {
  const section = profile.hidden ? 'portafolio' : profile.dataset.section;
  const suggestion = recommended.get(section);
  const scene = choice === 'auto' ? suggestion : choice;
  controls.hidden = workspace.dataset.mode !== 'friendly' || !suggestion;
  backdrop.hidden = controls.hidden || scene === 'original';
  for (const button of controls.querySelectorAll('button')) {
    button.setAttribute('aria-pressed', String(button.dataset.scene === choice));
    button.classList.toggle('suggested', choice === 'auto' && button.dataset.scene === suggestion);
  }
  if (backdrop.hidden) delete workspace.dataset.scene;
  else workspace.dataset.scene = scene;
  paint();
}

controls.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  choice = button.dataset.scene;
  const next = new URL(location.href);
  next.searchParams.set('fondos', choice);
  history.replaceState(history.state, '', next);
  sync();
});
const observer = new MutationObserver(sync);
observer.observe(profile, {attributeFilter:['data-section', 'hidden']});
observer.observe(workspace, {attributeFilter:['data-mode']});
observer.observe(document.documentElement, {attributeFilter:['data-theme']});
new ResizeObserver(paint).observe(backdrop);
sync();
