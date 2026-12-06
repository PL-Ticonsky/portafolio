import {registerPixelArt} from './pixel-art.js?v=1';

const columns = 46;
const rows = 134;
const step = 5;
const cycle = 8200;
const green = '#a6e3a1';
const jade = '#94e2d5';
const lime = '#c8edac';
const moss = '#76b98d';
const dots = new Map();

function dot(x, y, size, alpha, color) {
  x = Math.round(x);
  y = Math.round(y);
  if (x < 0 || x >= columns || y < 0 || y >= rows) return;
  const key = y * columns + x;
  if (alpha > (dots.get(key)?.alpha ?? 0)) dots.set(key, {x, y, size, alpha, color});
}

function stemX(y) {
  return 23 + 4.8 * Math.sin((y - 7) * .083) + 1.8 * Math.sin(y * .15);
}

function curve([start, control, end], size, opacity, color) {
  for (let i = 0; i <= 50; i++) {
    const t = i / 50;
    const r = 1 - t;
    const x = r * r * start[0] + 2 * r * t * control[0] + t * t * end[0];
    const y = r * r * start[1] + 2 * r * t * control[1] + t * t * end[1];
    dot(x, y, size, opacity, color);
  }
}

function leaf(y, direction, tipX, tipY, breadth) {
  const stem = stemX(y);
  const startX = stem + direction * 3;
  const startY = y - 2;
  const dx = tipX - startX;
  const dy = tipY - startY;
  const length = Math.hypot(dx, dy);

  curve([[stem, y], [stem + direction, y], [startX, startY]], 3, .68, moss);

  for (let row = Math.floor(tipY - breadth); row <= startY + breadth; row++) {
    for (let col = Math.floor(Math.min(startX, tipX) - breadth); col <= Math.max(startX, tipX) + breadth; col++) {
      const x = col - startX;
      const yy = row - startY;
      const along = (x * dx + yy * dy) / (length ** 2);
      if (along < 0 || along > 1) continue;
      const across = (x * dy - yy * dx) / length;
      const lobe = 1 + .26 * Math.exp(-(((along - .36) / .11) ** 2));
      const width = Math.sin(Math.PI * along) ** .86 * breadth * lobe;
      if (Math.abs(across) > width + .16) continue;

      const edge = Math.abs(across) >= width - .72;
      const vein = Math.abs(across) < .44;
      const rib = Math.abs(across) < width * .78 && Math.abs((along * length + Math.abs(across) * .78) % 4.8 - 2) < .4;
      const color = vein ? lime : across > 0 ? green : jade;
      const opacity = vein ? .82 : edge ? .68 : rib ? .51 : across > 0 ? .39 : .26;
      dot(col, row, vein || edge ? 3 : 2, opacity, color);
    }
  }

  dot(tipX, tipY, 3, .8, lime);
}

for (const [y, direction, bend] of [[29, -1, 13], [49, 1, 11], [68, -1, 15], [89, 1, 14], [112, -1, 12]]) {
  const x = stemX(y);
  const root = [x, y];
  const turn = [x + direction * bend * .72, y + 2];
  const tip = [x + direction * (bend - 3), y - 6];
  curve([root, [x + direction * bend * .35, y + 9], turn], 2, .51, moss);
  curve([turn, [x + direction * (bend + 3), y - 4], tip], 2, .46, jade);
  dot(tip[0], tip[1], 2, .72, lime);
}

for (const data of [
  [15, 1, 36, 4, 3.3], [26, -1, 8, 11, 4.2], [37, 1, 42, 23, 5],
  [50, -1, 4, 31, 5.7], [64, 1, 43, 46, 5.2], [77, -1, 5, 60, 5.2],
  [91, 1, 42, 73, 5.7], [102, -1, 4, 86, 5.8], [116, 1, 42, 99, 5.5],
  [126, -1, 8, 110, 4.9],
]) leaf(...data);

for (let y = 3; y < rows - 3; y += .35) {
  const x = stemX(y);
  dot(x, y, y < 16 ? 2 : 3, .76, green);
  if (y > 16) dot(x + 1, y, 2, .4, jade);
}

for (const [x, y] of [
  [10, 5], [38, 15], [5, 23], [15, 22], [39, 36], [4, 47], [35, 52],
  [42, 61], [9, 72], [14, 80], [38, 86], [2, 97], [15, 106], [44, 112],
  [30, 120], [7, 126], [36, 130],
]) dot(x, y, 1, .49, lime);

registerPixelArt('about-sparks', columns * step, rows * step, (ctx, time) => {
  const wave = time === null ? rows + 12 : rows + 12 - (time % cycle) / cycle * (rows + 24);
  for (const {x, y, size, alpha, color} of dots.values()) {
    const light = Math.max(0, 1 - Math.abs(y - wave) / 11);
    ctx.fillStyle = light > .62 ? lime : color;
    ctx.globalAlpha = Math.min(1, alpha + light * .52);
    const offset = Math.floor((step - size) / 2);
    ctx.fillRect(x * step + offset, y * step + offset, size, size);
  }
});
