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
const storageKey = 'ticonsky.profile.mode';

function readPreference() {
  try {
    const stored = localStorage.getItem(storageKey);
    return stored === 'auto' || stored === 'fixed' ? stored : '';
  } catch {
    return '';
  }
}

let choice = readPreference();
const preferredMode = () => choice || (narrow.matches ? 'auto' : 'fixed');
let mode = preferredMode();
let closeTimer = 0;
let keyboardOpened = false;

function isOpen() {
  return toggle.getAttribute('aria-expanded') === 'true';
}

function insideProfile(target) {
  return toggle.contains(target) || drawer.contains(target);
}

function setProfile(open, restoreFocus = false) {
  clearTimeout(closeTimer);
  closeTimer = 0;
  const modalOpen = mode === 'auto' && narrow.matches && open;
  const toggleHost = modalOpen ? drawer : routeBar;
  if (toggle.parentElement !== toggleHost) {
    restoreFocus ||= document.activeElement === toggle;
    toggleHost.prepend(toggle);
  }
  shell.dataset.profileMode = mode;
  shell.dataset.profile = open ? 'open' : 'closed';
  shell.toggleAttribute('data-profile-modal', modalOpen);
  panel.inert = !open;
  workspace.inert = modalOpen;
  pet.inert = modalOpen;
  skip.inert = modalOpen;
  scrim.hidden = !modalOpen;
  toggle.setAttribute('aria-expanded', open);
  const label = mode === 'fixed'
    ? 'Perfil fijo: activar ocultación automática'
    : open ? 'Perfil automático: fijar panel' : 'Mostrar perfil automático';
  toggle.setAttribute('aria-label', label);
  toggle.title = label;
  if (modalOpen) {
    drawer.setAttribute('role', 'dialog');
    drawer.setAttribute('aria-modal', 'true');
    drawer.setAttribute('aria-label', 'Perfil de Ticonsky');
  } else {
    drawer.removeAttribute('role');
    drawer.removeAttribute('aria-modal');
    drawer.removeAttribute('aria-label');
  }
  if (!open) keyboardOpened = false;
  if (restoreFocus) toggle.focus({preventScroll:true});
}

function changeMode(next, open, {focus = false, keyboard = false} = {}) {
  choice = next;
  mode = next;
  keyboardOpened = keyboard;
  try {
    localStorage.setItem(storageKey, next);
  } catch {
    // Keep the choice for the rest of the current page.
  }
  setProfile(open, focus);
}

function autoOpen() {
  return mode === 'auto' && isOpen();
}

function hasDialog() {
  return Boolean(document.querySelector('dialog[open]'));
}

toggle.addEventListener('click', event => {
  if (mode === 'fixed') {
    changeMode('auto', true, {focus:true, keyboard:event.detail === 0});
  } else if (isOpen()) {
    changeMode('fixed', true, {focus:true});
  } else {
    keyboardOpened = event.detail === 0;
    setProfile(true, narrow.matches || keyboardOpened);
  }
});
scrim.addEventListener('click', () => setProfile(false, true));

document.addEventListener('pointermove', event => {
  if (!autoOpen() || narrow.matches || event.pointerType !== 'mouse') return;
  if (insideProfile(event.target)) {
    clearTimeout(closeTimer);
    closeTimer = 0;
  } else if (!closeTimer && !keyboardOpened && !hasDialog()) {
    closeTimer = window.setTimeout(() => {
      closeTimer = 0;
      if (autoOpen() && !hasDialog()) setProfile(false, panel.contains(document.activeElement));
    }, 650);
  }
}, {passive:true});

document.addEventListener('pointerdown', event => {
  if (autoOpen() && !insideProfile(event.target) && !narrow.matches && !hasDialog()) {
    setProfile(false);
  }
});

panel.addEventListener('click', event => {
  if (autoOpen() && event.target.closest('a') && !event.metaKey && !event.ctrlKey && !event.altKey && !event.shiftKey) {
    setProfile(false, panel.contains(document.activeElement));
  }
});

document.addEventListener('focusin', event => {
  if (autoOpen() && !narrow.matches && !insideProfile(event.target) && !hasDialog()) setProfile(false);
});

document.addEventListener('keydown', event => {
  if (event.defaultPrevented || !autoOpen() || hasDialog()) return;
  if (event.key === 'Escape') {
    event.preventDefault();
    setProfile(false, insideProfile(document.activeElement));
    return;
  }
  if (event.key !== 'Tab') return;
  if (insideProfile(document.activeElement)) {
    keyboardOpened = true;
    clearTimeout(closeTimer);
    closeTimer = 0;
  }
  if (!narrow.matches) return;
  const controls = Array.from(drawer.querySelectorAll('a[href], button:not([disabled])'));
  const last = controls.at(-1);
  if (event.shiftKey && document.activeElement === toggle) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    toggle.focus();
  }
});

narrow.addEventListener('change', () => {
  mode = preferredMode();
  setProfile(mode === 'fixed', insideProfile(document.activeElement));
});
setProfile(mode === 'fixed');
