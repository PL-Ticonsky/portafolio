import {t} from '../i18n/i18n.js';
import {motorcycle} from './motorcycle.js';
const panorama = document.querySelector('#panorama');
const setEngineVolume = motorcycle(document.querySelector('#campus-bike'), panorama);
const portfolio = document.querySelector('#background-music');
const bogota = document.querySelector('#bogota-music');
const toggles = document.querySelectorAll('[data-music-toggle]');
const messages = document.querySelectorAll('[data-music-status]');
const sliders = document.querySelectorAll('[data-volume]');
const volumeKey = 'ticonsky.volume';
const fadeDuration = 1450;
let volume = 35;
let playing = false;
let fadeTimer, request = 0;
let destination = panorama.open ? 1 : 0;
let mix = destination;

function applyMix() {
  // Equal power across the whole fade, independent of the master volume.
  portfolio.volume = mix === 1 ? 0 : volume / 100 * Math.cos(mix * Math.PI / 2);
  bogota.volume = volume / 100 * Math.sin(mix * Math.PI / 2);
}

function setVolume(value) {
  if (Number.isFinite(value) && value >= 0 && value <= 100) volume = value;
  setEngineVolume(volume / 100);
  for (const slider of sliders) {
    slider.value = volume;
    slider.setAttribute('aria-valuetext', volume + '%');
    slider.parentElement.querySelector('[data-volume-value]').textContent = volume + '%';
  }
  applyMix();
}

let saved;
try { saved = localStorage.getItem(volumeKey); } catch {}
setVolume(saved == null ? volume : Number(saved));
for (const slider of sliders) {
  slider.addEventListener('input', () => {
    setVolume(slider.valueAsNumber);
    try { localStorage.setItem(volumeKey, String(volume)); } catch {}
  });
}

function updateButton() {
  for (const toggle of toggles) {
    toggle.setAttribute('aria-pressed', String(playing));
    toggle.title = t(playing ? 'Pausar música de fondo' : 'Reproducir música de fondo');
    toggle.setAttribute('aria-label',toggle.title);
  }
}

function stop(failed = false) {
  request++;
  clearInterval(fadeTimer);
  portfolio.pause();
  bogota.pause();
  playing = false;
  mix = destination;
  applyMix();
  updateButton();
  for (const status of messages) {
    status.hidden = !failed;
    if (failed) status.textContent = t('No se pudo reproducir la música. Pulsa ♪ para reintentar.');
  }
}

async function play() {
  const id = ++request;
  clearInterval(fadeTimer);
  const incoming = destination ? bogota : portfolio;
  const outgoing = destination ? portfolio : bogota;
  playing = true;
  updateButton();
  for (const status of messages) status.hidden = true;
  if (incoming.error) incoming.load();
  try {
    // Keep the current track audible while the other one buffers.
    await incoming.play();
  } catch {
    if (id === request) stop(true);
    return;
  }
  if (id !== request) return;
  const from = mix;
  const distance = destination - from;
  if (!distance) return outgoing.pause();
  const start = performance.now();
  fadeTimer = setInterval(() => {
    const progress = Math.min(1, (performance.now() - start) / (fadeDuration * Math.abs(distance)));
    mix = progress === 1 ? destination : from + distance * progress;
    applyMix();
    if (progress === 1) {
      clearInterval(fadeTimer);
      outgoing.pause();
    }
  }, 16);
}

for (const track of [portfolio, bogota]) {
  track.addEventListener('error', () => {
    if (playing && track === (destination ? bogota : portfolio)) stop(true);
  });
}

new MutationObserver(() => {
  const next = panorama.open && !panorama.hasAttribute('data-leaving') ? 1 : 0;
  if (next === destination) return;
  destination = next;
  if (playing) play();
  else stop();
}).observe(panorama, {attributeFilter:['open','data-leaving']});

for (const toggle of toggles) {
  toggle.addEventListener('click', () => playing ? stop() : play());
}
updateButton();
