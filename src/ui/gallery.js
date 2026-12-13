const dialog = document.querySelector('#media-dialog');
const image = document.querySelector('#media-image');
const controls = document.querySelector('#gallery-controls');
let links = [];
let current = 0;

function show(index) {
  current = (index + links.length) % links.length;
  const link = links[current];
  image.classList.toggle('framed', Boolean(link.closest('.portrait, .pet-album')));
  image.alt = link.querySelector('img').alt;
  image.src = link.href;
  document.querySelector('#media-caption').textContent = link.closest('figure').querySelector('figcaption').textContent;
  document.querySelector('#media-index').textContent = `${current+1} / ${links.length}`;
}

document.addEventListener('click', event => {
  const link = event.target.closest('[data-gallery-image]');
  if (!link || event.defaultPrevented || event.button !== 0 ||
      event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  const group = link.closest('.repository-case, .profile-page') || link.closest('figure');
  links = [...group.querySelectorAll('[data-gallery-image]')];
  controls.hidden = links.length < 2;
  show(links.indexOf(link));
  dialog.showModal();
});

document.querySelector('#close-media').onclick = () => dialog.close();
document.querySelector('#media-prev').onclick = () => show(current-1);
document.querySelector('#media-next').onclick = () => show(current+1);
dialog.addEventListener('keydown', event => {
  if (event.altKey || event.ctrlKey || event.metaKey || links.length < 2) return;
  if (event.key === 'ArrowLeft') show(current-1);
  if (event.key === 'ArrowRight') show(current+1);
});

let start;
image.addEventListener('touchstart', event => {
  start = event.touches.length === 1 ? event.touches[0] : null;
}, {passive:true});
image.addEventListener('touchend', event => {
  if (!start || links.length < 2 || window.visualViewport?.scale > 1) return;
  const dx = event.changedTouches[0].clientX - start.clientX;
  const dy = event.changedTouches[0].clientY - start.clientY;
  if (Math.abs(dx) > Math.max(48, Math.abs(dy)*2)) show(current + (dx < 0 ? 1 : -1));
  start = null;
});
dialog.addEventListener('close', () => {
  image.removeAttribute('src');
  links = [];
});
