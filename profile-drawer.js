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
    return localStorage.getItem(storageKey) === 'fixed';
  } catch {
    return false;
  }
}

let open = readPreference();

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
  const label = open ? 'Ocultar perfil' : 'Mostrar perfil';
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
  if (restoreFocus || modalOpen) toggle.focus({preventScroll:true});
}

function toggleProfile(next) {
  try {
    localStorage.setItem(storageKey, next ? 'fixed' : 'auto');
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

narrow.addEventListener('change', () => setProfile(open));
setProfile(open);
