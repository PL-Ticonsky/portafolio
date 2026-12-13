import {t} from './i18n/i18n.js';
const width = 640;
const height = 360;
const paddleWidth = 12;
const paddleHeight = 70;
const radius = 6;
const left = 24;
const right = width - left - paddleWidth;
const center = (height - paddleHeight) / 2;
const winningScore = 5;
const pixelSize = 4;
const pixelWidth = width / pixelSize;
const pixelHeight = height / pixelSize;
const sparkles = [
 [13,12,0], [26,31,.56], [17,66,.19], [34,75,.8], [39,20,.35],
 [51,56,.08], [64,11,.64], [67,77,.43], [92,14,.29], [95,65,.7],
 [108,31,.18], [114,76,.46], [132,21,.73], [139,59,.3], [146,75,.9],
];
const pointMarkers = '<i></i>'.repeat(winningScore);

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const movePaddle = (position, movement) => clamp(position + movement, 0, height - paddleHeight);
const movementKeys = new Map([['arrowup', -1], ['w', -1], ['arrowdown', 1], ['s', 1]]);

export function mountPong(target, titleId) {
 target.innerHTML = `
  <div class="pong-game">
   <header class="arcade-top"><h2 id="${titleId}">Pong<span>.</span></h2>
    <label>${t('Dificultad')} <select data-speed>
     <option value="145">${t('Fácil')}</option>
     <option value="205" selected>${t('Normal')}</option>
     <option value="270">${t('Difícil')}</option>
    </select></label>
   </header>
   <div class="pong-score" aria-live="polite" aria-atomic="true">
    <div class="pong-side">
     <span>${t("Tú")} <strong data-player>0</strong></span>
     <span class="pong-pips" aria-hidden="true">${pointMarkers}</span>
    </div>
    <span class="pong-goal">${t("Meta")} <strong>${winningScore}</strong></span>
    <div class="pong-side">
     <span>CPU <strong data-cpu>0</strong></span>
     <span class="pong-pips" aria-hidden="true">${pointMarkers}</span>
    </div>
   </div>
   <canvas class="pong-court" width="${pixelWidth}" height="${pixelHeight}" tabindex="0" aria-label="${t("Cancha de Pong")}" aria-describedby="pong-controls">${t("Cancha de Pong")}</canvas>
   <div class="pong-actions">
    <button class="primary" type="button" data-pong-toggle>${t("Jugar")}</button>
    <button class="secondary" type="button" data-pong-reset>${t("Reiniciar")}</button>
    <span class="pong-status" role="status">${t("Pulsa Jugar para empezar.")}</span>
   </div>
   <p id="pong-controls">${t("Mueve la paleta con ↑ y ↓ o W y S. En pantalla táctil, arrastra sobre la cancha. Pulsa espacio para pausar.")}</p>
  </div>`;
 const difficulty = target.querySelector('[data-speed]');
 difficulty.onchange = reset;
 const court = target.querySelector('canvas');
 const ctx = court.getContext('2d');
 const toggle = target.querySelector('[data-pong-toggle]');
 const score = [target.querySelector('[data-player]'), target.querySelector('[data-cpu]')];
 const markers = Array.from(target.querySelectorAll('.pong-pips'), meter => [...meter.children]);
 const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
 const status = target.querySelector('.pong-status');
 const keys = new Set();
 const listeners = new AbortController();
 let player = center;
 let cpu = center;
 let points = [0, 0];
 let ball;
 let running = false;
 let finished = false;
 let frame = 0;
 let visible = false;
 let lastPaint = 0;
 let lastTime;
 let pointer;

 function serve(direction) {
  const angle = (Math.random() - 0.5) * 0.7;
  ball = {x:width / 2, y:height / 2, vx:direction * 285 * Math.cos(angle), vy:285 * Math.sin(angle)};
 }

 function draw(time = reducedMotion.matches ? 0 : lastPaint) {
  function pixel(color, x, y, w = 1, h = 1) {
   ctx.fillStyle = color;
   ctx.fillRect(x, y, w, h);
  }
  pixel('#101427', 0, 0, pixelWidth, pixelHeight);
  pixel('#151c35', 4, 4, 152, 82);
  for (let y = 9; y < 86; y += 8) {
   for (let x = 8; x < 156; x += 8) pixel('#293751', x, y);
  }

  for (const [x, y, offset] of sparkles) {
   const phase = (time / 2600 + offset) % 1;
   const bright = phase < .18;
   pixel(bright ? '#a7e6d8' : '#57768e', x, y);
   if (bright) {
    pixel('#4b9f9d', x - 2, y, 2, 1);
    pixel('#4b9f9d', x + 1, y, 2, 1);
    pixel('#4b9f9d', x, y - 2, 1, 2);
    pixel('#4b9f9d', x, y + 1, 1, 2);
   }
  }

  for (const y of [3, 86]) {
   pixel('#39516e', 4, y, 152);
   pixel('#e79b83', 4, y, 16);
   pixel('#73d3cd', 140, y, 16);
  }
  for (let y = 8; y < 85; y += 5) pixel('#49637d', 79, y, 2, 2);
  for (let y = -10; y <= 10; y++) {
   const offset = 10 - Math.abs(y);
   pixel('#39516e', 79 - offset, 45 + y);
   pixel('#39516e', 80 + offset, 45 + y);
  }

  function paddle(x, position, base, highlight) {
   const top = Math.round(position / pixelSize);
   const size = Math.round(paddleHeight / pixelSize);
   pixel(base, x, top, paddleWidth / pixelSize, size);
   pixel(highlight, x, top + 1, 1, size - 2);
   pixel(highlight, x + 1, top + 1);
  }
  paddle(left / pixelSize, player, '#df806e', '#ffd09d');
  paddle(right / pixelSize, cpu, '#55b7be', '#a8efe1');
  const ballX = Math.round((ball.x - radius) / pixelSize);
  const ballY = Math.round((ball.y - radius) / pixelSize);
  pixel('#fff3cf', ballX, ballY, radius * 2 / pixelSize, radius * 2 / pixelSize);
  pixel('#e6ac75', ballX + 2, ballY + 2);
 }

 function updateScore() {
  for (const [side, value] of points.entries()) {
   score[side].textContent = value;
   markers[side].forEach((marker, i) => marker.classList.toggle('earned', i < value));
  }
 }

 function queueFrame() {
  if (!frame && (running || (visible && !document.hidden && !reducedMotion.matches))) {
   frame = requestAnimationFrame(animate);
  }
 }

 function animate(time) {
  frame = 0;
  if (running) tick(time);
  if (running || time - lastPaint >= 75) {
   lastPaint = time;
   draw(reducedMotion.matches ? 0 : time);
  }
  queueFrame();
 }

 function pause() {
  keys.clear();
  if (!running) return;
  running = false;
  toggle.textContent = t('Continuar');
  status.textContent = t('En pausa.');
 }

 function hitPaddle(previousX) {
  const fromLeft = ball.vx > 0;
  const edge = fromLeft ? right - radius : left + paddleWidth + radius;
  const crossed = fromLeft ? previousX <= edge && ball.x >= edge : previousX >= edge && ball.x <= edge;
  const top = fromLeft ? cpu : player;
  if (!crossed || ball.y + radius < top || ball.y - radius > top + paddleHeight) return;
  const offset = clamp((ball.y - top) / paddleHeight * 2 - 1, -1, 1);
  const speed = Math.min(Math.hypot(ball.vx, ball.vy) + 26, 600);
  ball.x = edge;
  ball.vx = (fromLeft ? -1 : 1) * speed * Math.cos(offset);
  ball.vy = speed * Math.sin(offset);
 }

 function awardPoint(index) {
  points[index] += 1;
  updateScore();
  serve(index === 0 ? -1 : 1);
  if (points[index] !== winningScore) return;
  pause();
  finished = true;
  toggle.textContent = t('Volver a jugar');
  status.textContent = t(index === 0 ? 'Ganaste la partida.' : 'La CPU ganó la partida.');
 }

 function tick(time) {
  const dt = Math.min((time - (lastTime ?? time)) / 1000, 0.025);
  lastTime = time;
  const direction = Number(keys.has(1)) - Number(keys.has(-1));
  player = movePaddle(player, direction * 420 * dt);
  const cpuTarget = ball.vx > 0 ? ball.y - paddleHeight / 2 : center;
  const step = Number(difficulty.value)*dt;
  cpu = movePaddle(cpu, clamp(cpuTarget - cpu, -step, step));

  const previousX = ball.x;
  ball.x += ball.vx * dt;
  ball.y += ball.vy * dt;
  if (ball.y <= radius || ball.y >= height - radius) {
   ball.y = clamp(ball.y, radius, height - radius);
   ball.vy *= -1;
  }
  hitPaddle(previousX);
  if (ball.x < -radius) awardPoint(1);
  if (ball.x > width + radius) awardPoint(0);
 }

 function reset() {
  pause();
  points = [0, 0];
  updateScore();
  finished = false;
  player = cpu = center;
  serve(1);
  toggle.textContent = t('Jugar');
  status.textContent = t('Pulsa Jugar para empezar.');
  draw();
 }

 function togglePlay() {
  if (running) {
   pause();
   return;
  }
  if (finished) reset();
  running = true;
  lastTime = undefined;
  toggle.textContent = t('Pausar');
  status.textContent = t('En juego.');
  court.focus({preventScroll:true});
  queueFrame();
 }

 function dragPaddle(event) {
  if (event.pointerId !== pointer) return;
  const rect = court.getBoundingClientRect();
  const y = (event.clientY - rect.top) * height / rect.height;
  player = clamp(y - paddleHeight / 2, 0, height - paddleHeight);
  draw();
 }

 toggle.addEventListener('click', togglePlay);
 target.querySelector('[data-pong-reset]').addEventListener('click', reset);
 court.addEventListener('keydown', event => {
  const direction = movementKeys.get(event.key.toLowerCase());
  if (direction !== undefined) {
   event.preventDefault();
   if (running) keys.add(direction);
  } else if (event.code === 'Space') {
   event.preventDefault();
   if (!event.repeat) togglePlay();
  }
 });
 court.addEventListener('keyup', event => keys.delete(movementKeys.get(event.key.toLowerCase())));
 court.addEventListener('blur', () => keys.clear());
 court.addEventListener('pointerdown', event => {
  if (!event.isPrimary || event.button !== 0) return;
  pointer = event.pointerId;
  court.setPointerCapture(pointer);
  court.focus({preventScroll:true});
  dragPaddle(event);
 });
 court.addEventListener('pointermove', dragPaddle);
 court.addEventListener('lostpointercapture', () => { pointer = undefined; });
 document.addEventListener('visibilitychange', () => {
  if (document.hidden) pause();
  else queueFrame();
 }, {signal:listeners.signal});
 window.addEventListener('blur', pause, {signal:listeners.signal});
 const visibility = new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting;
  if (!visible) pause();
  queueFrame();
 });
 visibility.observe(court);
 reducedMotion.addEventListener('change', () => {
  draw();
  queueFrame();
 }, {signal:listeners.signal});
 reset();

 return {pause, destroy() {
  pause();
  cancelAnimationFrame(frame);
  visibility.disconnect();
  listeners.abort();
 }};
}
