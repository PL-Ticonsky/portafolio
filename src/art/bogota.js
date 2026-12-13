// A fixed pixel grid keeps the skyline crisp at every viewport size.
const canvas = document.querySelector('#bogota');
const ctx = canvas.getContext('2d');
const {width, height} = canvas;

function drawCity() {
  const day = document.documentElement.dataset.theme === 'light';
  let seed = 942;
  function random(limit) {
    seed = (seed * 16807) % 2147483647;
    return Math.floor(seed / 2147483647 * limit);
  }
  function box(x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
  }
  const sky = ctx.createLinearGradient(0, 0, 0, 79);
  const tones = day
    ? ['#76cdd9','#a7e1df','#d3edda','#ffe4ac','#ffd18e']
    : ['#282854','#584480','#ae638e','#ff936d','#ffda84'];
  tones.forEach((color, i) => sky.addColorStop(i / 4, color));
  box(0, 0, width, height, sky);
  const glow = ctx.createRadialGradient(204, 49, 12, 204, 49, 68);
  glow.addColorStop(0, '#ffce8b99');
  glow.addColorStop(1, '#ffac7200');
  box(0, 0, width, height, glow);

  for (let i = 0; i < 94; i++) {
    const x = random(width), y = random(39);
    if (day) continue;
    box(x, y, 1, 1, '#ffe0d184');
    if (i % 11 === 0) {
      box(x - 1, y, 3, 1, '#fff0d1');
      box(x, y - 2, 1, 5, '#fff0d1');
    }
  }
  for (let y = -15; y <= 15; y++) {
    const r = Math.round(Math.sqrt(235 - y*y));
    box(204-r, 49+y, 2*r, 1, y < 5 ? '#fff5c5' : '#ffdf9a');
  }
  for (const [x,y,size] of [[15,41,43],[110,30,34],[152,55,54],[218,40,66],[254,20,43],[63,16,25],[183,60,60]]) {
    for (let i = 0; i < size; i++) {
      const h = Math.floor((Math.sin(i*.31)*2 + 5 + random(3))*Math.sin(i/size*Math.PI));
      box(x+i, y-h, 1, h, day ? '#fffbe5' : '#fa9b88');
      box(x+i, y-h, 1, Math.max(h-2,0), day ? '#ffffff' : '#aa6088');
    }
    box(x-5, y, size+9, 1, day ? '#fffbe5' : '#ffc192');
    box(x+8, y+2, size/2|0, 1, day ? '#ffffff' : '#ffbf99');
  }

  // Eastern hills, with the chapel on the ridge.
  function ridge(points, color) {
    for (let i=1; i<points.length; i++) {
      const [x0,y0] = points[i-1], [x1,y1] = points[i];
      for (let x=x0; x<x1; x++) {
        const y = Math.floor(y0+(y1-y0)*(x-x0)/(x1-x0)) - random(2);
        box(x,y,1,height-y,color);
      }
    }
  }
  ridge([[0,39],[58,54],[90,39],[122,57],[148,47],[186,64],[204,58],[216,62],[249,45],[300,35]],day?'#86b3ab':'#99587e');
  ridge([[0,60],[90,49],[128,66],[145,62],[180,76],[216,68],[236,54],[247,52],[264,39],[278,42],[300,29]],day?'#518b87':'#563f70');
  const stone = day ? '#326568' : '#45375e';
  box(261,35,10,5,stone);
  box(264,31,3,6,stone);
  box(265,28,1,4,stone);
  box(264,29,3,1,stone);
  box(262,36,1,2,'#fff4bd');
  box(265,33,1,1,'#fff4bd');
  ridge([[0,64],[112,61],[157,77],[209,81],[249,66],[273,51],[300,47]],stone);

  function tower(x, bottom, w, h, wall, side, chance) {
    const y = bottom-h;
    box(x,y,w,h,wall);
    box(x,y,Math.ceil(w/3),h,side);
    box(x+1,y-2,Math.ceil(w/2),2,wall);
    for (let j=y+2; j<bottom; j+=3) {
      for (let k=x+1; k<x+w-1; k+=3) {
        const lit = random(10)<chance;
        box(k,j,2,1,lit ? (day?'#a2dad0':random(2)?'#ffb575':'#fff0a3') : side);
      }
    }
  }
  for (let x=0; x<width; x+=5) tower(x,91,6,9+random(16),stone,day?'#548689':'#885476',4);
  const wall = day?'#22505a':'#252440', side = day?'#3d7275':'#473557';
  tower(143,96,15,48,wall,side,4);
  tower(146,48,9,5,wall,side,1);
  box(150,32,1,10,wall);
  box(150,31,1,1,'#ff7657');
  tower(160,96,10,39,wall,side,3);
  tower(222,96,13,35,wall,side,5);
  for (let x=0; x<width; x+=9) tower(x,108,9+random(5),15+random(17),wall,side,3);
  const ink = day ? '#173941' : '#12132b';
  for (let x=0; x<width; x+=15) tower(x,114,16,10+random(13),ink,wall,2);
  // Palo watches the sunset from the roof.
  box(199,95,101,15,ink);
  box(197,94,103,2,ink);
  box(197,93,103,1,side);
  const cat = [
    '##      ##','###    ###','##########','##########','##########',
    ' ######## ','  ######  ','  ####### ','  ########',' ##########',
    ' ##########','############','############       ##','#############     ##',
    '#############    ##','  ################'
  ];
  cat.forEach((row,y)=>[...row].forEach((p,x)=>{
    if (p==='#') box(203+x,78+y,1,1,ink);
  }));
}
if (ctx) {
  drawCity();
  new MutationObserver(drawCity).observe(document.documentElement, {
    attributes: true, attributeFilter: ['data-theme']
  });
}
