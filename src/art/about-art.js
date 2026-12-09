import {registerPixelArt} from './pixel-art.js?v=3';

const columns = 54;
const sectionRows = 128;
const sections = 5;
const rows = sectionRows * sections + 6;
const step = 5;
const cycle = 26000;
const green = '#a6e3a1';
const jade = '#94e2d5';
const lime = '#c8edac';
const moss = '#76b98d';
const lightInk = {
  [green]: '#2e662e',
  [jade]: '#267161',
  [lime]: '#976312',
  [moss]: '#426c24',
};
const dots = new Map();

function dot(x, y, size, alpha, color) {
  x = Math.round(x);
  y = Math.round(y);
  if (x < 0 || x >= columns || y < 0 || y >= rows) return;
  const key = y * columns + x;
  if (alpha > (dots.get(key)?.alpha ?? 0)) dots.set(key, {x, y, size, alpha, color});
}

function stemX(y) {
  return columns / 2 + 7 * Math.sin((y - 7) * .064) + 2.3 * Math.sin(y * .15);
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

const tendrils = [[29, -1, 13], [49, 1, 11], [68, -1, 15], [89, 1, 14], [112, -1, 12]];
const leaves = [
  [15, 1, 43, 6, 5], [28, -1, 6, 19, 6],
  [43, 1, 50, 31, 7], [58, -1, 7, 43, 6.7],
  [74, 1, 50, 62, 7.2], [90, -1, 4, 77, 7],
  [107, 1, 48, 93, 7.1], [123, -1, 8, 112, 6.3],
];
const sparks = [
  [10, 5], [38, 15], [5, 23], [15, 22], [39, 36], [4, 47], [35, 52],
  [42, 61], [9, 72], [14, 80], [38, 86], [2, 97], [15, 106], [44, 112],
  [30, 120], [7, 126],
];

for (let section = 0; section < sections; section++) {
  const offset = section * sectionRows;
  const side = section % 2 === 0 ? 1 : -1;

  for (const [row, direction, bend] of tendrils) {
    const y = row + offset;
    const x = stemX(y);
    const reach = direction * side * bend;
    const root = [x, y];
    const turn = [x + reach * .72, y + 2];
    const tip = [x + reach - direction * side * 3, y - 6];
    curve([root, [x + reach * .35, y + 9], turn], 2, .51, moss);
    curve([turn, [x + reach + direction * side * 3, y - 4], tip], 2, .46, jade);
    dot(tip[0], tip[1], 2, .72, lime);
  }

  for (const [y, direction, tipX, tipY, breadth] of leaves) {
    const x = side === 1 ? tipX : columns - 1 - tipX;
    leaf(y + offset, direction * side, x, tipY + offset, breadth);
  }
  for (const [x, y] of sparks) dot(x + 4, y + offset, 1, .49, lime);
}

for (let y = 3; y < rows - 3; y += .35) {
  const x = stemX(y);
  dot(x, y, y < 16 ? 2 : 3, .76, green);
  if (y > 16) dot(x + 1, y, 2, .4, jade);
}

registerPixelArt('about-sparks', columns * step, rows * step, (ctx, time, isLightTheme) => {
  const wave = time === null ? rows + 12 : rows + 12 - (time % cycle) / cycle * (rows + 24);
  for (const {x, y, size, alpha, color} of dots.values()) {
    const light = Math.max(0, 1 - Math.abs(y - wave) / 11);
    const ink = light > .62 ? lime : color;
    const pixelSize = isLightTheme && size > 1 ? size + 1 : size;
    ctx.fillStyle = isLightTheme ? lightInk[ink] : ink;
    ctx.globalAlpha = Math.min(1, alpha * (isLightTheme ? 1.27 : 1) + light * .52);
    const offset = Math.floor((step - pixelSize) / 2);
    ctx.fillRect(x * step + offset, y * step + offset, pixelSize, pixelSize);
  }
});
