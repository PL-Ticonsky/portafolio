import {t} from '../i18n/i18n.js';
const music = document.querySelector('#background-music');
const toggles = document.querySelectorAll('[data-music-toggle]');
const messages = document.querySelectorAll('[data-music-status]');
music.volume = .35;

function updateButton() {
  const playing = !music.paused && !music.ended && !music.error;
  for (const toggle of toggles) {
    toggle.setAttribute('aria-pressed', String(playing));
    toggle.title = t(playing ? 'Pausar música de fondo' : 'Reproducir música de fondo');
    toggle.setAttribute('aria-label',toggle.title);
  }
}

function showPlaybackError() {
  for (const status of messages) {
    status.textContent = t('No se pudo reproducir la música. Pulsa ♪ para reintentar.');
    status.hidden = false;
  }
  updateButton();
}

music.addEventListener('play', updateButton);
music.addEventListener('pause', updateButton);
music.addEventListener('error', showPlaybackError);

async function toggleMusic() {
  for (const status of messages) status.hidden = true;
  if (!music.paused) {
    music.pause();
    updateButton();
    return;
  }

  if (music.error) music.load();
  try {
    await music.play();
  } catch (error) {
    if (error.name !== 'AbortError') showPlaybackError();
  }
}

for (const toggle of toggles) toggle.addEventListener('click', toggleMusic);
updateButton();
