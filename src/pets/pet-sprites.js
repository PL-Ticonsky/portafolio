export function drawPalo(canvas, breath) {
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

export function drawTicon(canvas) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const outline = '#141624';
  const black = '#252c3c';
  const shadow = '#354257';
  const light = '#536883';
  const white = '#fff5df';
  const shade = '#ccd0dc';
  const collar = '#e29876';

  function block(color, x, y, width, height) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, width, height);
  }

  function polygon(color, points) {
    for (let y = 0; y < 32; y++) {
      const scan = y+.5;
      const edges = [];
      points.forEach(([ax, ay], index) => {
        const [bx, by] = points[(index + 1) % points.length];
        if (Math.min(ay, by) <= scan && Math.max(ay, by) > scan) {
          edges.push(Math.round(ax + (bx-ax)*(scan-ay)/(by-ay)));
        }
      });
      edges.sort((a,b) => a-b);
      for (let i = 0; i < edges.length; i += 2) block(color, edges[i], y, edges[i+1]-edges[i], 1);
    }
  }

  // Lomo, pata recogida y cola vuelta sobre las dos patas delanteras.
  polygon('#191b2c', [[4,26],[12,25],[66,25],[74,27],[67,30],[12,30]]);
  polygon(outline, [[22,18],[28,11],[37,8],[48,8],[61,11],[69,16],[72,21],[69,25],[64,28],[22,28],[18,24]]);
  polygon(black, [[23,18],[30,12],[38,9],[48,9],[60,12],[68,16],[70,21],[67,24],[63,27],[24,27],[21,24]]);
  polygon(shadow, [[27,16],[32,12],[39,10],[48,10],[57,12],[60,14],[52,13],[43,14],[36,13],[31,16]]);
  polygon(light, [[34,12],[40,10],[49,10],[54,12],[48,11],[41,12],[37,13]]);
  polygon(shade, [[25,20],[31,19],[40,21],[46,21],[52,23],[58,22],[63,23],[60,27],[34,27],[27,24]]);
  polygon(white, [[28,20],[33,20],[41,22],[47,22],[52,25],[45,25],[38,23],[33,24]]);
  polygon(outline, [[37,20],[45,19],[53,21],[58,20],[66,17],[71,16],[73,17],[74,21],[72,25],[67,28],[56,29],[45,28],[33,28],[32,25]]);
  polygon(shadow, [[39,21],[45,20],[53,22],[58,21],[67,18],[71,17],[72,18],[73,21],[71,24],[66,27],[57,28],[45,27],[34,27],[34,25]]);
  polygon(light, [[55,23],[60,22],[66,20],[71,18],[71,20],[68,23],[62,25],[57,26]]);
  polygon(shade, [[45,22],[46,24],[42,26],[36,27],[34,26],[34,25],[39,23]]);
  polygon(white, [[37,24],[41,23],[43,24],[40,26],[35,26]]);

  polygon(outline, [[4,21],[7,19],[9,15],[8,10],[10,7],[13,8],[17,13],[19,13],[22,9],[25,9],[27,12],[26,17],[30,20],[29,24],[25,27],[7,27],[3,24]]);
  polygon(shadow, [[5,21],[8,20],[10,16],[9,11],[10,8],[12,9],[17,14],[20,14],[23,10],[25,11],[26,13],[25,18],[29,21],[27,24],[24,26],[7,26],[4,24]]);
  polygon(light, [[10,9],[12,10],[14,13],[11,12]]);
  polygon(light, [[22,13],[24,11],[25,12],[24,14]]);
  polygon(white, [[6,21],[10,20],[11,17],[14,16],[17,17],[16,20],[20,22],[24,21],[25,23],[23,25],[6,25],[5,23]]);
  polygon(collar, [[25,19],[28,21],[27,23],[23,23],[23,21]]);
  block('#f1bd77', 25, 23, 1, 2);
  block(outline, 6, 22, 3, 2);
  block(outline, 13, 20, 2, 1);
  block(outline, 15, 19, 1, 1);
  block(shade, 11, 24, 4, 1);

}
