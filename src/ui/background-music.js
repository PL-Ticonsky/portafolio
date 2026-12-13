import {t} from '../i18n/i18n.js';
const music = document.querySelector('#background-music');
const toggle = document.querySelector('#music-switch');
const note = toggle.querySelector('span');
const status = document.querySelector('#music-status');

function updateButton() {
  const playing = !music.paused && !music.ended && !music.error;
  toggle.setAttribute('aria-pressed', String(playing));
  toggle.title = t(playing ? 'Pausar música de fondo' : 'Reproducir música de fondo');
  toggle.setAttribute('aria-label',toggle.title);
  note.textContent = playing ? '♫' : '♪';
}

function showPlaybackError() {
  status.textContent = t('No se pudo reproducir la música. Pulsa ♪ para reintentar.');
  status.hidden = false;
  updateButton();
}

music.addEventListener('play', updateButton);
music.addEventListener('pause', updateButton);
music.addEventListener('error', showPlaybackError);

toggle.addEventListener('click', async () => {
  status.hidden = true;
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
});
