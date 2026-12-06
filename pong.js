const width = 640;
const height = 360;
const paddleWidth = 12;
const paddleHeight = 70;
const radius = 6;
const left = 24;
const right = width - left - paddleWidth;
const center = (height - paddleHeight) / 2;
const winningScore = 5;

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const movePaddle = (position, movement) => clamp(position + movement, 0, height - paddleHeight);
const movementKeys = new Map([['arrowup', -1], ['w', -1], ['arrowdown', 1], ['s', 1]]);

export function mountPong(target, titleId) {
 target.innerHTML = `
  <div class="pong-game">
   <h2 id="${titleId}">Pong<span>.</span></h2>
   <div class="pong-score" aria-live="polite" aria-atomic="true">
    <span>Tú <strong data-player>0</strong></span>
    <span>CPU <strong data-cpu>0</strong></span>
   </div>
   <canvas class="pong-court" width="${width}" height="${height}" tabindex="0" aria-label="Cancha de Pong" aria-describedby="pong-controls">Cancha de Pong</canvas>
   <div class="pong-actions">
    <button class="primary" type="button" data-pong-toggle>Jugar</button>
    <button class="secondary" type="button" data-pong-reset>Reiniciar</button>
    <span class="pong-status" role="status">Primero a ${winningScore} puntos.</span>
   </div>
   <p id="pong-controls">Mueve la paleta con ↑ y ↓ o W y S. En pantalla táctil, arrastra sobre la cancha. Pulsa espacio para pausar.</p>
  </div>`;
 const court = target.querySelector('canvas');
 const ctx = court.getContext('2d');
 const toggle = target.querySelector('[data-pong-toggle]');
 const score = [target.querySelector('[data-player]'), target.querySelector('[data-cpu]')];
 const status = target.querySelector('.pong-status');
 const keys = new Set();
 const listeners = new AbortController();
 let player = center;
 let cpu = center;
 let points = [0, 0];
 let ball;
 let running = false;
 let finished = false;
 let frame;
 let lastTime;
 let pointer;

 function serve(direction) {
  const angle = (Math.random() - 0.5) * 0.7;
  ball = {x:width / 2, y:height / 2, vx:direction * 285 * Math.cos(angle), vy:285 * Math.sin(angle)};
 }

 function draw() {
  ctx.fillStyle = '#11111b';
  ctx.fillRect(0, 0, width, height);
  ctx.fillStyle = '#242538';
  for (let y = 16; y < height; y += 16) {
   for (let x = 16; x < width; x += 16) ctx.fillRect(x, y, 2, 2);
  }
  ctx.strokeStyle = '#45475a';
  ctx.beginPath();
  ctx.arc(width / 2, height / 2, 38, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([4, 6]);
  ctx.beginPath();
  ctx.moveTo(width / 2, 0);
  ctx.lineTo(width / 2, height);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = '#fab387';
  ctx.fillRect(left, player, paddleWidth, paddleHeight);
  ctx.fillStyle = '#b4befe';
  ctx.fillRect(right, cpu, paddleWidth, paddleHeight);
  ctx.fillStyle = '#cdd6f4';
  ctx.fillRect(ball.x - radius, ball.y - radius, radius * 2, radius * 2);
 }

 function pause() {
  keys.clear();
  if (!running) return;
  running = false;
  cancelAnimationFrame(frame);
  toggle.textContent = 'Continuar';
  status.textContent = 'En pausa.';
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
  score[index].textContent = points[index];
  serve(index === 0 ? -1 : 1);
  if (points[index] !== winningScore) return;
  pause();
  finished = true;
  toggle.textContent = 'Volver a jugar';
  status.textContent = index === 0 ? 'Ganaste la partida.' : 'La CPU ganó la partida.';
 }

 function tick(time) {
  const dt = Math.min((time - (lastTime ?? time)) / 1000, 0.025);
  lastTime = time;
  const direction = Number(keys.has(1)) - Number(keys.has(-1));
  player = movePaddle(player, direction * 420 * dt);
  const cpuTarget = ball.vx > 0 ? ball.y - paddleHeight / 2 : center;
  cpu = movePaddle(cpu, clamp(cpuTarget - cpu, -205 * dt, 205 * dt));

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
  draw();
  if (running) frame = requestAnimationFrame(tick);
 }

 function reset() {
  pause();
  points = [0, 0];
  for (const element of score) element.textContent = '0';
  finished = false;
  player = cpu = center;
  serve(1);
  toggle.textContent = 'Jugar';
  status.textContent = `Primero a ${winningScore} puntos.`;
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
  toggle.textContent = 'Pausar';
  status.textContent = 'En juego.';
  court.focus({preventScroll:true});
  frame = requestAnimationFrame(tick);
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
 }, {signal:listeners.signal});
 window.addEventListener('blur', pause, {signal:listeners.signal});
 reset();

 return {pause, destroy() {
  pause();
  listeners.abort();
 }};
}
