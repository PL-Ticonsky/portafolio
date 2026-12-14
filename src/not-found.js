import {language} from './i18n/i18n.js';
import {drawPalo,drawTicon} from './pets/pet-sprites.js?v=1';
import {drawCompass,makeValley} from './art/last-stop.js';

for (const link of document.querySelectorAll('.not-found a')) {
  const url = new URL(link.href);
  url.searchParams.set('lang',language);
  link.href = url.href;
}

const pets = document.querySelectorAll('.lookout button');
function speak(active) {
  for (const pet of pets) {
    const open = pet===active && pet.getAttribute('aria-expanded')!=='true';
    pet.setAttribute('aria-expanded',String(open));
    pet.querySelector('span').hidden = !open;
  }
}
document.addEventListener('click',event=>speak(event.target.closest('.lookout button')));
document.addEventListener('keydown',event=>{ if(event.key==='Escape') speak(null); });
drawTicon(document.querySelector('#not-found-ticon'));
const cat = document.querySelector('#not-found-palo');
const valley = document.querySelector('#valley');
const compass = document.querySelector('#compass');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let bearing = -Math.PI*.33;
let target = bearing;
let breath;
let animate;
let frame;
let last = -Infinity;

document.addEventListener('pointermove',event=>{
  if (reduced.matches || event.pointerType==='touch') return;
  const box = compass.getBoundingClientRect();
  target = Math.atan2(event.clientY-box.top-box.height/2,event.clientX-box.left-box.width/2);
});
function tick(now) {
  if (now-last>=50 || reduced.matches) {
    const time = reduced.matches ? 0 : now/1000;
    bearing += Math.atan2(Math.sin(target-bearing),Math.cos(target-bearing))*.18;
    drawCompass(compass,bearing,time);
    animate(time);
    const next = Number(Math.sin(time*2)>0);
    if (next!==breath) {
      cat.getContext('2d').clearRect(0,0,cat.width,cat.height);
      drawPalo(cat,next);
      breath = next;
    }
    last = now;
  }
  if (!reduced.matches) frame=requestAnimationFrame(tick);
}
function refresh() {
  cancelAnimationFrame(frame);
  if (document.hidden) return;
  animate=makeValley(valley,document.documentElement.dataset.theme==='light');
  last=-Infinity;
  tick(performance.now());
  compass.parentElement.classList.add('ready');
}
new ResizeObserver(refresh).observe(valley);
new MutationObserver(refresh).observe(document.documentElement,{attributeFilter:['data-theme']});
reduced.addEventListener('change',refresh);
document.addEventListener('visibilitychange',refresh);
