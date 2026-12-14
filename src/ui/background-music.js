import {t} from '../i18n/i18n.js';
const panorama = document.querySelector('#panorama');
const portfolio = document.querySelector('#background-music');
const bogota = document.querySelector('#bogota-music');
let music = panorama.open ? bogota : portfolio;
const toggles = document.querySelectorAll('[data-music-toggle]');
const messages = document.querySelectorAll('[data-music-status]');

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

for (const track of [portfolio, bogota]) {
  track.volume = .35;
  track.addEventListener('play', updateButton);
  track.addEventListener('pause', updateButton);
  track.addEventListener('error', () => {
    if (track === music) showPlaybackError();
  });
}

async function play(track) {
  if (track.error) track.load();
  try {
    await track.play();
  } catch (error) {
    if (track === music && error.name !== 'AbortError') showPlaybackError();
  }
}

function toggleMusic() {
  for (const status of messages) status.hidden = true;
  if (music.paused) play(music);
  else music.pause();
}

// Both buttons share the playback preference. Each track keeps its own position.
new MutationObserver(() => {
  const next = panorama.open ? bogota : portfolio;
  if (next === music) return;
  const playing = !music.paused && !music.ended && !music.error;
  music.pause();
  music = next;
  for (const status of messages) status.hidden = true;
  if (playing) play(music);
  updateButton();
}).observe(panorama, {attributeFilter:['open']});

for (const toggle of toggles) toggle.addEventListener('click', toggleMusic);
updateButton();
