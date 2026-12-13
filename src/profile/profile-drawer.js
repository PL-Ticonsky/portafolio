import {t} from '../i18n/i18n.js';
const shell = document.querySelector('.shell');
const drawer = document.querySelector('#profile-drawer');
const panel = document.querySelector('#profile-panel');
const toggle = document.querySelector('#profile-toggle');
const routeBar = document.querySelector('#workspace-route');
const scrim = document.querySelector('#profile-scrim');
const workspace = document.querySelector('#workspace');
const pet = document.querySelector('#portfolio-pet');
const skip = document.querySelector('.skip');
const narrow = window.matchMedia('(max-width: 1080px)');
const mobile = window.matchMedia('(max-width: 850px)');
const storageKey = 'ticonsky.profile.mode';

function readPreference() {
  try {
    return localStorage.getItem(storageKey) === 'fixed';
  } catch {
    return false;
  }
}

// A pinned profile belongs to Friendly. The CLI always starts unobstructed.
const initialProfile = () => workspace.dataset.mode !== 'cli' && !mobile.matches && readPreference();
let open = initialProfile();

function setProfile(next, restoreFocus = false) {
  open = next;
  const modalOpen = narrow.matches && open;
  const toggleHost = modalOpen ? drawer : routeBar;
  if (toggle.parentElement !== toggleHost) {
    restoreFocus ||= drawer.contains(document.activeElement) || document.activeElement === toggle;
    toggleHost.prepend(toggle);
  }

  shell.dataset.profile = open ? 'open' : 'closed';
  shell.toggleAttribute('data-profile-modal', modalOpen);
  panel.inert = !open;
  workspace.inert = modalOpen;
  pet.inert = modalOpen;
  skip.inert = modalOpen;
  scrim.hidden = !modalOpen;
  toggle.setAttribute('aria-expanded', open);
  const label = t(mobile.matches ? (open ? 'Cerrar menú' : 'Abrir menú') : (open ? 'Ocultar perfil' : 'Mostrar perfil'));
  toggle.setAttribute('aria-label', label);
  toggle.title = label;

  if (modalOpen) {
    drawer.setAttribute('role', 'dialog');
    drawer.setAttribute('aria-modal', 'true');
    drawer.setAttribute('aria-label', t(mobile.matches ? 'Menú de Ticonsky' : 'Perfil de Ticonsky'));
  } else {
    drawer.removeAttribute('role');
    drawer.removeAttribute('aria-modal');
    drawer.removeAttribute('aria-label');
  }
  if (restoreFocus || modalOpen) toggle.focus({preventScroll:true});
}

function toggleProfile(next) {
  try {
    if (!mobile.matches && workspace.dataset.mode !== 'cli') localStorage.setItem(storageKey, next ? 'fixed' : 'auto');
  } catch {
    // Keep the choice for the rest of the current page.
  }
  setProfile(next, true);
}

toggle.addEventListener('click', () => toggleProfile(!open));
scrim.addEventListener('click', () => toggleProfile(false));

panel.addEventListener('click', event => {
  if (narrow.matches && event.target.closest('a[href^="#"]') &&
      !event.metaKey && !event.ctrlKey && !event.altKey && !event.shiftKey) {
    toggleProfile(false);
  }
});

document.addEventListener('keydown', event => {
  if (event.defaultPrevented || !open || !narrow.matches || document.querySelector('dialog[open]')) return;
  if (event.key === 'Escape') {
    event.preventDefault();
    toggleProfile(false);
    return;
  }
  if (event.key !== 'Tab') return;
  const controls = Array.from(drawer.querySelectorAll('a[href], button:not([disabled])'))
    .filter(control => !control.closest('[hidden]'));
  const last = controls.at(-1);
  if (event.shiftKey && document.activeElement === toggle) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    toggle.focus();
  }
});

let swipeStart;
drawer.addEventListener('touchstart', event => {
  swipeStart = mobile.matches && event.touches.length === 1 ? event.touches[0] : undefined;
}, {passive:true});
drawer.addEventListener('touchend', event => {
  if (!open || !swipeStart) return;
  const touch = event.changedTouches[0];
  const horizontal = swipeStart.clientX - touch.clientX;
  const vertical = Math.abs(swipeStart.clientY - touch.clientY);
  swipeStart = undefined;
  if (horizontal > 65 && horizontal > vertical * 1.5) toggleProfile(false);
}, {passive:true});
drawer.addEventListener('touchcancel', () => { swipeStart = undefined; }, {passive:true});

narrow.addEventListener('change', () => setProfile(open));
mobile.addEventListener('change', () => setProfile(initialProfile()));
workspace.addEventListener('modechange', () => setProfile(initialProfile()));
setProfile(open);
