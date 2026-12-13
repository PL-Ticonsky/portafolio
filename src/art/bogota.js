// A fixed pixel grid keeps the skyline crisp at every viewport size.
const canvas = document.querySelector('#bogota');
const ctx = canvas.getContext('2d');
const {width, height} = canvas;

function drawCity(ctx, day) {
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
    ? ['#7499ec','#9ec6ff','#ffded5','#ffcb93','#ffe3aa']
    : ['#282854','#584480','#ae638e','#ff936d','#ffda84'];
  tones.forEach((color, i) => sky.addColorStop(i / 4, color));
  box(0, 0, width, height, sky);
  const glow = ctx.createRadialGradient(204, 49, 12, 204, 49, 68);
  glow.addColorStop(0, '#ffce8b99');
  glow.addColorStop(1, '#ffac7200');
  box(0, -20, width, height+20, glow);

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
  ridge([[0,39],[58,54],[90,39],[122,57],[148,47],[186,64],[204,58],[216,62],[249,45],[300,35]],day?'#a192c9':'#99587e');
  ridge([[0,60],[90,49],[128,66],[145,62],[180,76],[216,68],[236,54],[247,52],[264,39],[278,42],[300,29]],day?'#716da9':'#563f70');
  const stone = day ? '#4a5487' : '#45375e';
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
  for (let x=0; x<width; x+=5) tower(x,91,6,9+random(16),stone,day?'#877fa4':'#885476',4);
  const wall = day?'#283865':'#252440', side = day?'#586b9a':'#473557';
  tower(143,96,15,48,wall,side,4);
  tower(146,48,9,5,wall,side,1);
  box(150,32,1,10,wall);
  box(150,31,1,1,'#ff7657');
  tower(160,96,10,39,wall,side,3);
  tower(222,96,13,35,wall,side,5);
  for (let x=0; x<width; x+=9) tower(x,108,9+random(5),15+random(17),wall,side,3);
  const ink = day ? '#202647' : '#12132b';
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

// Extend the sky instead of stretching buildings on tall screens.
const panorama = document.querySelector('#panorama');
const terminal = document.querySelector('.terminal-screen');
const theme = () => document.documentElement.dataset.theme === 'light';
const motion = matchMedia('(prefers-reduced-motion: no-preference)');
const timeButton = document.querySelector('#sky-time');
const fullscreen = document.querySelector('#sky-full');
const scenes = [terminal, panorama];
let origin;
let closing = false;
let fullscreenOwned = false;
let dayView = theme();

function paintScene(host) {
  const w = host.clientWidth, h = host.clientHeight;
  if (!w || !h || !ctx) return;
  const day = host===panorama ? dayView : theme();
  const city = host.querySelector('canvas.city');
  const scale = Math.max(w/width, h/238);
  const rows = Math.max(height, Math.ceil(h/scale));
  city.width = width;
  city.height = rows;
  const extra = rows-height;
  const pen = city.getContext('2d');
  const gradient = pen.createLinearGradient(0,0,0,extra+1);
  gradient.addColorStop(0,day?'#c0dbff':'#0c112a');
  gradient.addColorStop(1,day?'#7499ec':'#282854');
  pen.fillStyle = gradient;
  pen.fillRect(0,0,width,extra);
  let seed=47;
  const rand = limit => Math.floor(((seed=seed*16807%2147483647)/2147483647)*limit);
  for(let i=1; i<extra*(day ? .42 : 1.55); i++) {
    const x=rand(width), y=rand(extra);
    pen.fillStyle=day?'#ffffff61':(i%3?'#e9dbff66':'#ffe2c1cb');
    pen.fillRect(x,y,1,1);
    if(i%19===0) {
      pen.fillRect(x-1,y,3,1);
      pen.fillRect(x,y-1,1,3);
    }
  }
  pen.translate(0,extra);
  drawCity(pen,day);
  const sceneWidth = width*scale;
  const offset = Math.round((w-sceneWidth)*.68);
  const inset = Math.min(0,(h-height*scale)*.45);
  city.style.cssText = 'width:'+sceneWidth+'px;height:'+rows*scale+'px;left:'+offset+'px;bottom:'+inset+'px';
  const life=host.querySelector('sky-life');
  if (life.hasAttribute('day')!==day) {
    life.toggleAttribute('day',day);
    // Repaint even when reduced motion has suspended animation frames.
    if (!motion.matches) host.prepend(life);
  }
  life.style.cssText = 'width:'+sceneWidth+'px;height:'+height*scale+'px;left:'+offset+'px;bottom:'+inset+'px';
}

const resize = new ResizeObserver(entries=>entries.forEach(entry=>paintScene(entry.target)));
for(const host of scenes) {
  const city=document.createElement('canvas');
  city.className='city';
  city.setAttribute('aria-hidden','true');
  const life=document.createElement('sky-life');
  life.setAttribute('aria-hidden','true');
  host.prepend(city,life);
  resize.observe(host);
}
function refresh() {
  if (ctx) drawCity(ctx,theme());
  paintScene(terminal);
}
refresh();
new MutationObserver(refresh).observe(document.documentElement, {attributes:true, attributeFilter:['data-theme']});

function transition(reverse) {
  if (!motion.matches || !origin?.offsetWidth) return;
  const rect=origin.getBoundingClientRect();
  const start='inset('+[rect.top,innerWidth-rect.right,innerHeight-rect.bottom,rect.left].map(n=>Math.max(0,n)+'px').join(' ')+')';
  const timing = {duration:reverse?350:620,easing:'cubic-bezier(.2,.76,.22,1)',direction:reverse?'reverse':'normal'};
  // Fit the visible city (without its extra sky) to the source banner.
  const source = origin===terminal ? terminal.querySelector('sky-life') : origin;
  if (source===canvas || source.closest('.terminal-screen:not(.classic)')) {
    const from = source.getBoundingClientRect();
    const layer = panorama.querySelector('sky-life');
    const to = layer.getBoundingClientRect();
    const dx = from.left-to.left, dy = from.bottom-to.bottom;
    for(const item of panorama.querySelectorAll('.city,sky-life')) {
      item.style.transformOrigin = 'bottom left';
      const transform = 'translate('+dx+'px,'+dy+'px) scale('+from.width/to.width+','+from.height/to.height+')';
      item.animate([{transform},{transform:'none'}],timing);
    }
  }
  return panorama.animate([{clipPath:start},{clipPath:'inset(0px 0px 0px 0px)'}],timing);
}
export function expandBogota(source) {
  if(panorama.open) return;
  origin=source;
  dayView=theme();
  timeButton.textContent=dayView?'☾':'☀';
  panorama.showModal();
  paintScene(panorama);
  transition(false);
}
async function dismiss() {
  if(closing || !panorama.open) return;
  closing=true;
  if(fullscreenOwned && document.fullscreenElement) await document.exitFullscreen().catch(()=>{});
  panorama.getAnimations({subtree:true}).forEach(animation=>animation.finish());
  await transition(true)?.finished.catch(()=>{});
  panorama.close();
  panorama.getAnimations({subtree:true}).forEach(animation=>animation.cancel());
  closing=false;
}
panorama.addEventListener('cancel',event=>{ event.preventDefault(); dismiss(); });
document.querySelector('#sky-exit').onclick=dismiss;
window.addEventListener('hashchange',dismiss);
timeButton.onclick=()=>{
  dayView=!dayView;
  timeButton.textContent=dayView?'☾':'☀';
  paintScene(panorama);
  if(motion.matches) panorama.querySelector('.city').animate([{opacity:.35},{opacity:1}],{duration:460});
};
fullscreen.hidden=!document.fullscreenEnabled;
document.addEventListener('fullscreenchange',()=>{
  if(!document.fullscreenElement) fullscreenOwned=false;
});
fullscreen.onclick=async()=>{
  try {
    if(document.fullscreenElement) await document.exitFullscreen();
    else { await document.documentElement.requestFullscreen(); fullscreenOwned=true; }
  } catch { fullscreen.hidden=true; }
};
for(const button of document.querySelectorAll('.landscape-toggle')) {
  button.onclick=()=>expandBogota(button.closest('.skyline') ? canvas : terminal);
}
