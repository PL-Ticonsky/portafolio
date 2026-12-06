import {registerPixelArt} from './pixel-art.js?v=2';

const cells = 73;
const step = 4;
const center = (cells - 1) / 2;
const turn = 2 * Math.PI;
const cycle = 8200;
const colors = {
  peach: '#fab387',
  gold: '#f9e2af',
  teal: '#94e2d5',
  lavender: '#b4befe',
  blue: '#89b4fa',
  grid: '#6c7086',
};

function makeSword() {
  const dots = [];
  for (let row = 0; row < cells; row++) {
    for (let col = 0; col < cells; col++) {
      const x = col - center;
      const y = row - center;
      const ax = Math.abs(x);
      const ay = Math.abs(y);
      const radius = Math.hypot(x, y);
      const angle = (Math.atan2(y, x) + turn) % turn;
      const spokeAngle = Math.abs(Math.sin(angle * 4));
      const diamond = ax + ay;
      const rim = Math.abs(radius - 31) < .65 && spokeAngle > .22;
      const inset = Math.abs(radius - 27) < .6 && spokeAngle > .54;
      const tick = radius > 32 && radius < 35 && spokeAngle < .13;
      const pommel = ax + Math.abs(y + 29) <= 4;
      const grip = ax <= 2 && y >= -26 && y <= -14;
      const guard = ax <= 13 && Math.abs(y - (-10 - Math.max(0, ax - 6) * .65)) < 1.5;
      const collar = ax + Math.abs(y + 9) <= 5;
      const bladeWidth = y < 21 ? 4 : Math.max(0, Math.ceil((33 - y) / 3));
      const blade = y >= -6 && y <= 33 && ax <= bladeWidth;

      let color = colors.grid;
      let alpha = .1 * Math.max(0, 1 - (radius / 49) ** 2);
      let size = 1;

      if (pommel || guard || collar || grip) {
        const gem = ax + Math.abs(y + 10) <= 2 || ax + Math.abs(y + 29) <= 1;
        color = gem ? colors.teal : grip && y % 3 !== 0 ? colors.lavender : colors.peach;
        alpha = gem ? .92 : grip ? .55 : .82;
        size = 2;
      } else if (blade) {
        const edge = ax === bladeWidth || y === 33;
        const inlay = ax === 0 && y % 6 < 3 && y > 1 && y < 19;
        color = inlay ? colors.gold : edge ? colors.teal : colors.lavender;
        alpha = edge || inlay ? .8 : .41;
        size = 2;
      } else if (rim || inset || tick) {
        color = tick ? colors.gold : inset ? colors.teal : colors.lavender;
        alpha = tick ? .62 : .34;
        size = 2;
      } else if (diamond === 28 && ax >= 9 && ay >= 9) {
        color = colors.blue;
        alpha = .34;
        size = 2;
      }

      dots.push({col, row, radius, angle, color, alpha, size});
    }
  }
  return dots;
}

const dots = makeSword();

registerPixelArt('contact-sword', cells * step, cells * step, (ctx, time) => {
  const progress = time === null ? null : (time % cycle) / cycle;
  const waveRadius = progress === null ? -12 : progress * 55 - 8;
  const orbit = progress === null ? -1 : progress * turn;

  for (const {col, row, radius, angle, color, alpha, size} of dots) {
    const wave = Math.max(0, 1 - Math.abs(waveRadius - radius) / 4);
    const arc = size === 2 && radius >= 26 && orbit >= 0
      ? Math.max(0, 1 - Math.abs(Math.atan2(Math.sin(angle - orbit), Math.cos(angle - orbit))) / .5)
      : 0;
    ctx.fillStyle = size === 1 && wave > .28 ? colors.blue : color;
    ctx.globalAlpha = Math.min(1, alpha + wave * (size === 2 ? .29 : .14) + arc * .52);
    ctx.fillRect(col * step + 1, row * step + 1, size, size);
  }
});

registerPixelArt('contact-sparks', 1, 1, (ctx, time) => {
  const {width, height} = ctx.canvas;
  const spacing = 9;
  const farthest = Math.hypot(width / 2, height / 2);
  const waveRadius = time === null ? -60 : (time % cycle) / cycle * (farthest + 120) - 60;
  for (let row = 0; row * spacing < height; row++) {
    for (let col = 0; col * spacing < width; col++) {
      const x = col * spacing + 3;
      const y = row * spacing + 3;
      const pattern = ((col * 1973 ^ row * 9277) * 26699) >>> 0;
      const accent = pattern % 17 === 0;
      const radius = Math.hypot(x - width / 2, y - height / 2);
      const wave = Math.max(0, 1 - Math.abs(waveRadius - radius) / 55);
      const flicker = time === null ? 0 : Math.max(0, Math.sin(time / 430 + pattern % 29));
      ctx.fillStyle = accent ? colors.teal : colors.blue;
      ctx.globalAlpha = accent ? .16 + wave * (.15 + flicker * .31) : .075 + wave * (.08 + flicker * .13);
      const size = accent && wave > .35 ? 2 : 1;
      ctx.fillRect(x, y, size, size);
    }
  }
}, {responsive: true});
