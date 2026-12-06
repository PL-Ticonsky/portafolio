const layers = document.querySelectorAll('#palo-sleep canvas');

function drawPalo(canvas, breath) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  function pixel(color, x, y, width = 1, height = 1) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, width, height);
  }

  function silhouette(color, points) {
    for (let y = 0; y < canvas.height; y++) {
      const scan = y + .5;
      const edges = points.flatMap(([x1, y1], i) => {
        const [x2, y2] = points[(i + 1) % points.length];
        if (Math.min(y1, y2) > scan || Math.max(y1, y2) <= scan) return [];
        return [Math.round(x1 + (x2 - x1) * ((scan - y1) / (y2 - y1)))];
      }).sort((a, b) => a - b);
      for (let i = 0; i < edges.length; i += 2) pixel(color, edges[i], y, edges[i + 1] - edges[i]);
    }
  }

  const outline = '#261d2b';
  const dark = '#654137';
  const shade = '#976047';
  const base = '#bf8258';
  const tan = '#dda679';
  const light = '#efbd8d';
  const pale = '#fff4e3';
  const pawShade = '#d6ced3';

  // Curled back, shoulder and a narrow strip of light along the fur.
  silhouette('#11111b', [[3,26],[12,24],[51,24],[59,27],[54,29],[7,29]]);
  silhouette(outline, [[19,17],[22,10-breath],[33,5-breath],[45,5-breath],[53,8-breath],[57,13],[58,20],[55,25],[49,27],[15,27],[13,22]]);
  silhouette(shade, [[18,20],[23,12-breath],[32,7-breath],[44,6-breath],[52,9-breath],[56,14],[56,20],[52,24],[46,26],[16,25]]);
  silhouette(base, [[21,17],[25,11-breath],[34,7-breath],[45,7-breath],[52,10-breath],[55,15],[51,19],[43,20],[34,18],[26,22],[20,23]]);
  silhouette(tan, [[27,12-breath],[35,8-breath],[44,8-breath],[50,11-breath],[45,12],[39,12],[34,15],[26,17]]);
  silhouette(light, [[32,10-breath],[37,8-breath],[43,8-breath],[44,9-breath],[38,10-breath],[33,12-breath]]);
  silhouette(dark, [[31,8-breath],[34,7-breath],[34,10-breath],[30,15],[25,17],[27,13]]);
  silhouette(dark, [[38,7-breath],[41,7-breath],[42,10-breath],[39,15],[33,18],[34,15],[38,12]]);
  silhouette(dark, [[46,8-breath],[49,9-breath],[48,12],[46,16],[40,19],[42,16],[45,13]]);
  silhouette(dark, [[52,11-breath],[54,13],[52,17],[48,19],[46,19],[48,16]]);
  pixel(light, 38, 12, 3);
  pixel(tan, 46, 13, 3);

  // Tail wraps along the front. A white hind paw peeks out above it.
  silhouette(outline, [[48,19],[55,19],[57,22],[54,27],[46,28],[34,28],[26,26],[26,23],[33,21],[41,23]]);
  silhouette(pawShade, [[43,20],[47,17],[52,18],[53,20],[51,23],[45,24],[42,22]]);
  silhouette(pale, [[46,19],[51,19],[52,20],[50,22],[44,22],[44,21]]);
  pixel('#bca7ad', 49, 21);
  silhouette(shade, [[55,21],[55,23],[51,26],[46,27],[35,27],[29,26],[27,24],[31,23],[35,24],[46,25],[51,23]]);
  silhouette(tan, [[54,22],[54,23],[50,25],[45,26],[36,26],[31,25],[34,25],[44,25],[50,24]]);
  pixel(dark, 32, 24, 2, 2);
  pixel(dark, 42, 25, 2, 2);
  pixel(dark, 49, 24, 2, 2);

  // Two distinct white socks rest under the sleeping head.
  silhouette(outline, [[7,23],[12,21],[19,21],[23,24],[22,28],[7,28],[5,26]]);
  silhouette(pawShade, [[8,24],[13,22],[18,22],[21,24],[20,27],[8,27],[6,26]]);
  silhouette(pale, [[8,24],[13,23],[17,23],[20,24],[19,26],[8,26],[7,25]]);
  silhouette(outline, [[18,24],[23,21],[29,21],[33,23],[33,27],[30,29],[20,29],[17,27]]);
  silhouette(pawShade, [[19,25],[24,22],[28,22],[31,24],[31,27],[28,28],[20,28],[18,27]]);
  silhouette(pale, [[20,25],[24,23],[28,23],[31,24],[30,26],[27,27],[20,27],[19,26]]);
  pixel('#bca7ad', 22, 26);
  pixel('#bca7ad', 25, 26);

  // Relaxed face, folded ears and short whiskers.
  silhouette(outline, [[4,15],[3,7],[6,6],[12,10],[16,11],[20,6],[23,6],[25,9],[24,15],[27,19],[25,23],[21,25],[8,25],[3,22],[2,19]]);
  silhouette(base, [[5,15],[4,8],[6,7],[11,11],[16,12],[20,7],[22,7],[24,9],[23,15],[25,19],[24,22],[20,24],[8,24],[4,21],[3,19]]);
  silhouette('#db9a9b', [[6,9],[10,12],[8,13]]);
  silhouette('#db9a9b', [[21,9],[22,10],[20,13],[18,13]]);
  silhouette(tan, [[6,16],[9,13],[15,13],[20,13],[23,16],[22,20],[8,21],[5,19]]);
  silhouette(dark, [[10,12],[12,12],[13,16],[11,15]]);
  silhouette(dark, [[15,12],[17,12],[16,15],[14,16]]);
  pixel(dark, 5, 16, 2);
  pixel(dark, 22, 16, 2);
  silhouette('#eedbc8', [[5,20],[8,18],[12,19],[14,20],[17,18],[21,18],[24,20],[23,22],[19,24],[8,24],[5,22]]);
  pixel(outline, 7, 17);
  pixel(outline, 8, 18, 3);
  pixel(outline, 11, 17);
  pixel(outline, 17, 17);
  pixel(outline, 18, 18, 3);
  pixel(outline, 21, 17);
  pixel('#9b5961', 13, 20, 2);
  pixel(outline, 14, 21);
  pixel('#fff1d8', 2, 20, 4);
  pixel('#fff1d8', 3, 22, 3);
  pixel('#fff1d8', 23, 20, 4);
  pixel('#fff1d8', 23, 22, 3);
}

layers.forEach((canvas, index) => drawPalo(canvas, index));

const palo = document.querySelector('#palo-sleep');
const bubble = document.querySelector('#palo-bubble');
const message = document.querySelector('#palo-message');
const comments = [
  '¿Sabías que la A.I. automatizó todo el trabajo por el que he estudiado?',
  'Tengo 3 años, soy un adulto gatuno.',
  '¿Qué pasará cuando llegue el RSI?',
  'Miau. En la carpeta Sobre mí hay sitio para una foto mía, ¿verdad?',
  'Ticonsky tiene +550 kg de total.',
  '¿Si quitan RSA ya no tendré galletas? :c',
  'En la terminal, tree muestra las carpetas. Le digo mi rascador favorito.',
  '¿Cuándo saldrá el próximo modelo?… Ojalá nunca.',
  'Triton es mi mejor amigo.',
  'Sin rentabilidad pero con reemplazabilidad.',
  'Si buscas un descanso, en la terminal puedes escribir game. Yo sigo durmiendo.',
  'Ticonsky puede ser reemplazado :0',
];
let commentIndex = 0;

function speak() {
  message.textContent = comments[commentIndex];
  commentIndex = (commentIndex + 1) % comments.length;
  bubble.hidden = false;
  palo.setAttribute('aria-expanded', 'true');
}

function closeBubble(restoreFocus = false) {
  bubble.hidden = true;
  palo.setAttribute('aria-expanded', 'false');
  if (restoreFocus) palo.focus({preventScroll:true});
}

palo.addEventListener('click', () => bubble.hidden ? speak() : closeBubble());
document.querySelector('#palo-next').addEventListener('click', speak);
document.querySelector('#palo-close').addEventListener('click', () => closeBubble(true));
palo.parentElement.addEventListener('keydown', event => {
  if (event.key !== 'Escape' || bubble.hidden) return;
  event.preventDefault();
  event.stopPropagation();
  closeBubble(true);
});
document.addEventListener('click', event => {
  if (!bubble.hidden && !event.target.closest('#palo-sleep, #palo-bubble')) closeBubble();
});
