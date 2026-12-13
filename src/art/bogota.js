import {mountDistricts,campusCentre} from './districts.js';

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

const panorama=document.querySelector('#panorama');
const viewport=panorama.querySelector('.city-view');
const campusPin=panorama.querySelector('#campus-pin');
campusPin.style.left=campusCentre*100+'%';
const left=document.querySelector('#sky-left');
const right=document.querySelector('#sky-right');
const theme=()=>document.documentElement.dataset.theme==='light';
const motion=matchMedia('(prefers-reduced-motion: no-preference)');
const timeButton=document.querySelector('#sky-time');
const fullscreen=document.querySelector('#sky-full');
const paintScene=mountDistricts(panorama);
let origin,dayView,drag;
let closing=false;
let fullscreenOwned=false;
let centre;
let frame, lastTick, x, y, targetX, targetY;

// A small resting zone keeps the central skyline steady. Reach the outermost
// districts just before the pointer leaves the window.
function aim(position,size) {
  const delta=position/size-.5;
  return .5+Math.sign(delta)*Math.min(.5,Math.max(0,Math.abs(delta)-.035)/.85);
}
function stopFollowing() {
  cancelAnimationFrame(frame);
  frame=undefined;
}
function follow(now) {
  const step=1-Math.exp(-Math.max(0,now-lastTick)/145);
  lastTick=now;
  x+=(targetX-x)*step;
  y+=(targetY-y)*step;
  if (Math.max(Math.abs(targetX-x),Math.abs(targetY-y))<.5) {
    viewport.scrollTo(targetX,targetY);
    frame=undefined;
    return;
  }
  viewport.scrollTo(x,y);
  frame=requestAnimationFrame(follow);
}
function trackMouse(event) {
  const {clientWidth:w,clientHeight:h}=viewport;
  targetX=aim(event.clientX,w)*(viewport.scrollWidth-w);
  targetY=aim(event.clientY,h)*(viewport.scrollHeight-h);
  if (frame!==undefined) return;
  x=viewport.scrollLeft;
  y=viewport.scrollTop;
  lastTick=performance.now();
  frame=requestAnimationFrame(follow);
}
viewport.addEventListener('pointerleave',stopFollowing);
viewport.addEventListener('wheel',stopFollowing,{passive:true});
motion.addEventListener('change',recenter);
function setBounds() {
  if (!panorama.open) return;
  const limit=viewport.scrollWidth-viewport.clientWidth;
  left.hidden=right.hidden=limit<=1;
  left.disabled=viewport.scrollLeft<=1;
  right.disabled=viewport.scrollLeft>=limit-1;
}
function recenter() {
  if (!panorama.open) return;
  stopFollowing();
  viewport.scrollLeft=centre*viewport.scrollWidth-viewport.clientWidth/2;
  viewport.scrollTop=(viewport.scrollHeight-viewport.clientHeight)/2;
  setBounds();
}
new ResizeObserver(recenter).observe(viewport);
viewport.addEventListener('scroll',()=>{
  if (!panorama.open || !viewport.scrollWidth) return;
  centre=(viewport.scrollLeft+viewport.clientWidth/2)/viewport.scrollWidth;
  setBounds();
});
function pan(direction) {
  stopFollowing();
  viewport.scrollBy({left:direction*viewport.clientWidth*.55,behavior:motion.matches?'smooth':'instant'});
}
left.onclick=()=>pan(-1);
right.onclick=()=>pan(1);
panorama.addEventListener('keydown',e=>{
  if(e.altKey || e.ctrlKey || e.metaKey) return;
  if (e.key==='ArrowLeft' || e.key==='ArrowRight') {
    e.preventDefault();
    pan(e.key==='ArrowLeft'?-1:1);
  }
});
// Touch uses the browser's native inertial scrolling.
viewport.onpointerdown=e=>{
  stopFollowing();
  if(e.pointerType==='touch' || e.button!==0) return;
  drag={id:e.pointerId,x:e.clientX,offset:viewport.scrollLeft};
  viewport.setPointerCapture(e.pointerId);
};
viewport.onpointermove=e=>{
  if(drag?.id===e.pointerId) viewport.scrollLeft=drag.offset+drag.x-e.clientX;
  else if(e.pointerType==='mouse' && !e.buttons && motion.matches && !closing) trackMouse(e);
};
viewport.onlostpointercapture=()=>{ drag=null; };
function refresh() {
  if (ctx) drawCity(ctx,theme());
}
refresh();
new MutationObserver(refresh).observe(document.documentElement, {attributes:true, attributeFilter:['data-theme']});

function transition(reverse) {
  if (!motion.matches || !origin?.offsetWidth) return;
  const rect=origin.getBoundingClientRect();
  const start='inset('+[rect.top,innerWidth-rect.right,innerHeight-rect.bottom,rect.left].map(n=>Math.max(0,n)+'px').join(' ')+')';
  const timing = {duration:reverse?350:620,easing:'cubic-bezier(.2,.76,.22,1)',direction:reverse?'reverse':'normal'};
  viewport.animate([{transform:'scale(1.24)',opacity:.45},{transform:'none',opacity:1}],timing);
  return panorama.animate([{clipPath:start},{clipPath:'inset(0px 0px 0px 0px)'}],timing);
}
export function expandBogota(source,{campus=false}={}) {
  if(panorama.open) return;
  origin=source;
  campusPin.hidden=!campus;
  if(campus) panorama.setAttribute('aria-description',campusPin.textContent.trim());
  else panorama.removeAttribute('aria-description');
  dayView=theme();
  timeButton.textContent=dayView?'☾':'☀';
  panorama.showModal();
  centre=viewport.clientWidth<viewport.clientHeight*.7 ? .491 : .505;
  recenter();
  paintScene(dayView);
  const opening=transition(false);
  if(campus) {
    const visit=()=>{
      if (!panorama.open || closing || drag) return;
      stopFollowing();
      viewport.scrollTo({
        left:campusCentre*viewport.scrollWidth-viewport.clientWidth/2,
        behavior:motion.matches?'smooth':'instant',
      });
    };
    if(opening) opening.finished.then(visit,()=>{});
    else visit();
  }
}
async function dismiss() {
  if(closing || !panorama.open) return;
  stopFollowing();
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
  paintScene(dayView);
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
document.querySelector('.skyline .landscape-toggle').onclick=event=>{
  expandBogota(canvas,{campus:event.currentTarget.hasAttribute('data-guide-campus')});
};
